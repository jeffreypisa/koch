#!/usr/bin/env python3
"""Prepare an independent Blanco theme in an existing new local WordPress site."""
import argparse
import ipaddress
import json
import os
from pathlib import Path
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import time
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
COPY_PATHS = ('acf-json','assets','components','config','docs','fonts','images','licenses','scripts','src','tests','views',
              'functions.php','index.php','style.css','composer.json','composer.lock','package.json','package-lock.json',
              'config.codekit3','.gitignore','.gitattributes','.github','playwright.config.cjs','AGENTS.md',
              'releases.json','CHANGELOG.md','LICENSE','LICENSE-SKELETOR')
ENTRYPOINTS = [f'assets/scss/{name}.scss' for name in ['main','slider','archive','gallery','motion','editor','forms']] + [
    f'assets/js/{name}.js' for name in ['main','slider','archive','gallery','motion']]
EXCLUDE = {'.git','node_modules','vendor','dist','build','output','.playwright-cli','__pycache__','.DS_Store'}


def local_url(url):
    parsed=urlsplit(url)
    host=parsed.hostname or ''
    if parsed.scheme not in ('http','https') or parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise ValueError('Gebruik een gewoon lokaal websiteadres zonder gebruikersgegevens of queryparameters.')
    if host not in ('localhost','127.0.0.1','::1') and not host.endswith(('.tst','.test','.local')):
        raise ValueError('Alleen een lokale WordPress-site op localhost/.tst/.test/.local is toegestaan.')
    addresses=socket.getaddrinfo(host,parsed.port or (443 if parsed.scheme=='https' else 80),type=socket.SOCK_STREAM)
    if not addresses or any(not ipaddress.ip_address(item[4][0]).is_loopback for item in addresses):
        raise ValueError('Het websiteadres moet uitsluitend naar loopback verwijzen.')
    return url.rstrip('/')+'/'


def validate_identity(slug,name):
    if not re.fullmatch(r'[a-z][a-z0-9-]{0,63}',slug):
        raise ValueError('Gebruik een slug met kleine letters, cijfers en koppeltekens, beginnend met een letter.')
    if not name.strip() or len(name)>100 or any(ord(c)<32 for c in name) or '*/' in name:
        raise ValueError('Geef een gewone themanaam op één regel op (maximaal 100 tekens).')


def ignored(directory,names):
    return [name for name in names if name in EXCLUDE or (name.startswith('.env') or name.endswith(('.pyc','.log','.sql','.sql.gz','.sqlite','.sqlite3'))) or
            (Path(directory).name=='docs' and name.endswith('.html'))]


def copy_clean(source,destination):
    """Explicit source allowlist; never follow symlinks into another project."""
    source=Path(source).resolve();destination=Path(destination)
    destination.mkdir(exist_ok=False)
    for name in COPY_PATHS:
        path=source/name
        if not path.exists() and not path.is_symlink(): continue
        candidates=[path]+(list(path.rglob('*')) if path.is_dir() and not path.is_symlink() else [])
        if any(item.is_symlink() for item in candidates): raise ValueError(f'Symlink in brononderdeel {name}; geen externe bestanden gekopieerd.')
        if path.is_dir():shutil.copytree(path,destination/name,ignore=ignored)
        else:shutil.copy2(path,destination/name)


def create_design_brief(destination,slug,name,url,version):
    """Generate once from the pristine template; never reset project decisions."""
    destination=Path(destination)
    template=destination/'docs/templates/ONTWERP.md'
    if not template.is_file():raise ValueError('Het lege ontwerpsjabloon docs/templates/ONTWERP.md ontbreekt.')
    text=template.read_text()
    values={'%%PROJECT_NAME%%':name,'%%PROJECT_SLUG%%':slug,'%%PROJECT_URL%%':url,'%%BLANCO_VERSION%%':version}
    if any(key not in text for key in values):raise ValueError('Het ontwerpsjabloon mist de vereiste projectmarkeringen.')
    for key,value in values.items():text=text.replace(key,value)
    with (destination/'ONTWERP.md').open('x') as output:output.write(text)


