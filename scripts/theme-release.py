#!/usr/bin/env python3
"""Create a theme release, or check that version and release notes agree."""
import argparse
import datetime
import json
import re
import subprocess
from zoneinfo import ZoneInfo
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VERSION = re.compile(r'^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$')
HEADER = re.compile(r'(^\s*\*?\s*Version:\s*)([^\r\n]+)', re.M)


def read_releases():
    data = json.loads((ROOT / 'releases.json').read_text())
    if data.get('format') != 'blanco-releases-v1' or not data.get('releases'):
        raise ValueError('Ongeldig releasebestand.')
    previous = None
    for release in data['releases']:
        version = release['version']
        if not VERSION.fullmatch(version):
            raise ValueError('Gebruik major.minor.patch.')
        order = tuple(map(int, version.split('.')))
        if previous is not None and order >= previous:
            raise ValueError('Releases moeten uniek en aflopend zijn.')
        previous = order
        datetime.date.fromisoformat(release['date'])
        if not release['changes'] or any(not isinstance(c, str) or not c.strip() or '\n' in c for c in release['changes']):
            raise ValueError('Elke release vereist concrete wijzigingen op één regel.')
    return data


def changelog(data):
    lines = ['# Changelog', '', 'Wijzigingen per Blanco-release. `releases.json` is de bron; maak releases met `scripts/theme-release.py`.', '']
    for release in data['releases']:
        lines += [f"## {release['version']} — {release['date']}", '']
        lines += ['- ' + change for change in release['changes']]
        lines += ['']
    return '\n'.join(lines)


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT, text=True, stderr=subprocess.PIPE).strip()


def check(base=None):
    data = read_releases()
    version = data['releases'][0]['version']
    match = HEADER.search((ROOT / 'style.css').read_text())
    if not match or match[2].strip() != version or json.loads((ROOT / 'package.json').read_text())['version'] != version:
        raise ValueError('style.css, package.json en releases.json moeten dezelfde versie hebben.')
    if (ROOT / 'CHANGELOG.md').read_text() != changelog(data):
        raise ValueError('CHANGELOG.md wijkt af van releases.json. Maak een release met het script.')
    if base:
        # Check all tracked theme files, including compiled assets and documentation.
        # Tool-only metadata and test output do not require a theme release.
        paths = git('diff', '--name-only', base, '--', '.').splitlines()
        paths += git('ls-files', '--others', '--exclude-standard').splitlines()
        ignored = ('.git/', '.github/', '.playwright-cli/', 'node_modules/', 'vendor/')
        relevant = [p for p in paths if not p.startswith(ignored) and p not in ('config.codekit3', '.DS_Store')]
        if relevant:
            old = HEADER.search(git('show', f'{base}:style.css'))
            if not old or not VERSION.fullmatch(old[2].strip()):
                raise ValueError('De basisversie ontbreekt of is ongeldig.')
            if tuple(map(int, version.split('.'))) <= tuple(map(int, old[2].strip().split('.'))):
                raise ValueError('Thema gewijzigd zonder hogere versie en releasewijzigingen.')
            try:
                old_data = json.loads(git('show', f'{base}:releases.json'))
            except subprocess.CalledProcessError:
                old_data = {'releases': []}  # First release adopting this workflow.
            for release in old_data['releases']:
                if release not in data['releases']:
                    raise ValueError('Bestaande releasegeschiedenis mag niet worden herschreven.')
    print(f'Blanco {version}: versie en changelog gecontroleerd.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--base', help='Git-ref waarmee themawijzigingen worden vergeleken')
    parser.add_argument('--bump', choices=['patch', 'minor', 'major'])
    parser.add_argument('--change', action='append', default=[], help='Concrete wijziging; herhaal voor meer wijzigingen')
    args = parser.parse_args()
    if args.check:
        if args.bump or args.change:
            parser.error('--check kan niet worden gecombineerd met --bump/--change')
        check(args.base)
        return
    if not args.bump or not args.change or any(not c.strip() or '\n' in c for c in args.change):
        parser.error('Gebruik --bump patch|minor|major en minstens één --change.')
    data = read_releases()
    parts = list(map(int, data['releases'][0]['version'].split('.')))
    index = ['major', 'minor', 'patch'].index(args.bump)
    parts[index] += 1
    parts[index+1:] = [0] * (2-index)
    version = '.'.join(map(str, parts))
    data['releases'].insert(0, {'version': version, 'date': datetime.datetime.now(ZoneInfo('Europe/Amsterdam')).date().isoformat(), 'changes': [c.strip() for c in args.change]})
    style = (ROOT / 'style.css').read_text()
    if len(HEADER.findall(style)) != 1:
        raise ValueError('Er moet precies één Version-header in style.css staan.')
    package = json.loads((ROOT / 'package.json').read_text())
    package['version'] = version
    (ROOT / 'style.css').write_text(HEADER.sub(lambda m: m[1] + version, style))
    (ROOT / 'package.json').write_text(json.dumps(package, indent=2, ensure_ascii=False) + '\n')
    (ROOT / 'releases.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n')
    (ROOT / 'CHANGELOG.md').write_text(changelog(data))
    check(args.base)


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, OSError, subprocess.CalledProcessError) as error:
        raise SystemExit(str(error))
