"""CUBIC Link device client, installer and command line."""
import argparse
import io
import hashlib
import ipaddress
import json
from pathlib import Path
import re
import secrets
import sys
import time
from urllib.parse import urlencode, quote
from urllib.request import Request, build_opener, ProxyHandler, HTTPRedirectHandler, urlopen
from zipfile import ZipFile

SKILL_SHA256 = '688e163c1d6fed3c888ad844393af3f6d6f044253f60c8a0f73cd9c6010228f1'
LEGACY_SKILL_SHA256 = '741084d757b4e12eb957aa5201ec2f0d1a85b4b2fccfc9c355f3141a4e23fa19'
ROOT = Path(__file__).resolve().parent
LIMIT = 64 * 1024 * 1024
APPS = '/sd/apps/'
BRIDGE = APPS + 'cubiclink'


def check(condition, message):
    if not condition:
        raise ValueError(message)


def component(name):
    check(isinstance(name, str) and 0 < len(name.encode()) <= 180
          and name == name.strip() and not name.endswith('.')
          and not re.search(r'[\\/:*?"<>|\x00-\x1f]', name), '无效文件名')
    return name


def path(value, write=False):
    parts = value.split('/')
    check(parts[:2] == ['', 'sd'], '仅允许 /sd')
    for part in parts[2:]:
        component(part)
    lower = value.lower()
    check(lower != BRIDGE and not lower.startswith(BRIDGE+'/'), 'Link 服务目录受保护')
    if write:
        check(lower not in ('/sd', '/sd/apps'), '系统目录受保护')
    return value


def app_id(value):
    check(re.fullmatch(r'[A-Za-z0-9_-][A-Za-z0-9_.-]{0,79}', value)
          and value.lower() not in ('cubiclink', 'launcher', 'devtools'), '无效或受保护的应用 ID')
    return component(value)


def archive(data, folder=''):
    with ZipFile(io.BytesIO(data)) as z:
        files = [f for f in z.infolist() if not f.is_dir()]
        check(len(files) <= 2000 and sum(f.file_size for f in files) <= LIMIT, '解压后超过 64 MiB 或 2000 个文件')
        roots = [f.filename[:-8] for f in files if f.filename.split('/')[-1] == 'app.info']
        if folder:
            roots = [r for r in roots if r.partition('/')[2].rstrip('/') == folder.strip('/')]
        check(len(roots) == 1, '请选择仅含一个 app.info 的包，或指定仓库内包目录')
        prefix = roots[0]
        out = {}
        for f in files:
            if f.filename.startswith(prefix):
                key = f.filename[len(prefix):]
                check(key not in out, 'ZIP 文件重复')
                out[key] = z.read(f)
        return out


def package(source, ref='main', folder=''):
    src = Path(source)
    if src.is_dir():
        if not (src/'app.info').is_file():
            src = src/'package'
        check((src/'app.info').is_file(), '找不到 app.info')
        result = {}
        total = 0
        for f in src.rglob('*'):
            check(not f.is_symlink() and f.resolve().is_relative_to(src.resolve()), '拒绝符号链接')
            if f.is_file():
                total += f.stat().st_size
                check(total <= LIMIT and len(result) < 2000, '应用过大')
                result[f.relative_to(src).as_posix()] = f.read_bytes()
        return result
    if src.is_file():
        check(src.stat().st_size <= LIMIT, 'ZIP 过大')
        return archive(src.read_bytes(), folder)
    repo = source.removeprefix('https://github.com/').rstrip('/').removesuffix('.git')
    check(re.fullmatch(r'[\w-]+/[\w.-]+', repo) and re.fullmatch(r'[\w./-]+', ref)
          and '..' not in repo+ref, '请指定本地包或 owner/repo')
    with urlopen(f'https://codeload.github.com/{repo}/zip/{ref}', timeout=60) as r:
        data = r.read(LIMIT+1)
    check(len(data) <= LIMIT, '仓库压缩包过大')
    return archive(data, folder)


