# Koch Notarissen — uitgevoerde controle

31 oktober 2026, thema 1.14.0, zelfstandige WordPress-site https://koch.tst:8890/.

## Geslaagd

- 75 syntax-, Node-, PHP-/WordPress-integratie- en releasechecks; geen mislukte checks. Gebruikt scripts/verify-starter.py. Eigen teksten worden in de lege-resultaat-/404-tests daadwerkelijk gecontroleerd; de croptest decodeert PNG en WebP en blijft de echte kleurpixels controleren.
- 23 browsercontroles geslaagd, één bewust overgeslagen desktop-exemplaar van de mobiele beheerbalktest. Desktop 1440×1000 en mobiel 390×844; mega-dropdown, gewone dropdown, takeover, toetsenbord/focus/Escape, mobiele submenu’s, static/fixed/reveal, lege pagina/footer, ingelogde menuknop, slidergrenzen, PhotoSwipe, AJAX/URL/privacyscope en video-popupgedrag. Tijdelijke fixtures opgeruimd. Rapport: output/playwright/report/index.html.
- Technische paginascan: 37 unieke URL’s, 74 desktop-/mobielweergaven, 37 gecontroleerde interne links en 356 beeldverwijzingen. 0 fouten en 0 aandachtspunten; geen bereikte scanlimieten. Rapport: output/delivery-audit-mamp/index.html.
- Werkelijke homepage en Onroerend goed visueel bekeken op desktop en mobiel, inclusief geladen beelden. Vier rechtsgebiedkleuren en overerving naar Woning kopen gecontroleerd in berekende CSS. Eén H1 en geen horizontale overloop op de gecontroleerde eigen pagina’s. Mobiele footer hersteld door Bootstrap-gutters correct aan te sluiten; bovenbalk gebruikt de bestaande headerhoogtemeting.
- Login HTTP 200, anoniem beheer HTTP 302 naar login, niet-bestaande URL HTTP 404, lege zoekopdracht met onvindbare term HTTP 200 en eigen melding.
- Eigen Fluent Forms-formulier weigert lege verplichte velden. Ingevulde testaanvraag gaf de zichtbare succesmelding én één opgeslagen inzending; uitsluitend die testinzending is daarna via de gescopeerde plugin-API opgeruimd. Nul overgebleven testinzendingen. Uitgaande mail lokaal geblokkeerd; geen echte aflevering getest.
- Alle twaalf CodeKit-entrypoints gebouwd, nul bouwfouten. Latere SCSS-afwerkingen gericht opnieuw gebouwd. Bekende Sass-deprecaties blijven waarschuwingen. Project na bulkwijzigingen weer ingeschakeld.
- Releasecontrole: python3 scripts/theme-release.py --check --base 92dfefa geslaagd; git diff --check schoon.

## Opmerkingen en grenzen

De eerste paginascan liep samen met tijdelijke browserfixtures en vond zes 404’s op inmiddels opgeruimde fixturepagina’s. Het definitieve rapport hierboven is gemaakt nadat de suites klaar waren. Logo-/SVG-afmetingen en te zware beeldvarianten zijn werkelijk hersteld; geen verhoogd beeldbudget om waarschuwingen te onderdrukken. Oorspronkelijke uploads blijven bestaan.

De scan onderzoekt geen echte e-mailaflevering, productiehosting, externe diensten of volledige toegankelijkheid. Geen fysieke touchscreenproef of afzonderlijke Safari-/Firefox-ronde. Mobiele frames en enkele definitieve teksten/teamgegevens ontbreken in de aangeleverde Figma-inhoud; de site bevat daar bewust conceptinhoud. Dossierlink, juridische documenten, definitieve content, pluginrechten/licenties en productie-mailinrichting blijven projectmatige opleverpunten. De vaste MAMP-host koch.tst is actief, inclusief HTTPS, nette binnenpagina-routes en CodeKit-koppeling. De tijdelijke ontwikkelserver op poort 8893 is gestopt. Home en binnenpagina geven HTTP 200; Blanco bleef HTTP 200 geven. De 23 browsercontroles en de volledige paginascan zijn opnieuw op het vaste MAMP-adres uitgevoerd.

## Opnames

- output/koch-home-desktop.png en output/koch-home-full.png
- output/koch-home-mobile.png
- output/koch-onroerend-desktop.png en output/koch-onroerend-mobile.png

Rapporten/opnames blijven onder output/ en horen niet in productie.

## Aanvulling rechtsgebiedenmenu — 1.14.1

De Figma-menuvarianten 95:11677, 95:11676, 95:11675, 95:11674 en 95:11673 zijn afzonderlijk bekeken. Het eigen schermvullende Koch-menu vervangt de eerdere dropdown. Desktop (1440×1000) en mobiel (390×844) visueel bekeken: neutrale foto, vier iconen/tegels, actieve kleur, onderwerpkeuze en vaste sluitknop; geen horizontale documentoverloop. Opnames: output/koch-takeover-default.png, output/koch-takeover-onroerend.png en output/koch-takeover-mobile.png.

CodeKit bouwde main.scss en main.js zonder fouten; de bestaande Sass-waarschuwingen blijven bekend. scripts/verify-starter.py: 76 checks/suites, nul fouten. Releasecontrole tegen 5ce64e3 en git diff --check geslaagd. Pakket-/lockfileversie gelijkgetrokken; geen afhankelijkheden gewijzigd. Echte hover activeert familierecht; zonder JavaScript navigeert de headerlink naar /rechtsgebieden/. Login 200, beheer verwijst naar login, ontbrekende pagina 404, lege zoekresultaten en rechtsgebiedenpagina 200.

De eerste extra menutest gebruikte onbedoeld de tijdelijke startermenukop in plaats van het echte Koch-menu en is daarom gecorrigeerd naar een eigen browsercontext zonder fixtureheaders. De bestaande 23 regressies slaagden ook in die eerste run. Er is geen volledige paginascan herhaald voor deze gerichte menuwijziging. De eerder gerapporteerde site-audit en productiebeperkingen blijven van toepassing.

Definitieve browserrun: 25 geslaagd, één bewust overgeslagen desktop-exemplaar van de mobiele beheerbalktest. De twee nieuwe Koch-scenario's controleren alle vier kleuren en echte onderwerp-URL's, één zichtbaar detailpaneel, pijltjestoetsen, Escape, sluitknop, focusherstel en herstelde hoofdinhoud. Alle bestaande menu-, header-, footer-, slider-, galerij-, AJAX- en videoregressies opnieuw geslaagd. Tijdelijke fixtures opgeruimd. Rapport: output/playwright/report/index.html.

## Aanvulling ronde strookvormen — 1.14.2

Homepage en Over ons bevatten de betrokken stroken. Beide werkelijk in de browser gecontroleerd op 390, 767, 768, 991, 992, 1280, 1440 en 1920px: zestien pagina-/breedtecombinaties. Alle zichtbare tekstbogen blijven verticaal binnen hun eigen strook; afstand tot de rechtertekst is op desktop minimaal circa 64px. Alle fototekstvlakken en hun inhoud blijven binnen de strook; geen horizontale documentoverloop. Visueel bekeken op 1440, 992 en 390px. Figma-bronnen 28:21522 en 175:6300 en de originele SVG-afmetingen gecontroleerd. Geen andere beeldinhoud vervangen.

CodeKit bouwde de SCSS zonder fouten; bestaande Sass-waarschuwingen blijven. 76 syntax-, Node-, PHP-/WordPress- en releasechecks geslaagd. Aanvullend in WordPress gecontroleerd dat een volledig lege koch_quote ondanks de decoratie niet rendert. Releasecontrole tegen a420651 en git diff --check geslaagd. Versie 1.14.2, pakketlock bijgewerkt zonder afhankelijkheidswijziging.

Bewijs onder output/: koch-circles-before.png, koch-circles-after.png, koch-circles-992.png, koch-circles-390.png, koch-banner-curve-after.png en koch-circles-responsive-check.log. Voor deze uitsluitend visuele strookcorrectie is geen nieuwe volledige paginascan of volledige interactieve browsersuite uitgevoerd. De eerdere menu-/slider-/galerij-/filtercontroles en productiebeperkingen blijven historisch vastgelegd; er is geen nieuwe volledige sitegoedkeuring.

## Aanvulling rechtsgebiedtabs en schermbrede stroken — 1.15.0

De vaste uitgelichte strook is vervangen door vier echte Bootstrap-tabs. De standaard geopende tab volgt het bestaande ACF-veld; label/invulhulp gesynchroniseerd, veldkey en waarden behouden. Per tab zijn eigen kleur, icoon, introductie, foto en echte openbare onderwerp-links gecontroleerd. De kop, CTA en links staan in de documentstroom; alleen de media-uitsnede is begrensd. Brede hero-, tab-, foto- en formulierstroken raken beide schermranden; inhoud en navigatie blijven binnen het raster.

Definitieve technische controle: 76 checks/suites geslaagd. CodeKit bouwde SCSS en JavaScript zonder fouten; bestaande Sass-waarschuwingen blijven. Releasecontrole tegen 51697db en git diff --check geslaagd. Versie 1.15.0 met gelijke pakket-/lockfileversie; geen afhankelijkheden toegevoegd.

Browserronde: 29 geslaagd, één bewust overgeslagen desktop-exemplaar van de mobiele beheerbalktest. Nieuwe regressies controleren de vier tabs, vier verschillende geladen foto's, kleuren, correcte onderwerp-URL's, volledig zichtbare inhoud, volle schermbreedte, geen horizontale overloop, Home/End/pijltjestoetsen en geen navigatie bij wisselen. Zonder JavaScript blijven alle vier vlakken leesbaar en werken ankerlinks. Desktop test daarnaast 1920, 1440, 992 en 768px; mobiel gebruikt 390px. Bestaande takeover/menu-/header-/footer-/slider-/galerij-/AJAX-/videocontroles opnieuw geslaagd. Tijdelijke fixtures opgeruimd.

Aanvullende visuele controle: alle vier toestanden op 390, 768, 992, 1440 en 1920px, inclusief geladen foto's. Alle vijf brede homepage-stroken op die maten van schermrand tot schermrand gemeten, zonder horizontale overloop. Opnames: output/koch-tabs-<breedte>-<rechtsgebied>.png; metingen: output/koch-tabs-visual-check.log. Browserrapport: output/playwright/report/index.html. Originele Figma-iconen en de nieuwe crop-/beeldrol via de bestaande helper gecontroleerd. Geen volledige site-audit herhaald; eerder vastgelegde productie-/mail-/licentiebeperkingen blijven van toepassing.

## Aanvulling animaties — 1.15.1

Takeover-opening, wisselen tussen kleurvlakken, gefaseerde detail-links, tabfoto/-inhoud, eenmalige strookentrees en rustige kaart-/knophover toegevoegd. Inhoud blijft in de documentstroom en zichtbaar zonder JavaScript; geen opgeslagen opacity-/transform-eindstyles. Animaties stoppen bij focus, verborgen document en live reduced-motion-wijziging. Snelle keuzes vervangen lopende animaties.

76 technische checks/suites geslaagd. CodeKit bouwde de bronnen zonder fouten; de nieuwe module loopt via main.js, geen los minified bronbestand. Geen nieuwe afhankelijkheden. Releasecontrole tegen 546713d en git diff --check geslaagd; pakket-/lockfileversie 1.15.1.

31 browserchecks geslaagd, één bewust overgeslagen desktopvariant van de mobiele beheerbalktest. Nieuwe desktop-/mobielregressies controleren actieve animaties bij openen, snelle opeenvolgende kleurkeuzes, direct stoppen bij live reduced motion, bereikbare actieve inhoud, Escape/focusherstel, tabs zonder animatie bij reduced motion, opnieuw toegestane beweging en eindige/aflopende animaties. Alle bestaande tab-, menu-, header-, footer-, slider-, galerij-, AJAX- en videoregressies opnieuw geslaagd, inclusief werking zonder JavaScript. Fixtures opgeruimd.

Visueel bekeken op desktop. De gemeten tussenkleur van de grijs-koraalfade was rgb(196,120,113), gevolgd door de juiste eindkleur rgb(253,137,127). Bij tabwisseling waren negen eindige effecten actief; reduced motion bracht het aantal documentanimaties direct naar nul. Opnames en meetverslag: output/koch-motion-menu-fade.png, output/koch-motion-menu-settled.png en output/koch-motion-visual-check.log. Rapport output/playwright/report/index.html. Dit is geen fysieke touchscreenproef of afzonderlijke Safari-/Firefox-ronde; geen volledige site-audit herhaald voor de bewegingslaag.

## Aanvulling volledige strookfade — 1.15.2

De complete inhoudsgroepen van stroken faden nu samen in, in plaats van losse geselecteerde onderdelen. Zuivere opacity .2→1 in 640ms, eenmaal bij binnenkomen in beeld; geen transformatie van de strookgroep. Achtergrond-/vormlagen zijn uitgesloten. Geen dubbele ouder-/kindanimatie; focus en reduced motion herstellen onmiddellijk volledige zichtbaarheid. Op de homepage zijn vijftien inhoudsgroepen aangesloten.

33 browserchecks geslaagd, één bewust overgeslagen desktop-exemplaar van de mobiele beheerbalktest. Nieuwe desktop-/mobielproef controleert dat de gehele quote-inhoud één fade deelt, dat de gemeten opacity werkelijk tussen .2 en 1 ligt, dat onderliggende tekst geen dubbele animatie heeft, dat focus direct opacity 1 herstelt en dat terugscrollen geen herhaling veroorzaakt. Na herladen met reduced motion: opacity 1 en nul strookanimaties. Alle bestaande tab-/menu-/motion-/header-/footer-/slider-/galerij-/AJAX-/video- en JavaScript-uitvalchecks opnieuw geslaagd; fixtures opgeruimd.

76 technische checks/suites geslaagd. CodeKit bouwde JavaScript zonder fouten; geen afhankelijkheidswijzigingen. Versie 1.15.2, pakketlock bijgewerkt, releasecontrole tegen b4d373d en git diff --check geslaagd. Visueel bekeken op desktop: opacity .656606 tijdens de fade, transform none, daarna opacity 1; curve en raster blijven op hun plek. Opnames/metingen: output/koch-section-fade-during.png, output/koch-section-fade-finished.png en output/koch-section-fade-visual.log. Browserrapport: output/playwright/report/index.html. Geen volledige site-audit herhaald voor deze gerichte bewegingsaanpassing.

## Aanvulling kaarthover — 1.15.3

Inhouds-/kennis-, locatie- en rechtsgebiedkaarten krijgen desktoplift (-6px) en een zachte tweelaagse schaduw. Kaartfoto's zoomen 3,5%, uitsluitend binnen een Bootstrap overflow-hidden/flex-shrink-0-beeldwrapper. De hele kaart blijft onbegrensd voor schaduw en focusranden. Bestaande beeldafmetingen, responsive classes, cropkeuzes, kaartbody en sliderketen behouden; geen lege wrappers zonder afbeelding. Reduced motion onderdrukt lift/zoom; toetsenbordfocus houdt een statische kaartschaduw.

35 browserchecks geslaagd, één bewust overgeslagen desktop-exemplaar van de mobiele beheerbalktest. Nieuwe tests op homepage-locatiekaarten en Kennisoverzicht controleren lift, daadwerkelijke schaduw, schaalmatrix 1.035, begrensde beeldzoom, gelijke kaarthoogte, toetsenbordfocus, geen horizontale overloop, geen lift/zoom op touch en onmiddellijke uitschakeling bij reduced motion. Bestaande slidergrenzen en alle tab-/menu-/strookfade-/header-/footer-/galerij-/AJAX-/videocontroles opnieuw geslaagd; tijdelijke fixtures opgeruimd.

76 technische checks/suites geslaagd. CodeKit bouwde SCSS zonder fouten; geen nieuwe afhankelijkheden. Versie 1.15.3, gelijke pakket-/lockfileversie, releasecontrole tegen 4bdd5dc en git diff --check geslaagd. Werkelijke homepage visueel bekeken: de linker locatiekaart is zichtbaar opgetild met een vrije schaduw en een netjes begrensde foto. Opname output/koch-card-hover.png; browserrapport output/playwright/report/index.html. Geen volledige paginascan of aparte Safari-/Firefox-/fysieke touchscreenproef uitgevoerd voor deze gerichte kaartafwerking.

## Tweede Figma-/responsive-ronde — 1.15.4

Nieuwe designcontext en screenshots vergeleken voor Homepage 1:2856, takeover 95:11677, rechtsgebied 1:3498, Contact 1:1893 en Over ons 1:1710. Verfijnd: outlinevulling van links naar rechts, geanimeerde overgang tussen de ongewijzigde hamburger-/sluitassets, menu-/link-/pijlhover, lichte fotostrookzoom, mobiel hero-actieblok, smalle tablabels, formulierfocus/veldhoogtes en schermvullend kaartpatroon. Bestaande fonts, kleuren, inhoud, semantiek en Bootstrap-/takeoverketen behouden. Geen nieuwe beheer-/ontwerpvelden of afhankelijkheden.

