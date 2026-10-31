# Een nieuwe website starten vanuit Blanco

Vanaf Blanco 1.10.0 maakt `scripts/start-site.py` een zelfstandig klantthema in een bestaande **nieuwe lokale WordPress-installatie**. Maak de site eerst aan in MAMP Pro en installeer WordPress. Voer dit script altijd vanuit de schone Blanco-bron uit; een al aangepaste klantkopie is geen nieuwe starterbron.

## Voorbereiden zonder activeren

```sh
python3 scripts/start-site.py \
  --wp-path "/pad/naar/nieuwe-wordpress" \
  --slug klantnaam \
  --name "Klantnaam" \
  --dry-run
```

Dit leest de doelsite, controleert de lokale URL en toont het plan. Er worden geen bestanden, plugins of instellingen gewijzigd. Laat daarna `--dry-run` weg om het thema werkelijk voor te bereiden. De slug bepaalt de nieuwe themamap en npm-pakketnaam; de naam verschijnt in WordPress en CodeKit.

De echte uitvoering installeert PHP-afhankelijkheden vanuit composer.lock, voert npm ci uit, voegt het nieuwe thema aan CodeKit toe, stelt de werkelijke site-URL in en bouwt alle twaalf entrypoints. Het thema wordt standaard **nog niet geactiveerd**. De nieuwe map bevat een verse ONTWERP.md voor de Figma-startcheck, plus PROJECT.md en project-start.json met de uitgevoerde stappen en resterende inrichting.

## Plugins kiezen

Gebruikersafspraak van 31 oktober 2026: bij nieuwe sites met formulieren mag **Fluent Forms** worden geïnstalleerd; bij meertaligheid mag **Polylang** worden geïnstalleerd. Deze toestemming geldt voor de betreffende nieuwe website, niet als opdracht om iedere bestaande site of Blanco zelf met deze plugins uit te breiden.

- `--forms` installeert/activeert de gratis WordPress.org-plugin `fluentform` en zet Blanco’s bestaande forms-module aan. Het script importeert geen projectformulier of ontvangerinstellingen en richt geen mailverbinding in. Fluent Forms kan bij activering zelf voorbeeldformulieren aanmaken; die blijven behouden voor bewuste inrichting of opschoning.
- `--multilingual` installeert/activeert de gratis WordPress.org-plugin `polylang`. Een reeds actieve Polylang Pro wordt hergebruikt. Een bekende andere actieve vertaalplugin blokkeert deze keuze; het script schakelt niets uit.
- Reeds geïnstalleerde plugins worden hergebruikt en zo nodig geactiveerd, zonder ze te overschrijven of automatisch te upgraden.
- Pro-addons worden niet gekocht of gedownload. ACF Pro en Websitebeheer komen uit eigen, passende installatie-/releasepakketten of moeten al op de doelsite staan.

Voorbeeld voor een nieuwe meertalige site met formulieren:

```sh
python3 scripts/start-site.py \
  --wp-path "/pad/naar/nieuwe-wordpress" \
  --slug klantnaam \
  --name "Klantnaam" \
  --forms --multilingual
```

## Ook activeren en de WordPress-basis inrichten

Met `--activate` moet ACF Pro én Websitebeheer op de nieuwe installatie beschikbaar zijn. Ze worden zo nodig geactiveerd. Ontbrekende plugins kun je meegeven als lokale zipbestanden; het script kopieert geen plugins of licentiegegevens uit de Blanco-demo.

```sh
python3 scripts/start-site.py \
  --wp-path "/pad/naar/nieuwe-wordpress" \
  --slug klantnaam \
  --name "Klantnaam" \
  --acf-zip "/pad/naar/advanced-custom-fields-pro.zip" \
  --websitebeheer-zip "/pad/naar/websitebeheer.zip" \
  --forms --multilingual --activate
```

Wanneer deze plugins al geïnstalleerd zijn, laat je de zipopties weg. Het script activeert het nieuwe thema, stelt de sitenaam in, zet de lokale site op noindex en sluit standaardreacties/pings. Als er nog geen geldige gepubliceerde statische homepage is, maakt het een lege Home-pagina en stelt die in. Als er nog geen primair menu is toegewezen, maakt het een basismenu met Home. Bestaande homepagekeuzes, menutoewijzingen en inhoud worden niet verwijderd of overschreven.

De standaard WordPress-berichten blijven door het thema verborgen. Eventuele standaardposts en bestaande reacties worden niet door de starter verwijderd; inhoud opschonen is een afzonderlijke opdracht. Er worden geen demo’s, voorbeeldstroken, verzonnen bedrijfsgegevens, bureauprofielen of accounts geïmporteerd.

## Programma’s en paden

Nodig: Python 3.9+, een passende PHP-versie, WP-CLI, Composer, Node.js 22+ met npm en CodeKit met CLI. CodeKit gebruikt de bestaande bronconfiguratie; geen gegenereerde assets worden handmatig aangepast. De twaalf bronbestanden worden expliciet gebouwd en gecontroleerd. Als CodeKit tijdelijk zijn index bijwerkt, wacht het script begrensd; echte bouwfouten worden niet verborgen of eindeloos herhaald.

Als de programma’s niet correct op PATH staan, geef je ze mee:

```sh
python3 scripts/start-site.py \
  --wp-path "/pad/naar/nieuwe-wordpress" --slug klantnaam --name "Klantnaam" \
  --php "/Applications/MAMP/bin/php/php8.3.0/bin/php" \
  --wp-cli "/usr/local/bin/wp" \
  --node "/pad/naar/node-24/bin/node"
```

