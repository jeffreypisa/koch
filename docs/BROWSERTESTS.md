# Automatische browsercontroles

Vanaf Blanco 1.9.0 draaien de basisinteracties ook in een echte browser. Dit vult de PHP-/Node-regressies aan. De tests klikken op de werkelijke, via WordPress en Twig gerenderde interface en gebruiken de gebouwde bestanden uit dist/. Ze bouwen die bestanden niet zelf.

## Eenmalig instellen

Gebruik Node.js 22 of nieuwer, `npm ci`, een draaiende lokale WordPress-site met dit thema en ACF Pro, en WP-CLI met dezelfde PHP-versie als de site. Standaard gebruikt Playwright een eigen, tijdelijk headless Chrome-profiel; de bestaande Chrome-login of tabbladen worden niet gebruikt. Google Chrome moet geïnstalleerd zijn. Voor gebundeld Chromium: voer `npx playwright install chromium` uit en kies `BLANCO_TEST_CHANNEL=chromium`.

Stel in je terminal de installatiepaden in. Vervang deze voorbeeldpaden door je eigen project:

```sh
export BLANCO_TEST_WP_PATH="/pad/naar/wordpress"
export BLANCO_TEST_PHP="/pad/naar/php"
export BLANCO_TEST_WP_CLI="/pad/naar/wp"
npm run test:browser
```

Op de huidige MAMP-installatie is PHP `/Applications/MAMP/bin/php/php8.3.0/bin/php` en WP-CLI `/usr/local/bin/wp`. De huidige shell heeft ook een oude Node-versie; kies de geïnstalleerde Node 24 via je versiebeheer voordat je de tests start. Deze machinepaden horen niet in de herbruikbare configuratie.

Het siteadres wordt uit de gekozen WordPress-installatie gelezen. Alleen localhost en namen op .tst/.test/.local zijn toegestaan én alle gevonden IP-adressen moeten loopback zijn. De actieve themamap moet exact overeenkomen met de map waarin je de tests uitvoert. Een optionele `BLANCO_TEST_URL` mag geen andere oorsprong aanwijzen. De tests mogen geen productie- of gedeelde stagingdatabase gebruiken.

## Wat wordt gecontroleerd

Dezelfde scenario’s draaien op 1440 × 1000 en op 390 × 844 met touch-emulatie:

- Mega-dropdown en gewone dropdown: klikken, toetsenbord openen, focus op de eerste link, Escape, focusherstel en desktop-hover openen/sluiten.
- Takeover: openen, focus rond laten lopen binnen header en menu, Escape en focusherstel.
- Mobiele submenu’s: openen, naar een submenu, terug en sluiten.
- Static/fixed/reveal: werkelijk scrollen, inclusief het eigen mobiele revealgedrag. Daarna footeronderkant en horizontale overloop op een lege pagina.
- De mobiele menuknop onder een ingelogde WordPress-balk: hit-test en werkelijk openen/sluiten. Het desktop-exemplaar van deze specifiek mobiele proef wordt bewust overgeslagen.
- Slider: onbruikbare begin-/eindpijl verborgen, laatste kaart bereikbaar, desktop-pijlen of mobiele dots, geen bruikbare bediening bij één kaart en geen horizontale overloop.
- PhotoSwipe: openen, volgende afbeelding via pijl of mobiele thumbnail, laatste thumbnail, teller, desktopzoom, toetsenbord, Escape en focusherstel.
- Echte AJAX: bijladen zonder dubbele kaarten, uitsluiten van privé-/wachtwoordinhoud, filteren, mobiele filteruitklapper, URL behouden na herladen, laatste batch en een lege zoek/filtercombinatie.
- Iedere pagina heeft status 200 en één H1; onopgevangen JavaScript-fouten laten een test mislukken.

Dit is geen fysieke touchscreenproef, volledige toegankelijkheidscertificering of Safari-/Firefox-test. Beeldcompositie, lettertypes, kleuren, formulieren, externe plugins en hosting blijven projectcontroles. Een anders ontworpen interface of gewijzigd ACF-schema vraagt bewust aangepaste browserfixtures en verwachtingen.

## Tijdelijke inhoud en opruimen

Global setup maakt een uniek menu, drie pagina’s, drie synthetische afbeeldingen, vijf openbare en twee afgeschermde testitems, twee termen en één tijdelijke abonnee voor de beheersbalkproef. Geen bestaande klantbeelden, accounts, menu’s of pagina’s worden gewijzigd. ACF-inhoud wordt via de bestaande veldkeys opgeslagen.