Responsive controle: homepage, Onroerend goed, Over ons, Contact en Kennisoverzicht op 320/360/390/576/768/991/992/1280/1440/1920px: vijftig combinaties zonder horizontale overloop of gemeten tekstuitloop. Aanvullend Familierecht, Erfrecht, Ondernemingsrecht en Woning kopen op 320/390/768px: twaalf combinaties zonder overloop of uitlopende koppen. De aanvankelijke 7px-tabpijloverloop op de homepage bij 360px is werkelijk opgelost, zonder globaal overflow te verbergen. Native mobiele Figma-frames ontbreken voor deze composities; de responsive vertaling is projectmatig beoordeeld.

Definitieve browserronde: 39 geslaagd, één bewust overgeslagen desktop-exemplaar van de mobiele beheerbalktest. Nieuwe scenario's controleren echte knopvulling via hover én toetsenbord, juiste achtergrond/focuskleur en minimaal 48px invoerveld, beide originele hamburgerpseudolagen, openen/kleurkeuze/Escape/focusherstel op 320/390/768/992px en 844×390 landschap, plus directe reduced-motion-weergave. Alle bestaande tab-, kaart-, fade-, header-, footer-, slider-, galerij-, AJAX- en videoregressies opnieuw geslaagd. Fixtures opgeruimd vóór de publieke scan. Eerdere runs vonden het echte Fluent Forms-conflict: zowel de normale als de aparte focusregel overschreef de Figma-achtergrond. Beide zijn hersteld en in de uiteindelijke run gecontroleerd.

76 technische checks/suites geslaagd. CodeKit bouwde de styling zonder fouten; bekende Sass-waarschuwingen blijven. Versie 1.15.4, gelijke pakket-/lockfileversie, releasecontrole tegen 1fde6e6 en git diff --check geslaagd. De kaartachtergrond heeft de gedocumenteerde koch-map-rol; width/height/srcset, responsive beeldklassen en oorspronkelijke media/crops blijven behouden.

Nieuwe technische paginascan: 37 unieke URL's, 74 desktop-/mobielweergaven, 37 gecontroleerde interne links en 738 beeldverwijzingen; nul fouten, nul aandachtspunten en geen bereikte scanlimieten. Rapport output/delivery-audit-refinement/index.html en report.json. Browserrapport output/playwright/report/index.html. Visuele bewijzen: output/review-home-mobile-after.png, review-form-mobile-final.png, review-outline-fill-during.png, review-outline-fill-finished.png en review-hamburger-during.png. Metingen output/koch-design-review-after.log en koch-refinement-motion-check.log. Eerste formulieropname zonder geladen lazy-image is niet als definitieve beeldcontrole gebruikt; de definitieve opname wacht op decodeerbaarheid.

Dit is geen volledige toegankelijkheidscertificering, fysieke touchscreenproef of aparte Safari-/Firefox-ronde. De scan verstuurt geen formulieren; mailaflevering, productiehosting, licentierechten en definitieve conceptinhoud blijven afzonderlijke opleverpunten. Geen pixelgelijke reconstructie van alle tijdelijke Figma-composities of teksten geclaimd.

## Gedeelde interactiestates — 1.15.5, 1 november 2026

Koch-teases zijn volledig klikbaar met Bootstrap stretched-link; titel, knop en pijl delen de kaartstatus. Zelfstandige onderwerp-/tekstlinks behouden een eigen raakvlak. Header staat op reveal en brengt ook op mobiel de complete Koch-header terug bij omhoog scrollen. Hamburger/sluitknop, logo’s, accordion en tekstlinks hebben zichtbare hover-/focusfeedback. Iconlinks in de tabstrook en footer krijgen geen underline door de pijl. De takeoverinhoud animeert ook uit; de geselecteerde kleur/inhoud blijft tijdens sluiten behouden en wordt bij heropenen gereset. Bestaande volledige strookfades zijn behouden. Geen inhoudsvelden, media, crops of afhankelijkheden gewijzigd.

Figma-context opnieuw gelezen: Homepage 1:2856 en takeover 95:11677 / 95:11676. Neutrale en onroerendgoed-menustaat visueel naast de referentie bekeken op desktop; oorspronkelijke logo-/menu-/sluitassets en dynamische menufoto behouden. Aanvullende hover-/sluitfeedback is een bewuste projectkeuze op de bestaande Skeletor-/Blanco-keten, geen claim dat iedere overgang in Figma stond.

Browser: 45 unieke uitvoerbare scenario’s geslaagd over de volledige ronde en gerichte hercontroles; één desktop-exemplaar van de specifiek mobiele beheerbalktest bewust overgeslagen. De volledige laatste ronde had 44 geslaagd, één footerfout en één overgeslagen scenario. Die footerfout werd tijdens de ronde hersteld en daarna gericht op desktop én mobiel opnieuw gecontroleerd: twee geslaagd. De oorspronkelijke fout is dus niet stilzwijgend als een groene volledige run weergegeven. De eerdere zes nieuwe interactiescenario’s slaagden eveneens na correctie van testselectors/verwachtingen. Tijdelijke WordPress-fixtures zijn telkens opgeruimd.

De nieuwe scenario’s controleren foto-/paddingraakvlakken van de primaire kaartlink, gedeelde knop-/titelhover, hele-kaartfocus en afzonderlijke onderwerp-links; complete reveal-header na 24px omhoog scrollen op beide viewports; hamburgerhover; behoud van geschilderde menukleur plus direct inert bij sluiten; reset bij heropenen; tab-/footericonlinks zonder underline; en directe reduced-motion-weergave. Bestaande tests bevestigen opnieuw strookfade eenmaal/met focusvoorrang, live reduced motion, tabs en inhoud zonder JS, drie menuvarianten en submenu’s, focus/Escape, static/fixed/reveal, korte-paginafooter, slidergrenzen, PhotoSwipe, AJAX en video.

76 technische checks/suites geslaagd; rapport output/verify-interaction-1.15.5.json. CodeKit bouwde main.js/main.scss zonder fouten of time-out; bekende Sass-waarschuwingen blijven. Versie-/lockfilecontrole en releasecheck tegen 73005009aca40bfcede5e4a512731e2dcbae59ee geslaagd. Laatste volledige browserrapport met de gevonden footerfout: output/playwright-full-interaction/report/index.html. Geslaagde gerichte hercontrole: output/playwright/report/index.html.

Aanvullend anoniem via HTTP gecontroleerd: /wp-login.php bereikbaar (200); /wp-admin/ verwijst naar de bereikbare login; niet-bestaande pagina geeft 404 met één H1; lege zoekopdracht geeft 200 met één H1 en de lege-resultaatmelding. Geen PHP-fatal in die antwoorden. Geen nieuwe ingelogde handmatige beheerbewerkronde of formulierverzending uitgevoerd. Geen volledige technische sitecrawl herhaald, geen fysieke touchscreenproef en geen afzonderlijke Safari-/Firefox-ronde.

De zeven algemene bouwafspraken zijn ook vastgelegd in het Blanco-bronthema (documentatierelease 1.13.2): docs/INTERACTIE-EN-BEWEGING.md, AGENTS.md, opbouw, QA, Figma-startcheck en de lege ontwerpchecklist voor nieuwe sites. Blanco’s runtime is in deze ronde niet gewijzigd. Elf startscripttests en de eigen releasecheck tegen 75a22aa6de4675197fd070b0b27bb3a80743448d slagen; de lokale Blanco-homepage gaf HTTP 200.

## Gefaseerde tabopbouw — 1.15.6

Op gebruikersverzoek de tabentree nadrukkelijker gemaakt: icoon, kop, intro en actie afzonderlijk met 90ms tussenruimte; onderwerp-links vanaf 200ms met 95ms tussenruimte. Opacity .08→1 en 30/36px beweging omhoog in 760ms; foto fade/uitzoom in 1100ms, kleurvlak in 620ms. Geen extra assets, velden of afhankelijkheden. Wachtende strookfades binnen de tabgroep worden bij wisselen losgekoppeld om dubbele ouder-/kindbeweging te voorkomen.

Tien gerichte browsercontroles geslaagd op desktop en mobiel via npm run test:browser -- koch-motion koch-area-tabs. De nieuwe proef controleert de afzonderlijke opbouw, links met oplopende vertraging, beweging omhoog, geen animatie op de intro-ouder, direct annuleren van het vorige paneel bij snel wisselen, focusvoorrang en live reduced motion. Bestaande controles bevestigen tabinhoud/kleur/foto/onderwerplinks, schermbrede vlakken, geen clipping/overloop op 1920/1440/992/768/390px, Home/End/pijltjestoetsen, alle vier panelen zonder JS, eindige animaties en de eenmalige strookfade. Fixtures opgeruimd. Dit is een gerichte tab-/bewegingsronde; de volledige menu-/filter-/sliderbrowserreeks is deze keer niet opnieuw gedraaid.

Visueel op desktop bekeken tijdens de overgang naar Onroerend goed: de eerste link was zichtbaar terwijl de volgende links nog afzonderlijk omhoog infaden; foto, kleurvlak en intro bouwden mee op. Geen wijziging aan bestaande Figma-compositie of beeldgeometrie. De choreografie is expliciet gevraagd maatwerk. Mobiel is via de browsercontroles beoordeeld; geen fysieke touchscreen- of aparte Safari-/Firefox-proef.

76 technische checks/suites geslaagd (output/verify-tabs-1.15.6.json). CodeKit bouwde main.js: één entrypoint, nul fouten, geen time-out. Versie-/lockfilecontrole, releasecheck tegen HEAD en git diff --check geslaagd. Browserrapport: output/playwright/report/index.html.
# Figma-hercontrole — Koch 1.16.0, 1 november 2026

De afzonderlijke Figma-pagina Ontwerp mobile bevat wel uitgewerkte mobiele componenten en tabletvarianten. Eerdere vermeldingen dat deze ontbreken zijn achterhaald. Bronnen, wijzigingen en niet succesvol uitgelezen frames staan in ONTWERP.md.

- CodeKit heeft de bronbestanden naar dist gebouwd: geen compileerfouten; Sass meldt bestaande import-/Bootstrap-deprecaties.
- 76 technische checks/suites geslaagd: PHP-syntax, Node-regressies, WordPress-integraties en releasemetadata. Rapport: output/verify-parity-1.16.0.json.
- Volledige browserronde: 46 geslaagd, één fout en één niet toepasselijke desktop-beheerbalktest overgeslagen. De fout was echte horizontale uitloop van de footeractie op 320px. Hersteld door de actiebalk te laten omslaan. Beide desktop-/mobielexemplaren van het betreffende scenario daarna geslaagd, inclusief 320/390/768/992px en 844×390 landschap. Daarmee zijn alle 47 uitvoerbare scenario’s over de volledige ronde en hercontrole geslaagd; tijdelijke fixtures opgeruimd.
- Gecontroleerd: mobiele gebiedslijst/detail/Terug/focus, desktop-/tablettabs, animatie-onderbreking/reduced motion, menuvarianten, header, kaartinteractie, footer, slidergrenzen, galerij, AJAX, video en formulierfocus. Geen formulier verstuurd; echte aflevering en externe videoproviders vallen buiten deze controle.
- 21 schermmetingen: Home, Onroerend goed, Over ons, Contact, Kennisoverzicht, Team en FAQ op 1440/768/375px. Alle antwoorden 200, geen horizontale overloop. Schermopnamen en metingen: output/figma-parity/. Visueel home desktop/mobiel en voorstellen beoordeeld; locatiebeelden ook in een echte mobiele viewport bekeken omdat Chrome bij volledige-paginascreenshots sommige buitenbeeldbeelden wit vastlegde.
- Publieke scan na fixture-opruiming: 40 URL’s, 0 fouten, 0 aandachtspunten. Rapport: output/delivery-audit-parity/index.html. Dit bewijst technische bereikbaarheid, geen volledige visuele overeenkomst.
- Login 200; wp-admin verwijst anoniem correct naar login; onbekend pad 404; lege zoekopdracht 200 zonder fatale fout. Geen ingelogde administratieve inhoud bewerkt.
- git diff --check en theme-release.py --check --base HEAD geslaagd.

Geen volledige Figma-gelijkheid geclaimd: de automatische goedkeuringscontrole blokkeerde de gecombineerde wijziging van opgeslagen foto’s, inhoudsvelden, bedrijfsclaims en paginaopbouw. Geen schema-import of inhoudsmigratie uitgevoerd; ACF JSON behouden. Concrete nog goed te keuren wijzigingen staan in output/figma-parity/INHOUDSVOORSTEL.md met statische desktop-/mobielvoorbeelden voor Over ons en Contact. Die voorbeelden tonen hero/cijfers/geschiedenis, niet de volledige nieuwe strookvolgorde. FAQ/rechtsgebied/404-contextaanvragen die op een time-out eindigden gelden niet als geslaagde Figma-uitlezing.

## Over ons-submenu — 1.16.1, 1 november 2026

Figma-menubron en de drie afzonderlijke submenu-tekstnodes gelezen; zie ONTWERP.md voor de bron-IDs en de getimede grotere aanvraag. Bestaande WordPress-menukinderen gecontroleerd vóór wijziging; siteadres koch.tst:8890 bevestigd. Geen opgeslagen menu-items, pagina-inhoud, ACF-schema of media gewijzigd.

CodeKit bouwde main.scss en main.js zonder fouten; bestaande Sass-deprecaties blijven gemeld. Desktop 1440px en mobiel 390px visueel gecontroleerd: middelste linkpaneel, actieve hoofdnavigatie, behoud van previewfoto op desktop, compacte stapeling op mobiel. Schermopnamen: output/figma-parity/about-submenu-1440.png en about-submenu-390.png.

Volledige browserronde: 49 geslaagd, één niet toepasselijk desktop-exemplaar van de mobiele beheerbalktest overgeslagen. Nieuwe submenucontrole toetst vier echte bestemmingen, wisselen van panelen, muishover/klik/focus, eindige animaties, inert, Escape, focusherstel en reset bij opnieuw openen. Bestaande menuvarianten, area-tabs, motion/reduced motion, header/footer, slidergrenzen, galerij, AJAX en video opnieuw geslaagd. Tijdelijke fixtures opgeruimd. Geen formulieren verstuurd of externe aflevering gecontroleerd.

Technische eindcontrole: 76 checks/suites geslaagd; rapport output/verify-about-menu-1.16.1.json. git diff --check en theme-release.py --check --base HEAD geslaagd. Release 1.16.1.

## Uitgewerkte Figma-pagina’s — 1.17.0, 2 november 2026

Scope en bronkaart: docs/FIGMA-PAGINAS.md en ONTWERP.md. De gebruiker bevestigde expliciet de opslag van de voorbereide paginaopbouw, media en Figma-voorbeeldinhoud na de automatische afwijzing van de eerste gecombineerde opdracht. Daarna zijn 31 bestaande inhoudsrecords aangevuld en acht originele Figma-assets geïmporteerd. De vacature is expliciet uitgesloten. Bestaande pagina-/inhouds-/centrale momentopnamen staan lokaal in output/figma-complete. Geen fictieve medewerkers of historische gebeurtenissen toegevoegd.

CodeKit: aanvankelijk drie gevraagde bronnen gebouwd zonder fouten; na de laatste maatcorrectie is main.scss opnieuw expliciet gebouwd met compiledFileCount 1, errorCount 0 en timedOut false. main.js en slider.js zijn ook als succesvol verwerkt bevestigd in de CodeKit-log. Een eerdere korte wachtronde liep af vóór de JS-taken klaar waren; de latere log en idle-status bevestigden hun afronding. Bestaande Sass-import-/Bootstrap-deprecaties blijven waarschuwingen. Het Koch-project staat weer actief; andere projecten zijn niet gepauzeerd. Dist is uitsluitend door CodeKit gegenereerd.

Technische eindcontrole: 77 checks/suites, 0 fouten; rapport output/verify-complete-1.17.0.json. Inclusief PHP-syntax, Node-regressies, WordPress-/ACF-integraties en releases. SVG-regressie uitgebreid met intrinsieke decimale afmetingen, viewBox-only en afwijzen van niet-SVG-geometrie. De gedeelde image-helper geeft ook bestaande SVG’s geldige width/height; de nieuwe SVG-media hebben daarnaast deze metadata voor het beheer.

Volledige browserronde na herstel: 56 geslaagd, één trage desktop-componenttest mislukt op de gezamenlijke 30s-navigatiegrens, één niet toepasselijk desktop-exemplaar van de mobiele beheerbalktest overgeslagen. De trace toonde een geldige 200-componentpagina na 26,4s plus eerdere navigatie. Alleen de twee scenario’s met drie navigaties of vijf volledige viewportcycli hebben nu 60s voor het hele scenario; gedragsverwachtingen en normale expect-tijden blijven intact. De gerichte desktop-/mobielhercontrole van knopvulling en de definitieve tijdlijn gaf 4 geslaagd. Daarmee zijn alle 57 uitvoerbare browserscenario’s over volledige ronde en hercontrole geslaagd. Fixtures zijn opgeruimd. Eerdere rondes vonden en corrigeerden echte fouten in categorie-/functiewaarden en een Twig-404-expressie; deze zijn geen open punten.

