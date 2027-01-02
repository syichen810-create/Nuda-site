"""Read the Nuda release channel. All API credentials stay in the Actions runner."""
import datetime as dt
import hashlib
import html
import json
import os
import re
import subprocess as sp
import sys
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path

PACKAGE = 'com.nuda.schedule.v2'
CERT = '38a94182cff15d96e692f4942f09f8ea5281aeb07ce3cd54bc163c1f3c87f5c5'
API = 'https://www.pgyer.com/apiv2/app/'
SITE = 'https://syichen810-create.github.io/Nuda-site/'
REPO = 'https://github.com/syichen810-create/Nuda-site'
ROOT = Path(__file__).resolve().parents[1]
WORK = Path(os.getenv('RUNNER_TEMP', ROOT / '.checks')) / 'nuda-pgy'
TOOLS = Path(os.getenv('BUILD_TOOLS', ''))
KEY = os.getenv('PGYER_API_KEY', '').strip()
VERSION = re.compile(r'[0-9]{1,5}\.[0-9]{1,5}(?:\.[0-9]{1,5}){0,2}')
PREVIEW = re.compile(r'内测|测试版|测试包|预览版|\b(beta|debug|alpha|nightly|canary|preview|rc\d*)\b',re.I)

def require(ok, msg):
    if not ok:
        raise RuntimeError(msg)

def read(p):
    return json.loads(Path(p).read_text('utf-8-sig'))

def save(p, obj):
    Path(p).write_text(json.dumps(obj, ensure_ascii=False, indent=2)+'\n', 'utf-8')

