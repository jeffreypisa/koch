#!/usr/bin/env python3
"""Check the local starter; WordPress suites create and clean temporary fixtures."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--wp-path', required=True, type=Path, help='Local WordPress root (use a development/test site)')
parser.add_argument('--php', default='php', help='PHP executable matching the WordPress environment')
parser.add_argument('--wp-cli', default='wp', help='WP-CLI executable/phar')
parser.add_argument('--report', type=Path, help='Optional JSON result file outside the reusable theme')
args = parser.parse_args()
if not (args.wp_path / 'wp-load.php').is_file():
    parser.error('--wp-path must contain wp-load.php')
php = shutil.which(args.php) or args.php
wp_cli = shutil.which(args.wp_cli) or args.wp_cli
results = []

def check(label, command):
    try:
        process = subprocess.run(command, cwd=ROOT, text=True, capture_output=True)
        result = {'check': label, 'exit': process.returncode, 'output': process.stdout + process.stderr}
    except OSError as error:
        result = {'check': label, 'exit': 1, 'output': str(error)}
    results.append(result)
    print(('PASS ' if result['exit'] == 0 else 'FAIL ') + label, flush=True)
    if result['exit']:
        print(result['output'][-3000:], flush=True)

files = [ROOT/'functions.php', ROOT/'index.php']
for directory in ['src', 'components', 'tests', 'scripts']:
    files.extend((ROOT/directory).rglob('*.php'))
for path in sorted(set(files)):
    check('syntax '+str(path.relative_to(ROOT)), [php, '-l', str(path)])
for path in sorted((ROOT/'tests').glob('test_*.py')):
    check(path.name, [sys.executable, str(path)])
for path in sorted((ROOT/'tests').glob('*.cjs')):
    check(path.name, ['node', str(path)])
# Sequential: suites temporarily replace the central content ID and must not race.
for path in sorted((ROOT/'tests').glob('*.php')):
    check(path.name, [php, '-d', 'error_reporting=8191', wp_cli, '--path='+str(args.wp_path.resolve()), 'eval-file', str(path)])
check('release metadata', ['python3', str(ROOT/'scripts/theme-release.py'), '--check'])
if args.report:
    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(json.dumps(results, ensure_ascii=False, indent=2)+'\n')
failed = sum(result['exit'] != 0 for result in results)
print(f'{len(results)} checks/suites; {failed} failed.')
sys.exit(1 if failed else 0)