Nieuwe browsercontroles toetsen tijdlijn/Swiper-synchronisatie, klik/pijlen/Home/End, reduced motion, echte responsive SVG-bestanden, FAQ-leegte/herstel, kennis-categorieën/AJAX/herladen, teamfunctie-filter/leegte/herstel, no-JS-geschiedeniskaarten en echte 404-status. Bestaande menuvarianten, header/footer, focus, tabanimaties, kaarten, slidergrenzen, galerij, AJAX-privacyscope en video zijn behouden en opnieuw geslaagd. Formulierverzending, echte providerrechten/aflevering en juridische tekstvalidatie vallen buiten deze controles.

Responsieve eerste ronde: 21 pagina-/viewportcombinaties op 1440/768/375px, alle 200 en geen horizontale overloop; rapport output/figma-parity/complete-117-measurements.json. De afsluitende gerichte opnamen/metingen staan in output/figma-complete/final-measurements.json. Visuele vergelijking betreft echte desktop-/mobielcomposities, niet alleen technische checks.

Definitieve publieke scan: 41 URL’s, 0 fouten, 0 aandachtspunten; output/delivery-audit-complete-117-final/index.html. Een eerdere scan vond uitsluitend ontbrekende SVG-afmetingen; deze zijn hersteld en de scan is herhaald. Dit is de werkelijk gescande scope, geen algemene inhoudelijke goedkeuring van alle mogelijke URL’s. De extra verversing van alle wijzigingsdatums is door automatische controle afgewezen en niet uitgevoerd; alleen de goedgekeurde SVG-metadata is daarna afgerond.

Figma-cijfers, grafiektitels, de voorbeeldtijdlijn (met de bronverschillen 1935/1936) en Lorem ipsum vragen definitieve redactie. De teamweergave gebruikt de bestaande beschikbare persoon; de herhaalde placeholderpersonen uit Figma zijn niet als echte medewerkers gepubliceerd. Downloads verschijnen alleen bij een werkelijk gekoppeld document. Geen volledige pixelgelijke of inhoudelijk geverifieerde siteclaim. git diff --check en theme-release.py --check --base HEAD geslaagd.

Afsluitende visuele metingen: 14 combinaties op 1440/390px voor geschiedenis, grafiek, kennis, team, FAQ, zoeken en 404. Elke weergave heeft één H1 en geen horizontale overloop; gewone pagina’s 200 en de foutpagina echt 404. De mobiele kenniskaarten zijn ook in de zichtbare viewport gecontroleerd wegens het bekende Chrome-artefact bij lange element-screenshots. Het archief blijft neutraal: area(0) kan niet langer de kleur van het eerste globale queryresultaat erven. Deze regressie is toegevoegd aan routing.php; alle 77 technische checks zijn daarna opnieuw geslaagd. De definitieve CSS-bouw, releasecheck en diffcontrole zijn geslaagd.

## Oplopende cijfers — 1.17.1, 2 november 2026

Vier gerichte browserscenario’s geslaagd op desktop en mobiel: pas tellen na in beeld scrollen, waargenomen tussenwaarde, exacte eindwaarde, geen herstart bij terugscrollen, vaste toegankelijke waarde, reduced motion en behoud van 90+, 60%, 70.141, 3,1 en 255.250. Ook de werkelijke eindwaarden zonder JS gecontroleerd. Tijdelijke browserfixtures opgeruimd. De header-/menu-/filter-/slidercode is niet gewijzigd; de volledige vorige browserronde is niet opnieuw geclaimd voor deze beperkte animatiewijziging.

CodeKit heeft alleen de gewijzigde main.js-entry gebouwd: compiledFileCount 1, errorCount 0, warningCount 0, timedOut false. Dist niet handmatig bewerkt. Geen opgeslagen inhoud of ACF-schema gewijzigd. Versie en lockfile staan op 1.17.1.

Technische eindcontrole: 77 checks/suites geslaagd, 0 fouten; rapport output/verify-counters-1.17.1.json. git diff --check en theme-release.py --check --base HEAD geslaagd.

## Figma-hercontrole 1.17.2 — 2 november 2026

- Opnieuw vergeleken: alle elf uitgewerkte paginatypen (Home, rechtsgebied, verdieping, Over ons, Contact, kennisarchief, team, FAQ, artikel, zoeken, 404), desktop 1440px, mobiel 375px en tablet 768px. Referentienodes en bewuste inhoudsverschillen staan in ONTWERP.md. Vacature blijft expliciet uitgesloten. Screenshots onder output/playwright/figma-review.
- Hersteld: twee kolommen en drie toestanden voor tabletmenu, terugactie/focus, tablet-offerteknop, oorspronkelijke logoverhouding en gekozen breedte, witte header, geel homepage-CTA-vlak, zichtbare specialistdecoratie, CTA-tekstcontrast. Artikelcitaat volgt Source Sans Pro 27px en korte accentlijn 78×5px, zonder de oude zijrand.
- Hover/focus: menu/Over ons, tegeliconen, filters, selects, FAQ, zoekresultaten, tijdlijn en footercontact. Originele Figma-contact-SVG’s (24×24) zijn lokaal, in de juiste contactrol en decoratief naast bestaande links. Geen bedrijfsgegevens gewijzigd.
- Volledige browserreeks: 61 geslaagd, twee oude hamburgerproeven liepen vast doordat zij op tablet direct een nu verborgen tegel aanklikten, één niet-toepasselijke desktop-beheerbalkproef overgeslagen. Proeven aangepast aan de expliciete hoofdmenu → rechtsgebieden-route. Gerichte herhaling daarna: alle tien geslaagd op desktop/touch, inclusief beide aangepaste hamburgerproeven, nieuwe tabletcompositie, Escape/focus, header reveal, klikvlakken en reduced motion. Daarmee alle 63 unieke uitvoerbare scenario’s geslaagd over volledige run plus gerichte herhaling. Tijdelijke fixtures opgeruimd.
- Technische basiscontrole: 77 checks/suites geslaagd, nul fouten. Rapport output/verify-figma-review-1.17.2.json. Releasemetadata 1.17.2 en git diff --check geslaagd. CodeKit bouwt de bronbestanden; bestaande Sass-waarschuwingen over verouderde syntax/kleurinterpolatie blijven, geen compileerfouten.
- Aanvullend: login 200, anoniem wp-admin 302, lege zoekopdracht 200, onbekende pagina echte 404. Artikel op alle drie breedtes: 200, één H1, geen horizontale overloop. Citaat in de browser: Source Sans Pro, zijrand 0, accentlijn 78px.
- Een volledige screenshot kan offscreen foto’s wit vastleggen door de browser-schilderoptimalisatie; belangrijke foto's apart in beeld laten komen en decoderen voor beoordeling. Dit is geen bewijs van ontbrekende media. Definitieve teamleden, juridische links/dossierbestemming en Figma-voorbeeldteksten/cijfers blijven inhoudelijke projectinrichting; geen fictieve claims of lege links toegevoegd. Geen formulierverzending of fysieke Safari-/touchscreenproef in deze controle.

Publieke eindscan bij 1.17.2: 41 URL’s, nul fouten en nul aandachtspunten, geen bereikte scanlimieten. Rapport: output/delivery-audit-figma-review-1172/index.html. Deze scan controleert links/beelden; de visuele Figma- en functionele controles staan hierboven afzonderlijk.

## Homepageknoppen 1.17.3 — 2 november 2026

De grijze desktopachtergrond is gekoppeld aan de actierij; de linker herokolom gebruikt flexopbouw zodat de rij onderaan blijft staan wanneer de foto de hoogte bepaalt. Geen inhouds-/veldwijzigingen. In de echte browser gecontroleerd op 1920, 1680, 1440, 992, 768 en 375px: alle zichtbare acties volledig binnen hun rij, geen horizontale overloop. Desktopacties visueel gecentreerd in het grijze vlak; tablet-/mobielopbouw behouden. Screenshots output/playwright/figma-review/actions-<breedte>.png. Alleen deze hero-afwerking opnieuw gecontroleerd; de volledige browserreeks van 1.17.2 is niet herhaald. CodeKit-build en releasecontrole geslaagd.

## Schaalverhouding grafieken 1.17.4 — 2 november 2026

De grafiektemplate forceert geen w-100 meer. Grafieken gebruiken hun natuurlijke breedte/hoogte met max-width:100%, zonder de conflicterende max-height:505px. Intrinsieke width/height en de originele SVG’s blijven behouden. Voorheen week de CSS-box van de staafgrafiek op 768/991px af (528×505 in plaats van circa 528×519); nu schaalt hij overal proportioneel.

Browsermetingen op 390/768/991/1440/1920px: verhouding staafgrafiek circa 529/520, ring exact 1:1, alle beelden geladen en geen horizontale overloop. Ook de vijf rechtsgebiedillustraties op deze breedtes gecontroleerd: geladen, contain, geen overloop; minimale verschillen tussen SVG-canvas en afgeronde HTML-afmetingen blijven binnen de contain-box. Staaf-/ringbeelden afzonderlijk visueel gecontroleerd. Screenshots output/playwright/figma-review/graphs-fixed-*.png en graph-image-fixed-*.png.

Bestaande grafiek-/FAQ-browsertest uitgebreid met werkelijke verhoudingsvergelijking op vijf breedtes (tolerantie 0,001). Gerichte reeks: twee geslaagd, desktop en touch/mobiel; tijdelijke fixtures opgeruimd. Volledige overige suite niet herhaald voor deze plaatselijke beeldcorrectie. CodeKit één CSS-entrypoint gebouwd, geen fouten, bestaande Sass-waarschuwing; releasecontrole en git diff --check geslaagd.

## FAQ en specialistafstand 1.17.5 — 2 november 2026

Gebruikerscorrectie: bovenruimte FAQ en afstand specialisttekst/knop. De grijze FAQ op rechtsgebiedpagina’s stond als body/transparant geregistreerd; daardoor voegde de gedeelde strookregel hem ten onrechte samen met de witte voorganger en werd padding-top nul. KochPages kiest nu vóór de berekening de echte tertiary-achtergrond. Het bestaande Figma-grijs #f3f3f3 is centraal vastgelegd in settings/_design.scss; de afwijkende losse FAQ-achtergrondregels zijn verwijderd. De losse FAQ-pagina blijft transparant op de witte body.

Specialisttekst heeft Bootstrap mb-4: gemeten 24px tussen tekst en knop. Op gestapelde tablet-/mobielopbouw is de fotodecoratie tot de foto begrensd; deze schildert niet langer over de knop. Meting op 1440/768/390px: FAQ-bovenruimte 100/64/44px, grijs #f3f3f3, geen horizontale overloop. Ook de Onroerend goed-pagina en losse FAQ-pagina op alle drie breedtes gecontroleerd. Foto gedecodeerd voor visuele beoordeling; mobiele knop aan de rechterrand daadwerkelijk bereikbaar via hit-test. Screenshots output/playwright/figma-review/faq-spacing-final-*.png en portrait-spacing-*.png.

Technische basiscontrole: 77 checks/suites geslaagd, nul fouten (output/verify-faq-spacing-1.17.5.json). Koch CSS-entrypoint gebouwd met CodeKit, nul fouten en één bestaande Sass-waarschuwing. Releasecontrole en git diff --check geslaagd. Bestaande grafiek-/FAQ-filterproef slaagt tweemaal (desktop/touch). De nieuwe ruimteproef signaleerde eerst de afwijkende standaardgrijstint en daarna een onjuiste testverwachting voor expliciet wit versus transparant-op-wit; beide gecorrigeerd. Eén fixturevoorbereiding liep tegen de lokale 120s-grens en is opgeruimd. Geen testtime-outs verruimd. De volledige overige browserreeks is voor deze plaatselijke correctie niet herhaald.

Eindcontrole 1.17.5: ook de daaropvolgende npm-fixturevoorbereiding liep tegen dezelfde lokale 120s-grens; tijdelijke fixtures zijn automatisch opgeruimd. Daarom de definitieve ruimte-/kleur-/klikasserties rechtstreeks tegen de echte site uitgevoerd in aparte anonieme browsercontexten, zonder fixtures: 1440px desktop, 768px tablet en 390px met touch-emulatie. Zes rechtsgebiedmetingen geslaagd (twee pagina’s × drie breedtes): juiste tertiary-rol, #f3f3f3, bovenruimte 100/64/44px, tekst-knopafstand 24px, rechterknoprand klikbaar en geen overloop. Drie aanvullende controles geslaagd voor de transparante FAQ-strook op witte body. De gewijzigde npm-ruimteproef heeft door de fixtureproblemen geen afsluitende groene npm-run; dit wordt niet als een volledige geslaagde testsuite gerapporteerd. De rechtstreekse browserasserties controleren hetzelfde uiteindelijke gedrag.

## Takeover Rechtsgebieden-hover 1.17.6 — 2 november 2026

De primaire link Rechtsgebieden had alleen een klikhandler, terwijl Over ons ook hover/focus ondersteunde. Rechtsgebieden gebruikt nu dezelfde bestaande paneelwisseling bij mouse-hover en toetsenbordfocus. Klik/touch en de aparte tablet-terugroute blijven behouden; geen focus verplaatsen op hover. De bestaande Over ons-proef controleert nu expliciet terugschakelen via hover, focus én klikken.

Gerichte rechtstreekse browserasserties: 1440px desktop, 768px tablet en 390px met touch-emulatie geslaagd. Gecontroleerd: Over ons → Rechtsgebieden, zichtbare tegelgroep op desktop, toetsenbordfocus, tabletklikken naar tegels en terug zonder heropenen, Escape/focusherstel en nul JavaScript-fouten. CodeKit main.js: één entrypoint, nul fouten/waarschuwingen. Release 1.17.6 en git diff --check geslaagd.

Verplichte volledige npm-browserreeks uitgevoerd: 62 geslaagd, drie desktopfouten en één niet-toepasselijke desktop-beheerbalkproef overgeslagen. Alle menu-/hover-/focus-/touchproeven slagen, evenals de nieuwe FAQ-ruimteproef van 1.17.5 op beide projecten. Desktoparchief bleef wachten op een AJAX-antwoord (trace: aanvraag nog zonder antwoord bij de testgrens); geschiedenis-zonder-JS en outlineproef liepen tegen hun tijdgrenzen. De overeenkomstige drie mobiele scenario’s slaagden later in dezelfde run. Geen time-outs verhoogd en geen wijzigingen aan filters/geschiedenis/knoppen gedaan in deze release; de brede reeks wordt niet als volledig groen gerapporteerd. Tijdelijke fixtures opgeruimd. Log: output/playwright/figma-review/menu-hover-full.log.

## Tweede volledige Figma-hercontrole — 1.18.0, 2 november 2026

Alle elf gebouwde paginatypen opnieuw naast de Figma-designcontext/screenshot gehouden: Home, rechtsgebied, verdieping, Over ons, Contact, kennisarchief, team, FAQ, artikel, zoeken en 404. Voor-/na-opnamen op 1440×1000 en 375×812 staan in output/figma-review-1177; de vergelijkingsmatrix staat daar in VERGELIJKING.md. Mobiele bronnen omvatten homepage, cijfers, geschiedenis, kaart en drie afzonderlijke menuniveaus. Er zijn geen volledig aparte mobiele binnenpaginaframes voor elk paginatype; de responsive vertaling is daarmee geen claim van een niet-bestaande bron. Vacature blijft expliciet uitgesloten.

Aangescherpt: echte mobiele menuniveaus/terugroutes, oorspronkelijke gebiedsiconen en kleuren, blijvend bereikbare offerteactie, gefaseerde animaties, introductiematen en artikelraster, kaart-/formulierverhouding/dekking, originele kaartmarkeringen, afzonderlijke kantoorlinks en origineel OCH-beeldmerk met desktop-404-raster. Bestaande hero-acties in grijs, FAQ-bovenruimte, specialistactieafstand en proportionele SVG-grafieken behouden. Geen WordPress-inhoudsrecords of ACF-velden gewijzigd.

Technische basiscontrole: 77 checks/suites geslaagd, nul fouten; output/verify-figma-review-1.18.0.json. CodeKit heeft main.scss en main.js gebouwd: twee entrypoints, nul fouten en één bestaande Sass-waarschuwing. De laatste plaatselijke 404-rasterverfijning is daarna als CSS-entry opnieuw gebouwd: één entrypoint, nul fouten, één bestaande Sass-waarschuwing; dist niet handmatig gewijzigd. Release 1.18.0, lockfile en git diff --check geslaagd.

Verplichte volledige browserreeks: 68 scenario’s, 65 geslaagd, twee mislukt en één bewust niet-toepasselijke desktop-beheerbalkproef overgeslagen. Alle Koch-menu-/hover-/focus-/touchproeven, nieuwe mobiele terugroutes, tabletcompositie, hamburger op vijf schermformaten, reduced motion, tabanimaties, kaarten, counters, FAQ-afstanden, grafieken, geschiedenis, no-JS/404 en Koch-archieffilters slaagden op beide projecten. Ook generieke menuvarianten, header/footer, sliders, galerij en video slaagden. Tijdelijke fixtures automatisch opgeruimd. Volledige log: output/figma-review-1177/browser-full.log.