Een tijdelijke mu-plugin koppelt uitsluitend aanvragen met een willekeurige testsleutel aan de fixtures. Menutoewijzingen, de testheaderkeuze en het testarchief gelden alleen voor die aanvragen. De bridge wordt niet vanuit het thema geladen, verloopt voor webaanvragen na twee uur en wordt na de test verwijderd. Er worden geen rewrite-regels of permanente instellingen aangepast. Mail is voor testaanvragen geblokkeerd.

De aangemaakte IDs en sleutel staan met beperkte bestandsrechten in de tijdelijke systeemmap, buiten de website. Voer deze suite en andere WordPress-integratietests na elkaar uit; die andere tests kunnen tijdelijk centrale inhoud wijzigen. De tests draaien met één worker en weigeren een tweede gelijktijdige fixture-run vanuit dezelfde themamap. Opruimen gebeurt ook wanneer een test faalt. Een harde processtop of machinecrash kan automatische opruiming verhinderen. Voer dan vanuit dezelfde themamap uit:

```sh
npm run test:browser:cleanup
```

Dat commando gebruikt de opgeslagen installatiepaden en verwijdert alleen de voor die run geregistreerde objecten en de eigen bridge. Verwijder het tijdelijke statusbestand niet handmatig vóór het opruimen; het bevat de IDs die daarvoor nodig zijn. Bij een gewijzigde bridge of mislukte opruiming blijft de administratie behouden en volgt een foutmelding.

## Rapport en gericht herhalen

```sh
npm run test:browser:report
npm run test:browser -- --project=mobile
npm run test:browser -- --grep "AJAX"
```

Playwright bewaart het HTML-rapport, screenshots en traces per project in de tijdelijke systeemmap `blanco-browser-<projectcode>`. Open het rapport met `npm run test:browser:report`. Voeg in ieder Nova-publicatieprofiel `output/**` en `.playwright-cli/**` toe aan **Ignored Files** voor oudere testuitvoer en lokaal opgeslagen auditrapporten.

Bij een All-in-One WP Migration-export met dit thema actief worden `output/`, `.playwright-cli/` en `.nova/` van dit thema uitgesloten. De gebouwde sitebestanden in `dist/` gaan mee. Een groene browsercheck heeft geen automatische retries.

De browsercheck is bewust een afzonderlijke opdracht naast scripts/verify-starter.py. De bestaande GitHub-workflow draait de Node-regressies en Python-startscripttests; deze WordPress-browsercontroles draaien lokaal en vragen voor CI een eigen, bereikbare testinstallatie met ACF Pro. Een GitHub-run van alleen de bestaande Node-tests bewijst geen geslaagde browsercheck.

## Resultaat 31 oktober 2026

Uitgevoerd op lokaal Blanco: 19 geslaagd, één bewust niet-toepasselijke desktopcontrole overgeslagen. De takeover-focuscontrole is aanvullend zes keer geslaagd. De bestaande PHP-/Node-/syntax-/releasecontrole heeft 69 checks zonder fouten. De onjuiste doelsitecontrole is vóór fixturecreatie geweigerd. Zie ook de release-overdracht. De eerdere audit van 1.8.0 blijft een historisch verslag van de toenmalige handmatige browsercontrole; deze testset vervangt dat verslag niet.

## Video-popup vanaf 1.13.0

De tijdelijke componentenpagina bevat ook een YouTube- en Vimeo-strook; alleen de afgeschermde testaanvraag zet video aan. De suite controleert geen playeraanvraag vóór openen, één actief iframe, 16:9, referrer policy, eigen poster/geen poster, Escape, sluitknop, heropenen, focusherstel en de gewone link zonder JavaScript. Providerframes worden in de browserrun nagebootst; werkelijke externe videoweergave is een afzonderlijke projectcontrole. Er worden geen extra permanente pagina’s of module-instellingen opgeslagen.

## Behoud van echte menutoewijzingen — 1.13.1

De menufilter van de tijdelijke bridge geldt uitsluitend voor webaanvragen met de testsleutel. CLI-setup en opruiming moeten de werkelijk opgeslagen menulocaties zien: WordPress schrijft die terug wanneer een menu wordt verwijderd. Een CLI-filter kon daardoor eerder de echte hoofd-/footertoewijzing wissen. De cleanup vergelijkt daarom ook de ongefilterde opgeslagen locaties vóór en na het verwijderen van het tijdelijke menu en meldt iedere onverwachte wijziging. Er wordt geen oude snapshot over tussentijdse gebruikerswijzigingen teruggezet.