class Device:
    def __init__(self, host):
        ip = ipaddress.IPv4Address(host)
        check(ip.is_private and not ip.is_unspecified and not ip.is_link_local, '请使用局域网 IPv4')
        self.host = str(ip)
        self.http = build_opener(ProxyHandler({}), HTTPRedirectHandler())
        # Device requests must stay on the configured host.
        for handler in self.http.handlers:
            if isinstance(handler, HTTPRedirectHandler):
                handler.redirect_request = lambda *args: None

    def request(self, route, method='GET', data=None, raw=False, **params):
        url = 'http://'+self.host+route
        if params:
            url += '?'+urlencode(params, safe='', quote_via=quote)
        req = Request(url, data, {'Content-Type':'application/octet-stream'}, method=method)
        with self.http.open(req, timeout=30) as r:
            body = r.read(LIMIT+1)
        check(len(body) <= LIMIT, '传输超过 64 MiB')
        if raw:
            return body
        obj = json.loads(body or b'{}')
        check(isinstance(obj, dict) and obj.get('ok') is not False and not obj.get('error'),
              str(obj.get('error') or '设备返回失败') if isinstance(obj,dict) else '无效响应')
        return obj

    def fs(self, op, method='GET', data=None, **params):
        return self.request('/api/system/fs/'+op, method, data, raw=op=='file', **params)

    def rpc(self, op, **args):
        data = json.dumps(dict(op=op,**args),ensure_ascii=False)
        return self.request('/cubic-link/v1','POST',data.encode())

    def put(self, dest, data):
        result = self.fs('upload','PUT',data,path=dest)
        size = result.get('entry',{}).get('size')
        if size is None:
            size = self.fs('stat',path=dest)['entry']['size']
        check(int(size) == len(data), '写入大小不符 '+dest)

    def move(self, src, dest):
        self.fs('rename','POST',**{'from':src,'to':dest})

    def skill(self, name="SKILL.md", pull=False):
        data = self.fs("file",path=BRIDGE+"/cubic-app.zip")
        check(hashlib.sha256(data).hexdigest() in (SKILL_SHA256, LEGACY_SKILL_SHA256), "设备 Skill 与本地客户端版本不符，请同步更新")
        with ZipFile(io.BytesIO(data)) as z:
            if not pull:
                check("cubic-app/"+name in z.namelist(),"Skill 中没有该文件")
                return dict(files=z.namelist(), content=z.read("cubic-app/"+name).decode("utf-8"))
            dest = Path.cwd()/".codex"/"skills"/"cubic-app"
            check(dest.resolve().is_relative_to(Path.cwd().resolve()), "Skill 目录越界")
            dest.mkdir(parents=True,exist_ok=True)
            for item in z.namelist():
                target=dest/item.removeprefix("cubic-app/")
                check(target.resolve().is_relative_to(dest.resolve()) and not target.is_symlink(),"路径越界")
                check(not target.exists() or target.read_bytes()==z.read(item),"保留本机不同版本 "+str(target))
            for item in z.namelist():
                target=dest/item.removeprefix("cubic-app/")
                target.parent.mkdir(exist_ok=True,parents=True)
                if not target.exists():
                    with target.open("xb") as out:
                        out.write(z.read(item))
            return dict(path=str(dest/"SKILL.md"),files=len(z.namelist()))

    def setup(self):
        files = package(ROOT/'device/package')
        listing = self.fs('list',path='/sd/apps')
        entries = listing.get('items',listing.get('entries',listing.get('files')))
        check(isinstance(entries,list), '无法识别固件目录响应，已取消安装')
        check(not any(e['name'].casefold()=='cubiclink' for e in entries),
              'cubiclink 目录已存在，请先停止服务并备份或改名')
        self.fs('mkdir','POST',path=BRIDGE)
        self.upload_package(BRIDGE, files)
        return '请在设备上重扫应用并启动 CUBIC Link 服务'

    def upload_package(self, dest, files):
        dirs = set()
        for name in sorted(files, key=lambda n:(n=='app.info',n)):
            parent = dest
            for part in name.split('/')[:-1]:
                parent += '/'+part
                if parent not in dirs:
                    self.fs('mkdir','POST',path=parent)
                    dirs.add(parent)
            self.put(dest+'/'+name,files[name])

    def listing(self, dest):
        return self.rpc('list',path=path(dest))['items'] or []

    def vacant(self, dest):
        parent,name = path(dest,True).rsplit('/',1)
        check(all(e['name'].casefold()!=name.casefold() for e in self.listing(parent)), '目标已存在')

    def apps(self):
        result = self.rpc('apps')
        result['items'] = result['items'] or []
        return result

    def removable(self, ident):
        app_id(ident)
        item = next((a for a in self.apps()['items'] if a['id']==ident), None)
        check(item and not item['running'] and item['kind']=='app', '仅可操作已停止的前台应用')
        return APPS+ident

    def backup(self, ident):
        src = self.removable(ident)
        dest = '/sd/link-backup-'+ident+'-'+secrets.token_hex(4)
        self.move(src,dest)
        return dest

    def install(self, ident, files, replace=False, debug=False):
        dest = APPS+app_id(ident)
        seen = set()
        for name in files:
            path(dest+'/'+name,True)
            check(name.casefold() not in seen, '存在同名文件')
            seen.add(name.casefold())
        info = dict(re.findall(r'(?m)^[ \t]*(\w+)[ \t]*=[ \t]*([^\r\n]+)',files['app.info'].decode('utf-8-sig')))
        entry = info.get('entry','main.lua').strip()
        check(info.get('name') and files.get(entry) and info.get('kind','app').strip() in ('app','service'),
              '请检查应用名称、类型和入口')
        if debug:
            check(info.get('kind','app').strip()=='app', '仅支持调试前台应用')
            files[entry] = (ROOT/'debug.lua').read_bytes()+b'\n'+files[entry].removeprefix(b'\xef\xbb\xbf')
        exists = any(e['name'].casefold()==ident.casefold() for e in self.listing('/sd/apps'))
        check(not exists or replace, '应用已存在，请显式指定 --replace')
        stage = '/sd/link-stage-'+secrets.token_hex(6)
        self.fs('mkdir','POST',path=stage)
        backup = None
        try:
            self.upload_package(stage,files)
            if exists:
                backup = self.backup(ident)
            self.move(stage,dest)
        except Exception as e:
            if backup:
                try:
                    self.move(backup,dest)
                except Exception as rollback:
                    raise RuntimeError(f'请检查 {dest} 和备份 {backup}，恢复失败 {rollback}') from e
            raise RuntimeError(f'{e}，请检查暂存目录 {stage}') from e
        return self.scan_result(dest,backup)

    def scan_result(self, dest, backup):
        result = dict(path=dest,backup=backup)
        try:
            self.rpc('scan')
        except Exception as e:
            result['warning'] = '操作已完成，请手动重扫 '+str(e)
        return result

    def capture(self):
        nonce = secrets.token_hex(8)
        self.rpc('capture',nonce=nonce)
        for _ in range(20):
            time.sleep(.25)
            status = self.rpc('result')['result']
            if status.startswith(nonce):
                check(status[16:]=='ok',status[16:])
                frame = self.fs('file',path=BRIDGE+'/frame.png')
                check(frame.startswith(b'\x89PNG\r\n\x1a\n'), '无效截图')
                return frame
        raise TimeoutError('截图超时，请启动调试部署的前台应用')

    def action(self, op, **q):
        if op=='apps':
            return self.apps()
        if op in ('scan','logs','clear'):
            return self.rpc(op)
        if op in ('launch','stop'):
            return self.rpc(op,id=app_id(q['id']))
        if op=='uninstall':
            return self.scan_result(None,self.backup(q['id']))
        if op=='capture':
            return self.capture()
        if op=='install':
            return self.install(q['id'],archive(q['data']),debug=q.get('debug') is True)
        p = path(q['path'],op not in ('list','read')) if op!='icon' else None
        if op=='list':
            return self.listing(p)
        if op=='icon':
            data = self.fs('file',path=APPS+app_id(q['id'])+'/main.png')
            check(data.startswith(b'\x89PNG\r\n\x1a\n') and len(data)<262144,'图标不可用')
            return data
        if op=='read':
            return self.fs('file',path=p)
        if op=='rename':
            self.vacant(q['to'])
            self.move(p,q['to'])
        elif op=='write':
            if not q.get('overwrite'):
                self.vacant(p)
            self.put(p,q['data'])
        elif op=='mkdir':
            self.vacant(p)
            self.fs('mkdir','POST',path=p)
        elif op=='delete':
            self.fs('rmdir' if q['dir'] else 'remove','DELETE',path=p)
        else:
            raise ValueError('未知操作')
        return {'ok':True}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('host')
    sub = parser.add_subparsers(dest='cmd',required=True)
    for cmd in ('setup','web','apps','scan','logs','mcp','pull-skill'):
        sub.add_parser(cmd)
    for cmd in ('launch','stop','uninstall','install'):
        p = sub.add_parser(cmd)
        p.add_argument('id')
    p.add_argument('source')
    p.add_argument('--ref',default='main')
    p.add_argument('--folder',default='')
    p.add_argument('--debug',action='store_true')
    p.add_argument('--replace',action='store_true')
    sub.add_parser('capture').add_argument('output')
    args = parser.parse_args()
    device = Device(args.host)
    if args.cmd=='setup':
        print(device.setup())
    elif args.cmd=='pull-skill':
        print(device.skill(pull=True))
    elif args.cmd=='web':
        from web import serve
        serve(device)
    elif args.cmd=='mcp':
        from bridge import run
        run(device)
    elif args.cmd=='capture':
        Path(args.output).write_bytes(device.capture())
    elif args.cmd=='install':
        print(device.install(args.id,package(args.source,args.ref,args.folder),args.replace,args.debug))
    else:
        print(json.dumps(device.action(args.cmd,id=getattr(args,'id',None)),ensure_ascii=False,indent=2))


if __name__=='__main__':
    try:
        main()
    except Exception as error:
        sys.exit(str(error))