De twee resterende fouten zijn precies onderzocht: de desktop-outlineproef ontving een Internal Server Error op de tijdelijke componentenpagina en vond daardoor geen knop. Het PHP-log meldt overschrijding van de lokale 30s-uitvoeringstijd tijdens GD-beeldbewerking. De mobiele generieke laad-meerproef bleef op twee kaarten; de trace toont de POST naar admin-ajax.php zonder antwoord bij de testgrens (status/time -1). De overeenkomstige mobiele outline- en desktop-AJAX-proef slaagden in dezelfde run. Geen time-outs verhoogd, geen ongefundeerde filter-/beeldcodewijziging en geen volledig groene suite geclaimd.

Afsluitende rechtstreekse pagina-asserties: alle 22 desktop-/mobielweergaven één H1, geen horizontale overloop, geen kapotte afbeeldingen en geen JavaScript-fouten; gewone pagina’s 200 en foutpagina’s echt 404. Beide kantoorlinks aanwezig in alle footers. Metingen: output/figma-review-1177/final-measurements.json. Foto’s ook zichtbaar in de viewport beoordeeld wegens de bekende offscreen-screenshotoptimalisatie. Aanvullend 320×568: onderwerpinhoud scrollt, terugactie bereikbaar en offerteknop binnen het scherm (inhoud 490px bij beschikbare 408px); Over ons-terugroute en Escape werken. De uiteindelijke 404 op 320/375/768/992/1440/1920px behoudt de SVG-verhouding, laadt het beeld en heeft geen overloop. Login 200, anoniem beheer 302 en lege zoekresultaten 200.

Publieke eindscan: 41 unieke URL’s, 82 desktop-/mobielweergaven, 41 interne links en 1594 beeldverwijzingen; nul fouten, nul aandachtspunten en geen bereikte scanlimieten. Rapport: output/delivery-audit-figma-review-1180/index.html. De latere 404-rasterverfijning verandert geen gescande publieke asset/link en is afzonderlijk op zes breedtes gecontroleerd.

Definitieve teaminhoud, cijfers/voorbeeldteksten, reviewscore en juridische-/dossierbestemmingen blijven inhoudelijke projectinrichting. Geen fictieve gegevens of lege bestemmingen toegevoegd. Formulieren niet verzonden; mailaflevering, fysieke touchapparaten en Safari niet gecontroleerd. Deze ronde levert geen volledige inhoudelijke of pixelgelijke sitegoedkeuring op.

## Megamenu, animatie en icoonkleur — 1.18.2, 20 november 2026

CodeKit heeft de CSS en JavaScript opnieuw gebouwd. Op de lokale desktopsite is Familierecht visueel en in de berekende CSS gecontroleerd. Het hart gebruikt exact de tekstkleur op het koraalvlak.

De volledige browsersuite op koch.test telt 70 geslaagde controles en twee niet-toepasselijke scenario’s (mobiele beheerbalk op desktop en het viertegelraster op mobiel). De nieuwe controles toetsen vaste tegelkaders, de volgorde van de fades, scheidingslijnen die samen met de onderwerpregels infaden en de tekstkleur van iconen en mobiele pijlen. Ook tabletmenu, mobiele terugroutes, focus, reduced motion en slidergrenzen zijn geslaagd. De tijdelijke fixtures zijn opgeruimd. Rapport in output/playwright/report/index.html.

De technische basiscontrole heeft 77 geslaagde checks. De login gaf 200, anoniem beheer stuurde met 302 door naar de login, de ontbrekende pagina gaf 404 en de zoekopdracht zonder resultaten gaf 200 met de lege-resultaatmelding. De releasecontrole tegen HEAD is geslaagd.

## Aansluiting kleurvlak megamenu — 1.18.3, 20 november 2026

Vergeleken met de Figma-frames 95:11674 (Ondernemingsrecht) en 95:11677 (neutraal). Na de CodeKit-build zijn op 1306 px de neutrale stand en alle vier rechtsgebiedkleuren gemeten. De rechterrand van de tegels, de start van het detailpaneel en de start van de achtergrond vallen visueel samen. De achtergrond loopt door tot de schermrand. Schermafbeelding: output/menu-1.18.3/ondernemingsrecht-1306.png.

De geometrische browsertest slaagt op 992, 1199, 1200, 1306, 1440 en 1920 px. De volledige suite telt 71 geslaagde en drie bewust overgeslagen scenario’s. Desktop- en tabletmenu, mobiele submenu’s, focus, slidergrenzen en de overige browserregressies slaagden; fixtures opgeruimd. Login gaf 200, anoniem beheer 302, de foutpagina 404 en de zoekpagina zonder resultaten 200 met de lege-resultaatmelding.

De technische basiscontrole telt 77 geslaagde checks. De releasecontrole tegen HEAD en git diff --check voor de gewijzigde bestanden zijn geslaagd.

## Verticale uitlijning homepagehero — 1.19.2, 24 november 2026

CodeKit heeft de homepage-CSS opnieuw gebouwd. In Chrome op de lokale Koch-installatie reserveert het witte vlak op 992, 1280, 1440, 1920 en 2560 px 70% van de vrije ruimte boven en 30% onder de tekst. Het grijze actievlak en de foto eindigen op dezelfde hoogte. Op 320, 390, 768 en 991 px is de bestaande weergave gecontroleerd op horizontale overloop. De desktopopname op 1440 px is naast de aangeleverde screenshot beoordeeld.

De volledige Playwright-suite telt 81 geslaagde en drie niet-toepasselijke scenario’s. Desktop- en mobiele submenu’s, de homepagecarrousel en slidergrenzen slagen. Tijdelijke browserfixtures zijn opgeruimd. Rapport in output/playwright/report/index.html. Login gaf HTTP 200, de foutpagina gaf 404 en de lege zoekopdracht gaf 200 met de lege-resultaatmelding. Anoniem beheer gaf 302 naar HTTPS op de lokale HTTP-poort, waar de TLS-verbinding faalde. De ingelogde mobiele beheerbalk is via de browserfixture gecontroleerd.

De technische basiscontrole telt 77 geslaagde checks. De releasecontrole tegen HEAD en git diff --check zijn geslaagd.

## Homepagecitaat, reviews, glasvlak en heroraster — 1.20.0, 24 november 2026

De citaat-, review- en fotostrook zijn op 1440 px vergeleken met de bijbehorende Figma-componenten. De fotostrook is ook op 390 px bekeken. CodeKit heeft de frontendbundels opnieuw gebouwd. De lokale ACF-groep wordt rechtstreeks uit de bijgewerkte JSON geladen. Het bestaande eerste citaat blijft staan en de tweede review uit Figma is toegevoegd aan de homepage.

De hero is gemeten op 320, 390, 768, 991, 992, 1024, 1162, 1199, 1200, 1440 en 1920 px. Op desktop staan kop en knoppen rechts van de lijn, zonder de foto te raken. Op 1162 px is de afstand 24 px en past de titel op één regel. De aanwezigheid van de vervaging en het spiegelbeeld zijn gecontroleerd vanaf 768 px; op mobiel staat de tekst onder de foto. Geen horizontale overloop op de geteste breedtes.

Playwright op koch.test: 83 geslaagde scenario’s, drie niet van toepassing. De reviewtests controleren klik, toetsenbord, selectie, uitlijning van de markering, verminderde beweging en leesbaarheid zonder JavaScript. Een extra Chrome-meting heeft een tussenpositie van de schuivende markering vastgesteld. Ook submenu’s, carrousel en slidergrenzen zijn gecontroleerd. Tijdelijke fixtures zijn opgeruimd. Login 200, anoniem beheer 302 naar de werkende login, lege zoekopdracht 200 met melding en foutpagina 404.

De technische basiscontrole telt 77 geslaagde checks. De releasecontrole tegen HEAD en git diff --check zijn geslaagd.

## Vierde tablettab en glasrand — 1.20.1, 24 november 2026

CodeKit heeft de CSS opnieuw gebouwd. Op 779 px stak de vierde pijl vóór de wijziging ongeveer 13 px voorbij de rechterlijn. Na de wijziging blijft de pijl 6 px binnen de tabrand en past ‘Ondernemingsrecht’ op één regel. De pijlpositie is ook gemeten op 768, 991, 992, 1330, 1440 en 1920 px. De automatische regressiecontrole meet de labels en pijlen van alle vier tabs.

De glasrand is visueel gecontroleerd op 1330 en 1440 px. De witte binnenrand en de vervaging vormen één boog. Login, anoniem beheer en de lege zoekuitkomst zijn gecontroleerd. De ontbrekende pagina gaf HTTP 404.

Ook tijdens hover op de geselecteerde vierde tab blijft de pijl op 779 px 4 px binnen de rand. De Playwright-reeks telt 83 geslaagde scenario’s en drie die niet van toepassing zijn. Submenu’s en slidergrenzen zijn gecontroleerd. Tijdelijke browserfixtures zijn opgeruimd.

Alle 77 technische basiscontroles zijn geslaagd. De releasecontrole tegen HEAD en git diff --check zijn geslaagd.

## Turquoise reviewaccent — 1.20.2, 24 november 2026

Na de CodeKit-build meten reviewlabel, basislijn en actieve markering in Chrome RGB 21, 175, 151 op 390, 779 en 1440 px. De review wisselt bij activering van de andere tab. Login, anoniem beheer, lege zoekresultaten en HTTP 404 zijn gecontroleerd. Alle 77 technische basiscontroles, de releasecontrole tegen HEAD en git diff --check zijn geslaagd.

## Reviewmarkering boven de basislijn — 1.20.3

Op 320, 390, 779 en 1440 px steekt de markering bij beide tabs exact 2 px boven de basislijn uit. De onderkanten vallen samen en de scrollcontainer snijdt de markering niet af. Login, anoniem beheer, lege zoekresultaten en HTTP 404 zijn gecontroleerd. Alle 77 technische basiscontroles zijn geslaagd.

## Overgang voor reviewcitaten — 1.21.0

CodeKit heeft de CSS en JavaScript opnieuw gebouwd. De gerichte Playwright-reeks controleert het eerste zichtmoment, tabwissels, de positie van de markering en de weergave met verminderde beweging of zonder JavaScript. Op desktop en mobiel zijn 23 scenario’s geslaagd en was één desktopscenario niet van toepassing op mobiel. Tijdelijke fixtures zijn opgeruimd. Alle 77 technische basiscontroles zijn geslaagd.

## Links, formulier, footer en strookruimte — 1.21.1

CodeKit heeft CSS en JavaScript herbouwd. Chrome meet bij hover schaal 1,075 aan beide kanten van de spiegelnaad en nul ruimte tussen beide beelden. De onderstreping animeert onder het tekstlabel en de pijl heeft geen achtergrondstreep. Desktopfooter gecontroleerd tegen Figma 27:17945, met lokaal geladen DM Sans voor 18px-menulinks en Source Sans Pro voor de contactgegevens. Mobiel zijn navigatielinks 16px Source Sans Pro Light.

Formulier gecontroleerd tegen Figma 254:7612. De desktopvelden zijn 42px hoog, de groep maximaal 408px breed en de neutrale randen transparant. Op mobiel staan telefoon en onderwerp onder elkaar. Focus en een leeg ongeldig formulier zijn getest. Het lege formulier toont de rode foutmarkering en maakte geen POST-aanvraag. Ook de gekoppelde labels zonder JavaScript, login, anoniem beheer, lege zoekresultaten en HTTP 404 zijn gecontroleerd.

De portretstrook na de witte citaatstrook op Samenwonen behoudt op desktop 100px bovenruimte. Tijdens de inhoudsanimatie bleven de verticale lijn en het koraalvlak zichtbaar op hun eigen positie. De homepage had geen horizontale overloop op 320, 390, 768, 992, 1200 en 1440px.

De volledige browserreeks leverde 79 geslaagde, vier mislukte en drie niet-toepasselijke scenario’s op. Na correcties aan de footerbeweging en de verwachte veldmaten en -kleur zijn de vier scenario’s plus twee strookanimatieproeven opnieuw uitgevoerd. Alle zes zijn geslaagd. Submenu’s en slidergrenzen zijn in de volledige reeks geslaagd. Tijdelijke fixtures zijn opgeruimd. Alle 77 technische basiscontroles, de releasecontrole tegen HEAD en git diff --check zijn geslaagd.

## Woning kopen en verdiepingslijnen — 1.21.2

De lokale pagina is strook voor strook vergeleken met Figma 1:3759. De bronlijndikten zijn als CSS gemeten en de foto’s zijn visueel vergeleken met de oorspronkelijke Figma-beelden. De huidig gekoppelde beelden bleven behouden. Op 1440px meet de portretfoto 588 × 503px. De scheidslijnen vallen samen met de boven- en onderrand van dat beeld. Op 390, 768 en 1440px heeft de schermbrede tekst-fotostrook geen boven- of onderpadding.

De pagina is gecontroleerd op 320, 390, 768, 992, 1200, 1440 en 1920px zonder horizontale overloop. Afbeeldingen laadden op desktop en mobiel. Ook FAQ via klik en toetsenbord, specialistlink, login, anoniem beheer, lege zoekresultaten en HTTP 404 zijn gecontroleerd. De volledige Playwright-reeks had 85 geslaagde en drie niet-toepasselijke scenario’s, inclusief submenu’s en slidergrenzen. Tijdelijke fixtures zijn opgeruimd. Alle 77 technische basiscontroles zijn geslaagd.

## Linkrijen, subfooter en strookbeweging — 1.22.2

Chrome toont de geanimeerde streep op de bestaande boven- of onderrand van de linkrijen op desktop en mobiel. De rij heeft haar gewone achtergrond en het label heeft geen tweede streep. De geselecteerde rechtsgebiedtab heeft ook tijdens hover geen tekstonderstreping. De toetsenbordfocus blijft zichtbaar.

De vier subfooterlinks blijven binnen het scherm op 320, 390, 768 en 1440 px. De footer gebruikt Source Sans Pro, met desktoplinks van 18 px. De drie nieuwe lokale pagina’s geven HTTP 200 en hebben elk de bijbehorende titel en bronlink.

Na de CodeKit-build is op 390 en 1440 px tijdens scrollen 26 px opwaartse beweging en 860 ms animatieduur gemeten. De strooklijn houdt dezelfde positie en dekking. Op desktop zoomen de foto en haar spiegelbeeld alleen bij hover op de glasstrooklink naar schaal 1,075. Hover op de kop of foto, toetsenbordfocus en hover bij verminderde beweging laten de foto op de oorspronkelijke schaal.

Login gaf HTTP 200, anoniem beheer verwees door naar de login, de onbekende URL gaf 404 en de lege zoekpagina gaf 200.

De volledige Playwright-reeks telt 85 geslaagde en drie niet-toepasselijke scenario’s, inclusief submenu’s, slidergrenzen, eerste zichtmoment en verminderde beweging. De tijdelijke fixtures zijn opgeruimd. Alle 77 technische controles, de releasecontrole tegen HEAD en git diff --check zijn geslaagd.

## Takeover-rijen en muisbediening — 1.22.3 en 1.22.4

De overzichtslink en onderwerplinks laten één horizontale lijn onder de rij zien bij hover of toetsenbordfocus. De eerste, tweede en laatste rij zijn getest op desktop en mobiel. De rijen komen met 95 ms tussenruimte omhoog. Snel wisselen annuleert de oude reeks. Toetsenbordfocus en verminderde beweging beëindigen de animatie.

Op koch.test is op 820 en 1440 px met Chrome over Familierecht en Erfrecht naar het actieve paneel bewogen. Onroerend goed en Ondernemingsrecht bleven open tijdens die beweging. Bij stilhouden op de andere tegel opende het bijbehorende paneel. Login, anoniem beheer, de 404 en de lege zoekpagina gaven de verwachte HTTP-status.

De volledige reeks voor 1.22.3 had 85 geslaagde en drie niet-toepasselijke scenario’s, inclusief slidergrenzen. Na de hoveraanpassing slaagden alle 27 toepasselijke menu- en bewegingsscenario’s. De tijdelijke fixtures zijn opgeruimd en alle 77 technische controles zijn geslaagd.

## Takeover met touch en toetsenbord — 1.22.5

Op koch.test is ‘Woning kopen’ op 390, 820 en 1440 px geopend in Chrome met touch-emulatie. De tik op de onderwerplink volgde terwijl het label nog animeerde. Op dezelfde schermbreedtes is de route met alleen Tab, Enter en de pijltjestoetsen doorlopen, inclusief focus op de eerste overzichtslink van het gekozen rechtsgebied. Op desktop sloten Escape en focusherstel aan op de menutrigger. Beide muisroutes over de naastliggende tegels bleven werken. Login, anoniem beheer, de 404 en de lege zoekpagina gaven de verwachte HTTP-status.

De volledige reeks leverde 87 geslaagde en vier niet-toepasselijke scenario’s op. De animatieproef interpreteerde een synthetische klik als toetsenbordbediening. Na correctie van die invoer slaagde de proef bij de gerichte herhaling, samen met de desktop- en mobiele routes voor Enter en touch. De fixtures zijn opgeruimd en alle 77 technische controles zijn geslaagd.

## Strookopkomst, Enter vanuit het menu en laatste scheidslijn — 1.22.7

Bij geleidelijk scrollen op 390 en 1440 px begonnen de citaatstrook en fotokop op 6% dekking. Na circa 267 ms waren de tekst en kop op ongeveer 26% dekking en bewogen ze nog ruim 34 px. De strooklijn hield dezelfde dekking en positie. Bij verminderde beweging en zonder JavaScript was het citaat meteen volledig zichtbaar. Formulieren en laadbediening behouden hun klikposities tijdens de opkomst.