Verder beschikbaar: `--composer`, `--npm`, `--codekit` en `--url`. De laatste is een extra controle: het adres moet exact overeenkomen met de WordPress-home-URL. Node wordt voor npm via de gekozen Node-map op PATH gezet. Composer en WP-CLI worden uitgevoerd met de gekozen PHP-versie.

## Bescherming en schone kopie

Het script weigert de Blanco-bronsite als doel, een doelsite met dezelfde tabellen of hetzelfde websiteadres als de bron, multisite, niet-lokale adressen, hostnamen die niet naar loopback verwijzen, overlappende bron/doelmappen en iedere reeds bestaande doelmap. Er is geen force-optie.

Een vaste bronlijst neemt de thema-implementatie, schemas, tests, gereedschap en licentieteksten mee. Geen Git-map, node_modules, vendor, dist, build, output, uploads, mu-plugins, database, accounts, omgevingsbestanden of oude projectoverdracht. Afhankelijkheden en dist worden opnieuw opgebouwd. Symlinks naar andere bestanden worden geweigerd. WordPress-naam en npm-identiteit worden gericht aangepast; ACF-veldkeys, PHP-namespaces en het interne vertaaltekstdomein blijven behouden.

De nieuwe README, projectoverdracht en CodeKit-server verwijzen naar het nieuwe project. De oudere audit- en herkomstdocumenten blijven historische informatie over de Blanco-basis, geen klantgegevens of actuele projectspecifieke opdrachten.

Er worden geen WordPress-installatie, database, beheeraccount of MAMP-host aangemaakt door het startscript zelf. Het script maakt ook geen Codex-project aan: open de nieuwe themamap in Codex; de meegeleverde AGENTS.md en PROJECT.md bevatten de overdracht.

## Als een stap mislukt

Preflight stopt vóór kopiëren bij ongeldige keuzes. Mislukte dependency-installatie ruimt de eigen tijdelijke kopie op. Na het aanmaken van de definitieve nieuwe themamap blijven die map, eventueel geïnstalleerde plugins en reeds uitgevoerde WordPress-stappen behouden. De projectoverdracht meldt dan **onvolledig**; de opdracht eindigt met een foutstatus.

Er volgt geen destructieve terugdraaiing van WordPress of plugins en geen blinde herhaling over een bestaande themamap. Lees de concrete fout, herstel de betreffende dependency/build/pluginstap en voltooi bewust. PROJECT.md en de commandolog zijn de overdracht. Bij een harde processtop kan die overdracht nog ontbreken; controleer dan de nieuwe map en de laatst uitgevoerde stap voordat je verdergaat.

## Daarna per project

Richt talen, standaardtaal, URL-structuur, taalmenu’s, vertalingen en formulieren in. De basis heeft één centraal Website-inhoud-document; een meertalige site vraagt een bewuste vertaalaanpak daarvoor. Polylang installeren levert geen automatische vertaling van ACF-stroken, centrale inhoud, systeemteksten of Fluent Forms-formulieren op.

Controleer formulieropmaak, validatie, spam/toestemming en werkelijke aflevering. Kies beeldrollen/crops en bouw het Figma-ontwerp. Doorloop START-NIEUWE-SITE.md, QA.md en BROWSERTESTS.md. De starterscript-tests staan in tests/test_start_site.py en draaien mee in scripts/verify-starter.py.

Officiële bronnen: [Fluent Forms](https://wordpress.org/plugins/fluentform/), [Polylang](https://wordpress.org/plugins/polylang/) en [WP-CLI plugin install](https://developer.wordpress.org/cli/commands/plugin/install/).


## Uitgevoerd op 31 oktober 2026

De volledige opdracht is uitgevoerd op een aparte lokale WordPress-installatie met eigen geïsoleerde tabellen, zonder kopie van de Blanco-database. Het thema is hernoemd, Composer en npm zijn opnieuw geïnstalleerd, alle twaalf CodeKit-entrypoints zijn gebouwd, en Fluent Forms 6.2.16, Polylang 3.9.1, ACF Pro 6.8.10 en Websitebeheer 1.1.2 zijn actief gecontroleerd. Er zijn een lege gepubliceerde homepage, één Home-menulink en noindex ingesteld. De nieuwe voorkant gaf HTTP 200 met de nieuwe sitenaam. De normale Sass-deprecaties bleven waarschuwingen, geen bouwfouten.

De dry-run maakte geen doelmap aan; bronsite en bestaande doelmap werden geweigerd. De negen kopieer-/configuratie-/beschermingstests slagen. De basiscontrole op Blanco slaagt met 72 checks; ook alle suites in de gegenereerde klantkopie slaagden. Fluent Forms maakte twee eigen voorbeeldformulieren aan; die zijn geen geïmporteerde klantformulieren en zijn niet functioneel ingericht of op aflevering getest. Talen en vertalingen zijn niet automatisch ingericht. De tijdelijke site, haar testtabellen en het tijdelijke CodeKit-project zijn na controle opgeruimd.


## Figma-startcheck vanaf 1.11.0

Iedere nieuwe themakopie krijgt automatisch een eigen ONTWERP.md met projectnaam, slug, lokale URL en basisversie. De ontwerpkeuzes blijven open. Vul dit bestand in volgens FIGMA-STARTCHECK.md vóór het bouwen van maatwerkcomponenten. Het lege sjabloon in docs/templates/ blijft ongewijzigd; een ingevulde ONTWERP.md uit de bronsite wordt nooit meegenomen. Het bijwerken van PROJECT.md wist het ontwerpdocument niet.


## Technische controle vanaf 1.12.0

De nieuwe themakopie bevat ook `npm run audit:site`. Vul eerst de eigen inhoud en URL’s en voer de controle uit volgens OPLEVERCONTROLE.md. Het startscript neemt geen oud rapport mee en start geen crawl van een nog oningerichte website.