def customize(destination,slug,name,forms,url,version):
    destination=Path(destination)
    style=destination/'style.css'
    text,count=re.subn(r'(?m)^Theme Name:.*$',lambda m:'Theme Name: '+name,style.read_text())
    if count!=1:raise ValueError('De themanaamheader ontbreekt of is dubbel.')
    style.write_text(text)
    for filename in ['package.json','package-lock.json']:
        path=destination/filename;data=json.loads(path.read_text());data['name']=slug
        if filename=='package-lock.json':data['packages']['']['name']=slug
        path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    config=destination/'config/theme.php'
    if forms:
        text,count=re.subn(r"'forms'\s*=>\s*false", "'forms'=>true", config.read_text())
        if count!=1:raise ValueError('De formuliermodule kon niet eenduidig worden ingeschakeld.')
        config.write_text(text)
    agents=destination/'AGENTS.md'
    if agents.exists():
        agents.write_text(agents.read_text().replace('# Werkinstructies Blanco','# Werkinstructies '+name,1).replace('Werk uitsluitend in de Blanco-map','Werk uitsluitend in deze themamap'))
    build=destination/'docs/BUILD.md'
    if build.exists():
        build.write_text(re.sub(r'De externe server is https?://[^ ]+\.',lambda m:'De externe server is '+url.rstrip('/')+'.',build.read_text(),count=1))
    create_design_brief(destination,slug,name,url,version)
    (destination/'README.md').write_text(f'''# {name}

Zelfstandig maatwerkthema op basis van Blanco {version}.

- Lokale website: {url}
- Thema-map en pakketnaam: {slug}
- Projectkeuzes en resterende inrichting: PROJECT.md
- Figma-startcheck en ontwerpkeuzes: ONTWERP.md (nog in te vullen)
- Werkinstructies: AGENTS.md; lees daarna docs/ARCHITECTUUR.md en docs/START-NIEUWE-SITE.md.
- Bouw met CodeKit volgens docs/BUILD.md; wijzig dist/ nooit handmatig.
- Test de basis met scripts/verify-starter.py en de echte browser via docs/BROWSERTESTS.md.
- Controleer de gevulde site met npm run audit:site volgens docs/OPLEVERCONTROLE.md.

WordPress/ACF beheert inhoud. Twig, SCSS en config/theme.php bepalen het ontwerp.
Interne Blanco-namespaces, vertaaltekstdomein en ACF-veldkeys zijn bewust behouden.
Er is geen database, klantinhoud, bureauprofiel of account uit de starter overgenomen.
''')


def validate_source_separation(site,source_site):
    if site.get('storage_fingerprint') and site['storage_fingerprint']==source_site.get('storage_fingerprint'):
        raise ValueError('De doelsite gebruikt dezelfde WordPress-tabellen als de Blanco-bron. Maak eerst een onafhankelijke installatie.')
    if site['url'].rstrip('/')==source_site['url'].rstrip('/'):
        raise ValueError('Bron en doel hebben hetzelfde websiteadres; stel eerst de juiste home-URL op de nieuwe site in.')


def executable(value):
    result=shutil.which(value)
    if not result:raise ValueError(f'Niet gevonden: {value}. Geef het juiste programma op via de bijbehorende optie.')
    return result


def run(command,cwd,env,quiet=False):
    result=subprocess.run([str(item) for item in command],cwd=cwd,env=env,text=True,capture_output=True)
    if result.returncode:
        raise RuntimeError(f'{Path(str(command[0])).name} mislukt:\n'+(result.stdout+'\n'+result.stderr)[-3500:])
    if not quiet:print('Gereed: '+' '.join(str(item) for item in command[:3]),flush=True)
    return result.stdout


def result_json(output):
    lines=[line for line in output.splitlines() if line.startswith('BLANCO_START_JSON:')]
    if not lines:raise RuntimeError('WP-CLI gaf geen bruikbaar startresultaat terug.')
    return json.loads(lines[-1].split(':',1)[1])