Op desktop ging de focus met Enter van ‘Onze rechtsgebieden’ in het geopende menu naar de eerste tegel. Met de pijltjestoets, Enter en Tab is ‘Samenwonen’ bereikt en geopend. Op 390, 820 en 1440 px heeft ‘Erfpacht’ ook in rust een onderlijn van 1 px. Login, anoniem beheer, 404 en leeg zoeken gaven de verwachte HTTP-status.

De definitieve volledige browserreeks had 88 geslaagde en vier niet-toepasselijke scenario’s, inclusief mobiel bijladen en de slidergrenzen. De tijdelijke fixtures zijn opgeruimd. Alle 77 technische controles zijn geslaagd.

## Mijn dossier in de topbar — 1.22.8

Chrome toont ‘Mijn dossier’ vóór ‘Contact’ op 992 en 1440 px. De link verwijst naar het voorlopige adres branding.nl en is bereikbaar met Tab. Op 390 en 820 px bleef de topbar verborgen. Geen horizontale overloop op de vier geteste breedtes. Login, anoniem beheer, de 404 en de lege zoekpagina gaven de verwachte HTTP-status.

De volledige browserreeks had 88 geslaagde en vier niet-toepasselijke scenario’s. De tijdelijke fixtures zijn opgeruimd. Alle 77 technische controles zijn geslaagd.

## Aansluiting grijs actievlak homepagehero — 1.22.9

Chrome mat nul hoogteverschil tussen de onderranden van het actievlak en de foto op 768, 820, 957, 960, 991, 992 en 1440 px, met en zonder JavaScript. Tijdens de actieve introanimatie bleven de onderranden op 768, 960, 991, 992 en 1440 px eveneens gelijk. De foto vult de volledige hoogte van de kolom. Login, anoniem beheer, de 404 en de lege zoekpagina gaven de verwachte HTTP-status.

De volledige browserreeks had 88 geslaagde en vier niet-toepasselijke scenario’s, inclusief de carrousel en de slidergrenzen. De tijdelijke fixtures zijn opgeruimd. Alle 77 technische controles zijn geslaagd.

## Mijn dossier in het mobiele menu en logo-uitlijning — 1.22.10

‘Mijn dossier’ is zichtbaar in het mobiele en tabletmenu en opent het ingestelde voorlopige adres. Touch gecontroleerd op 390 en 820 px met een nagebootste bestemming in Chrome. Op 1440 px staat de link in de topbar.

De K-stam wijkt circa 0,02 px af van het hart van de hero-lijn op 960, 991, 1100, 1199, 1380, 1400, 1440 en 1920 px. Op 768, 820, 992 en 1200 px blijft de linkerrand van het complete logo op 12 px van de schermrand. Geen horizontale overloop en geen overlap met de hoofdnavigatie. Login, anoniem beheer, de 404 en lege zoekresultaten gaven de verwachte HTTP-status.

De volledige browserreeks had 88 geslaagde en vier niet-toepasselijke scenario’s. De tijdelijke fixtures zijn opgeruimd. Alle 77 technische controles zijn geslaagd.

## Gewone links in het takeover-menu — 1.22.11

Hover op ‘Kennisoverzicht’ sluit het submenu ‘Over ons’ en het actieve rechtsgebied. Toetsenbordfocus op die link sluit het open paneel eveneens. De foto houdt haar kolom en ‘Kennisoverzicht’ opent bij klikken. Enter op ‘Over ons’ focust de eerste submenu-link. Alle 29 toepasselijke menu- en bewegingsscenario’s en 77 technische controles zijn geslaagd. De tijdelijke fixtures zijn opgeruimd.

## Aansluiting van tegels en menufoto — 1.22.12

Chrome meet op 992, 1100, 1199, 1200, 1440 en 1920 px nul ruimte tussen de tegelrijen en -kolommen. De boven-, onder- en zijranden sluiten aan op de foto en op het geopende rechtsgebiedpaneel. Login, anoniem beheer, 404 en lege zoekresultaten gaven de verwachte HTTP-status.

De volledige browserreeks had 88 geslaagde en vier niet-toepasselijke scenario’s, inclusief submenu’s en slidergrenzen. De tijdelijke fixtures zijn opgeruimd. Alle 77 technische controles zijn geslaagd.

## Gelijke linkkleur in Over ons — 1.22.13

Alle vier submenu-links hebben op 390, 820 en 1440 px de basiskleur RGB 192, 194, 194. De bovenste link behoudt haar lijn onder de rij bij hover. Login, anoniem beheer, 404 en lege zoekresultaten gaven de verwachte HTTP-status.

In de volledige browserreeks slaagden 87 scenario’s en waren vier niet van toepassing. De hero-proef las twee randen in afzonderlijke meetmomenten tijdens een schermwissel. Na gelijktijdige meting van beide randen slaagden de kleur- en rasterproeven op desktop en mobiel. De tijdelijke fixtures zijn opgeruimd. Alle 77 technische controles zijn geslaagd.

## Tabletmenu en vaste tekstpositie bij hover — 1.22.14

Op de zoekpagina opent hover op ‘Onze rechtsgebieden’ op 768, 895 en 991 px het tegelraster. Tussen de vier rechtsgebieden en de foto bleef de bovenkant van het raster gelijk op zeven breedtes van 768 tot 1920 px. Tijdens hover is voor de tegeltekst 0 px beweging en voor het icoon 4 px omhoog gemeten. De onderwerplinks voeren een fade zonder verplaatsing uit. De lokale login, beheerroute, 404 en lege zoekpagina gaven de verwachte status.

De volledige browserreeks had 88 geslaagde en vier niet-toepasselijke scenario’s, inclusief de tablet-hoverroute, touch, toetsenbordbediening en slidergrenzen. De tijdelijke fixtures zijn opgeruimd. Alle 77 technische controles zijn geslaagd.

## Figma-vergelijking alle openbare routes — 1.22.15, 24 november 2026

Vergeleken met 21 Figma-frames. Vastgelegd zijn 43 routes op 1440 en 375 px, met afzonderlijke menuopnames voor desktop, tablet en mobiel. Na de wijzigingen leverden de 86 routeweergaven 84 maal HTTP 200 en tweemaal de verwachte HTTP 404 op. Alle weergaven hadden een hoofdkop en geen horizontale documentoverloop. Bronnen en bevindingen staan in output/figma-audit-12215/VERGELIJKING.md. Voor pagina’s zonder eigen frame is naar de gedeelde opbouw gekeken.

Gerichte Chrome-controle op 320, 375, 768 en 1440 px. ‘Mijn dossier’ blijft binnen beeld en op dezelfde plek in de mobiele menustanden, ook bij aanraken in Chrome. Zoeken op ‘woning’ toont drie resultaten. De lege zoekterm met onmogelijke waarde geeft de verwachte lege toestand. Op 1440 px is het groene zoekvlak 384 px hoog en het invoerveld 996 × 52 px. De kantoorhero toont de lagere uitsnede op Over ons en Veelgestelde vragen, met passende afbeeldingsmaten per schermbreedte. De mobiele footer is op 375 px 333 px hoog tegenover 665 px voorheen. Telefoon, e-mail, kantoorlinks en juridische links blijven zichtbaar. Het artikel gebruikt één opening en een machineleesbare publicatiedatum.

De lokale login gaf HTTP 200, anoniem beheer HTTP 302, lege zoekresultaten HTTP 200 en de ontbrekende pagina HTTP 404. De volledige browserreeks had 88 geslaagde en vier niet-toepasselijke scenario’s, inclusief submenu’s, toetsenbord, touch-emulatie en slidergrenzen. Tijdelijke fixtures zijn opgeruimd. Alle 77 technische controles zijn geslaagd. De formulierverzending is niet beproefd in deze ontwerpcontrole.

## Tweede Figma-ronde en Over ons vanuit de header — 1.22.16

De vijf componenten zijn op 320, 375, 768, 992 en 1440 px gericht gecontroleerd in Chrome. De vijf illustratiestroken op Onroerend goed hebben vanaf tablet een vaste bovenlijn. Op 1440 px is de specialistfoto 642 px breed. Mobiele reviewtabs wisselen naar het juiste citaat en behouden hun positie. Het actieve punt in de mobiele tijdlijn ligt op maximaal 0,65 px van het midden. De bestaande kennisfilters blijven werken en de vier publicatiekaarten renderen. Het rapport en de opnames staan in output/figma-audit-12216.

De desktopheader opent met klik en Enter het gevraagde paneel, met één actieve chevron. Bij Over ons gaat toetsenbordfocus naar de link Over Koch. Escape sluit het menu en herstelt focus op de betreffende opener. De gewone Over ons-link en de vijf geschiedenisitems blijven zonder JavaScript bereikbaar.

De browserreeks had 88 geslaagde en vier niet-toepasselijke scenario’s, inclusief submenu’s, touch-emulatie en slidergrenzen. De fixtures zijn opgeruimd en alle 77 technische controles zijn geslaagd. De lokale login gaf HTTP 200, anoniem beheer HTTP 302, lege zoekresultaten HTTP 200 en de ontbrekende pagina HTTP 404.

## Homepage en Over ons-preview — 1.22.17 en 1.23.0

Chrome bevestigde de homepage-labelkleuren, Figma-pijlen, gecentreerde tabs en de review in de ronde strook op 390, 820, 992 en 1440 px. Op 1440 px opent de hero-link met Enter de pagina ‘Over ons’. Het menuvlak loopt over de foto. De drie extra fotovarianten voor Over Koch, Ons team en Contactgegevens werden pas na aanwijzen opgevraagd. De onderliggende browsertest controleert daarnaast beeldwisseling bij toetsenbordfocus en het ontbreken van extra previews op mobiel.

De volledige browserreeks voor 1.23.0 had 88 geslaagde en vier niet-toepasselijke scenario’s. De fixtures zijn opgeruimd en alle 77 technische controles zijn geslaagd. Login, anoniem beheer, lege zoekresultaten en 404 gaven de verwachte statussen.

## Rechtsgebiedkleuren, linkgedrag en menu-animatie — 1.24.0

Chrome bevestigde de bovenregel ‘Erfrecht’, groene hover op de kantoorlink, dezelfde label-underline bij Kennisoverzicht en ‘Over ons’ en de labelkleuren van alle vier rechtsgebieden. De vier ondernemingsrechtelijke onderwerpstroken tonen de SVG’s en hun onderwerpen tonen de laptopfoto in de hero. Het gele CTA- en specialistvlak is gemeten op 1440 px. De eerste onderwerpstrook is ook op 390 px bekeken. Login, anoniem beheer, 404 en lege zoekresultaten gaven de verwachte statussen.

De animatietest meet bij muishover en toetsenbordselectie per menulabel een startpositie 36 px onder de rustpositie, 95 ms tussen opeenvolgende labels en een vaste positie voor de klikvlakken.

De volledige browserreeks had 89 geslaagde scenario’s en vier die niet van toepassing waren. De desktopnavigatietest zocht de ‘Over ons’-knop met een linkselector. Na correctie slaagde dezelfde proef op desktop en mobiel. De tijdelijke fixtures zijn opgeruimd en alle 77 technische controles zijn geslaagd.

## Formulierfocus en gelijke underlinehoogte — 1.24.1 en 1.24.2

Op 1440 px staan de underlines van Kennisoverzicht en ‘Over ons’ op dezelfde lijn, 4,5 px onder het tekstkader, met het menu open en gesloten. De regressietest vergelijkt ook de daadwerkelijke afstand ten opzichte van de tekst.

Chrome bevestigde de rand en buitenring van het offerteformulier op de homepage en alle vier rechtsgebiedpagina’s. De browserproef controleert de focuskleur op een invoerveld en een tekstvak, plus de rode foutstatus. Login, anoniem beheer, 404 en lege zoekresultaten gaven de verwachte statussen.

Van de volledige browserreeks slaagden 92 proeven en waren vier niet van toepassing. De tijdelijke fixtures zijn opgeruimd. Alle 77 technische controles zijn geslaagd.

## Paginavergelijking lijnen — 1.24.9

De beschikbare Figma-frames per paginatype zijn vergeleken met de lokale weergave. In Chrome zijn 43 routes doorgelopen op 375, 768, 992 en 1440 px zonder horizontale overloop of ongevangen JavaScript-fouten. Voor pagina’s zonder eigen mobiel frame gelden de gedeelde mobiele lijnregels en de beschikbare mobiele componentreferenties.

Contact is apart op negen breedtes van 320 tot 1920 px gemeten. Beide horizontale lijnen zijn exact één pixel en sluiten zonder tussenruimte aan. De buitenste verticale locatiekantlijnen komen op tablet mee. De binnenlijnen langs de kaarten komen op desktop mee. De 404 behoudt HTTP 404, de login en anonieme beheerdoorsturing werken en beide zoektoestanden zijn gecontroleerd.

CodeKit bouwde zonder fouten. Alle 77 technische controles slaagden. De volledige Playwright-reeks eindigde met 100 geslaagde en 6 overgeslagen scenario’s, inclusief submenu’s en slidergrenzen. De testfixtures zijn opgeruimd.

## Focusrand teamfilters — 1.24.10

Met Tab tonen Functie en Rechtsgebied één groene binnenrand op 390 en 1440 px. Login, afgeschermd beheer, lege zoekresultaten en 404 zijn gecontroleerd. Alle 77 technische controles en 100 browsertests slaagden. Zes scenario’s zijn overgeslagen. De browserfixtures zijn opgeruimd.

## CTA, hover en footer — 1.24.11–1.24.12

De vier gepubliceerde foto-CTA’s en de grijze CTA in een WordPress/Twig-proef zijn op zes breedtes van 320 tot 1920 px gecontroleerd. De grijze proef heeft geen pagina-inhoud gewijzigd. Tekst met foto gebruikt 26 px tussen alinea en tekstlink. De rode en gele rechtsgebiedpanelen zijn ook bij de desktop- en tabletgrens op de donkere linker kantlijn getest.

Chrome bevestigde bij de formulierknop, footerknop en tekstlink dezelfde hovercurve en duur. Beide knoppen bewegen 4 px omhoog. Bij verminderde beweging zijn deze overgangen uitgeschakeld. Contactlabels delen op acht breedtes dezelfde insprong. Op desktop zijn de tekstrijen per kolom vergeleken en zijn beide lijnen rond de ronde strook over de volle breedte gemeten.

De 77 technische controles, 100 browsertests en 10 gerichte tests op de laatste build slaagden. Zes scenario’s uit de volledige browserreeks zijn overgeslagen. Login, anoniem beheer, 404 en lege zoekresultaten zijn gecontroleerd.

## Verticale centrering ronde strook — 1.24.13

Op de homepage, Testament en Woning kopen delen de twee tekstblokken het midden van de strook op 992, 1440 en 1920 px. De gestapelde opmaak toont 24 px tussenruimte op 375 en 768 px. Login, anoniem beheer, 404 en lege zoekresultaten zijn gecontroleerd. Alle 77 technische controles en acht gerichte browsertests slaagden.

## Mobiele menutypografie — 1.24.14

Source Sans Pro Light en Semibold zijn op 320, 375, 500 en 767 px gecontroleerd met de daadwerkelijk geladen fonts. De rechtsgebiediconen zijn 18 px en het sluitkruis 16 px hoog naast het vergrootglas van 15 px. Hoofdmenu, rechtsgebieden, onderwerpen, Over ons, terugnavigatie en sluiten zijn doorlopen. Login, anoniem beheer, 404 en lege zoekresultaten zijn gecontroleerd. De 77 technische controles en 100 browsertests slaagden. Zes scenario’s zijn overgeslagen.

## Consistente menurijen en headerhover — 1.24.15–1.24.17

Op 320, 375, 500 en 767 px zijn hoofdmenu, Over ons en alle vier rechtsgebiedpanelen gecontroleerd op 20/28 px Source Sans Pro Light, kleurcontrast per kleurvlak, gedeelde rijhoogte en scheidingslijnen. Op zeven breedtes tot 1440 px is de ronde hoverachtergrond van 44 px gemeten voor de zoek- en menubediening. De focusring volgt de ronde vorm.

Op 500 px vult en leegt de rechtsgebiedlijn met muishover. De lijn werkt ook met toetsenbordfocus. Het icoon blijft op zijn plek en bij verminderde beweging is de overgang direct. Login, anoniem beheer, 404 en lege zoekresultaten zijn gecontroleerd. CodeKit bouwde zonder fouten, alle 77 technische controles en 100 browsertests slaagden en zes scenario’s zijn overgeslagen.

## Mobiele kantlijnen en hover op de homepage — 1.24.18–1.24.21

In lokaal Chrome zijn 44 openbare WordPress-pagina’s, twee zoekroutes en twee foutpaginaverzoeken gemeten op 320, 375, 500 en 767 px. Met en zonder JavaScript bleven de gemeten teksten, formuliervelden, cijferregels en actieve tijdlijn binnen de gedeelde kantlijn. Er was geen horizontale paginaoverloop. De rapporten en opnames staan in output/qa/mobile-kantlijn-1.24.21.

