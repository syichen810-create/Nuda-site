"""Publish verified assets, then fast-forward the site. Never overwrite a released APK."""
import json
import os
import subprocess as sp
from pgy_sync import ROOT, WORK, read, require, report, output

os.chdir(ROOT)
v=read('version.json')
tag=v['releaseTag']
repo='syichen810-create/Nuda-site'
require(os.environ['GITHUB_REPOSITORY']==repo,'仅正式官网仓库可以发布')
require(os.environ.get('CHECK_ONLY')=='false','预览任务不能发布')
files={x['backupDownloadUrl'].split('/')[-1]:x for x in v['editions'].values()}

def run(*args):
    return sp.check_output(args,encoding='utf-8').strip()

def git(*args):
    return run('git',*args)

def gh(*args):
    return run('gh',*args)

# Do not publish a stale build after a manual release or template edit.
head=git('rev-parse','HEAD')
require(head==gh('api','repos/'+repo+'/commits/main','--jq','.sha'),'官网已有新提交，下一次同步会重新构建')
present=sp.run(['gh','release','view',tag,'--repo',repo,'--json','tagName'],stdout=sp.DEVNULL,stderr=sp.DEVNULL)
if present.returncode:
    body=WORK/'changes.md'
    body.write_text('\n'.join('- '+s for s in v['highlights']),encoding='utf-8')
    gh('release','create',tag,'--repo',repo,'--target',head,'--title','Nuda 简课表 '+tag,
       '--notes-file',str(body),*['downloads/'+f for f in files])
# A previous run can have completed the release but not the push. Accept only identical assets.
assets=json.loads(gh('api','repos/'+repo+'/releases/tags/'+tag))
require(not assets['draft'] and not assets['prerelease'],'已有同名草稿或预发行版，未修改')
for filename,entry in files.items():
    a=next((a for a in assets['assets'] if a['name']==filename),{})
    require(a.get('size')==entry['apkBytes'] and (a.get('digest') or '').lower()=='sha256:'+entry['sha256'].lower(),
            'GitHub 已有同名版本，完整性核对失败，未覆盖')
git('config','user.name','github-actions[bot]')
git('config','user.email','41898282+github-actions[bot]@users.noreply.github.com')
git('add','--','version.json','src/history.json','index.html','privacy.html','terms.html','changelog.html')
git('commit','-m','Publish Nuda '+tag+' from signed PGYER builds')
gh('auth','setup-git','--hostname','github.com')
git('push','origin','HEAD:main')
report('两个安装包已归档到 GitHub Release，更新清单已提交。')
output('deploy','yes')
