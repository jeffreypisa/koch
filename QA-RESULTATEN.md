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