def report(msg):
    print(msg, flush=True)
    if os.getenv('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write(msg+'\n\n')

def output(name, value):
    if os.getenv('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as f:
            f.write(f'{name}={value}\n')

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None

def api(method, **fields):
    body = urllib.parse.urlencode({'_api_key':KEY, **fields}).encode()
    try:
        with urllib.request.build_opener(NoRedirect).open(API+method,body,timeout=35) as resp:
            result = json.load(resp)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f'{method} HTTP {e.code}') from None
    except Exception as e:
        raise RuntimeError(f'{method} 请求失败 {type(e).__name__}') from None
    require(str(result.get('code'))=='0', f'{method} 蒲公英返回错误码 '+str(result.get('code'))[:8])
    return result['data']

def rows(data):
    return data if isinstance(data,list) else data.get('list',[])

def find_app():
    for page in range(1,51):
        data = api('listMy',page=page)
        for item in rows(data):
            if item.get('buildIdentifier')==PACKAGE and str(item.get('buildType'))=='2':
                return item['appKey']
        if not rows(data) or (isinstance(data,dict) and int(data.get('pageCount',page+1))<=page):
            break
    raise RuntimeError('请核对 API Key 是否属于上传 Nuda 的蒲公英主账号')

def id_of(item):
    key = item.get('buildKey','')
    require(re.fullmatch(r'[0-9a-fA-F]{32}',key), '无效蒲公英构建标识')
    return key

def version(item):
    return str(item.get('buildVersion','')).strip().removeprefix('v')

def code(item):
    return int(item.get('buildVersionNo') or 0)

def buildnum(item):
    return int(item['buildBuildVersion'])

def eligible(item):
    return (item.get('buildIdentifier') == PACKAGE and str(item.get('buildType'))=='2'
            and VERSION.fullmatch(version(item)) and str(item.get('buildVersionNo','')).isdigit()
            and not PREVIEW.search(str(item.get('buildName',''))))

def notes(text):
    plain = re.sub(r'(?i)<br\s*/?>|</(?:p|li|div)>','\n',text or '')
    plain = html.unescape(re.sub(r'<[^>]*>','',plain))
    plain = plain.replace('{{','｛｛').replace('\u2028','\n').replace('\u2029','\n')
    require(not KEY or KEY not in plain, '更新说明含保密字段')
    return list(dict.fromkeys(line.strip() for line in plain.splitlines() if line.strip()))

def plan(current,dry):
    require(KEY, '未配置 GitHub Actions 密钥 PGYER_API_KEY')
    app = find_app()
    items=[]
    for page in range(1,6):
        data=api('builds',appKey=app,page=page)
        items.extend(i for i in rows(data) if eligible(i))
        if len(items)>=8 or not rows(data) or page>=int(data.get('pageCount',1)):
            break
    items.sort(key=buildnum, reverse=True)
    require(items,'蒲公英没有匹配 Nuda 的 Android 正式版本')
    base=int(current['versionCode'])
    # Use the APK versionCode, not PGYER's sequential build number.
    candidates=[i for i in items if code(i)>base]
    if dry and not candidates:
        candidates=[i for i in items if code(i)==base and version(i)==current['versionName']]
    if not candidates:
        report('当前官网 v'+current['versionName']+'，未发现更高的正式版 versionCode。')
        return []
    newest=max(candidates,key=lambda x:(code(x),buildnum(x)))
    pair=[]
    for row in candidates:
        if version(row)!=version(newest) or code(row)!=code(newest):
            continue
        key=id_of(row)
        detail=api('view',appKey=app,buildKey=key)
        require(id_of(detail)==key and eligible(detail) and code(detail)==code(row)
                and version(detail)==version(row), '蒲公英版本详情与列表不符')
        text=detail.get('buildUpdateDescription') or ''
        if PREVIEW.search(text.strip().split('\n')[0]) or PREVIEW.search(str(detail.get('buildFileName',''))):
            continue
        require(str(detail.get('buildInstallType','1')) in ('1','0','') and not detail.get('buildPassword'),
                '不自动发布受限安装包')
        size=int(detail['buildFileSize'])
        require(0<size<=100*1024*1024, '安装包大小超出发布范围')
        pair.append(dict(key=key,version=version(row),code=code(row),build=buildnum(row),size=size,
                         date=str(row['buildCreated'])[:10],notes=notes(text)))
        if len(pair)==2:
            break
    if len(pair)<2:
        report('等待 v'+version(newest)+' 的两款正式安装包到齐，官网保留原版本。')
        return []
    require(pair[0]['key']!=pair[1]['key'], '构建标识重复')
    report(f"已识别 v{pair[0]['version']}，蒲公英 build {pair[0]['build']} 和 {pair[1]['build']}。")
    return pair

def inspect(path, row):
    require(path.stat().st_size==row['size'],'文件长度与蒲公英记录不同')
    path=os.path.relpath(path)
    signer=sp.check_output(['java','-jar',str(TOOLS/'lib/apksigner.jar'),'verify','--print-certs',path],
                           text=True, encoding='utf-8',errors='replace')
    certs=re.findall(r'^Signer #\d+[^\n]*? certificate SHA-256 digest:\s*([0-9a-fA-F]{64})',signer,re.M)
    certs=[s.lower() for s in certs]
    require(bool(certs), 'apksigner 未返回预期格式的证书指纹')
    require(certs==[CERT], 'Nuda 签名不符，未发布')
    info=sp.check_output([str(TOOLS/'aapt'),'dump','badging',path],encoding='utf-8',errors='replace')
    pkg=re.search(r"package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'",info)
    require(pkg and pkg[1]==PACKAGE and int(pkg[2])==row['code'] and pkg[3].removeprefix('v')==row['version']
            and 'application-debuggable' not in info, 'APK 包名、版本或构建类型不符')
    require("sdkVersion:'31'" in info and "native-code: 'arm64-v8a'" in info,'最低系统或支持架构改变，需要调整官网说明')
    with zipfile.ZipFile(path) as z:
        models=[x for x in z.namelist() if x.startswith('assets/ocr_models/') and x.endswith('.onnx')]
        runtime='lib/arm64-v8a/libonnxruntime.so' in z.namelist()
        require((len(models)>=2 and runtime) or (not models and not runtime), 'OCR 组件与模型不匹配')
    return 'full' if runtime else 'lite'

def download(row,path):
    require(KEY, '缺少蒲公英密钥')
    url=API+'install?'+urllib.parse.urlencode(dict(_api_key=KEY,buildKey=row['key']))
    # No credentials in process arguments, logs, the site, or the checkout.
    proc=sp.run(['adb','shell','-T','CLASSPATH=/data/local/tmp/fetch.jar','app_process','/system/bin','FetchApk'],
                input=f"{url}\n{row['size']}\n",text=True,capture_output=True,timeout=240)
    if proc.returncode:
        reason=re.search(r'HTTP \d{3}|Unexpected APK size: \d+|\b\w+Exception\b',proc.stdout+proc.stderr)
        raise RuntimeError('Android 下载未成功，未发布。'+(reason[0] if reason else '请检查蒲公英下载权限、额度和网络'))
    sp.run(['adb','pull','/data/local/tmp/nuda-download.apk',str(path)],check=True)

def collect(pair, current, dry):
    bundle={}
    for idx,row in enumerate(pair):
        path=WORK/f'build-{idx}.apk'
        download(row,path)
        sha=hashlib.sha256(path.read_bytes()).hexdigest().upper()
        if dry and row['code']==current['versionCode']:
            require(sha in [entry['sha256'] for entry in current['editions'].values()], '同版文件 SHA-256 不符')
            report(f"build {row['build']} 文件与官网对应的 SHA-256 一致。")
        kind=inspect(path,row)
        require(kind not in bundle,'两个包为同一类型，等待同一版本的完整版和轻量版')
        if dry and row['code']==current['versionCode']:
            require(sha==current['editions'][kind]['sha256'],'蒲公英与官网同版文件不一致，不覆盖现有文件')
        bundle[kind]=dict(row,path=str(path),sha=sha)
        report(f"{'完整版' if kind=='full' else '轻量版'} build {row['build']} · {row['size']/1048576:.2f} MB · 签名与包内容已核对。")
    return bundle

def prepare(current, bundle):
    import shutil
    full,lite=bundle['full'],bundle['lite']
    v=full['version']
    require(full['code']==lite['code'] and v==lite['version'] and VERSION.fullmatch(v), '两个包的版本不一致')
    date=max(full['date'],lite['date'])
    dt.date.fromisoformat(date)
    tag='v'+v
    if v==current['versionName'] and full['code']!=current['versionCode']:
        tag+='-build.'+str(full['code'])
    items=full['notes'] or lite['notes'] or [f'Nuda 简课表 v{v} 完整版和轻量版已更新。']
    if lite['notes'] and full['notes'] and lite['notes']!=full['notes']:
        items=['完整版']+full['notes']+['轻量版']+lite['notes']
    editions={}
    for kind,row in bundle.items():
        filename=f"Nuda-{tag}-{kind.title()}-release.apk"
        item=dict(label=current['editions'][kind]['label'],apkSize=f"{row['size']/1048576:.2f} MB",
                  apkBytes=row['size'],sha256=row['sha'],downloadUrl='https://www.pgyer.com/'+row['key'],
                  backupDownloadUrl=f'{REPO}/releases/download/{tag}/{filename}')
        editions[kind]=item
        target=Path('downloads')/filename
        if target.exists():
            require(hashlib.sha256(target.read_bytes()).hexdigest().upper()==row['sha'], '同名 APK 内容不一致')
        else:
            shutil.copyfile(row['path'],target)
    history=read('src/history.json')
    history.insert(0,dict(version=f'v{v} · 完整版与轻量版',date=date,items=items))
    current.update(versionName=v,versionCode=full['code'],releaseDate=date,editions=editions,
                   highlights=items,releaseTag=tag)
    current.update({k:x for k,x in editions['full'].items() if k!='label'})
    save('version.json',current)
    save('src/history.json',history)
    report('已生成新版双包清单与更新说明。')

def main():
    os.chdir(ROOT)
    WORK.mkdir(exist_ok=True,parents=True)
    current=read('version.json')
    dry=os.getenv('CHECK_ONLY')=='true'
    if sys.argv[1]=='plan':
        pair=plan(current,dry)
        if not pair and not dry:
            # Retry deployment if the previous release was committed but Pages was interrupted.
            with urllib.request.urlopen(SITE+'version.json?release='+str(current['versionCode']),timeout=20) as resp:
                live=json.load(resp)
            if int(live['versionCode']) < int(current['versionCode']):
                report('GitHub Pages 还未发布仓库里的版本，重新部署。')
                output('recover','yes')
        if pair:
            save(WORK/'pair.json', pair)
            output('pair','yes')
    elif sys.argv[1]=='fetch':
        bundle=collect(read(WORK/'pair.json'),current,dry)
        if dry and bundle['full']['code']==current['versionCode']:
            report('两份蒲公英安装包均与在线版本的 SHA-256 一致。')
        prepare(current,bundle)
    else:
        raise RuntimeError('未知命令')

if __name__=='__main__':
    main()
