"""Meaningful copy/isolation regressions; no WordPress or network mutations."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from types import SimpleNamespace

SPEC=importlib.util.spec_from_file_location('blanco_start_site',Path(__file__).resolve().parents[1]/'scripts/start-site.py')
start=importlib.util.module_from_spec(SPEC);SPEC.loader.exec_module(start)

class StarterCopy(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name);self.source=self.root/'source';self.source.mkdir();self.target=self.root/'client'
        (self.source/'style.css').write_text('/*\nTheme Name: Blanco\nVersion: 1.9.0\nText Domain: blanco\n*/\n')
        (self.source/'src').mkdir();(self.source/'src/Theme.php').write_text('<?php namespace Blanco; class Theme {}')
        (self.source/'config').mkdir();(self.source/'config/theme.php').write_text("<?php return ['modules'=>['forms'=>false]];")
        (self.source/'AGENTS.md').write_text('# Werkinstructies Blanco\nWerk uitsluitend in de Blanco-map.')
        (self.source/'docs').mkdir();(self.source/'docs/BUILD.md').write_text('De externe server is https://blanco.tst:8890. Deze URL is projectgebonden.')
        (self.source/'docs/templates').mkdir()
        (self.source/'docs/templates/ONTWERP.md').write_text((start.ROOT/'docs/templates/ONTWERP.md').read_text())
        (self.source/'acf-json').mkdir();(self.source/'acf-json/schema.json').write_text('{"key":"field_blanco_stroken"}')
        (self.source/'package.json').write_text(json.dumps({'name':'blanco','version':'1.9.0','dependencies':{'photoswipe':'5.4.4'}}))
        (self.source/'package-lock.json').write_text(json.dumps({'name':'blanco','packages':{'':{'name':'blanco','version':'1.9.0'},'node_modules/photoswipe':{'version':'5.4.4','integrity':'keep-me'}}}))

    def test_no_site_data_dependencies_or_old_outputs(self):
        for name in ['.git','node_modules','vendor','dist','output','build','uploads','mu-plugins']:
            (self.source/name).mkdir();(self.source/name/'private.txt').write_text('private')
        for name in ['wp-config.php','.env','client.sql','PROJECT.md','project-start.json','ONTWERP.md']:(self.source/name).write_text('private')
        (self.source/'assets').mkdir();(self.source/'assets/icon.min.js').write_text('library')
        (self.source/'assets/.env.local').write_text('secret')
        (self.source/'assets/client.sql').write_text('private')
        start.copy_clean(self.source,self.target)
        self.assertEqual((self.target/'assets/icon.min.js').read_text(),'library')
        self.assertFalse((self.target/'assets/.env.local').exists());self.assertFalse((self.target/'assets/client.sql').exists())
        self.assertTrue((self.target/'src/Theme.php').is_file())
        self.assertFalse(any((self.target/name).exists() for name in ['.git','node_modules','vendor','dist','output','build','uploads','mu-plugins','wp-config.php','.env','client.sql','PROJECT.md','project-start.json','ONTWERP.md']))

    def test_existing_folder_never_merged_or_overwritten(self):
        self.target.mkdir();(self.target/'keep.txt').write_text('existing')
        with self.assertRaises(FileExistsError):start.copy_clean(self.source,self.target)
        self.assertEqual((self.target/'keep.txt').read_text(),'existing')

    def test_external_symlink_rejected(self):
        (self.source/'assets').mkdir();outside=self.root/'secret';outside.write_text('private')
        (self.source/'assets/link').symlink_to(outside)
        with self.assertRaisesRegex(ValueError,'Symlink'):start.copy_clean(self.source,self.target)
        self.assertFalse((self.target/'assets/link').exists())

    def test_only_identity_and_selected_module_change(self):
        start.copy_clean(self.source,self.target)
        start.customize(self.target,'client','Klant & partners',True,'https://client.tst/','1.9.0')
        self.assertIn('Theme Name: Klant & partners',(self.target/'style.css').read_text())
        self.assertIn('Text Domain: blanco',(self.target/'style.css').read_text())
        self.assertEqual((self.target/'acf-json/schema.json').read_text(),'{"key":"field_blanco_stroken"}')
        self.assertIn("'forms'=>true",(self.target/'config/theme.php').read_text())
        lock=json.loads((self.target/'package-lock.json').read_text())
        self.assertEqual(lock['name'],'client');self.assertEqual(lock['packages']['']['name'],'client')
        self.assertEqual(lock['packages']['node_modules/photoswipe']['integrity'],'keep-me')
        self.assertNotIn('blanco.tst',(self.target/'README.md').read_text())
        self.assertNotIn('blanco.tst',(self.target/'docs/BUILD.md').read_text())
        self.assertIn('Werk uitsluitend in deze themamap',(self.target/'AGENTS.md').read_text())

    def test_new_project_gets_fresh_design_brief_with_open_choices(self):
        (self.source/'ONTWERP.md').write_text('Private decisions from a previous project')
        start.copy_clean(self.source,self.target)
        self.assertFalse((self.target/'ONTWERP.md').exists())
        start.customize(self.target,'new-client','Nieuwe klant',False,'https://new-client.tst/','1.11.0')
        brief=(self.target/'ONTWERP.md').read_text()
        self.assertIn('Nieuwe klant',brief);self.assertIn('https://new-client.tst/',brief)
        self.assertIn('1.11.0',brief);self.assertNotIn('%%PROJECT_',brief)
        self.assertNotIn('Private decisions',brief);self.assertIn('nog in te vullen',brief)
        self.assertNotIn('[x]',brief)
        self.assertIn('image_size_ratios',brief);self.assertIn('CSS-box',brief)
        self.assertIn('ONTWERP.md',(self.target/'README.md').read_text())

    def test_existing_design_choices_are_never_overwritten(self):
        start.copy_clean(self.source,self.target)
        (self.target/'ONTWERP.md').write_text('Chosen project typography and crops')
        with self.assertRaises(FileExistsError):
            start.create_design_brief(self.target,'client','Klant','https://client.tst/','1.11.0')
        self.assertEqual((self.target/'ONTWERP.md').read_text(),'Chosen project typography and crops')
        report={'name':'Klant','slug':'client','url':'https://client.tst/','base_version':'1.11.0','status':'voorbereiden','plugins':{}}
        start.project_notes(self.target,report)
        report['status']='gereed';start.project_notes(self.target,report)
        self.assertEqual((self.target/'ONTWERP.md').read_text(),'Chosen project typography and crops')
        self.assertIn('ONTWERP.md',(self.target/'PROJECT.md').read_text())

    def test_forms_are_not_enabled_unconditionally(self):
        start.copy_clean(self.source,self.target)
        start.customize(self.target,'client','Klant',False,'https://client.tst/','1.9.0')
        self.assertIn("'forms'=>false",(self.target/'config/theme.php').read_text())

    def test_identity_rejects_path_traversal_and_header_injection(self):
        for slug in ['../client','client/name','Name','-client','x;echo']:
            with self.assertRaises(ValueError):start.validate_identity(slug,'Client')
        for name in ['Client\nVersion: 999','*/ injected','']:
            with self.assertRaises(ValueError):start.validate_identity('client',name)

    def test_codekit_busy_index_is_retried_but_other_errors_are_not(self):
        busy=SimpleNamespace(returncode=5,stdout=json.dumps({'ok':False,'error':{'code':'modelIsIndexing'}}),stderr='')
        done=SimpleNamespace(returncode=0,stdout=json.dumps({'ok':True,'result':{'compiledFileCount':12}}),stderr='')
        with patch.object(start.subprocess,'run',side_effect=[busy,done]) as run, patch.object(start.time,'sleep'):
            self.assertEqual(start.call_codekit(['codekit','process'],self.root,{}),{'compiledFileCount':12})
            self.assertEqual(run.call_count,2)
        busy_on_stderr=SimpleNamespace(returncode=5,stdout='',stderr=busy.stdout)
        with patch.object(start.subprocess,'run',side_effect=[busy_on_stderr,done]) as run, patch.object(start.time,'sleep'):
            self.assertEqual(start.call_codekit(['codekit','process'],self.root,{}),{'compiledFileCount':12})
            self.assertEqual(run.call_count,2)
        failed=SimpleNamespace(returncode=5,stdout=json.dumps({'ok':False,'error':{'code':'noFileAtPath'}}),stderr='')
        with patch.object(start.subprocess,'run',return_value=failed) as run:
            with self.assertRaises(RuntimeError):start.call_codekit(['codekit','process'],self.root,{})
            self.assertEqual(run.call_count,1)

    def test_shared_source_database_or_url_rejected(self):
        target={'url':'https://client.tst','storage_fingerprint':'same-tables'}
        with self.assertRaisesRegex(ValueError,'tabellen'):start.validate_source_separation(target,{'url':'https://source.tst','storage_fingerprint':'same-tables'})
        with self.assertRaisesRegex(ValueError,'websiteadres'):start.validate_source_separation(target,{'url':'https://client.tst','storage_fingerprint':'different-tables'})
        start.validate_source_separation(target,{'url':'https://source.tst','storage_fingerprint':'different-tables'})

    def test_public_or_remote_hostname_rejected(self):
        with self.assertRaises(ValueError):start.local_url('https://example.com')
        with patch.object(start.socket,'getaddrinfo',return_value=[(None,None,None,None,('192.0.2.5',443))]):
            with self.assertRaisesRegex(ValueError,'loopback'):start.local_url('https://client.test')
        with patch.object(start.socket,'getaddrinfo',return_value=[(None,None,None,None,('127.0.0.1',443))]):
            self.assertEqual(start.local_url('https://client.test'),'https://client.test/')

if __name__=='__main__':unittest.main()