def call_codekit(command,cwd,env):
    """CodeKit can briefly reject calls while its project index is refreshed."""
    deadline=time.monotonic()+75
    while True:
        remaining=deadline-time.monotonic()
        if remaining<=0:raise RuntimeError('CodeKit bleef bezig met indexeren; probeer de bouwstap later opnieuw.')
        result=subprocess.run([str(item) for item in command],cwd=cwd,env=env,text=True,capture_output=True,timeout=remaining)
        try:data=json.loads(result.stdout.strip() or result.stderr.strip())
        except json.JSONDecodeError:raise RuntimeError('Onleesbaar CodeKit-antwoord: '+(result.stdout+result.stderr)[-1200:])
        if not data.get('ok') and data.get('error',{}).get('code')=='modelIsIndexing':
            time.sleep(.3);continue
        if result.returncode or not data.get('ok'):raise RuntimeError('CodeKit: '+str(data.get('error',result.stderr)))
        return data['result']


def project_notes(path,report):
    plugins='\n'.join('- '+name+': '+data['version'] for name,data in report['plugins'].items()) or '- Geen optionele plugins geselecteerd.'
    text=f'''# Project {report['name']}

Blanco-basis: {report['base_version']}. Lokale URL: {report['url']}. Thema: {report['slug']}.
Startstatus: **{report['status']}**. De machineleesbare overdracht staat in project-start.json.

## Pluginselectie

{plugins}

## Nog projectmatig inrichten en controleren

- Vul ONTWERP.md in volgens docs/FIGMA-STARTCHECK.md vóór maatwerkcomponenten bouwen. Koppel Figma aan bestaande tokens, containers, afstanden en beeldrollen/crops. De checklist maakt geen ontwerpkeuzes automatisch.
- Website-inhoud en het eigen bureau-/supportprofiel invullen. Menu’s en gewenste berichttypen inrichten.
- ACF Pro en Websitebeheer gebruiken met passende eigen pakketten/licenties; Font Awesome Pro-rechten controleren.
- Bij formulieren: Fluent Forms-configuratie, formulierinhoud, validatie, spam/toestemming en echte mailaflevering controleren. Het script importeert geen projectformulier. Fluent Forms kan eigen voorbeeldformulieren aanmaken; controleer of vervang die vóór gebruik.
- Bij meertaligheid: talen, standaardtaal, URL-opzet, taalmenu’s, vertalingen, centrale inhoud en eventuele formulieren per taal inrichten en controleren. Polylang-installatie is geen afgeronde meertalige integratie.
- De lokale site blijft bij activering noindex; productie-indexeerbaarheid pas bewust bij oplevering instellen.
- Automatische basis- en browsertests uitvoeren volgens docs/QA.md en docs/BROWSERTESTS.md. Voer daarna npm run audit:site uit volgens docs/OPLEVERCONTROLE.md met de echte pagina’s en beelden. Het nieuwe ontwerp, plugins en hosting apart controleren.

Het startscript verwijdert geen bestaande WordPress-inhoud. Een aanwezige homepage en primaire menutoewijzing blijven behouden. De standaard WordPress-berichten blijven verborgen door de themabasis.
'''
    (path/'PROJECT.md').write_text(text)
    (path/'project-start.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')


def parser():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--wp-path',required=True,type=Path,help='Bestaande nieuwe lokale WordPress-installatie')
    p.add_argument('--slug',required=True,help='Nieuwe themamap/pakketnaam')
    p.add_argument('--name',required=True,help='Zichtbare themanaam')
    p.add_argument('--url',help='Optionele controle: moet overeenkomen met de WordPress-home-URL')
    p.add_argument('--forms',action='store_true',help='Installeer/activeer Fluent Forms en schakel de formuliermodule in')
    p.add_argument('--multilingual',action='store_true',help='Installeer/activeer Polylang; talen achteraf projectmatig instellen')
    p.add_argument('--activate',action='store_true',help='Activeer het thema en richt een lege homepage/basismenu in waar die nog ontbreken')
    p.add_argument('--acf-zip',type=Path,help='Eigen lokaal ACF Pro-installatiepakket, alleen wanneer nog niet geïnstalleerd')
    p.add_argument('--websitebeheer-zip',type=Path,help='Eigen officieel Websitebeheer-releasepakket')
    p.add_argument('--dry-run',action='store_true',help='Alleen preflight en plan; niets schrijven/installeren/activeren')
    p.add_argument('--php',default='php');p.add_argument('--wp-cli',default='wp')
    p.add_argument('--composer',default='composer');p.add_argument('--npm',default='npm');p.add_argument('--node',default='node')
    default_codekit=shutil.which('codekit') or str(Path.home()/'Library/Application Support/com.incident57.CodeKit3/bin/codekit')
    p.add_argument('--codekit',default=default_codekit)
    return p