De browserproeven controleren de uitlijning in hoofdmenu, rechtsgebieden, onderwerppanelen en Over ons. Muishover is apart gecontroleerd op alle vier de rechtsgebiedenlijsten van de homepage, inclusief de geopende panelen en Terug. Alle rijen kregen dezelfde achtergrond en de vier accentkleuren bleven behouden. De tijdlijn behield het actieve jaar in het midden. Login gaf 200, anoniem beheer verwees door naar login, de ontbrekende pagina gaf 404 en de zoekroute zonder resultaten toonde haar lege toestand.

CodeKit bouwde zonder fouten. Alle 77 technische controles en 100 browsertests slaagden. Zes browserscenario’s zijn overgeslagen en tijdelijke fixtures zijn opgeruimd.

## Mobiele footer — 1.24.22

De linkerzijde van de vier contacticonen valt exact samen met de bijbehorende linkkolom erboven op 320, 375, 390, 500, 714 en 767 px. Visueel gecontroleerd op 320 en 714 px. Ook op 768, 992 en 1440 px is geen horizontale paginaoverloop gemeten. Login, anoniem beheer, de 404-route en de lege zoekweergave zijn gecontroleerd. CodeKit bouwde zonder fouten. Alle 77 technische controles en 100 browsertests slaagden, zes scenario’s zijn overgeslagen en tijdelijke fixtures zijn opgeruimd.

## Rechtsgebiedstrook, grafieken en zoekhover — 1.24.23

In lokaal Chrome en Playwright WebKit zijn de vier tabs op de homepage en op Rechtsgebieden doorlopen, inclusief pijltjestoetsen, de mobiele uitklaplijst, terugnavigatie en zichtbare panelen zonder JavaScript. Beide SVG-grafieken op Verdeling woning behielden hun verhouding op 320, 390, 768, 991, 1440, 1781 en 1920 px. De vervorming uit de Safari-screenshot was in Playwright WebKit vooraf niet reproduceerbaar. De desktopzoekcirkel meet 28 px en het klikvlak blijft 32 bij 32 px. De toetsenbordfocus, anonieme beheerlogin, 404 en de lege zoekweergave zijn gecontroleerd.

CodeKit bouwde zonder fouten en alle 77 technische controles slaagden. De volledige browserreeks leverde 99 geslaagde tests en zeven geplande skips op, inclusief controles van submenu's en slidergrenzen. De twee tests die nog naar het oude kaartraster zochten, slaagden na aanpassing op desktop en mobiel. De tijdelijke browserfixtures zijn opgeruimd.

## Openingsanimatie homepage — 1.24.24

Op `koch.test` bleven label, titel en intro bij het afronden exact uitgelijnd op 390, 820, 1440 en 1660 px. De foto bereikte tijdens het openen 106,5% schaal en keerde terug naar 100%. In een stilgezet Chrome-beeld was zichtbaar hoe het grijze vlak doorliep in de open ruimte naast de deels onthulde foto.

De volledige Chrome-suite op desktop en mobiel had 103 geslaagde controles en zeven niet-toepasselijke scenario’s. Onder meer de wisseling en grenzen van sliders, submenu’s, de werking zonder JavaScript en verminderde beweging zijn gecontroleerd. De tijdelijke fixtures zijn opgeruimd. Login gaf 200, anoniem beheer verwees naar de login, de foutpagina gaf 404 en zoeken zonder resultaten toonde de verwachte melding.

## Hero en takeovermenu — 1.24.25

De eerste foto zoomt van 109% naar 100% vóór de eerste sliderwissel. Chrome bevestigde een gedeelde kleurgrens voor tegel, tekst en icoon en een geleidelijke overgang van de rechterkolom. Bij het passeren van tussenlinks bleef de bestaande foto zichtbaar. De submenu-tekst en scheidingslijn bewogen samen op 390, 820 en 1440 px, met een vaste positie van de link en een meebewegende pijl op mobiel. De volledige browserreeks telde 104 geslaagde controles en acht niet-toepasselijke scenario’s. De 77 basiscontroles slaagden.

## FAQ, footer en lokaal team — 1.24.26

Op een onderwerpdetail en de losse FAQ-pagina bleef zonder JavaScript één antwoord tegelijk open. De browserreeks controleerde dit ook na twee AJAX-selecties. De linkteksten in de footer zijn met muis en toetsenbord gecontroleerd. Op het lokale teamoverzicht zijn beide unieke ingevulde Figma-kaarten en hun portretten gecontroleerd. Het nieuwe portret is op desktop en mobiel beoordeeld. De tijdelijke website-import is lokaal opgeruimd.

De Chrome-suite telde 106 geslaagde controles en acht niet-toepasselijke scenario’s. De tijdelijke fixtures zijn opgeruimd. Login gaf 200, anoniem beheer verwees naar de login, de foutpagina gaf 404 en zoeken zonder resultaten toonde de verwachte melding.

## Tegelhover en actieve submenu-onderstreping — 1.24.27

Chrome controleerde de aanwijstijd van 100 ms voor het wisselen tussen rechtsgebiedtegels. Bij het openen van ‘Over ons’ stond de onderstreping van 2 px op dezelfde hoogte als de inschuivende tekst. De volledige browserreeks telde 106 geslaagde controles en acht niet-toepasselijke scenario’s. De 77 basiscontroles slaagden. Login, anoniem beheer, de 404 en de lege zoekmelding gaven de verwachte respons.

## Teamkaarten en FAQ-overgang — 1.25.0–1.25.2

Het lokale teamoverzicht toont 14 Figma-portretten. Twaalf gekoppelde profielen hebben de openbare werkgegevens en functietitels. Twee voorbeeldprofielen hebben lege contact- en functievelden. Van de 22 rechtsgebiedtoewijzingen zijn er 17 voorlopig. De twee filters werken samen en behouden hun waarde bij herladen. De Figma-uitsneden en kaartopmaak zijn bekeken op 390, 820 en 1440 px.

De FAQ-overgang is in Chrome en Playwright WebKit op desktop en mobiel gemeten in beide richtingen. Eén antwoord blijft geopend bij wisselen en de overgang vervalt bij verminderde beweging. De FAQ blijft zonder JavaScript bruikbaar. CodeKit bouwde zonder fouten. Login gaf 200, anoniem beheer verwees naar de login, de foutpagina gaf 404 en zoeken zonder resultaten toonde de lege melding.

De volledige Chrome-reeks telde 110 geslaagde controles en acht overgeslagen scenario’s. Alle 77 basiscontroles slaagden. De tijdelijke browserfixtures zijn opgeruimd.

## Overzichten en portretstrook — 1.25.3

Op Koch zijn de afstanden rond de filters gemeten op 390, 768, 992, 1440 en 1920 px. Op die breedtes is geen horizontale overloop gemeten. Kennisoverzicht is op desktop naast Figma 1:4004 gelegd en op mobiel bekeken. Beide filtericonen laden en de lijn staat 13 px onder het filterlabel. Kennis- en teamkaarten hebben in Chrome dezelfde randbreedte van 0 px en dezelfde schaduw. Wissen werkt via AJAX en via een gewone link zonder JavaScript.

Het portret op Over ons werd op desktop en mobiel van rechts naar links onthuld zonder transformatie van de foto. Bij verminderde beweging en zonder JavaScript was de foto geheel zichtbaar. De login gaf 200, anoniem beheer verwees naar de login, de foutpagina gaf 404 en een lege zoekopdracht toonde de lege melding.

CodeKit bouwde zonder fouten. De volledige Chrome-reeks telde 114 geslaagde tests en acht niet-toepasselijke scenario’s, inclusief submenu’s en slidergrenzen. Alle 77 basiscontroles slaagden. De browserfixtures zijn opgeruimd.

## Kantlijnen bij gerelateerde artikelen — 1.25.4

Op Samen verder zijn de kaart- en kopranden in Chrome gemeten op 320, 390, 767, 768, 991, 992, 1200, 1440, 1600 en 1920 px. Vanaf 768 px volgen de buitenste kaarten de twee verticale kantlijnen. Tussen de kaarten is 24 px gemeten. Op mobiel vallen de gestapelde kaarten op dezelfde contentmarge als de kop. Op alle gemeten breedtes past de pagina horizontaal in het venster. De kaartfoto’s en de uitlijning zijn op 390 en 1440 px visueel gecontroleerd.

CodeKit bouwde zonder fouten. De 77 basiscontroles en 23 starter-browsertests slaagden, inclusief submenu’s en slidergrenzen. Eén scenario was niet van toepassing en de browserfixtures zijn opgeruimd. Login, anoniem beheer, de 404 en de lege zoekweergave gaven de verwachte respons.

## Afwerking van gerelateerde artikelen — 1.25.5

De kaarten van Samen verder zijn vergeleken met het Figma-artikelframe 1:1357 en de teamkaart 27:20429. Op 390, 768, 1200 en 1440 px mat Chrome bij alle drie kaarten dezelfde randbreedte, hoek, witte achtergrond en schaduw als bij Ons team. De afbeeldingen, publicatielabels, kantlijnen en toetsenbordactie zijn gecontroleerd. De pagina paste op alle vier breedtes in het venster.

Alle 77 basiscontroles en 12 gerichte Chrome-tests slaagden. Daaronder vallen de kaarten, archieffilters, het megamenu en slidergrenzen. De fixtures zijn opgeruimd. Login, anoniem beheer, de 404 en de lege zoekweergave gaven de verwachte respons.

## Gerelateerde kaarten op het inhoudsraster — 1.25.6

Op Samen verder vallen de foto, het bijschrift, de kop ‘Lees meer’ en de eerste kaart op dezelfde linkerrand. De laatste kaart volgt de buitenrand van de artikelinhoud. Chrome bevestigde dit op 320, 390, 767, 768, 991, 992, 1200, 1440, 1600 en 1920 px, met 24 px tussen de kaarten en zonder horizontale overloop. Op 1440 px is de overgang van foto naar raster ook visueel vergeleken.

CodeKit bouwde zonder fouten. Alle 77 basiscontroles en zes gerichte browsertests slaagden. Login, anoniem beheer, de 404 en de lege zoekweergave gaven de verwachte respons. De tijdelijke browserfixtures zijn opgeruimd.

## Kennisartikel en kaartlinks — 1.25.7–1.25.8

Samen verder en De volgende stap voor uw onderneming zijn gecontroleerd op 390, 768 en 1440 px. De titel en intro staan samen voor de onderste scheidingslijn. De eerste tekstalinea staat één keer op de pagina. Er is geen horizontale overloop gemeten. Op desktop is de introductie naast Figma-frame 1:1357 bekeken. Bij hover op desktop en bij toetsenbordfocus zijn titel, ‘Lees meer’, onderstreping en pijl gelijk gekleurd. Gemeten waarden zijn #A34842 voor Familierecht en #8C6900 voor Ondernemingsrecht.

De CodeKit-build, 77 basiscontroles en 10 gerichte browsertests slaagden. Login, anoniem beheer, de 404 en de lege zoekweergave gaven de verwachte respons. De tijdelijke fixtures zijn opgeruimd.

## Takeover en tabletheader — 1.25.9

De header is bij 768 px naast Figma-frames 205:7225, 205:7614 en 205:7520 gelegd. De logo-inset, offerteknop en twee originele iconen zijn gemeten. Chrome is getest op 768 × 844, 810 × 610, 820 × 500 en 991 × 850 px. Met muis bleef het paneel bij aanwijzen op zijn plek. Bij tik en klik wisselden de tegels. De boven- en onderkant van ‘Hoofdmenu’ waren bereikbaar, ook in de korte vensters. Shift+Tab toonde de focusrand en Enter bracht de focus terug naar ‘Onze rechtsgebieden’.

CodeKit bouwde zonder fouten. De volledige Chrome-reeks telde 118 geslaagde tests en acht niet-toepasselijke scenario’s. Alle 77 basiscontroles slaagden. De tijdelijke fixtures zijn opgeruimd. Login, anoniem beheer, de 404 en de lege zoekweergave gaven de verwachte respons.

## Footer, takeover en teasers — 1.25.10

De footer is gemeten van 390 tot 1920 px, inclusief de grenzen 767/768, 991/992 en 1199/1200 px. Op tablet staan logo en ondertekst gecentreerd boven drie gelijke kolommen met 40 px tussenruimte. De weergave is op 924 px visueel gecontroleerd. De linkerranden van hoofdmenu en onderste takeover-rij vallen samen op tablet en desktop, ook op tablet met een basislettermaat van 20 px.

Kaarttitel, linktekst en pijl hebben dezelfde kleur bij hover en focus op Kennisoverzicht, bij gerelateerde artikelen, op Ons team en bij de locatiekaarten. CodeKit bouwde zonder fouten. De volledige Chrome-reeks telde 118 geslaagde tests en acht niet-toepasselijke scenario’s. Alle 77 basiscontroles slaagden. Login, anoniem beheer, 404 en leeg zoeken zijn gecontroleerd. De tijdelijke fixtures zijn opgeruimd.

## Responsieve header, takeover en mobiele afwerking — 1.25.11

Op 1016 × 710, 1440 × 540 en 1673 × 715 px behouden het hoofdmenu en de onderste linkrij dezelfde positie bij wisselen tussen Hoofdmenu, Over ons en een rechtsgebied. In een kort desktopvenster scrollt een langer submenu naar de met het toetsenbord gekozen link. De tabletproef controleert de terugknop ook op 810 × 610 en 820 × 500 px. De mobiele proeven meten de uitlijning van de menupictogrammen en de entree van de onderste actielinks en alle Terug-knoppen.

Op de lokale WordPress-site zijn elf paginatypen op 320, 375, 390 en 600 px gecontroleerd op horizontale overloop. De mobiele footer, historie en cijferstrook zijn naast de beschikbare Figma-frames gelegd. Een vertraagde fotolaadproef bevestigde dat het portret pas na laden wordt onthuld en tijdens het openen van het masker op dezelfde plek blijft. Login, de anonieme beheerredirect, de 404 en de lege zoekweergave zijn gecontroleerd.

CodeKit bouwde zonder fouten. Chrome rapporteerde 120 geslaagde tests en tien niet-toepasselijke scenario’s. Alle 77 basiscontroles en de releasecontrole slaagden. De fixtures zijn opgeruimd. Het browserrapport staat in `output/playwright/report/index.html`. Opnamen en meetresultaten staan in `output/mobile-review/`.

## Zoeken, tabbeelden, footer en strokenbeheer — 1.25.12–1.25.13

Het zoekscherm is naast Figma 1:1129 gelegd en gemeten op 320, 390, 820, 1024, 1199 en 1440 px. Op desktop meten het zoekveld en de afgeronde miniaturen respectievelijk 996 × 52 en 94 × 103 px. ‘Laad meer’ voegt de volgende resultaten toe aan dezelfde lijst. De zoekpagina blijft bereikbaar bij wissen en herladen. De zoekterm, afbeeldingen en vervolgpagina werken ook zonder JavaScript.

WordPress bevestigt dat de 28 afzonderlijk ingestelde hero-afbeeldingen als uitgelichte afbeelding zijn gekoppeld en dat alle negen verplaatste editorteksten in Tekst-stroken staan. De vier rechtsgebiedfoto’s zijn na tabwissels gedecodeerd. Het oude afbeeldingsveld ontbreekt in het gesynchroniseerde ACF-schema. De 22 beschikbare strooktypen renderen in alfabetische volgorde met eigen naam op de private demopagina Stroken. De ongebruikte standaardvoorbeeldpagina staat in de prullenbak. Bij reguliere aanvragen blijven de tijdelijke browserfixtures uit de lijst en uit de zoekresultaten.

De footeractiebalk toont de oorspronkelijke CTA-titel. De aparte footertekst, het KvK-nummer en precies drie home-reviewtabs zijn in WordPress gecontroleerd. In Chrome zijn de actieve tabtint, de teruggaande hoveranimatie, de vier mobiele rechtsgebiedkleuren, de per-regel reviewanimatie en de rode tint van ‘Meer informatie’ gecontroleerd.

De volledige Chrome-reeks gaf 122 geslaagde tests en tien niet-toepasselijke scenario’s. De 77 basiscontroles slaagden. Na de laatste CSS- en FAQ-details slaagden vier gerichte tests op desktop en mobiel. Login, de anonieme beheerredirect, 404 en de lege zoekweergave zijn gecontroleerd. De tijdelijke browserfixtures zijn opgeruimd. Het volledige browserrapport staat in `output/editor-review/full-browser-report/`.

De definitieve publieke scan controleerde 59 URL’s, 118 weergaven en 2222 beeldverwijzingen met nul fouten en nul aandachtspunten. De eerste scanmelding over de FAQ-pictogrammaten is gecorrigeerd. Twee incidentele decodeermeldingen bij kantooriconen op één teampagina waren op beide schermmaten niet reproduceerbaar en keerden in de laatste scan niet terug. Het rapport staat in `output/editor-review/site-audit/index.html`.

## Teamdetailpagina — 1.25.14

Belinda Brouwer en Wietske van der Koogh zijn in Chrome gecontroleerd op 320, 390, 768, 992 en 1440 px. Het portret staat onder de gegevens op mobiel en ernaast vanaf 768 px. De portretten laden ook zonder JavaScript en de biografie van Wietske blijft zichtbaar onder het profiel. Alle 14 profielen uit Ons team laden hun portret op 320 en 1440 px zonder horizontale overloop. De login, de redirect vanuit anoniem beheer, de 404 en lege zoekresultaten geven de verwachte respons.

