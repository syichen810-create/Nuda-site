"""Local, offline release checks with fixture metadata."""
import sys
import unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import pgy_sync as p

class SyncTests(unittest.TestCase):
    def setUp(self):
        self.current={'versionName':'2.2.0','versionCode':20200}
        self.data=[dict(buildKey=f'{n:032x}',buildBuildVersion=n,buildName='Nuda',buildType='2',
                        buildIdentifier=p.PACKAGE,buildVersion='2.3.0',buildVersionNo='20300',
                        buildFileSize='123',buildCreated='2027-01-01 12:34:00') for n in (6,7)]
    def server(self,method,**fields):
        if method=='builds':
            return {'pageCount':1,'list':self.data}
        if method=='view':
            return next(d for d in self.data if d['buildKey']==fields['buildKey'])
        if method=='listMy':
            return {'list':[dict(appKey='nuda',buildIdentifier=p.PACKAGE,buildType='2')]}
        raise AssertionError(method)
    def get_plan(self):
        with patch.object(p,'KEY','test-secret'),patch.object(p,'api',self.server),patch.object(p,'report'):
            return p.plan(self.current,False)
    def test_new_pair(self):
        self.assertEqual([r['build'] for r in self.get_plan()],[7,6])
    def test_incomplete_pair(self):
        self.data.pop()
        self.assertEqual([],self.get_plan())
    def test_beta_and_wrong_package(self):
        self.data[0]['buildVersion']='2.3.0-beta'
        self.data[1]['buildIdentifier']='example.other'
        self.data.append(dict(self.data[0],buildVersion='2.2.0',buildVersionNo='20200'))
        self.assertEqual([],self.get_plan())
    def test_mixed_versions(self):
        self.data[1]['buildVersionNo']='20301'
        self.assertEqual([],self.get_plan())
    def test_no_republish(self):
        self.current['versionCode']=20300
        self.assertEqual([],self.get_plan())
    def test_notes(self):
        self.assertEqual(p.notes('上课提醒<br>修复导入 &amp; 导出\n上课提醒'),['上课提醒','修复导入 & 导出'])

if __name__=='__main__':
    unittest.main()