def main(argv=None):
    args=parser().parse_args(argv);validate_identity(args.slug,args.name)
    if json.loads((ROOT/'package.json').read_text()).get('name')!='blanco':
        raise ValueError('Start nieuwe sites vanuit de schone Blanco-bron, niet vanuit een klantthema.')
    wp_path=args.wp_path.resolve()
    if not (wp_path/'wp-load.php').is_file():raise ValueError('--wp-path bevat geen WordPress-installatie.')
    php=executable(args.php);wp_cli=executable(args.wp_cli)
    env=os.environ.copy()
    wp=[php,wp_cli,'--path='+str(wp_path)]
    site=result_json(run(wp+['--skip-themes','eval-file',ROOT/'scripts/start-site/inspect.php'],ROOT,env,True))
    if site['multisite']:raise ValueError('Dit startscript ondersteunt uitsluitend een zelfstandige WordPress-installatie.')
    if Path(site['wp_path']).resolve()!=wp_path:raise ValueError('De geopende WordPress-installatie wijkt af van --wp-path.')
    source_wp=ROOT.parents[2]
    if (source_wp/'wp-load.php').is_file() and source_wp.resolve()==wp_path:
        raise ValueError('Kies een nieuwe WordPress-installatie; de Blanco-bronsite blijft ongewijzigd.')
    url=local_url(site['url'])
    if (source_wp/'wp-load.php').is_file():
        original=result_json(run([php,wp_cli,'--path='+str(source_wp),'--skip-themes','eval-file',ROOT/'scripts/start-site/inspect.php'],ROOT,env,True))
        validate_source_separation(site,original)
    if args.url and args.url.rstrip('/')!=url.rstrip('/'):raise ValueError('--url komt niet overeen met WordPress home.')
    themes=Path(site['themes_dir']).resolve();destination=themes/args.slug
    if not themes.is_dir():raise ValueError('De WordPress-themamap ontbreekt.')
    if destination.exists() or destination.is_symlink():raise ValueError('De doelmap bestaat al; er worden nooit bestaande thema’s overschreven.')
    if destination==ROOT or destination.is_relative_to(ROOT) or ROOT.is_relative_to(destination):raise ValueError('Bron en doel mogen niet overlappen.')
    plugins=site['plugins'];selected={}
    if args.forms:selected['fluentform']='fluentform'
    if args.multilingual:
        if any(plugins.get(slug,{}).get('active') for slug in ['sitepress-multilingual-cms','translatepress-multilingual','weglot']):
            raise ValueError('De site heeft al een andere actieve vertaalplugin. Kies de vertaalopzet eerst bewust.')
        selected['polylang-pro' if plugins.get('polylang-pro',{}).get('active') else 'polylang']='polylang'
    for slug,package in [('advanced-custom-fields-pro',args.acf_zip),('websitebeheer',args.websitebeheer_zip)]:
        if package and (not package.is_file() or package.suffix.lower()!='.zip'):raise ValueError(f'Geen lokaal zipbestand: {package}')
        if args.activate or package:
            if slug not in plugins and not package:raise ValueError(f'{slug} ontbreekt. Installeer de plugin op de nieuwe site of geef het eigen zip-pakket mee.')
            selected[slug]=str(package.resolve()) if package and slug not in plugins else slug
    version=json.loads((ROOT/'package.json').read_text())['version']
    print(json.dumps({'doel':str(destination),'naam':args.name,'url':url,'basis':version,'plugins':list(selected),'activeren':args.activate,'bouw':'Composer + npm ci + 12 CodeKit-entrypoints'},ensure_ascii=False,indent=2),flush=True)
    if args.dry_run:return 0
    composer=executable(args.composer);npm=executable(args.npm);node=executable(args.node);codekit=executable(args.codekit)
    node_version=run([node,'--version'],ROOT,env,True).strip()
    if int(node_version.lstrip('v').split('.')[0])<22:raise ValueError('Gebruik Node.js 22 of nieuwer, bijvoorbeeld via --node.')
    env['PATH']=str(Path(node).parent)+os.pathsep+env.get('PATH','')
    run([codekit,'--help'],ROOT,env,True)
    report={'name':args.name,'slug':args.slug,'url':url,'base_version':version,'status':'voorbereiden','plugins':{},'activated':False,'design_brief':'ONTWERP.md'}
    # A staging directory is private to this run. Existing project folders are never merged.
    with tempfile.TemporaryDirectory(prefix='.blanco-start-',dir=themes) as staging:
        staged=Path(staging)/args.slug;copy_clean(ROOT,staged)
        customize(staged,args.slug,args.name,args.forms,url,version)
        for required in ['functions.php','src/Theme.php','views/base.twig','acf-json/group_blanco_sections.json']:
            if not (staged/required).is_file():raise RuntimeError('De themakopie mist een vereist bronbestand: '+required)
        run([php,composer,'install','--no-dev','--prefer-dist','--no-interaction','--no-progress'],staged,env)
        run([npm,'ci','--ignore-scripts','--no-audit','--no-fund'],staged,env)
        destination.mkdir(exist_ok=False)
        project_notes(destination,report)
        for item in staged.iterdir():item.rename(destination/item.name)
    try:
        call_codekit([codekit,'add',destination],destination,env)
        settings=call_codekit([codekit,'settings'],destination,env)
        if settings['project']['buildFolderActive']:raise RuntimeError('CodeKit heeft onverwacht een actieve buildmap; controleer het nieuwe project.')
        call_codekit([codekit,'settings','set','externalServerAddress='+url,'alwaysUseExternalServer=true','--path',destination],destination,env)
        call_codekit([codekit,'rename',destination,'--name',args.name],destination,env)
        call_codekit([codekit,'refresh',destination],destination,env)
        build=call_codekit([codekit,'process',*ENTRYPOINTS,'--timeout','60'],destination,env)
        built=set(build.get('compiledPaths',[]))
        if build.get('errorCount') or build.get('timedOut') or not all(str(destination/path) in built for path in ENTRYPOINTS):
            raise RuntimeError('De twaalf CodeKit-entrypoints zijn niet allemaal succesvol gebouwd.')
        print('Gereed: alle twaalf CodeKit-entrypoints gebouwd.',flush=True)
        report['build']={'entrypoints':12,'errors':0,'warnings':build.get('warningCount',0)}
        for slug,source in selected.items():
            print('Plugin voorbereiden: '+slug,flush=True)
            if slug not in plugins:run(wp+['--skip-themes','plugin','install',source],destination,env)
            if not plugins.get(slug,{}).get('active'):run(wp+['--skip-themes','plugin','activate',slug],destination,env)
            report['plugins'][slug]={}
        installed=result_json(run(wp+['--skip-themes','eval-file',ROOT/'scripts/start-site/inspect.php'],destination,env,True))['plugins']
        for slug in selected:report['plugins'][slug]={'version':installed[slug]['version']}
        if args.activate:
            run(wp+['theme','activate',args.slug],destination,env)
            env['BLANCO_START_PROJECT']=json.dumps({'slug':args.slug,'name':args.name,'theme_path':str(destination)})
            report['wordpress']=result_json(run(wp+['eval-file',destination/'scripts/start-site/initialize.php'],destination,env,True))
            report['activated']=True
        report['status']='gereed' if args.activate else 'thema voorbereid; activering nog niet uitgevoerd'
        project_notes(destination,report)
    except Exception as error:
        try:
            actual=result_json(run(wp+['--skip-themes','eval-file',ROOT/'scripts/start-site/inspect.php'],destination,env,True))
            report['activated']=actual['stylesheet']==args.slug
        except Exception:
            report['activated']=None
        report['status']='onvolledig; controleer de foutmelding en rond de resterende stappen handmatig af'
        project_notes(destination,report)
        raise RuntimeError(f'{error}\nDe nieuwe themamap is behouden: {destination}. Bron en bestaande inhoud zijn niet teruggedraaid of verwijderd.') from error
    print(f'Gereed: {destination}\nLees PROJECT.md en ONTWERP.md voor de resterende project- en ontwerpinrichting.',flush=True)
    return 0


if __name__=='__main__':
    try:sys.exit(main())
    except (ValueError,OSError,RuntimeError,subprocess.SubprocessError) as error:
        print(str(error),file=sys.stderr);sys.exit(1)