De volledige Chrome-reeks gaf 123 geslaagde tests en tien niet-toepasselijke scenario’s. Eén mobiele test voor de portretanimatie op Over ons kreeg tijdens de reeks een WordPress-onderhoudspagina. De test slaagde bij herhaling op desktop en mobiel. De basiscontrole slaagde op alle 77 checks.

## Inhoudstypen in het Koch-thema — 1.25.15

Voor en na het deactiveren van Koch Website zijn de registratie, labels, rechten, URL’s, uitgelichte afbeeldingen en taxonomiekoppelingen vergeleken. De uitkomst was identiek voor vier kennisartikelen, 14 teamleden en vier rechtsgebiedtermen. Ook de blokkade voor uitgaande WordPress-mail in de lokale omgeving werkt na de wijziging. De team- en kennisoverzichten, beide detailtypes, de zoekpagina en de taxonomie-URL gaven status 200. Na deactivering slaagden alle 14 gerichte browsertests op desktop en mobiel en alle 78 basiscontroles. De tijdelijke browserfixtures zijn opgeruimd.

## Scrollprestaties — 1.25.16

Koch Website is uit de lokale WordPress-pluginmap gehaald. WordPress biedt de plugin niet meer aan. De inhoudstypen en taxonomie zijn geregistreerd via het thema. De team-, kennis- en rechtsgebiedroutes zijn na verwijdering gecontroleerd.

Met een herhaalbaar scrollgebaar in headless Chrome zijn de homepage op 1440 en 390 px en Over ons en Kennisoverzicht op 1440 px gemeten. Op de desktop-homepage daalde het aantal gemeten stijlupdates tijdens de proef van 225 naar 121. Op mobiel daalde het van 225 naar 125. Framestappen van meer dan 50 ms kwamen tijdens die homepageproeven niet voor. Op Over ons waren het er vijf per proef met animaties en nul in de proef met verminderde beweging. De JSON-metingen staan in `output/scroll-performance/`.

Op Over ons gaven beide controleproeven vijf framestappen boven 50 ms. Met uitsluitend het portretmasker tijdelijk uitgeschakeld in de testbrowser waren het er nul. Met uitsluitend de entree van de geschiedeniskaarten uitgeschakeld waren het er vier. De meting wijst daarmee het portretmasker aan als hoofdoorzaak op deze pagina. De aanpassing in 1.25.16 betreft de header.

CodeKit bouwde zonder fouten. Chrome rapporteerde 124 geslaagde tests en tien niet-toepasselijke scenario’s. De 78 basiscontroles en de releasecontrole slaagden. De tijdelijke browserfixtures zijn opgeruimd.

## Portretonthulling — 1.25.17

Het schuivende kader onthult het portret op Over ons van rechts naar links, terwijl de foto door de tegengestelde beweging op dezelfde plek blijft. Chrome meet tijdens de onthulling minder dan een halve pixel positieverschil. De rechterkant is halverwege zichtbaar terwijl de linkerkant nog bedekt is. De animatie wacht op de gedecodeerde foto. Bij verminderde beweging blijft de volledige foto zichtbaar.

Dezelfde scrollproef op Over ons gaf op 1440 px vóór de wijziging vijf framestappen boven 50 ms per meting. Twee herhalingen na de wijziging op 1440 px en één op 390 px gaven nul framestappen boven 50 ms. De meetgegevens staan in `output/scroll-performance/portrait-optimized.json`. Alle twaalf gerichte Chrome-tests en 78 basiscontroles slaagden. Op beide breedtes is de volledige foto ook zonder JavaScript gecontroleerd.

## ACF-veldgroepen — 1.25.18

Negen dubbele ACF-definities zijn naar de prullenbak verplaatst. Menu-inhoud is vanuit de bestaande JSON gesynchroniseerd. Het ACF-overzicht toont zeven unieke veldgroepen. De JSON-bestanden en de opgeslagen inhoud van pagina’s, teamleden, kennisartikelen, Website-inhoud en menu’s zijn voor en na vergeleken. De bewerkschermen van de homepage, een kennisartikel, een teamlid en Website-inhoud zijn in Chrome gecontroleerd. De basiscontrole meldt nu dubbele groepssleutels.

## Portret, FAQ, zoeken en 404 — 1.25.19–1.25.23

De portretonthulling blijft wachten als slechts de onderste rand van het scherm de foto raakt. Vanaf 30% zichtbaarheid beweegt de maskerrand van rechts naar links terwijl de foto op haar plek blijft. Dit is gecontroleerd op Over ons op desktop en mobiel en aanvullend op Familierecht op 1376 px.

In de FAQ-strook en op het overzicht starten openen en sluiten op hetzelfde moment en duren beide 300 ms. Snel heen en weer wisselen eindigt met het laatst gekozen antwoord open. De zoekpagina blijft leeg vóór invoer en na wissen. Een ingevulde zoekterm kan treffers, vervolgresultaten of de melding zonder treffers tonen. FAQ en zoeken zijn ook zonder JavaScript gecontroleerd.

Figma-frame 1:1101 is vergeleken met de publieke 404 en het 404-tabblad in Website-inhoud. De kop en teruglink komen overeen. Een lege toelichting levert geen extra tekst op. Vier ontbrekende ACF JSON-groepen zijn geëxporteerd vanuit de actieve WordPress-groepen. Sleutels, namen, typen en labels zijn vergeleken met de eerdere inspectie.

De volledige Chrome-reeks vond dat het verlaten van het FAQ-zoekveld een dubbele AJAX-aanvraag kon veroorzaken. Na de correctie slaagden alle zestien gerichte browserregressies op desktop en mobiel. De 78 basiscontroles slaagden.

## Portret na tabbladwissel — 1.25.24

De Chrome-proef op Over ons begint met een achtergrondtabblad en een vertraagde foto. Bij 10% zichtbaarheid wacht de animatie verder, ook na een tweede tabbladwissel. Vanaf 30% schuift de maskerrand van rechts naar links. Halverwege is rechts zichtbaar en links nog afgedekt. De gemeten fotopositie blijft binnen een halve pixel gelijk. Dit is getest op 1440 en 390 px. Op beide breedtes blijft de volledige foto zichtbaar met verminderde beweging en zonder JavaScript.

De login toont status 200, anoniem beheer verwijst door naar de login, een onbekende route toont status 404 en een zoekterm zonder treffers toont de lege-resultaatmelding.

CodeKit bouwde zonder fouten. De gerichte Chrome-reeks voor animaties en basisinteracties gaf 41 geslaagde tests en vijf niet-toepasselijke desktop- of mobiele scenario’s. De reeks controleerde onder meer submenu’s en slidergrenzen. De tijdelijke fixtures zijn opgeruimd. De 78 basiscontroles en de releasecontrole tegen HEAD slaagden.

## Trackpad, citaat, fotostrook en strokenopschoning — 2.0.0

Op Over ons wijzigt een horizontaal trackpadgebaar de actieve geschiedeniskaart en de geselecteerde datum. De algemene collectieslider verwerkt ook kleine opeenvolgende horizontale delta’s en gaat één keer per gebaar verder. Verticale invoer en de uiteinden blijven vrij. Ook de homehero reageert op een handmatig gebaar met verminderde beweging. De toetsenbordbediening, slidergrenzen en galerijweergave zijn via dezelfde browserfixtures gecontroleerd.

Het homecitaat verschijnt per regel. Daarna komen naam en bron na elkaar in beeld. Zonder JavaScript is de originele tekst met bron zichtbaar. De fotostrook volgt de aanwijzer en zoomt verder bij link-hover. Het fotovlak blijft bedekt en het spiegelbeeld sluit aan bij de uiterste aanwijzerposities op 768, 1024, 1440 en 1920 px. In Chrome op 390 px en bij verminderde beweging blijft de foto statisch.

De vijf verwijderde layouts stonden alleen op de private voorbeeldpagina. Van die pagina zijn 17 bestaande stroken behouden. Synchronisatie op de bestaande veldgroepsleutel heeft de overige veldsleutels, veld-ID’s en opgeslagen strookinhoud behouden. Het bewerkscherm van Stroken toont 17 opgeslagen stroken en dat van Over ons vijf, met op beide dezelfde 17 beschikbare typen. Ook de login, anonieme beheerredirect, 404 en lege zoekresultaten zijn gecontroleerd.

De volledige Chrome-reeks gaf 128 geslaagde en tien niet-toepasselijke scenario’s. Twee tests zochten de gezamenlijke fade nog op de oude citaatwrapper. Na aanpassing van die verwachting slaagden beide scenario’s, samen met de nieuwe regel- en bronanimatietest op desktop en mobiel. De 78 basiscontroles en de releasecontrole tegen HEAD slaagden. De tijdelijke browserfixtures zijn opgeruimd. CodeKit bouwde de assets zonder fouten, met bestaande Sass-waarschuwingen.

## Portret in Safari — 2.0.1

Op Over ons meldde macOS WebKit de luie afbeelding voor bronselectie al als compleet, met een lege `currentSrc` en een natuurlijke breedte van nul. De vorige laadcontrole annuleerde daarop het masker. De herstelde versie houdt het masker gereed tot de foto is geladen en gedecodeerd.

Dezelfde pagina is in macOS WebKit gemeten op 1446 × 856 px met WordPress-beheerbalk en op 390 × 844 px zonder beheerbalk. Bij 10% zichtbaarheid wacht het masker. Tijdens de onthulling is rechts zichtbaar terwijl links nog afgedekt is. De horizontale fotopositie blijft op alle meetpunten gelijk. Acht Chrome-regressies, de weergave zonder JavaScript, de login, beheerredirect, 404, lege zoekresultaten en alle 78 basiscontroles slaagden. CodeKit bouwde zonder fouten.

## Uitzoomend portret — 2.0.2

Op Over ons zoomt het portret tijdens de onthulling van 110% naar 100%. In macOS WebKit is de tussenstand gemeten terwijl rechts al zichtbaar is en links nog afgedekt. Het beeldcentrum bleef op alle meetpunten op dezelfde plek, op 1446 × 856 px met beheerbalk en op 390 × 844 px. Bij verminderde beweging en zonder JavaScript staat het portret direct op normale grootte.

CodeKit bouwde zonder fouten. Acht Chrome-regressies op desktop en mobiel slaagden, waaronder portret, submenu’s, slidergrenzen en 404. Login, anonieme beheerredirect en lege zoekresultaten zijn rechtstreeks gecontroleerd. De 78 basiscontroles en de releasecontrole tegen de startcommit `b6940db` slaagden.

## Tekst met beeld en strokenopschoning — 3.0.0

36 grafiekrijen op 18 pagina’s zijn omgezet naar Tekst met beeld. De staafafbeeldingen kregen links, de ringafbeeldingen rechts. Beide gebruiken de oorspronkelijke mediabestanden. Bovenregel, kop, tekst, link, bijschrift en strookvolgorde zijn vóór opslag vergeleken. Collectie is uit de private Stroken-pagina en Ons team gehaald. De gelijktijdige synchronisatie behield de bestaande ACF-groepssleutel, het groeps-ID en de ID’s van alle overgebleven velden. Achtergebleven verwijzingen naar verwijderde velden zijn opgeruimd.

De bewerkschermen van Stroken en Woning kopen tonen 14 beschikbare typen, de opgeslagen beeldposities en het bijschrift. Stroken toont 16 voorbeelden, waaronder Tekst met beeld in meerdere opstellingen. Op Woning kopen is op 390, 768, 1024 en 1440 px vergeleken met de vorige weergave. Bestands-URL’s, altteksten en bijschriften zijn identiek. De grafieken behouden hun posities en afmetingen binnen één pixel. Ons team toont 14 teamkaarten en Kennisoverzicht toont de kenniskaarten. Ook login, anonieme beheerredirect, 404 en lege zoekresultaten zijn gecontroleerd.

De volledige Chrome-reeks slaagde met 130 tests en tien niet-toepasselijke scenario’s. De 78 basiscontroles slaagden en de tijdelijke fixtures zijn opgeruimd.

## Reviewnamen, beeldvlak en cijfers — 3.0.2

De reviewnaam heeft groen bij hover, selectie en zichtbare toetsenbordfocus. Bij Erfpacht is het lichtgrijze vlak vanaf het midden tot de rechter schermrand gemeten. Tekst met beeld schildert dit vlak op desktop wanneer de afbeelding rechts van de tekst staat.

De cijferstrook op Over ons is vergeleken met Figma 28:21358 en 228:6034. Op 1440 px meet de strook 523 px hoog. De scheidingslijn loopt vanaf x810 tot de rechter kantlijn bij x1320, op y260 binnen de strook. Ook op 768 en 1024 px sluit de lijn aan. Op 390 px zijn alle drie de scheidingslijnen zichtbaar. Het cijferlettertype volgt de mobiele en desktopreferentie. De labels staan dichter bij de waarden, met behoud van de website-inhoud en de telanimatie.

Na de afwerking slaagden 20 gerichte Chrome-tests op desktop en mobiel en alle 78 basiscontroles. CodeKit bouwde zonder fouten, met bestaande Sass-waarschuwingen.

## ACF-veldnamen — 3.0.1

In lokaal WordPress zijn de drie bestaande ACF-veldgroepen gesynchroniseerd. Veldsleutels, veld-ID’s en opgeslagen inhoud zijn vergeleken. Elke groepssleutel komt één keer voor.

Chrome toont Label, Titel, Introductie en Primaire knop zonder veldhulp onder Hero op Stroken en Woning kopen. Label is ook gecontroleerd in de stroken en bij de overzichtsintroducties in Website-inhoud. Login, beheerredirect, 404 en lege zoekresultaten gaven de verwachte uitkomst. Negen browsercontroles voor menu’s en slidergrenzen slaagden op desktop en mobiel. De mobiele beheerbalktest is op desktop overgeslagen. Alle 78 basiscontroles en de releasecontrole tegen HEAD slaagden.

## Mediabijschrift bij Tekst met beeld — 3.0.3

De 18 ingevulde strookbijschriften verwezen naar dezelfde afbeelding en hadden dezelfde tekst. In lokaal WordPress staat die tekst nu één keer bij het mediabestand. De bestaande ACF-strokenveldgroep is gesynchroniseerd met behoud van de overige veld-ID’s en zonder dubbele groepssleutels.

Chrome bevestigde het bijschrift in het mediabewerkscherm, de afwezigheid van het losse veld op Stroken en Woning kopen en dezelfde bijschrifttekst bij Verdeling woning op 390 en 1440 px. De grafieken, submenu’s en slidergrenzen slaagden in 11 browsercontroles. De mobiele beheerbalkproef is op desktop overgeslagen. Login, beheerredirect, 404, lege zoekresultaten, alle 78 basiscontroles en de releasecontrole tegen HEAD slaagden.

## Decoratieve lijnen en bannerzoom — 3.1.3

Op de lokale homepage in Chrome komt de linker kaderlijn één strook tegelijk in beweging. Bij verschillende strookhoogtes, de horizontale lijn en de SVG-boog is 950 CSS-pixels per seconde gemeten. De boog wacht buiten beeld en blijft na terugscrollen zichtbaar. Ook 390 px mobiel, verminderde beweging en de weergave zonder JavaScript zijn gecontroleerd. Bij de Erfrecht-banner bleef de fotoschaal gelijk tijdens een korte hover over de link en zoomde de foto in na 160 ms aanhoudende hover.

De 78 basiscontroles en de releasecontrole tegen HEAD slaagden. De volledige Chrome-reeks op desktop en mobiel gaf 130 geslaagde tests en tien niet-toepasselijke scenario’s. Submenu’s en slidergrenzen zijn gecontroleerd. De tijdelijke fixtures zijn opgeruimd. Login, beheerredirect, 404 en lege zoekresultaten gaven de verwachte HTTP-status en weergave. Chrome meldde bij de login een JavaScript-fout in WordPress’ `user-profile.min.js` bij het opvragen van `serialize`.

## Hover en opkomst van het takeovermenu — 3.1.1 en 3.1.4

Op koch.test gecontroleerd in Chrome op 1440, 850 en 390 px. Bij ‘Over ons’ wisselt de foto bij muishover op desktop en keert de foto van ‘Over Koch’ terug zodra de muis de sublink verlaat. De vier rechtsgebiedtegels behouden hun klikvlakken terwijl iconen en labels op desktop en tablet binnenkomen. Ook wisselen tussen submenu’s, toetsenbordfocus, Escape en verminderde beweging zijn gecontroleerd.

De volledige browserreeks voor de hoverwijziging gaf 129 geslaagde controles, tien overgeslagen en één fout door een ontbrekend Playwright-tracebestand. De herhaling voor beide menuwijzigingen slaagde met 23 geslaagde controles en vijf schermspecifieke skips, inclusief de eerder afgebroken desktopproef, de drie menuvarianten en slidergrenzen. De fixtures zijn opgeruimd. Alle 78 basiscontroles en de releasecontrole tegen HEAD slaagden. De lokale login geeft 200, anoniem beheer verwijst naar login, de ontbrekende pagina geeft 404 en zoeken zonder resultaten toont de lege-resultaatmelding.

## CTA-regelanimatie en bannerparallax — 3.1.5 en 3.1.6

In Chrome op koch.test verschijnen beide titelregels van de gele CTA achter elkaar op 1440 en 390 px. De link begint 60 ms na het einde van de laatste regel in te faden. Titel en link zijn ook zonder JavaScript direct bruikbaar. Op desktop reageren de Erfrecht-foto en zijn spiegelbeeld gelijk op scrollen. Muisbeweging verplaatst de foto niet en het tekstvlak houdt zijn positie binnen de banner. Op 390 px en bij verminderde beweging staat de parallax uit.

Acht gerichte Chrome-tests voor CTA, fotobanner, quote en herocarrousel slaagden op desktop en mobiel. De browserfixtures zijn opgeruimd. Aanvullend gecontroleerd zijn het Erfrecht-submenu, Escape met focusherstel, het rondlopen van de herocarrousel, login, de anonieme beheerredirect, 404 en lege zoekresultaten. Alle 78 basiscontroles en de releasecontrole tegen HEAD slaagden. CodeKit bouwde zonder fouten met bestaande Sass-waarschuwingen.

## Fotobanner zonder hoverzoom — 3.1.8

In Chrome behoudt de Erfrecht-foto bij hover dezelfde grootte. Bij 180 px scrollen verschuift het beeld 14,3 px op 1440 × 1000, 19,8 px op 1440 × 720 en 10,3 px op 768 × 860. Foto en spiegelbeeld bewegen gelijk en sluiten op elkaar aan. De boven- en onderrand blijven bedekt aan beide uiteinden van de parallax. Op 390 px en bij verminderde beweging staat de parallax uit.

Zes gerichte browsertests voor fotobanner, CTA en herocarrousel slaagden op desktop en mobiel. Ook het Erfrecht-submenu, Escape met focusherstel, login, anonieme beheerredirect, 404 en lege zoekresultaten zijn gecontroleerd. De browserfixtures zijn opgeruimd. Alle 78 basiscontroles slaagden en CodeKit bouwde zonder fouten, met bestaande Sass-waarschuwingen.

## Scrollprestaties fotobanner — 3.1.10

Een vergelijking met gesimuleerde muiswielbeweging in Chrome op 1920 × 1080 en 2× pixeldichtheid gaf over drie proeven twee frame-intervallen boven 25 ms bij twee bewegende lagen en nul bij één gezamenlijke laag. Het 95e percentiel bleef in beide varianten rond 16,8 ms. Deze meting geldt voor de lokale testmachine.

Op 768, 1440 en 390 px zijn beelddekking, vaste fotogrootte bij hover en de mobiele weergave gecontroleerd. De parallax verplaatste de foto op 1440 × 1000 14,3 px per 180 px scroll vanuit het midden. Zes gerichte Chrome-tests voor banner, CTA en herocarrousel en alle 78 basiscontroles slaagden. Ook verminderde beweging, het Erfrecht-submenu, Escape met focusherstel, login, anonieme beheerredirect, 404 en lege zoekresultaten zijn gecontroleerd. De browserfixtures zijn opgeruimd.

## Lijnen bij herstelde scrollpositie — 3.1.7

In Chrome gecontroleerd op de lokale homepage bij herladen midden in de quotestrook, terugnavigeren en rechtstreeks openen op een anker. De kaderlijn en de boog beginnen bij de bovenrand van de herstelde viewport, het bovenliggende horizontale lijnstuk blijft zichtbaar en de herolijn speelt niet af. Op 390 px is ook de herstelde scrollpositie en afwezigheid van horizontale overloop bevestigd.

De 19 gerichte browserproeven voor herladen, lijnen, hero, banner, quote, submenu’s, slidergrenzen, AJAX en 404 slaagden. De desktopspecifieke herlaadproef is op mobiel overgeslagen. De fixtures zijn opgeruimd. Login, anonieme beheerredirect en lege zoekresultaten gaven de verwachte uitkomst. De 78 basiscontroles en de releasecontrole tegen HEAD slaagden.

## Lijnen in voorbijgescrolde stroken — 3.1.9

In Chrome is op de homepage met één snelle wielsprong over de quotestrook gescrold en daarna terug. De verticale en horizontale lijnen en de boog waren bij terugkeer volledig zichtbaar. De browserregressie voor dezelfde sprong en de proef voor een herstelde scrollpositie slaagden.

Achttien gerichte browsertests voor lijnen, hero, submenu’s, slidergrenzen, AJAX en 404 slaagden. Twee desktopspecifieke lijnproeven zijn op mobiel overgeslagen. De fixtures zijn opgeruimd. Login, anonieme beheerredirect en lege zoekresultaten gaven de verwachte uitkomst. De 78 basiscontroles en de releasecontrole tegen HEAD slaagden.

## Gedeelde accordionopmaak — 3.1.13

Stroken, Woning kopen en Veelgestelde vragen gebruiken de Koch-vraagregels en -iconen. In Chrome gecontroleerd op 1440 en 390 px, met JavaScript en zonder JavaScript. De eerste vraag staat open en sluit zodra de volgende opent. Zoeken en filteren blijven beschikbaar op Veelgestelde vragen, inclusief de lege AJAX-uitkomst. Login, de anonieme beheerredirect, 404 en lege zoekresultaten gaven de verwachte uitkomst.

Tien gerichte browserproeven voor FAQ-afstanden, AJAX-filtering, submenu’s en slidergrenzen slaagden. De fixtures zijn opgeruimd. Alle 78 basiscontroles en de releasecontrole tegen HEAD slaagden.

## Onderlijn formulierstroken — 3.1.14

Op Stroken, Home, Contact, Kennisoverzicht en Woning kopen heeft de formulierstrook in Chrome een onderlijn van 1 px op desktop en mobiel. De proef met opeenvolgende formulierstroken en een citaat toont één lijn per gedeelde grens. Het citaat behoudt zijn onderlijn. Op tablet zonder JavaScript geven Stroken, Home en Contact dezelfde schermbrede onderlijn.

Tien gerichte browsertests, inclusief submenu’s en slidergrenzen, en alle 78 basiscontroles slaagden. De fixtures zijn opgeruimd. Login, anonieme beheerredirect, 404 en lege zoekresultaten gaven de verwachte uitkomst. CodeKit compileerde de hoofdstylesheet zonder fouten, met één Sass-waarschuwing. De releasecontrole tegen HEAD slaagde.

## Rechtsgebiedlinks en beeldresolutie — 3.2.12

Op 1440 en 390 px gecontroleerd dat alle 17 ‘Meer over’-links op de vier lokale rechtsgebiedoverzichten de pijlstijl van Ondernemingsrecht gebruiken en naar hun eigen onderwerpen gaan. Contact laadt op beide schermmaten de bijbehorende uitsnede. Een tijdelijke bronfoto van 2560 × 900 px leverde een desktopuitsnede van 2560 × 659 px en een afzonderlijke mobiele uitsnede. De huidige Contact-foto is in Figma en WordPress 1024 × 683 px. Voor een scherpere weergave is een grotere bronfoto nodig.

In WordPress zijn de velden voor Contact en de hero van Kennisoverzicht gecontroleerd. Login, beheerredirect, 404 en lege zoekresultaten gaven de verwachte uitkomst. Alle 78 basiscontroles en de releasecontrole tegen HEAD slaagden. De volledige Chrome-reeks gaf 142 geslaagde tests en 14 schermspecifieke skips, inclusief controles voor submenu’s en slidergrenzen. De tijdelijke fixtures zijn opgeruimd.

## Koch 3.3.0 — feedbackronde 4 december 2026

- De Chrome-controle op `koch.test` is uitgevoerd op 1440, 820 en 390 px. Bij Kantoorlocaties ligt de overgang naar grijs op alle drie breedtes op de onderkant van de eerste fotorij. Het grijsvlak naast de foto in Maarssen eindigt op de rechter rasterlijn. De losse lijn boven de offertekaart is uit het kaartvlak gehaald. Dezelfde SVG-kaart verschijnt in Contact, Utrecht, Maarssen en Verklaring erfrecht, op volle dekking en met beide schildjes uit het bestand.
- De vier lokale teamlabels gebruiken de bijbehorende rechtsgebiedkleur. De oudere lokale overzichtsinhoud verschilt van de feedbacksite. Alle elf actuele SVG’s van Familierecht, Ondernemingsrecht en Erfrecht zijn op 1440 en 390 px met de lokaal gebouwde stylesheet gecontroleerd in een apart browserprofiel. De afbeeldingen zijn geladen en hadden zichtbare afmetingen. De lokale grafiek- en illustratiestroken zijn afzonderlijk via WordPress gerenderd.
- Utrecht en Maarssen leveren op een desktop met een pixeldichtheid van 2 een crop van 2560 px. Op tablet en mobiel kiest de browser een kleiner passend bestand. De locatieknoppen en verzendknoppen zijn vlakloos. Kennisoverzicht toont in de desktop-takeover de grote foto uit de archiefintroductie, inclusief het lichtere vlak. Escape sluit het menu. De ontbrekende lokale pagina Verklaring erfrecht is vanuit de feedbackpagina overgenomen en gebruikt de Erfrecht-opbouw.
- Website-inhoud en de klassieke locatiebewerker gecontroleerd met een tijdelijke lokale beheersessie. De kaart staat eenmaal in de bestaande ACF-groep en het oude veld wordt niet meer aangeboden in de strook. Er zijn geen dubbele ACF-groepssleutels. De 404, lege zoekresultaten en loginroute zijn bereikbaar. Op de loginroute meldt het WordPress-corebestand `user-profile.min.js` een `serialize`-fout in Chrome.
- Alle 78 basiscontroles en de versiecontrole tegen HEAD slagen. De volledige browserreeks telt 142 geslaagde tests en 14 schermspecifieke skips, inclusief submenu’s en slidergrenzen. Na de laatste correctie aan de hoverstijl zijn de twee formulierregressies opnieuw geslaagd. Op Utrecht en Maarssen is afzonderlijk gecontroleerd dat de verzendknop ook bij hover en toetsenbordfocus vlakloos blijft. De tijdelijke browserfixtures zijn opgeruimd. CodeKit rapporteert nul bouwfouten en de bestaande Sass-waarschuwing.

## Instelbaar interval van de homehero — 3.4.0

De bestaande ACF-groep is gesynchroniseerd zonder dubbele groepssleutels. De zes ingevoerde foto’s zijn behouden. Op de lokale homepage is tijdelijk 8 seconden opgeslagen. Het veld toonde 8 in de klassieke editor en Chrome wisselde rond dat interval. Leeg en 3–30 hele seconden zijn geaccepteerd. 2, 31, 8,5 en tekst zijn afgewezen. Na opruimen van de testwaarde gebruikt de lokale homepage weer 5 seconden.

Alle 78 basiscontroles slagen. De browserreeks telt 142 geslaagde tests en 14 schermspecifieke skips. De tests bevestigen ook pauzeren achter het menu, verminderde beweging en de eerste foto zonder JavaScript. Tijdelijke fixtures zijn opgeruimd. CodeKit en de releasecontrole tegen HEAD slagen.

## Takeover-menu en uitgelichte rechtsgebieden — 3.5.0

De drie lege menu’s zijn lokaal aangemaakt en in wp-admin aan de bestaande takeover-locaties gekoppeld. Met tijdelijke links gecontroleerd op 1440, 820 en 390 px. De links volgen de drie toegewezen kolommen en staan op mobiel onder elkaar boven de offerteknop. Toetsenbordfocus en sluiten met Escape werken. Op mobiel verdwijnen de extra links bij het openen van een submenu.

Een tijdelijk Erfrecht-onderwerp naar de zelfstandige pagina Verklaring erfrecht is in de takeover en beide weergaven van Uitgelicht rechtsgebied gevonden met dezelfde naam, positie, bestemming en nieuw-tabinstelling. De tijdelijke links zijn opgeruimd. Zonder toegevoegde links verschijnt er geen extra blok. De menu-editor, anonieme beheerredirect, loginroute, 404 en lege zoekresultaten zijn gecontroleerd.

Alle 78 basiscontroles en de versiecontrole tegen HEAD slagen. De volledige Chrome-reeks telt 142 geslaagde tests en 14 schermspecifieke skips, inclusief submenu’s en slidergrenzen. De browserfixtures zijn opgeruimd. CodeKit heeft de stylesheet en menubundel zonder fouten gebouwd.

## Takeover-verdiepingen vanuit Hoofdnavigatie — 3.5.1

De drie extra menu’s waren leeg en zijn lokaal verwijderd, samen met hun menulocaties en extra linkrij. Alle 27 items van Koch hoofdnavigatie hadden na de verwijdering dezelfde titel, bestemming, volgorde en ouder. In wp-admin ontbreken de drie extra locaties. Op 1440, 820 en 390 px gecontroleerd dat Onze rechtsgebieden opent, Erfrecht zijn onderwerpen toont, Escape sluit en Uitgelicht rechtsgebied dezelfde onderwerpen gebruikt. Login, 404 en lege zoekresultaten zijn bereikbaar.

Alle 78 basiscontroles slagen. De volledige Chrome-reeks telt 142 geslaagde tests en 14 schermspecifieke skips, inclusief submenu’s en slidergrenzen. Tijdelijke browserfixtures zijn opgeruimd. CodeKit en de releasecontrole tegen HEAD slagen.

## Beeldvullende offertekaart — 3.5.2

CodeKit heeft de stylesheet gebouwd. Alle 78 basiscontroles en zes gerichte browsercontroles voor formulier, focus en strooklijnen slagen. Op de live contactpagina raken de afbeelding en de formulierstrook dezelfde boven- en onderrand op desktop. Na publicatie en legen van de SiteGround-cache geven Home, Contact, Utrecht, Maarssen en Offerte aanvragen versie 3.5.2 en de beeldvullende bestaande kaart.

## Topbar menu voor Mijn dossier — 3.9.0

Op `koch.test` is Topbar menu gekoppeld aan de gelijknamige menulocatie. De WordPress-menu-editor toont het item Mijn dossier en het bewerkbare URL-veld met de bestaande bestemming. De bovenbalk en het tablet- en mobiele menu tonen dezelfde bestemming. In een afzonderlijke WordPress-controle zijn een gewijzigd adres en de instelling voor openen in een nieuw tabblad doorgegeven aan de header.

Er zijn 146 geslaagde browsertests en 14 schermspecifieke tests zijn overgeslagen. De proeven voor submenu’s en slidergrenzen slaagden. Login, de anonieme beheerredirect, 404 en de melding bij lege zoekresultaten zijn gecontroleerd. De browserfixtures zijn opgeruimd. Alle 78 basiscontroles en de versiecontrole tegen HEAD slaagden.

## Profieltekst naast het teamportret — 3.9.2

Op de lokale teamlidpagina van Wietske staat de profieltekst bij de contactgegevens. Chrome toont het portret rechts op 1440 en 768 px en onder de tekst op 390 px, met één H1 en zonder horizontale overloop. WordPress-rendering met tijdelijke gegevens in geheugen bevestigt dat Tekst met beeld zonder afbeelding in het profiel wordt opgenomen en een strook met eigen afbeelding afzonderlijk blijft. De volgende en afsluitende strook verschijnen elk eenmaal.

Alle 78 basiscontroles en de versiecontrole tegen HEAD slagen. Het submenu Over ons is op alle drie breedtes getest. Begin en einde van de geschiedenisslider zijn op desktop gecontroleerd. Login, anonieme beheerredirect, 404 en lege zoekresultaten gaven de verwachte uitkomst. De gerichte Playwright-suite startte niet wegens een bestaand fixturestatusbestand. De browsercontroles zijn daarom rechtstreeks op de lokale pagina’s uitgevoerd. De wijziging gebruikt de bestaande gebouwde stylesheet.

## Kenniskaart en teamlidbeheer — 3.10.0

De lokale kenniskaart is in WordPress gerenderd met de actuele titel ‘Overdrachtsbelasting in 2026’. In Chrome bleef het woord op één regel als het paste. Bij afbreken op 1440, 1200 en 320 px viel de breuk tussen ‘Overdrachts’ en ‘belasting’. Het artikel zelf stond op de feedbacksite en ontbrak in de lokale database.

In de lokale editor van Wietske ontbreekt Hero. De contactvelden en de standaard ingeschakelde schakelaar zijn zichtbaar. Beide ACF-groepen zijn bijgewerkt op hun bestaande ID. De eerdere veld-ID’s en profielwaarden zijn behouden en er zijn geen dubbele groepssleutels. Chrome bevestigt op 1440 en 390 px dat de contactlinks dezelfde typografie en kleur als ‘Notaris’ gebruiken. Een gesimuleerde opgeslagen uit-waarde levert de gewone linkopmaak op met dezelfde linkbestemmingen.

CodeKit bouwde de stylesheet zonder fouten. Alle 78 basiscontroles, de releasecontrole tegen HEAD en acht gerichte browsertests voor teamkaarten, teamprofiel, submenu Over ons en slidergrenzen slaagden. Login, de anonieme beheerredirect, 404 en lege zoekresultaten zijn gecontroleerd. De browserfixtures zijn opgeruimd.
