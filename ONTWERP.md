# Koch Notarissen — ontwerpkeuzes

Blanco-basis 1.13.1. Zelfstandige installatie: https://koch.tst:8890/.
Figma: https://www.figma.com/design/xNfJlSiMN5xyB4ekfrxPOB/Koch-Def--Copy-?node-id=0-1
Gelezen op 31 oktober 2026. Homepage 1:2856; rechtsgebied 1:3498; kleuren 29:22616.

**Correctie 1 november 2026:** de afzonderlijke Figma-pagina `131:6486` (Ontwerp mobile) bevat wel uitgewerkte mobiele componenten en tabletvarianten. De eerdere vermeldingen in dit document dat mobiele ontwerpen ontbraken zijn daarmee achterhaald. De actuele uitwerking hieronder gebruikt deze echte bronnen.


## Visuele bronnen en keuzes

Scope One 400 voor koppen; Source Sans Pro 300/400/600/700 voor tekst/knoppen. Lokaal gehost, geen externe fontaanvragen. Desktopkop 45px; H3 29px. Mobiel schaalbaar met rem/clamp. Bootstrap lg op 992px blijft behouden; desktopcontainer 1200px bij Figma 1440px. Gewone stroken 100px desktop, 64px tablet en 48px mobiel; collectiegap en kaartpadding apart.

Familie koraal #FD897F; onroerend turquoise #15AF97; erfrecht donkergroen #12806B; onderneming geel #F5CD31. Tekst #505456, footer #3B3F40, rustig vlak #F3F3F3. Kleurthema uit de pagina-hiërarchie / vaste rechtsgebiedslugs, geen kleurvelden. Op gekleurde kaarten donkere tekst voor leesbaarheid. Standaardlabels zijn donkergroen. Op de homepage gebruiken de hero, de ronde introductiestrook en reviews turquoise (Figma 1:3038, 28:21510 en 1:3151). Het formulierlabel is grijs (128:6042).

De desktoplink ‘Leer ons kennen’ in de hero volgt Figma 5:3228 met Source Sans Pro Semibold op 16/21 px, grijs #5E6264 en 6 px afstand tot de originele pijl in een vak van 20 × 20 px.

## Beelden en opbouw

In een Tekst-strook gebruikt de knop na een afsluitende lijst dezelfde tussenruimte als de tekstblokken erboven.

De vier rechtsgebiedoverzichten gebruiken voor hun ‘Meer over’-links de tekstlink met pijl uit Ondernemingsrecht. De brede paginahero kan op desktop een uitsnede tot 2560 px leveren als de bronfoto voldoende pixels heeft. De mobiele hero behoudt haar aparte uitsnede. De Contact-foto Z91_4809 uit Figma 1:1928 en 1:1929 heeft een bronresolutie van 1024 × 683 px. Voor een scherpere weergave is een groter origineel nodig.

De strook Tekst naast grote foto sluit boven en onder direct aan op aangrenzende stroken. De tekstruimte zit binnen het gekleurde vlak.

Vanaf 992 px deelt een korte foto met actie direct boven een Tekst en beeld-strook met beeld rechts de middenlijn op 50% met het grijze beeldvlak. De uitsnede van de actiefoto behoudt de verhouding 732:229.

Doorlopende decoratieve lijnen tekenen zich één keer wanneer hun hero of strook in beeld komt. De linker kaderlijn loopt van boven naar beneden en beweegt per strook om de beurt, zodat de delen als één lijn lezen. De rechter kaderlijn is direct zichtbaar. Horizontale lijnen lopen van links naar rechts en de halve cirkel volgt het oorspronkelijke SVG-pad. De snelheid is 950 CSS-pixels per seconde. Bij verminderde beweging en zonder JavaScript zijn alle lijnen meteen volledig zichtbaar.

Bij openen op een anker of herstel van een scrollpositie zijn de lijndelen boven de viewport al getekend. Doorlopende lijnen tekenen vanaf de bovenrand verder.

Bij snel omlaag scrollen blijven de lijnen van gepasseerde stroken afgetekend, ook bij een sprong over meerdere stroken.

De fotobanner verschuift tijdens het scrollen van −5% naar +5% van de beeldhoogte. Eén CSS-transform beweegt de gezamenlijke laag met foto en spiegelbeeld, vanaf halverwege binnenkomst tot halverwege vertrek. Extra beeldhoogte houdt de banner gevuld over de volledige beweging. De foto houdt een vaste grootte, ook bij hover op de link. Het glasvlak en de tekst volgen de normale paginaopbouw. De parallax geldt vanaf het `md`-breakpoint in browsers met ondersteuning voor scrollgestuurde CSS-animaties en staat uit bij verminderde beweging. De titel van de korte CTA gebruikt de bestaande regelanimatie. De link fadet in zodra de laatste titelregel is verschenen.

Originele Figma-assets worden lokaal gedownload en foto's in de eigen mediabibliotheek geïmporteerd. Geen demo-media. Hoofdbeeld: koch-hero, 709:541, geregistreerd 1400×1068. Foto-/paginastrip koch-banner 2:1, 1800×900; portret koch-portret 3:4, 900×1200; locatie/kaarten blanco-card 3:2. Alle foto's via de bestaande image-helper en cropketen. Logo's behouden hun SVG-geometrie. Mobiele vertaling stapelt beeld en tekst; geen apart mobiel Figma-frame aangetroffen in de aangeleverde pagina.

Gedeelde Sections-keten en bestaande menu-/filter-/slider-/galerijtechniek behouden. Nieuwe stroken zijn inhoudsvelden, Twig en noodzakelijke SCSS. De homepage heeft geen verzonnen nieuwsartikelen of recensies. Tijdelijke Figma-teksten worden vervangen door beschrijvende concepttekst; formele inhoud blijft vóór productie te beoordelen.

## Nog te toetsen

Visuele vergelijking desktop/mobiel, focus/toetsenbord, menu, formulieren, echte afleverinstellingen en eventuele dossierlink. Figma heeft geen opgegeven actuele dossier-URL. Geen defecte dossierknop opnemen. Productiehosting, mail en licentierechten zijn afzonderlijke opleverpunten.

## Aanvullende controle en afwijkingen

De vijf turquoise illustraties van het onroerendgoed-frame zijn als originele Figma-assets gekoppeld aan Woning kopen, Hypotheek, Appartement, Erfpacht en Verdeling woning. Illustraties behouden hun natuurlijke verhouding; foto’s gebruiken de geregistreerde cropketen. PNG-afgeleiden worden voor dit project als WebP gemaakt; de oorspronkelijke uploads blijven bewaard. De assetinspectie en daadwerkelijke formulierweergave hergebruiken dezelfde voorbereide formulierinstanties, zodat de plugin op zichtbare velden bindt.

De homepage volgt de broncompositie met eigen beschrijvende conceptkoppen waar Figma tijdelijke teksten had. Daardoor is het geen ongewijzigde pixelkopie van de lorem-ipsumtekst. Voor definitieve inhoud, overige volledige teamgegevens en ontbrekende mobiele Figma-frames blijft een inhoudelijke/visuele ronde nodig.

De definitieve publieke scan op https://koch.tst:8890/ controleerde 37 URL’s zonder fouten of aandachtspunten. Alle 23 desktop-/mobiele browserregressies slagen ook op MAMP. Algemene footertekst en de afsluitende footerlink staan in Website-inhoud; de bestaande rechten-, validatie- en geschiedenisketen blijft behouden. Het uitgelichte onroerendgoedvlak gebruikt het donkergroen uit het palet voor leesbare witte tekst.

## Rechtsgebieden-takeover — 1.14.1

Figma Menu's 5:2752: neutrale toestand 95:11677 en de vier kleurtoestanden 95:11676 t/m 95:11673. De eerdere dropdown is vervangen door het schermvullende ontwerp: donker vlak, primaire links links, vier tegels in twee kolommen en rechts de oorspronkelijke foto of onderwerpkeuze. Tegelvolgorde: onroerend goed, familierecht, ondernemingsrecht, erfrecht. Originele Figma-iconen en sluitkruis lokaal in images/menu. Nieuwe beeldrol koch-menu-preview: 382:461, 764×922; dezelfde WordPress-foto via de bestaande crop-/imageketen. Onderwerpen volgen het echte WordPress-menu, geen Figma-placeholderlinks.

Hover, klik en toetsenbord wisselen het detailvlak; Escape/sluitknop herstellen focus op de oorspronkelijke opener. De bestaande takeover-controller, focuslus, scrollblokkade en generieke menumodi blijven behouden. Achterliggende hoofdinhoud/footer zijn inert tijdens openen en herstellen hun vorige toestand. Zonder JavaScript blijft de gewone rechtsgebiedenlink bereikbaar. Mobiel is een eigen stapeling met dezelfde vier tegels en scrollbare onderwerpen; geen apart mobiel Figma-frame beschikbaar. Koraal en geel krijgen donkere tekst voor leesbaarheid. Geen ontwerpvelden toegevoegd.

## Ronde strookvormen — 1.14.2

De vaste 600px-cirkel aan een tekstkolom veroorzaakte uitsteken boven/onder kortere stroken en een verkeerde aansluiting op het raster. Herzien vanuit Figma 28:21522 (titel in vorm + tekst) en 175:6300 (titel in vorm + beeld). De originele vormassets staan ongewijzigd in images/figma/koch-quote-curve.svg en koch-banner-curve.svg. De tekstvorm behoudt de originele 708.525×743.824-verhouding en rotatie; de strook reserveert de benodigde hoogte. Vorm en inhoud volgen dezelfde gecentreerde 1440px-compositie. Extra ruimte tussen boog en rechtertekst voorkomt aanraking; de lijn blijft subtiel. De fotovorm vervangt de afwijkende CSS-ellips.

Onder 992px stapelen de tekstkolommen en vervalt de tekstboog; onder 768px stapelt ook de foto met tekst. Dit blijft een bewuste responsive vertaling zonder afzonderlijke mobiele Figma-frames. Decoratie is niet interactief en telt niet als inhoud, zodat een lege strook verborgen blijft. Geen nieuwe inhouds-/ontwerpvelden of fotocrops.

## Rechtsgebiedtabs en brede stroken — 1.15.0

Gebruikerscorrectie: de vier rechtsgebiednamen vormen tabs; selectie wisselt kleur, icoon, introductie, links en foto binnen dezelfde strook. Figma 5:3644 is de bron voor de beeld-/kleurcompositie. Bootstrap Tab (reeds onderdeel van Bootstrap 5.3.8) verzorgt selectie, ARIA, focus en pijltjestoetsen/Home/End. De tabpresentatie wordt pas met JavaScript geactiveerd; zonder JavaScript zijn alle vier inhoudsvlakken leesbaar en werken de ankerlinks. Elke instantie heeft unieke IDs.

De bestaande gebied-keuze bepaalt de standaard geopende tab. Veldkey field_koch_feature_gebied en bestaande waarden blijven behouden; alleen label en invulhulp zijn aangepast en via ACF gesynchroniseerd. Titels, introducties en foto's volgen de gepubliceerde rechtsgebiedpagina's; onderwerp-links volgen de openbare onderliggende pagina's. Afgeschermde rechtsgebieden en onderwerpen worden niet opgenomen. Geen ontwerpvelden toegevoegd.

Foto's en achtergrondvlakken van hero, rechtsgebiedtabs, fotostroken en formulierstrook lopen tot de schermranden. Alleen de navigatie en inhoud volgen het bestaande Bootstrap-raster/maximaal 1200px; de copy volgt de bestaande binnenruimte. Kaart-/portretbeelden behouden hun inhoudelijke kolom. De tekst staat in de normale documentstroom en vergroot het vlak indien nodig; alleen de media-uitsnede wordt begrensd. Tablet en mobiel stapelen tekst/links, op mobiel volgt het kleurvlak onder de foto.

Beeldrol koch-area-feature: 722:347, geregistreerd 2000×962, gekoppeld aan de bestaande image-/cropketen. Desktop gebruikt de oorspronkelijke brede Figma-compositie met een kleurvlak over de foto; mobiel toont de foto boven de volledige inhoud. De vier vaste rechtsgebiedkleuren blijven codekeuzes. Donkere tekst en iconen op koraal/geel; bestaande originele Figma-iconen hergebruikt. Geen nieuwe afhankelijkheden.

## Subtiele animaties — 1.15.1

Op gebruikersverzoek een rustige bewegingslaag toegevoegd: takeover-opening met korte gefaseerde entrees, kleurwissels van circa 340–460ms, detail-links met 45ms onderlinge opbouw, tabfoto's met een zachte fade en tabinhoud met maximaal 10px verplaatsing. Bij zichtbare strookinhoud een eenmalige entree van maximaal 12px; kaarten en knoppen krijgen op apparaten met een echte aanwijzer een lichte hoverreactie.

De beweging is een projectgerichte progressieve verbetering met de native Web Animations API en CSS, zonder extra afhankelijkheden of ontwerpvelden. Bootstrap beheert de tabs en de bestaande controller beheert takeover/focus. Geen standaard verborgen inhoud, scrollblokkade voor animaties, parallax of doorlopende beweging. Opacity blijft tijdens entrees minimaal .65; inhoud staat ook zonder JavaScript of observer direct in de pagina. Animaties hebben geen blijvende eindstyles. Snelle wissels vervangen oude animaties; focus, een verborgen tabblad en reduced motion breken de betreffende beweging direct af. Reduced motion wordt ook tijdens gebruik gevolgd. Nieuwe archiefresultaten worden via de bestaande blanco:results-updated-gebeurtenis aangesloten.

## Volledige strookcontent infaden — 1.15.2

Gebruikersverduidelijking: ook de complete inhoud van iedere strook moet bij scrollen infaden, vergelijkbaar met Skeletors strookoptie. De losse strookselectie is daarom vervangen door volledige inhoudsgroepen direct binnen de container. Kop, tekst, beeld en acties van gewone stroken delen één zuivere opacity-fade van .2 naar 1 in 640ms. Bij brede foto-/formulier-/tabcomposities worden de inhoudsgroepen aangesloten; achtergronden en decoratieve vormlagen blijven zelfstandig. Geen dubbele ouder-/kindanimaties en geen verplaatsing van de strookgroep. Hero-/footer-/menu-/tabentrees behouden hun bestaande eigen gedrag.

De observer start 64px binnen de onderrand van het scherm en werkt ook bij hoge stroken. Iedere groep speelt eenmaal; focus maakt de hele groep direct volledig zichtbaar. Reduced motion en ontbreken van JavaScript/API laten de inhoud meteen leesbaar. Nieuwe AJAX-kaarten kunnen eenmaal infaden; bestaande kaarten worden niet opnieuw geanimeerd. De presentatie blijft code, zonder nieuw Thema-tabblad of ontwerpveld.

## Kaartlift, schaduw en beeldzoom — 1.15.3

Op gebruikersverzoek krijgen inhouds-, locatie- en rechtsgebiedkaarten op desktop een lift van 6px met een zachte tweelaagse schaduw. Foto's in inhouds-/locatiekaarten zoomen 3,5% met een rustige overgang van 600ms. De kaart-/schaduwbeweging duurt 320ms. Alleen de bestaande afbeelding staat in een Bootstrap overflow-hidden/flex-shrink-0-omhulsel; kaartinhoud, focusrand en schaduw blijven buiten die begrenzing. Breedte/hoogte, img-fluid, beeldrol, crop en kaartverhouding blijven behouden. Geen wrappers bij ontbrekend beeld.

De foto schaalt zonder de opmaak te wijzigen. Hoverlift/zoom gelden alleen voor een echte aanwijzer en zonder reduced motion; een statische schaduw blijft ook bij toetsenbordfocus beschikbaar. Touch krijgt geen blijvende hoverlift. De bestaande slider-schilderruimte, maskers en bediening zijn behouden. Geen nieuwe inhoudsvelden, afbeeldingen of afhankelijkheden.

## Tweede Figma-/responsive-ronde en micro-interacties — 1.15.4

Opnieuw designcontext gelezen voor Homepage 1:2856, takeover 95:11677, rechtsgebied 1:3498, Contact 1:1893 en Over ons 1:1710. Bestaande Scope One/Source Sans Pro, rechtsgebiedpalet, Bootstrap-raster en originele statische assets behouden. Geen pixelgelijke reconstructie van tijdelijke Figma-teksten geclaimd. Er zijn geen afzonderlijke uitgewerkte mobiele frames aangetroffen voor deze composities; onderstaande keuzes zijn bewuste projectvertalingen.

Outlineknoppen vullen van links naar rechts met een CSS-gradient op Bootstraps eigen knopvariabelen (380ms), ook bij zichtbare toetsenbordfocus. De hoofdmenuknop is uitgesloten van die knopvulling. De originele menu.svg (20×17) en close.svg (22.4448×23.3132) blijven ongewijzigd en gaan via twee decoratieve pseudolagen in 420ms met rotatie/schaal/opacity in elkaar over. Het 44px-bedieningsvlak, labelwissel, ARIA, bestaande takeover-controller, focuslus en Escape blijven behouden. Subtiele lijn-/pijl-/detail-linkhover en 1,5% fotostrookzoom op echte aanwijzers sluiten aan op de bestaande bewegingslaag. Reduced motion schakelt alle overgangen uit; geen nieuwe afhankelijkheden of animatievelden.

Bij de smalle mobiele tabs veroorzaakte de laatste pijl aantoonbaar 7px overloop. Compactere typografie, binnenruimte en minimaal 56px tabhoogte lossen dit op, tot 320px. Mobiele takeovertegels krijgen passende tekstmaat/afbreking; de overlay houdt zijn eigen scrollgebied, ook in landschap. De mobiele hero heeft één doorlopend grijs actieblok, met een brede primaire CTA op kleine schermen, zodat de knop niet meer over een kleurgrens valt.

Formulier: invoervelden minimaal 48px, tekst op 16px, grijze Figma-vlakken, groene focusrand/-ring en behouden rode foutstaat. Fluent Forms heeft aparte, specifiekere normale en focusregels; beide zijn bewust overschreven binnen de bestaande default-/inherit-stijl. De mobiele kaartachtergrond vult nu werkelijk het volle beeldvlak. Nieuwe rol koch-map: 367:356, 1200×1164, gekoppeld aan de gedeelde crop-/image-helper. De desktopkolom volgt de formulierhoogte; mobiel een bewuste 260px-uitsnede van het decoratieve kaartpatroon. Geen originele media of opgeslagen crops gewijzigd.

## Gedeelde interactiestates — 1.15.5

Figma Homepage 1:2856 en takeover 95:11677 / 95:11676 opnieuw gelezen op 1 november 2026. Het oorspronkelijke palet, logo, menu-/sluiticonen, menufoto en beeldgeometrie blijven behouden. De neutrale/gekleurde menucomposities komen uit Figma; aanvullende hover- en sluitfeedback is een projectkeuze aansluitend op Skeletors knopvulling, iconlink- en hele-kaartpatronen. Geen nieuwe assets of afhankelijkheden.

Teases in collecties, archiefresultaten, locaties en rechtsgebieden gebruiken één native primaire link over het hele vlak via Bootstrap stretched-link. Secundaire onderwerp-/tekstlinks blijven afzonderlijk bereikbaar boven dit vlak. Kaartfoto en padding activeren dezelfde titel-/knophover; primaire toetsenbordfocus omrandt de hele kaart. De bestaande lift, beeldzoom en slider-schilderruimte blijven behouden. Een ontbrekende bestemming maakt geen link.

Header op reveal gezet; de Koch-takeover gebruikt ook mobiel de volledige header bij omhoog scrollen. Het bestaande losse mobiele menuknopgedrag van de andere menuvarianten blijft beschikbaar. Headerfocus onthult de vaste header; een geopend takeovermenu blijft zichtbaar. Hamburger en sluitknop krijgen een duidelijk statisch hovervlak/rand, ook bij reduced motion. Iconlinks blijven zonder underline door het icoon, inclusief de specifiekere tabstrookregels en de locatiepijl in de footer. Header-/footerlogo en accordion krijgen eveneens zichtbare hoverfeedback.

Takeoverinhoud krijgt een korte opacity-/verplaatsingsovergang bij openen én sluiten. De geselecteerde gebiedstoestand blijft tijdens sluiten geschilderd en wordt bij heropenen gereset; geen kleur-/inhoudssprong naar neutraal tijdens de sluitfade. Inert, Escape en focusherstel werken direct. Bestaande volledige strookfades blijven aangesloten en worden opnieuw getest.

Controle afgerond op 1 november 2026: 76 technische checks/suites geslaagd en alle 45 uitvoerbare browserscenario’s geslaagd over de volledige ronde en gerichte hercontroles; één mobiele-beheerbalktest is niet van toepassing op desktop. De gevonden footer-underline is hersteld en op beide viewports hergetest. Details, rapporten en grenzen staan in QA-RESULTATEN.md.

## Opbouw bij tabwissels — 1.15.6

Gebruikersverfijning 1 november 2026: een nadrukkelijkere, gefaseerde opbouw bij de rechtsgebiedtabs. Icoon, titel, introductie en CTA verschijnen afzonderlijk met 90ms tussenruimte. Onderwerp-links volgen vanaf 200ms met 95ms per link, 36px beweging omhoog en een fade van .08 naar 1 in 760ms. De introductie gebruikt 30px beweging. Foto combineert een fade met 4,5% uitzoom in 1100ms; het kleurvlak wisselt in 620ms. Dit zijn expliciete projectkeuzes op verzoek, geen nieuwe Figma-maten. Raster, beeldrol en originele assets blijven behouden.

De tabchoreografie neemt de beweging van de inhoud over van eventueel nog wachtende strookfades; geen dubbele ouder-/kindanimaties. Bootstrap blijft selectie/focus/ARIA beheren. Snelle tabwissels annuleren de vorige beweging, focus maakt het betreffende onderdeel direct leesbaar en reduced motion schakelt alle effecten direct uit. Zonder JS/API is inhoud onmiddellijk bereikbaar; geen blijvende verborgen beginstyles of extra afhankelijkheden.

Controle: tien gerichte desktop-/mobieltests en 76 technische checks/suites geslaagd. De opbouw tijdens wisselen is visueel op desktop bekeken; verdere details en scope staan in QA-RESULTATEN.md.

## Ontwerpvergelijking desktop, tablet en mobiel — 1.16.0

Nieuwe inventaris van alle Figma-pagina’s: Ontwerp (0:1), Ontwerp mobile (131:6486), Wireframe (52:6002). Designcontext en screenshots gelezen voor desktop Home 1:2856, Contact 1:1893, Over ons 1:1710, Kennisoverzicht 1:4004 en Team 1:1510; mobiele compositie 155:6435, detailpanelen 166:6863 / 182:8406, mobiele cijfers 228:6034 en tablet 182:8533. Enkele grote contextaanvragen voor rechtsgebied, FAQ en 404 liepen op een time-out; die zijn niet als succesvol uitgelezen geclaimd. Reeds aanwezige projectbronnen en de geslaagde contexten blijven leidend.

Doorgevoerd zonder opgeslagen inhoud te vervangen: mobiele header zonder topbar, oorspronkelijke zoek-SVG, logo-/bedieningsmaten; homefoto vóór de copy op mobiel; mobiel 28/34px titel en 16/24px tekst; tablet met twee herokolommen en vier tabs op één rij. Mobiel gebruikt de bron een verticale rechtsgebiedenlijst met detail-links en Terug, afzonderlijk van de desktop-/tablettabs. Die bediening behoudt focus, terugkeer en progressive enhancement. Zonder JS blijven alle oorspronkelijke gebieden leesbaar. Desktop-/tablettabs behouden hun gevraagde gefaseerde animatie.

De centrale H2-schaal is gecorrigeerd naar 29px desktop / 28px mobiel, met de daadwerkelijk grotere Figma-rollen voor locatiekop en specialist. Letterspacing van koppen is teruggezet naar 0. De bestaande klantervaring wordt als review getoond zonder onjuiste cirkel; de bestaande korte foto/actiecompositie gebruikt de gele Figma-opmaak. Normale ronde foto-/tekststroken behouden hun eigen vorm. Locatiekaarten krijgen de bronverdeling wit/grijs, grotere adresregels en volledig klikbare tekstacties. Formulieren krijgen compacte velden met placeholders als JS-verbetering; de echte gekoppelde labels blijven toegankelijk in de DOM en zonder JS zichtbaar. Bestaande velden, verplichtingen en pluginvalidatie zijn behouden. Footer is compacter en gebruikt de bestaande centrale afsluitende link in de Figma-actiebalk; er zijn geen fictieve juridische links of dossier-URL toegevoegd.

Beeldrollen toegevoegd in de bestaande ratio-/maat-/helperketen: koch-page-banner (1450:373, 2000×514), koch-cta (732:229, 1464×458), koch-hero-mobile (375:212, 1125×636) en koch-specialist (589:504, 1178×1008). De mobiele hero gebruikt een echte picture/source-uitsnede via dezelfde crop-/focusketen; bestaande image-aanroepen behouden hun output. Geen originelen of opgeslagen crops gewijzigd. Statische UI-assets blijven lokale thema-assets; nieuwe zoek-SVG komt ongewijzigd uit Figma.

De automatische goedkeuringscontrole wees de voorgestelde gecombineerde WordPress-inhoudsmigratie af: nieuwe foto’s, schema-import en cijfers/geschiedenis zouden opgeslagen inhoud vervangen. Die opdracht is niet uitgevoerd. Bestaande ACF-schema’s en site-inhoud zijn behouden. De originele About-/Contact-/historische foto’s zijn alleen lokaal voor beoordeling gedownload. Statische voorstellen onder output/figma-parity tonen de voorgenomen nieuwe hero’s, de letterlijk uit Figma overgenomen cijfers (2 notarissen, 1935 opgericht, 90+ jaar ervaring, 12 medewerkers) en alleen de bekende 1935/Vandaag-context; geen verzonnen historische jaartallen. Opslag van deze inhoud en mediatoewijzingen vraagt nog expliciete goedkeuring. Daardoor is geen volledige Figma-gelijkheid geclaimd.

## Over ons in het takeovermenu — 1.16.1

Gebruikerscorrectie 1 november 2026. Figma-menu 95:11677 opnieuw gelezen met screenshot; afzonderlijke submenu-tekstnodes 95:11608, 95:11607 en 95:11606 geven Over Koch, Ons team en Contactgegevens. De grotere submenucontext 95:11602 liep op een time-out. Het submenu gebruikt de bestaande middelste kolom in plaats van de vier gebiedtegels, met dunne regels en een neutraal vlak; bestaande previewfoto en alle oorspronkelijke assets blijven behouden. Desktop en mobiel visueel gecontroleerd.

De bestaande WordPress-menukinderen onder Over ons worden nu werkelijk gerenderd. Veelgestelde vragen blijft daarom naast de Figma-links bereikbaar. Contactgegevens verwijst uitsluitend naar de bestaande gepubliceerde contactpagina, zonder opgeslagen menustructuur te wijzigen. Geen nieuwe ACF-velden, media of pagina-inhoud. Klik, focus en echte muishover kiezen de sectie; Escape sluit via de bestaande controller en herstelt focus. Opnieuw openen begint bij rechtsgebieden. Verborgen panelen en gebiedtegels zijn inert; de losse links bouwen gefaseerd op met behoud van reduced motion.

## Volledige paginaopbouw en filters — 1.17.0, 2 november 2026

Opnieuw uitgelezen met designcontext en screenshot: 1:3498, 1:3759, 1:4004, 117:6578, 1:1357, 1:1510, 1:1710, 1:1893, 117:5937, 1:1129 en 1:1101. De vacature 1:1469 is bekeken en na expliciete gebruikerskeuze uitgesloten. Mobiele cijfers/geschiedenis 228:6034 / 228:6214 en tabletvarianten 205:7225 / 205:7614 / 205:7520 zijn gelezen. Deze uitlezingen zijn ditmaal succesvol; eerdere time-outs zijn daarmee voor deze frames achterhaald.

De pagina-/strook-/beheerkaart staat in docs/FIGMA-PAGINAS.md. Cijfers worden HTML-inhoud; staaf- en ringgrafieken zijn originele SVG-exporten van 1:3921 en 1:4531. Ook de hypotheekillustratie 24:15851 is als SVG overgenomen. De grafieken blijven scherp en hebben alttekst, intrinsieke afmetingen en responsive weergave. Nieuwe stroken sluiten aan op Sections en de bestaande Swiper. De geschiedenis heeft gecentreerde kaarten, ingetogen buurpanelen en een gesynchroniseerde tijdlijn. Focus, reduced motion en de leesbare no-JS-toestand blijven behouden.

Kennisfilters volgen de compacte categorieknoppen uit Figma, zonder de algemene zoek-/sorteer-/filteruitklapper. Team gebruikt compacte Functie/Rechtsgebied-selects; FAQ gebruikt zoeken en rechtsgebied. De bestaande AJAX-serverquery, nonce, taxonomiescope, tellingen, laad-meerketen en URL-herstel blijven aangesloten. De teamoverzichtspagina heeft een expliciete serverconfiguratie met haar bestaande pagina-URL, geen nieuw inhoudstype. Zoekresultaten en 404 hebben hun eigen Figma-compositie.

De eerste brede opslag werd door automatische goedkeuringscontrole afgewezen. Na het concrete opslagvoorstel heeft de gebruiker expliciet bevestigd dat de voorbereide Figma-inhoud mocht worden opgeslagen. Vervolgens zijn 31 bestaande inhoudsrecords aangevuld en acht originele media geïmporteerd. De vacature en fictieve personen zijn niet toegevoegd. Figma-cijfers, voorbeeldtijdlijn en Lorem ipsum zijn met die instemming opgenomen en vragen nog definitieve inhoudelijke redactie; geen volledige inhoudelijke of pixelgelijke sitegoedkeuring geclaimd.

## Oplopende cijfers — 1.17.1, 2 november 2026

Gebruikersverfijning: de cijfersstrook telt iedere waarde één keer op bij minstens 35% zichtbaarheid, met 24px marge onderaan het venster. Duur 1400ms met cubic ease-out. Elk cijfer start op zijn eigen zichtbaarheid; terugscrollen herhaalt de animatie niet. Nederlandse duizendpunten/decimale komma’s en voor-/achtervoegsels blijven behouden, inclusief jaartallen zonder extra duizendpunt, 90+ en percentages. Niet eenduidig numerieke teksten blijven statisch.

De oorspronkelijke eindwaarde staat altijd in de servermarkup. Alleen een aria-hidden visuele span verandert; hulptechnologie leest één vaste eindwaarde. Zonder JS/IntersectionObserver blijft alles direct leesbaar. Reduced motion slaat tellen over en beëindigt lopende tellers onmiddellijk. Een verborgen document of pagehide beëindigt lopende tellers eveneens op de juiste eindwaarde. Geen nieuwe inhoudsvelden, opgeslagen waarden of afhankelijkheden.

## Hercontrole Figma — 2 november 2026, 1.17.2

Opnieuw geraadpleegd: Home 1:2856, rechtsgebied 1:3498, verdieping 1:3759, kennis 1:4004, team 1:1510, artikel 1:1357, Over ons 1:1710, Contact 1:1893, FAQ 117:5937, zoeken 1:1129, 404 1:1101, desktopmenu 95:11677, mobiel 155:6435 en 228:6214, tabletmenu 205:7225 / 205:7614 / 205:7520. Vacature blijft uitgesloten volgens de gebruikerskeuze.

Tablet 768–991px heeft nu de twee kolommen uit Figma: primair menu met foto, Over ons met eigen links en rechtsgebieden met tegels naast onderwerpen. Hoofdmenu-terugactie toegevoegd voor toetsenbord/touch. De offerteknop is op tablet bereikbaar. Het logo volgt daadwerkelijk de gekozen breedte (167px tablet/desktop, 120px mobiel), zonder de oude gedeelde hoogtebeperking.

Hover-/focusfeedback aangescherpt op menu-/Over ons-rijen, filterpillen, selectvelden, FAQ, zoektitels/symbolen, tijdlijn en contactlinks. Originele Figma-contacticonen lokaal opgeslagen in images/menu; intrinsiek 24×24, decoratief naast tekst. Reduced motion en inhoud zonder JavaScript blijven behouden. Tegelselectie reageert op bewuste pointerbeweging, zodat een gewijzigde tabletindeling geen ander paneel onder de stilstaande muis selecteert.

De homepage-CTA is weer geel: de eerdere geneste .home-selector matchte niet op het body-element. De specialistdecoratie heeft een eigen stapelcontext en blijft daardoor zichtbaar. Turquoise/donkergroene CTA-vlakken hebben witte tekst en links.

Visuele captures: output/playwright/figma-review, tien paginatypen op 1440/768/375px, plus tabletmenutoestanden. Inhoudsverschillen met de Figma-demoteksten zijn bewust behouden. Nog inhoudelijk in te richten: echte overige teamleden, definitieve cijfers/teksten/geschiedenis, dossier-URL en juridische/footerlinks; hiervoor zijn geen fictieve gegevens of lege bestemmingen gemaakt.

Aanvullend bij dezelfde hercontrole: de header is expliciet wit; de artikelquote gebruikt de Figma-tekstfamilie Source Sans Pro, 27px/1.5 en een korte accentlijn van 78×5px, zonder de generieke zijrand. Ook het artikel is op de drie breedtes visueel gecontroleerd (33 paginacaptures totaal).

### Homepage-actievlak — 1.17.3

Gebruikerscorrectie 2 november: desktopknoppen horen in het grijze vlak. Achtergrond en actierij delen nu dezelfde geometrie, met minimaal 150px hoogte; de rij blijft onderaan de linker herokolom. Zo schuift een hoge foto op brede schermen de achtergrond niet weg van de knoppen. Gecontroleerd van 375 t/m 1920px.

### Grafiekschaling — 1.17.4

Gebruikerscorrectie 2 november: behoud de natuurlijke SVG-verhouding. Grafiekafbeeldingen krijgen width:auto, height:auto en max-width:100%, zonder onafhankelijke maximale hoogte of geforceerde volle breedte. De wrapper bepaalt de maximale ontwerpruimte; het beeld wordt proportioneel verkleind en gecentreerd. Intrinsieke afmetingen en originele SVG-bestanden blijven behouden. Staaf- en ringgrafiek en alle vijf Onroerend goed-illustraties gecontroleerd op 390/768/991/1440/1920px.

### FAQ-ruimte en specialistactie — 1.17.5

Gebruikerscorrectie 2 november: ruimte boven de FAQ en tussen specialisttekst en actie. De grijze FAQ op rechtsgebiedpagina’s krijgt achtergrondrol tertiary via blanco_section_design, vóór de berekening van strookruimte. De oude losse CSS-achtergrond is verwijderd. Daardoor ziet de gedeelde presentatieketen de echte overgang van wit naar grijs en vervalt de bovenruimte niet meer. De losse FAQ-pagina behoudt de witte body-rol. Specialisttekst gebruikt Bootstrap mb-4 (24px); op gestapelde tablet-/mobielopbouw begint/eindigt de fotodecoratie bij de foto, zodat deze niet over de actie schildert.

De centrale tertiaire kleur is vastgelegd als het bestaande Figma-grijs #f3f3f3; een transparante strook op de witte losse FAQ-pagina blijft wit via de body-achtergrond. Zo blijven oppervlaktemetadata en zichtbare kleur gelijk.

### Takeover Rechtsgebieden — 1.17.6

Gebruikerscorrectie 2 november: Rechtsgebieden in de primaire takeovernavigatie reageert ook op mouse-hover en toetsenbordfocus, zoals Over ons. De bestaande sectie-/paneelcontroller wordt hergebruikt; geen losse hoverstijl als vervanging van paneelwisseling. De klikactie behoudt de tablet-tegelkeuze en focus op de eerste tegel. Hover/focus brengt op tablet eerst het primaire rechtsgebiedscherm terug; Hoofdmenu-terug opent de tegelweergave niet opnieuw. Touch blijft op de bestaande klikactie werken.

### Tweede volledige Figma-hercontrole — 1.18.0

Opnieuw vergeleken met designcontext en screenshots van alle elf gebouwde paginatypen: 1:2856, 1:3498, 1:3759, 1:1710, 1:1893, 1:4004, 1:1510, 117:5937, 1:1357, 1:1129 en 1:1101. Mobiele bronnen: homepage 155:6435, cijfers 228:6034, geschiedenis 228:6214, kaart 178:8214 en de drie afzonderlijke menu’s 135:616 / 135:770 / 135:567. De mobiele ontwerppagina bevat geen volledig afzonderlijk uitgewerkt frame voor ieder binnenpaginatype; die zijn responsief vertaald vanuit het desktopframe en de beschikbare mobiele componenten. Vacature blijft uitgesloten.

Mobiel onder 768px volgt de takeover nu werkelijk drie niveaus: hoofdmenu → rechtsgebieden → onderwerpen, plus het afzonderlijke Over ons-submenu. De gebieden zijn verticale rijen met de originele iconen; de onderwerpen staan op hun eigen gebiedskleur. Iedere terugactie herstelt focus op de aanroepende knop. Verborgen niveaus zijn inert en nemen geen ruimte in. De offerteactie staat onderaan buiten de scrollende inhoud. Nieuwe niveaus bouwen gefaseerd op met de bestaande motioncontroller. Tablet en desktop behouden hun eigen twee-/driekolomscompositie en hover-/focuswerking. Geen dossierknop zonder bestaande bestemming.

Introducties gebruiken 20/30px op desktop/tablet en 16/24px mobiel. De artikeltekst begint op de Figma-rasterlijn: buitenmaat 996px en tekstmaat maximaal 816px, links uitgelijnd binnen het middenraster. De kaart/formulierverdeling volgt 51,01% / 48,99%, met een formulierbreedte van maximaal 448px en kaartdekking .28. Twee originele SVG-markeringen volgen de desktop-/mobielcomposities; ze zijn decoratief. De footer verwijst afzonderlijk naar de twee bestaande openbare kantoorpagina’s. De 404 gebruikt het oorspronkelijke OCH-beeldmerk met behouden verhouding en het desktop-lijnenraster. Geen inhoudsrecords of ACF-velden gewijzigd in deze ronde.

Vergelijkingsmatrix en voor-/na-opnamen: output/figma-review-1177/VERGELIJKING.md. De mapnaam verwijst naar het oorspronkelijke werklabel; de uiteindelijke release is 1.18.0.

## Animatie megamenu — 1.18.1

De vier rechtsgebiedkaders staan bij het openen meteen op hun plek. Het icoon en label faden samen in per tegel, in leesvolgorde. In de onderwerpenlijst faden link en scheidingslijn als één rij in, van boven naar beneden. Bij hover blijft de link op zijn plek. Toetsenbordfocus maakt het gekozen onderdeel direct volledig zichtbaar. Reduced motion schakelt de fades uit.

De rechtsgebiediconen en mobiele chevrons nemen de tekstkleur over. Dat geeft donkere iconen op de actieve koraal- en gele tegels en witte iconen bij witte labels. De oorspronkelijke SVG-vormen blijven behouden.

## Aansluiting kleurvlak megamenu — 1.18.3

In Figma 95:11674 (Ondernemingsrecht) eindigt het tegelraster op dezelfde X-positie waar het kleurvlak en onderwerppaneel beginnen (1047 px in de Figma-pagina). In de neutrale toestand 95:11677 deelt de menufoto dezelfde rand met het tegelraster (1041 px). Op desktop gebruikt het kleurvlak dezelfde Bootstrap-container en kolomverdeling als het raster. De kleur loopt van die gedeelde rand door tot de schermrand.

## Verticale containerlijnen — 1.18.5

De lijnen in de elf desktopframes van de tweede Figma-hercontrole liggen aan weerszijden van het 1200px-raster. Het thema lijnt de stroken uit op de bestaande Bootstrap-containerbreedtes. Op de homepage van 768px volgt het raster het tabletframe 182:8533, met 688px tussen de lijnen en wit aan weerszijden van het rechtsgebiedenpaneel. Op desktop heeft dat paneel een lichte lijn links en een donkere lijn rechts. De mobiele frames 155:6435 en 228:6214 hebben geen buitenlijnen.

De lijnen volgen de volledige strookhoogte, inclusief witruimte en beeld over de volle breedte. Op de homepage staat in de hero alleen links een lijn. Rechtsgebied-, verdiepings- en contactpagina’s hebben eveneens alleen links een lijn in de hero. Op Over ons begint het lijnpaar onderin de hero en wordt het onderbroken door de donkere tijdlijn. De FAQ- en artikelhero blijven vrij van verticale lijnen. De zoekhero heeft witte lijnen en de 404 combineert wit links met donker rechts.

Formulierstroken hebben een rechterlijn. Contact houdt ook de linkerlijn. De binnenlijnen van de locatiestrook volgen de kaartranden en stoppen bij de overgang naar grijs. Op Contact en Over ons stoppen daar ook de buitenlijnen. Binnenpaginatypes zonder eigen tabletframe volgen dezelfde zijden als desktop op het bestaande tabletraster.

## Fotocarrousel in de homepagehero — 1.19.0

De zes beelden komen uit de grijze referentiestrook op Figma-frame 28:20849, in volgorde 1:2102, 83:8554, 83:8566, 83:8567, 83:8559 en 83:8571. De eerste foto gebruikt de bestaande bijlage en uitsnedes. De overige foto's staan in de WordPress-mediabibliotheek met afzonderlijke uitsnedes voor `koch-hero` (709:541) en `koch-hero-mobile` (375:212). De fotovolgorde is bewerkbaar bij Hero op de homepage. Met een lege reeks gebruikt de homepage de gewone hoofdafbeelding.

De bestaande Swiper-bundel draait de decoratieve hero automatisch met een overvloeier van 1100ms en een lichte zoombeweging. De beeldkolom behoudt haar plaats. Autoplay wacht zolang de hero uit beeld is, het takeover-menu openstaat, de browsertab verborgen is of reduced motion actief is. Zonder JavaScript blijft de eerste foto zichtbaar.

Op desktop verdeelt de homepagehero de vrije hoogte in het witte vlak ongeveer 70/30 boven en onder het tekstblok, zoals in de aangeleverde screenshot. Op compacte hoogtes blijven minimaal 1,5 rem boven en 1 rem onder het blok beschikbaar. Het grijze actievlak sluit onderaan op de foto aan.

Vanaf 1.22.9 sluit het grijze actievlak ook op tablet onderaan op de foto aan. Bij de intro beweegt de knopinhoud binnen het vaste vlak.

## Citaat, reviews, fotostrook en herolijn — 1.20.0

Gecontroleerd tegen Figma 28:21522 (titel in vorm met citaat), 175:7794 (referenties) en 175:6300 (titel in vorm met foto). De citaatstrook behoudt de oorspronkelijke donkere boog en zet inleiding en citaat in afzonderlijke kolommen. De fotostrook zet de bestaande foto met de gespiegeld doorlopende linkerzijde achter het gebogen glas. De bestaande Figma-vorm blijft de glasvulling. De tekstzijde krijgt extra lichte dekking voor contrast. Mobiel gebruikt de fotostrook een beeld met daaronder een leesbaar effen tekstvlak. Foto en opgeslagen uitsnede komen beide uit dezelfde bestaande beeldrol.

De gedeelde schaal in `settings/_type.scss` beheert H1–H6 met onderscheid tussen H2 en H3. De grote citaat- en fotostrookkoppen gebruiken lokaal de displaymaat van 45 px, de reviewkop gebruikt de centrale H2 van 29 px en citaten gebruiken gedeeld maximaal 27 px. De semantische kopvolgorde blijft H1 voor de pagina en H2 voor deze stroken.

De klantervaring behoudt het bestaande eerste citaat en krijgt herhaalbare extra reviews in ACF. Een doorlopende turquoise regel en een schuivende markering volgen de gekozen review. Bootstrap-tabs verzorgen toetsenbordbediening en focus. Alle citaten zijn leesbaar zonder JavaScript. Op de lokale homepage is de ingevulde Figma-review van B vL toegevoegd naast Ariëns Kruijt.

Vanaf Bootstrap-lg baseert de homepagehero de linker binnenruimte op de gedeelde containerbreedte en laat de kop bij krappe ruimte afbreken. De spelingsruimte naast de afbeelding schaalt mee. Het grijze vlak gebruikt dezelfde binnenruimtes om tot de beide randen van de kolom door te lopen.

## Tablettabs en glasrand — 1.20.1

De vier rechtsgebiedtabs delen de bestaande tabletcontainer. Compactere zijruimte laat ‘Ondernemingsrecht’ en de pijl naast elkaar passen. Bij langere labels kan de tekst afbreken binnen zijn eigen tab. De glasvulling, vervaging en lichte binnenrand volgen nu dezelfde afgeronde CSS-contour. De vulling behoudt de transparantie van het Figma-vlak.

## Turquoise reviewaccent — 1.20.2

De reviewstrook volgt Figma 175:7794 met hetzelfde turquoise accent uit het Koch-palet voor het label, de basislijn en de actieve markering.

Vanaf 1.20.3 sluit de onderkant van de actieve markering aan op de onderkant van de dunne basislijn. De extra dikte ligt boven de basislijn en blijft zichtbaar in de horizontaal scrollbare rij.

Vanaf 1.21.0 verschijnt het actieve citaat bij het eerste zichtmoment en bij tabwissels met een korte opwaartse beweging, oplopende dekking en afnemende onscherpte. Het bestaande bewegingsbeheer annuleert de animatie bij snel wisselen, focus in het citaat of inschakelen van verminderde beweging. De hoogte van de reviewstrook volgt de bestaande tabindeling.

In Klantervaring wisselt een horizontale veeg over het citaat één review per gebaar. De naam en markering volgen de actieve review. Verticaal scrollen en zoomen blijven beschikbaar. De reeks stopt bij de eerste en laatste review.

De reviewstrook toont de tekst uit WordPress zonder automatisch aanhalingstekens toe te voegen.

## Links, formulier, footer en strookruimte — 1.21.1

De fotostrook vergroot de foto en het gespiegelde deel bij hover vanaf dezelfde naad. De onderstreping staat op de tekstlabels van links, inclusief pijllinks, en is ook zichtbaar bij toetsenbordfocus. Verminderde beweging schakelt de zoom en animatieduur uit.

Formulier Figma 254:7612 gebruikt lichtgrijze velden met licht afgeronde hoeken en een desktopkop van 45 px. Het formulier is op desktop maximaal 408 px breed. Telefoon en onderwerp staan naast elkaar en stapelen op mobiel. De neutrale rand is transparant. Focus en ongeldige velden houden hun eigen feedback. Het bestaande Fluent Forms-formulier blijft de invoer en validatie verzorgen.

Footer Figma 27:17945 gebruikt Scope One voor de actiezin, DM Sans Regular voor desktop-menulinks en Source Sans Pro voor de contactgegevens en koppen. DM Sans laadt lokaal. Voor mobiel volgt de navigatietekst de Source Sans Pro Light-rol uit Figma 142:1300. De bestaande WordPress-links en contactgegevens bepalen de getoonde inhoud.

Koch behoudt de bovenruimte van opeenvolgende stroken met dezelfde achtergrond via de Sass-instelling voor aansluitende stroken. De gedeelde Sections-keten blijft de oppervlakken en expliciete nulruimte beheren. De inhoud verschijnt bij het eerste zichtmoment. In samengestelde stroken blijven de kleurvlakken, bogen, verticale lijnen en tijdlijn onafhankelijk van de animatie.

## Horizontale lijnen op de verdiepingspagina — 1.21.2

Woning kopen is vergeleken met de gedeelde desktopverdieping 1:3759. De lijnen onder de hero, tussen de grafieken, boven en onder het citaat en boven het formulier volgen de volledige breedte. De twee lijnen bij het portret beginnen op de linker containerlijn en volgen de werkelijke boven- en onderkant van de foto. Het onderste stuk van de linker verticale lijn loopt door in de kaartstrook. De FAQ-scheidingen horen bij de vraagrijen en blijven zichtbaar tijdens de inhoudsanimatie.

De tekst-fotostrook houdt de bronverdeling van ongeveer 51/49 aan en respecteert de expliciete nulruimte van deze schermbrede strook. De specialist gebruikt de bestaande 589:504-beeldrol, met het kleurvlak tot de rechter schermrand en een tekstactie. FAQ-kop en vraagregels gebruiken de Figma-maten van respectievelijk 45 en 22 px op desktop. De oorspronkelijke foto’s, grafieken en bewerkbare pagina-inhoud blijven behouden. Het referentieframe toont tijdelijke statistieken over samenwonen en trouwen; die horen inhoudelijk niet bij Woning kopen. Voor de compacte weergave blijft de bestaande stapeling gelden.

## Hover op linkrijen met scheidslijn — 1.21.3

Onderwerplinks in de rechtsgebiedstroken, rechtsgebiedkaarten en takeover gebruiken één geanimeerde streep op de bestaande rand. De rand loopt van links naar rechts op hover en focus. Het tekstlabel en pijltje staan stil en de rij krijgt geen extra achtergrond. Gewone tekstacties zonder rijdivider blijven onderstreept op het label.

Vanaf 1.22.3 loopt de streep in het takeover-rechtsgebiedmenu onder de overzichtslink en onder iedere onderwerplink. Op desktop en tablet verschijnt de streep van de laatste rij pas bij aanwijzen of toetsenbordfocus. Bij een paneelwissel faden de rijen van boven naar beneden in terwijl ze omhoogkomen, met dezelfde timing als de onderwerplinks in de homepage-tablijst. Toetsenbordfocus beëindigt de animatie direct voor de betreffende rij.

Vanaf 1.22.4 blijft het actieve rechtsgebied open terwijl de muis over een aangrenzende tegel naar de links beweegt. Na 160 ms zonder muisbeweging op een andere tegel opent het bijbehorende paneel. Klik en toetsenbordfocus openen het paneel direct.

Vanaf 1.22.5 verplaatst Enter op ‘Onze rechtsgebieden’ de focus naar de tegels. Via de algemene menuknop begint toetsenbordfocus bij de hoofdlinks van het menu. Enter op een rechtsgebied gaat naar de overzichtslink van het gekozen paneel. Tab volgt de onderwerplinks. Alleen de tekstlabels bewegen bij de opkomst, zodat de klik- en tikgebieden tijdens de animatie op hun plaats blijven.

Vanaf 1.22.6 brengt Enter op ‘Onze rechtsgebieden’ in het geopende menu de focus ook op desktop naar de tegels. Vanaf 1.22.7 heeft de laatste onderwerplink dezelfde zichtbare onderlijn als de andere rijen.

## Footertypografie en subfooter — 1.21.4 en 1.22.0

De footer gebruikt op verzoek overal de bestaande Source Sans Pro-rollen. De desktoplinks blijven 18 px. De vier links uit Figma 27:17945 worden beheerd via de WordPress-menulocatie Subfooter. De lokale pagina’s Algemene voorwaarden en Disclaimer verwijzen naar de bestaande kantoorwebsite. Lid KNB verwijst naar de kantoorvermelding op notaris.nl. Cookievoorkeuren geeft uitleg over browserinstellingen en verwijst naar de bestaande privacyverklaring.

## Zichtbare strookbeweging, rechtsgebiedtabs en glaszoom — 1.22.2

Strookinhoud komt bij het eerste zichtmoment 26 px omhoog, fadet in en wordt scherp in 860 ms. De lijnen en kleurvlakken blijven op hun plaats. Footerinhoud en groepen met een schermvullende kaartlink gebruiken alleen een fade zodat de linkgebieden op hun plaats blijven. Verminderde beweging toont de inhoud direct.

Vanaf 1.22.6 staan stroken onder de vouw eerst op het beginframe, zodat de tekst niet eerst volledig zichtbaar flitst. Bij het in beeld komen fadet de inhoud in vanuit 6% dekking. De opwaartse beweging is 44 px en de animatie duurt 1050 ms. Direct zichtbare inhoud verschijnt meteen.

De rechtsgebiedtabs gebruiken de bestaande gekleurde onderrand en een afzonderlijke toetsenbordfocus. In de glasstrook zoomen foto en spiegelbeeld samen wanneer de muis boven de tekstlink staat.

## Topbar en takeover — 1.19.1

Vanaf 1.22.10 staat ‘Mijn dossier’ ook in het mobiele en tabletmenu, met dezelfde bestemming als in de desktop-topbar. De verticale stam van de K in het headerlogo gebruikt het horizontale raster van de hero als referentie. Het beeldmerk houdt minimaal 12 px afstand tot de schermrand als de lijn dichter bij de rand ligt dan de breedte van het schild en de tussenruimte toelaten.

Vanaf 1.22.11 sluit het vorige submenu bij hover of toetsenbordfocus op een gewone hoofdlink. De foto blijft in haar vaste kolom. Enter op ‘Over ons’ brengt de focus naar de eerste link in het submenu.

Vanaf 1.22.12 vullen de desktoptegels hun rastercellen in beide richtingen. De rijen sluiten op elkaar aan en delen hun boven- en onderrand met de foto of het geopende rechtsgebiedpaneel.

Vanaf 1.22.14 opent kort stilhouden op ‘Onze rechtsgebieden’ met de muis op tablet het tegelraster naast de foto. Klik, touch en Enter openen het raster met het eerste rechtsgebied geselecteerd. Bij hover blijven de tegeltekst en de onderwerplinks op hun plek. De links faden achtereenvolgens in en het tegelicoon beweegt 4 px omhoog.

Figma 28:20985 gebruikt Source Sans Pro Semibold op 16px voor de topbar, een zoekicoon van 12px en een tussenruimte van circa 16px. De hoofdlinks gebruiken Regular op 18px met 30px tussenruimte. Op verzoek deelt het zichtbare zoekicoon de rechterkantlijn van het menupictogram. Het takeover-menu reserveert de gemeten headerhoogte en behoudt de ruimte voor een klassieke scrollbar.

## Vergelijking alle openbare routes — 1.22.15

De mobiele takeover toont ‘Mijn dossier’ in de vaste actiebalk van Figma 135:616 / 135:567. De zoekpagina volgt 1:1129 met een 384px zoekvlak, 996×52px veld op desktop en gebruik van echte resultaatdata. De gedeelde kantoorfoto op Over ons en FAQ krijgt een lager standaardbrandpunt voor de rol pagina-introductie. Bestaande media-uitsnedes en focusinstellingen houden voorrang volgens de cropketen.

De mobiele footer volgt de twee linkkolommen van 155:6435. De kantoor-, telefoon-, e-mail- en juridische links blijven bereikbaar. Artikelmetadata gebruikt de neutrale typografie van 1:1357. De introductie komt uit een ingevulde samenvatting of wordt getoond als eerste bestaande alinea.

## Tweede vergelijking en headerpaneel — 1.22.16

Horizontale scheidingen horen bij de geïllustreerde stroken van rechtsgebiedpagina’s (1:3498). Specialiststroken in dit paginatype en op Over ons (1:1710) gebruiken op desktop de grotere 589:504-foto en de schermbrede kleurstrook. De mobiele review volgt de bovenlijn, grijze kop en leestypografie van 155:6435. De tijdlijn gebruikt een aaneengesloten spoor op desktop en een donker vlak onder het kaartbeeld op mobiel (117:6578 en 228:6214). De kenniskaarten volgen de publicatielabels en tekstmaten van 1:4004.

‘Over ons’ in de desktopheader opent meteen het eigen takeoverpaneel. Beide tekstopeners hebben een decoratieve chevron. Een toetsenbordactie op Over ons brengt focus naar de eerste link. Escape herstelt focus op de opener. Zonder JavaScript blijven de overzichtspagina’s bereikbaar via de links.

De homepage-tabs centreren de rechtsgebiednamen zonder pijlen volgens Figma 121:7757. De onderwerplinks gebruiken de gedraaide originele chevron uit 1:3088. De overzichtslink gebruikt de horizontale Figma-pijl uit 1:3108.

In ‘Over ons’ loopt het halftransparante vlak op desktop over de menufoto tot aan de rechter rasterlijn (Figma 95:11596 en 95:11688). De preview gebruikt eerst de uitgelichte afbeelding van een openbare bestemmingspagina, daarna haar hero-afbeelding en ten slotte de bestaande menufoto. Op desktop toont het submenu standaard de foto van de eerste sublink en laadt het andere foto’s bij muishover. De bestaande beeldrol 382:461 en responsive beeldhelper blijven leidend.

De ronde strook gebruikt de reviewtekst, naam en bron van Figma 28:21517, 28:21516 en 28:21515. Het citaat staat in de bestaande WordPress-inhoudsvelden naast de inleiding en link.

## Bovenregels, rechtsgebiedkleuren en linkgedrag

De fotostrook ‘Voor alles wat het leven brengt’ gebruikt de bestaande ACF-bovenregel met ‘Erfrecht’. ‘Tekst met beeld’ heeft nu een optionele bovenregel voor onder meer de onderwerpstroken op de vier rechtsgebiedpagina’s. De hoofdpagina’s gebruiken ‘Rechtsgebieden’ boven hun titel.

Het gele frame ‘Subpage rechtgebied’ (12:10512) gebruikt #ECC21D voor de hero- en introductielabels en #F5CD31 voor de artikelactie en het vlak bij de specialist. De originele gele SVG-illustraties staan in de lokale mediabibliotheek. De bestaande laptopfoto uit 12:10515 wordt ook gebruikt in de hero van de vier onderliggende ondernemingsrechtpagina’s. De SVG’s behouden hun eigen kleuren.

Donkere tekstlinks op lichte inhoudsvlakken krijgen bij hover en zichtbare toetsenbordfocus groen of de donkere tint van hun rechtsgebied. Ondernemingsrecht gebruikt #8C6900 op wit. In de desktopnavigatie deelt Kennisoverzicht de label-underline met ‘Over ons’. In het rechtsgebiedenpaneel komen de tekstlabels bij aanwijzen en selecteren met 95 ms tussenruimte van onderaf op. De klikvlakken blijven op hun plek.

De focusrand en lichtere buitenring van Fluent Forms gebruiken dezelfde donkere rechtsgebiedtint als tekstlinks op lichte vlakken. Onroerend goed gebruikt donkerturquoise #08796C. Algemene pagina’s gebruiken het bestaande groen en ongeldige velden houden een rode rand en buitenring.

De desktopnavigatie gebruikt voor alle tekstlinks dezelfde flexuitlijning. Daardoor deelt Kennisoverzicht ook de afstand van de underline tot de tekst met ‘Over ons’.

## FAQ-pagina

De desktop-FAQ volgt Figma 117:5937 met een doorlopende lijn onder de hero, rechts uitgelijnde zoekvelden met afgeronde hoeken, de originele zoek- en keuze-iconen en lichtgrijze vraaglijnen. De vraagtekst en focusrand gebruiken dezelfde donkere Koch-grijstint. Open en dicht gebruiken de originele grijze Figma-iconen. Voor de velden blijft Source Sans Pro de projecttypografie. De velden stapelen op mobiel als responsive vertaling van het desktopframe. De FAQ zoekt in de bestaande gepubliceerde vraag- en antwoordteksten. Zoekterm en rechtsgebied blijven als URL-parameters beschikbaar, ook zonder JavaScript.

## Over ons-menu, geschiedenis en collecties

Op desktop openen de twee tekstopeners in de header hun bestaande takeoverpaneel nadat de muis 250 ms stilstaat. ‘Over ons’ begint met de foto van ‘Over Koch’. De submenu’s gebruiken Source Sans Pro Regular op 16 px en de hoofdnavigatie Source Sans Pro Light. Sublinks lichten op bij muishover en hebben een zichtbare toetsenbordfocus. De neutrale linkkleur houdt meer contrast dan de 20% witte Figma-lagen 95:11602 en 95:11609.

Geschiedenis 117:6578 en mobiel 228:6214 gebruiken Scope One voor de titels en Source Sans Pro voor de jaartallen. De actieve kaart blijft in het midden en de jaarkeuze volgt de slider. De onderkanten van de tekstvlakken lijnen uit. Op desktop kan een vierde titelregel naar boven uitgroeien binnen de kaart. De pijlen zijn de oorspronkelijke Figma-assets en liggen midden op de onderbroken verticale lijnen.

FAQ-focus gebruikt een enkele dunne grijze lijn. De archiefspinner verschijnt pas bij langere aanvragen en de dekking wisselt geleidelijk. Collecties en archieven delen een eindlijn en teaserkaarten een omranding. Gewone tekstacties delen het originele pijlicoon en de typografie van de homehero.

## Hover, foto-overgangen en tabletuitlijning

Zichtbare actieknoppen krijgen bij muishover vier pixels lift en schaduw. De menuknop houdt het eigen icoon en toetsenbordfocus. De footer verschijnt direct en de contacticonen blijven op hun plek. In de FAQ verschijnen de vragen met hun scheidslijnen. De inleiding en de Fluent Forms-velden verschijnen samen in één blok. In het takeover-menu komen de links en hun scheidslijnen één voor één op, terwijl de klikvlakken op hun plek blijven. De actieve onderlijn groeit bij hover en toetsenbordfocus. De Over ons-foto’s gebruiken de duur, easing en zoom van de homehero en reageren direct bij verminderde beweging.

Op tablet gebruiken formulier, glasstrook en CTA de binnenruimte van hetzelfde raster als de lijnen. Het gestapelde formulier toont twee lijnen. De homehero heeft alleen links een lijn.

## Kaartentrance en lijnen op Over ons

Locatiekaarten, geschiedenis en andere teasers verschijnen per kaart als één geheel. De geschiedenispijlen houden hun positie en de uitsparing in de lijn bij hover. Het originele icoon krijgt een donkerdere tint. Op Over ons volgt de rechterkant van het specialistportret het containerraster. Figma 1:1710 toont een horizontale lijn onder de hero en op de overgang van het portret naar de locaties.

## Mobiele menurijen

Het mobiele hoofdmenu en alle submenurijen gebruiken op gebruikersverzoek Source Sans Pro Light op 20 px met 28 px regelhoogte. Ook de overzichtslink en Terug volgen die tekstrol. Rijen zijn minimaal 58 px hoog met dezelfde scheidingslijn die de tekstkleur volgt. Tekst en iconen zijn wit op donker en groen en donkergrijs op geel en koraal. Rechtsgebiediconen gebruiken een vak van 18 px. Het sluitkruis is 16 px hoog. Mijn dossier blijft een tekstlink van 16 px Semibold in de actiebalk.

De mobiele homepage volgt voor de horizontale uitlijning Figma 155:6435, 166:6863 en 182:8406. De tekstkantlijn van 36 px loopt door van de hero tot de locaties en het offerteformulier. Het kader van het rechtsgebiedenmenu begint op 20 px, met de icoonpositie op dezelfde kantlijn als de tekst erboven. De originele mobiele chevrons nemen de kleur van hun rij over. In het gekozen rechtsgebied neemt ook het rechtsgebiedicoon de tekstkleur over. De ingeklapte lijst toont de accentkleuren uit het ontwerp.

Op mobiel volgt ‘Alles begint met uw verhaal’ na de rechtsgebiedenlijst met één strookafstand van 44 px. De introductie gebruikt de gewone H2-schaal. Een dunne turquoise lijn markeert de overgang naar het citaat, ontleend aan de mobiele reviewopbouw in 155:6435. Het citaat staat op 18/27 px met de naam en bron direct eronder. De strook eindigt met 44 px ruimte tot de schermbrede foto.

## Lijnen per paginatype

Contact (1:1893) heeft één horizontale lijn onder de hero en één tussen het formulier en de locaties. De desktoplijnen blijven bij de buitenmaat uitgelijnd en de binnenste lijnen volgen de locatiekaarten tot de grijze achtergrond. De standaard paginahero deelt de onderlijn. Mobiel blijven de horizontale scheidingen zichtbaar zonder het verticale desktopraster. Home en Zoeken volgen hun eigen hero-opbouw.

De gewone paginahero gebruikt onder 768 px de bestaande beeldrol `koch-hero-mobile` (375:212) via de image-helper. De foto bepaalt zelf de beeldhoogte. De afgeronde witte tekstkaart overlapt de onderste 24 px, onafhankelijk van de tekstlengte. De aparte kennishero gebruikt zijn bestaande mobiele beeldrol en stapeling.

De desktopovergangen rond het formulier volgen Contact, Home (1:2856), Over ons (1:1710), het kennisarchief (1:4004) en de rechtsgebiedframes (1:3498 en 1:3759). De horizontale scheiding tussen rechtsgebiedonderwerpen volgt de stroken, ongeacht het beeldformaat. Kennis- en teamkaarten delen de dunne neutrale omranding. In een kennisartikel (1:1357) volgen beide lijnen rond de titel het artikelraster. Op de 404 (1:1101) lopen de twee horizontale lijnen in wit over groen en in grijs door op het tekstvlak.

Elke formulierstrook sluit op alle schermformaten af met een schermbrede lijn van 1 px. Bij een gedeelde strookgrens tekent de formulierstrook die lijn één keer.

Voor mobiele pagina’s zonder eigen Figma-frame volgen de lijnen de gedeelde mobiele kantlijn en de getoonde mobiele componenten. Zie docs/FIGMA-PAGINAS.md voor de koppeling van pagina’s en frames.

## CTA-strook en rechtsgebiedpanelen

Figma 12:11044 toont vier fotostroken en de grijze tekstvariant. De fotostrook koppelt de paneelkleur aan het bestaande rechtsgebied. Geel en koraal gebruiken donkere tekst. Turquoise en donkergroen gebruiken witte tekst en een witte rechterkantlijn in het desktopraster. De desktopverdeling is 50,8% beeld en 49,2% tekst. Onder de kop staat de tekstlink op 29 px afstand. Mobiel stapelen foto en kleurvlak.

De bestaande CTA-strook zonder foto gebruikt Figma 5:3973 met een grijs vlak, witte knop en originele witte boog. De footeractie volgt de opmaak uit de paginaframes. De linker kantlijn in de rode en gele rechtsgebiedpanelen is donker op gebruikersverzoek. In Tekst met foto volgt de tekstlink de afstand van 26 px uit 121:7292.

De ronde strook op de homepage krijgt op desktop over de volle breedte een boven- en onderlijn. De footer volgt de gelijke linkrijen uit 27:17945. Contacticonen staan in een vaste positie met dezelfde tussenruimte tot elk label. Knoppen en tekstlinks delen voor hover 280 ms met cubic-bezier(.22, 1, .36, 1). Dat geldt ook voor Fluent Forms, onderlijnen en pijlen. Fotobeweging gebruikt dezelfde curve met de bestaande langere duur.

De zoek- en menubediening in de header deelt een ronde hoverachtergrond van 44 px met dezelfde lichte grijstint. De ronde focusring staat binnen het klikvlak. De desktopzoekknop houdt de uitlijning van het vergrootglas in de topbar en centreert de cirkel rond het icoon.

Op mobiel delen het logo, de ronde menuknop, de menurijen en de actiebalk de bestaande kantlijnen van 36 px. Op de homepage krijgt elke rij in de mobiele rechtsgebiedenlijst een lichtgrijze achtergrond bij aanwijzen en zichtbare toetsenbordfocus. De scheidingslijnen blijven statisch en de rechtsgebiediconen in de ingeklapte lijst behouden hun accentkleur.

In het mobiele uitklapmenu blijven de rechtsgebiediconen op hun plek. Aanwijzen en toetsenbordfocus laten de scheidingslijn van de hele rij vollopen.

De mobiele cijfers en bijbehorende scheidingslijnen delen de kantlijn van de hero en de lopende tekst. De tijdlijnjaren schuiven over een schermbrede horizontale lijn door het midden van de markeringen. Lange CTA-koppen kunnen afbreken op smalle schermen. Ook de navigatie en de rechtsgebiedenweergave zonder JavaScript volgen de mobiele kantlijn.

De overzichtspagina Rechtsgebieden gebruikt in WordPress dezelfde strook ‘Uitgelicht rechtsgebied’ als de homepage, met Onroerend goed als eerste actieve tab op desktop. Op mobiel gebruikt de strook de bestaande uitklapbare lijst.

De hover- en focuscirkel rond Zoeken in de desktop-topbar is 28 px. Het vergrootglas behoudt zijn positie en de link behoudt zijn klikvlak. Diagrammen op verdiepingspagina’s krijgen hun eigen SVG-verhouding mee vanuit de beeldhelper.

## Openingsanimatie homepage — 29 november 2026

Op gebruikersverzoek schuiven het label, de titel en de introductie van onderaf binnen, per zichtbare tekstregel. De tekst houdt tijdens de animatie dezelfde regelafbreking en positie. De foto wordt van rechts naar links onthuld, zoomt tijdens de opening licht in en keert geleidelijk terug naar de oorspronkelijke uitsnede. Vanaf tablet verschijnt het schermbrede grijze actievlak van onderaf, ook achter de foto. De links faden in op hun vaste plek. Zonder JavaScript of met verminderde beweging verschijnt de hero direct.

## Hero en takeovermenu — 29 november 2026

De eerste homefoto begint 9% ingezoomd en zoomt tijdens de onthulling rustig uit tot de normale uitsnede. De takeover gebruikt bij ‘Over ons’ 160 ms aanwijstijd voor ‘Onze rechtsgebieden’. De fotovoorvertoning wisselt zodra de muis 220 ms stilstaat op een link onder ‘Over ons’. Zodra de muis de link verlaat, keert de eerste foto terug. De sluitknop gebruikt dezelfde dunne lijn als de hamburger en de rechtsgebiediconen blijven op hun plek.

Vanaf tablet wordt de geselecteerde tegel van links naar rechts gevuld. Achtergrond, tekst en tegelicoon wisselen op dezelfde rand van kleur. De grote rechterkolom verloopt in 460 ms naar de nieuwe kleur. Bij verminderde beweging verschijnt de gekozen kleur direct.

De linkrijen in de takeover komen op dezelfde manier binnen als in de rechtsgebiedtabs. Tekst, scheidingslijn en eventuele pijl schuiven per rij vanaf 36 px omhoog terwijl het klikvlak blijft staan. Toetsenbordfocus maakt de link direct volledig zichtbaar.

Veelgestelde vragen gebruiken per FAQ-strook één open antwoord tegelijk. Het label, de titel en de vragen faden samen in zodra de strookinhoud in beeld komt. De originele open- en dichticonen staan op de rechterkantlijn en zijn gecentreerd op de eerste titelregel, conform Figma 1:3453 en 117:5949. Bij meerregelige vraagtitels blijft dezelfde uitlijning gelden. In de footer blijft de linktekst wit bij aanwijzen en toetsenbordfocus.

Een andere rechtsgebiedtegel reageert na 100 ms stilstand van de muis. Bij het openen van een submenu schuift ook de dikke markering van de actieve link mee met de tekst en de scheidingslijn.

De teamkaarten tonen de opgeslagen functietitel. Kaarten en het functiefilter gebruiken dezelfde ACF-keuzes, inclusief de specifiekere titels van de bestaande teamkaarten.

De teamkaart volgt Figma-component `27:20429` met Scope One 22/33 px, Source Sans Pro 16 px en een schaduw van 0/3,3/3,3 px op 10% zwart. De body gebruikt 19 px binnenruimte boven en aan de zijkanten en 25 px onder. `koch-team-card` koppelt het fotovlak van 315:207 aan de maat 945 × 621 en de gedeelde image-helper. Per lokaal Figma-portret is de eigen kaartuitsnede uit het Figma-masker afgeleid. Tablet en mobiel gebruiken hetzelfde kaartontwerp in het bestaande Bootstrap-raster.

Op de teamdetailpagina staan de naam, beschikbare contactgegevens en profieltekst in één strook met de uitgelichte afbeelding. De profieltekst kan uit de gewone inhoud en de eerste zichtbare, transparante tekststrook zonder eigen beeld komen. Vanaf het tabletbreakpoint staat het portret rechts, met een maximale breedte van 336 px. Op mobiel staat het onder de profieltekst en is het maximaal 288 px breed. De bestaande beeldrol `koch-portret` (3:4, 900 × 1200) gebruikt dezelfde cropketen als de rest van de site. Deze detailindeling volgt de feedback op de bestaande profielpagina.

Bij het wisselen tussen FAQ-antwoorden bewegen de hoogte en de dekking van beide antwoorden tegelijk, met dezelfde overgang van 300 ms. De native accordion werkt ook zonder JavaScript en bij verminderde beweging.

## Overzichten en portretstrook — 1.25.3

Ons team en Veelgestelde vragen gebruiken op desktop 76 px van de hero tot de filters en 48 px van de filters tot de resultaten, afgeleid uit de aangeleverde teamuitsnede. Kennisoverzicht volgt Figma 1:4004 met 45 px tot het filterlabel, een lijn onder het label, compacte categorieknoppen met de originele statusiconen en 54 px onder de knoppen. Het actieve label ‘Alle categorieën’ toont hetzelfde groene icoon met wit kruisje als de andere actieve categorieën. Op mobiel hebben de drie filtergroepen 32 px onderruimte.

De kennishero gebruikt op tablet en desktop de bestaande WordPress-foto met de ruimere, links gespiegelde compositie uit Figma. Op mobiel volgt de foto de bestaande pagina-introductiecrop. De kenniskaarten delen de randloze afwerking en de schaduw van de teamkaarten. De gepubliceerde artikelen, beeldkeuzes, publicatielabels en beschikbare categorieën komen uit WordPress. De vier ingestelde rechtsgebieden hebben ‘Alle categorieën’ als terugzetoptie. ‘Algemeen’ verschijnt zodra die term beschikbaar is.

De foto in de portretstrook verschijnt van rechts naar links zodra 30% van het fotovlak zichtbaar is en de browser de foto heeft geladen. Een schuivend kader en een gelijke beweging in tegengestelde richting houden de foto op haar plek. De lijnen en het achterliggende kleurvlak staan direct in beeld. Bij verminderde beweging en zonder JavaScript is de foto volledig zichtbaar.

Sinds 1.25.24 wacht de portretonthulling ook zolang het tabblad op de achtergrond staat.

Vanaf 2.0.1 wacht de animatie in Safari ook op een gekozen afbeeldingsbron. WebKit kan de luie afbeelding al als compleet melden vóór de browser een bron heeft gekozen.

Vanaf 2.0.2 begint het portret op 110% rond het midden van het beeld. Het zoomt terug naar de normale uitsnede terwijl het masker naar links opent. Bij verminderde beweging staat het portret meteen op de normale grootte.

## Gerelateerde artikelen

De kop en de kaarten van ‘Lees meer’ delen vanaf 1.25.6 het inhoudsraster van het artikel. De eerste kaart lijnt links uit met de tekst en foto erboven. De kaartgroep gebruikt dezelfde buitenmaat van maximaal 996 px als de artikelinhoud. Op mobiel stapelen de kaarten binnen dezelfde contentmarge. De kaarten staan 24 px uit elkaar.

Vanaf 1.25.5 hergebruikt ‘Lees meer’ de kenniskaart. Het artikelframe 1:1357 toont het witte vlak, de publicatielabels op de foto en de titeltypografie van de kenniskaart. De subtiele schaduw komt uit de teamkaart 27:20429.

Bij hover en toetsenbordfocus krijgt ‘Lees meer’ in de gerelateerde kaarten dezelfde rechtsgebiedkleur als de kaarttitel. De pijl en onderstreping volgen de tekstkleur.

## Kennisartikelen — 1.25.8

In artikelframe 1:1357 omvatten de twee scheidingslijnen de titel én introductie. De WordPress-samenvatting krijgt voorrang. Als die leeg is, verhuist een bestaande eerste tekstalinea met opmaak naar de introductie. De onderste lijn verschijnt tussen de introductie en de lopende tekst. Op desktop begint de artikelinhoud 75 px onder de hero. De lopende tekst en het onderschrift volgen 16/28 px. De tussentitel heeft diezelfde maat in Source Sans Pro Semibold. Een ingevulde whitepaper-download staat direct na de artikelinhoud in hetzelfde raster.

## Header en takeover op tablet

De staande tabletframes 205:7225, 205:7614 en 205:7520 tonen een witte header van 116 px, het logo op 64 px van links en de compacte offerteknop, zoekknop en sluitknop rechts. Die volgorde, maten en tableticonen gelden bij 768–991 px. De twee iconen hebben afzonderlijke klikvlakken van 28 × 44 px. Op gebruikersverzoek staat er 16 px tussen de drie bedieningselementen.

Op tablet openen de hoofdmenulinks hun paneel bij klik, tik of toetsenbordactivatie. Pijltjestoetsen blijven beschikbaar op de tegels. ‘Hoofdmenu’ staat in een eigen rasterrij boven de tegels en zet de focus terug op ‘Onze rechtsgebieden’. De desktopweergave behoudt de bestaande hoverinteractie.

## Footer, takeover en teasers — 1.25.10

Op tablet staan het footerlogo en de ondertekst gecentreerd boven drie gelijke menukolommen, met 40 px tussen de twee rijen. In het takeover-menu delen de onderste linkrij en de hoofdmenu-items hun linkerrand. Als een teasertitel van kleur verandert bij hover of focus, volgt de tekstlink diezelfde kleur, inclusief pijl en onderstreping.

Het headerlogo lijnt vanaf tablet uit op of binnen de verticale ontwerplijn. De minimale afstand op desktop is 36 px. Op mobiel eindigt het hamburgericoon op de rechter contentmarge van 36 px. Het sluitkruis staat midden in de ronde knop. Op elk mobiel menuniveau faden de volledige zichtbare rijen één voor één in terwijl ze omhoogkomen, met dezelfde beweging en timing als de desktop-onderwerplinks. De reeks loopt van de eerste link tot en met de Terug-rij en de links in de actiebalk. De focusrij bij toetsenbordbediening en alle rijen bij verminderde beweging zijn direct volledig zichtbaar. Op desktop gebruiken Hoofdmenu, Over ons en de rechtsgebieden dezelfde rijhoogte, afgestemd op de beschikbare vensterhoogte. Lange submenus blijven bereikbaar via scrollen.

Voor de mobiele footer volgt de actiestrook Figma 213:6053 met logo en knop naast elkaar en circa 31 px van de actiestrook tot de linkkolommen. De actuele contact- en juridische links komen uit WordPress. Op het mobiele Kennisoverzicht volgt de titel na het fotovlak met 32 px bovenruimte. De cijferstrook volgt de rijhoogte van circa 85 px uit Figma 228:6034.

## Zoeken

Het actieve zoekveld gebruikt één zichtbare focusrand.

Figma 1:1129 gebruikt een zoekveld van 996 × 52 px, een resultatenlijst op dezelfde inhoudskantlijn en beeldvakken van 94 × 103 px met 31 px tussen de rijen op desktop. De resultaten behouden de twee tekstniveaus en het originele zoekicoon. De miniaturen gebruiken de uitgelichte afbeelding, dezelfde bron als de hero en de rechtsgebiedtabs. De gedeelde beeldhelper levert het WordPress-beeld met zijn afmetingen en bronformaten. De vorm snijdt het beeld centraal uit. Zonder afbeelding blijft het grijze beeldvak uit Figma staan. Deze opbouw geldt ook voor AJAX-resultaten.

## Strokennamen, tabkleuren en beheer

De actieve tint van elke rechtsgebiedtab schuift bij hover omhoog vanaf de onderrand. De geselecteerde tab behoudt de tint. Op mobiel gebruikt het geopende rechtsgebied wit op beide groentinten en grijs op koraal en geel. De bijbehorende kleur loopt door in het label bij gerelateerde artikelen. Reviewregels verschijnen na elkaar met een masker, met de oorspronkelijke tekst in de documentstroom.

## Stroken en interactie — 2.0.0

Het citaat naast ‘Alles begint met uw verhaal’ gebruikt dezelfde regelanimatie als Klantervaring. Na de laatste regel verschijnen achtereenvolgens de naam en de reviewbron. De fotostrook start op 106% en volgt de muis binnen 24 px horizontaal en 2,2% van de strookhoogte verticaal. Bij aanwijzen van de link zoomt de foto tot 114,5%. Tekst, link en kader houden hun positie. Aanraakschermen en verminderde beweging tonen een statische foto.

De 17 gebruikte strooktypen staan op de private Stroken-pagina. Call to action, Contact, Galerij, Kaarten en Rechtsgebieden hadden alleen daar een voorbeeld. Hun strookdefinities en templates zijn verwijderd. De bestaande Collectie, Korte foto met actie, Kantoorlocaties en Uitgelicht rechtsgebied blijven beschikbaar.

Vanaf 3.0.0 toont Stroken 14 typen. Tekst met beeld geeft afbeeldingen een optioneel bijschrift en een positie links of rechts op desktop. Standaard volgt de bestaande opstelling van het thema. De twee Figma-grafieken gebruiken deze strook met de oorspronkelijke SVG’s en hun bestaande posities. De team- en kennisoverzichten gebruiken hun eigen archieftemplates.

Sinds 3.0.2 kleurt de reviewnaam bij aanwijzen, toetsenbordfocus of selectie. Bij een afbeelding rechts begint het lichtgrijze vlak van Tekst met beeld halverwege de strook. Op Over ons schuift het cijferblok naar het Figma-raster en sluit de horizontale scheiding aan op de rechter kantlijn. De mobiele versie behoudt de volgorde cijfers, daarna tekst, met de Scope One-cijfers uit het mobiele frame.

Pagina’s, kennisartikelen en teamleden gebruiken Stroken in het beheer. De gewone editor is op die bewerkschermen weggehaald. De groep Hero beheert tekst, de uitgelichte afbeelding levert het beeld. De homepage behoudt een apart ingestelde Home hero afbeeldingenslider. Stroken toont alle 22 in dit project beschikbare typen alfabetisch in een private WordPress-voorbeeldpagina. De tekst in de footeractiebalk en de tekst onder het logo zijn apart invoerbaar.

## Zoekstart en 404-inhoud — 1.25.19–1.25.20

Het zoekveld opent zonder resultaten. Na invoer toont de zoekpagina de passende resultaten of de melding voor een zoekterm zonder treffers. Het wissen van de invoer herstelt de lege start.

Figma-frame 1:1101 gebruikt de kop ‘Je bent beland op een pagina die niet bestaat.’ en de link ‘Ga terug naar de homepage’. De foutpagina en Website-inhoud gebruiken dezelfde standaardteksten. Een ingevulde toelichting verschijnt onder de titel.

## Opkomst rechtsgebieden in het menu

Op tablet en desktop komen het icoon en label van elke tegel samen op met een zachte fade en 10 px beweging. De vier tegels beginnen kort na elkaar. Het raster en de klikvlakken blijven op hun plek. Bij toetsenbordfocus is de betreffende tegel direct volledig zichtbaar. Bij verminderde beweging verschijnt het hele raster direct.

## Feedbackronde 4 december 2026

De offertekaart wordt gedeeld vanuit Website-inhoud → Algemene teksten → Aanvraagformulier. Vanaf 3.5.2 vult de afbeelding het volledige kaartvlak tot aan de boven- en onderrand. Ze behoudt haar verhouding, met de uitsnede links verankerd. De afbeelding bevat zelf eventuele schildjes en wordt op volle dekking getoond. Op onderwerpdetailpagina’s eindigt de linker FAQ-lijn vóór de kaart. Het grijze vlak naast een rechterfoto eindigt op de rechter rasterlijn. Bij Kantoorlocaties begint het grijs op de onderrand van de eerste fotorij, zoals in Contact (Figma 1:1893). De foto’s blijven ook bij hover op die lijn staan.

Vanaf 3.5.3 gebruikt het label van het aanvraagformulier dezelfde accentkleur als de andere labels op een rechtsgebiedpagina. Op algemene pagina’s blijft het label grijs.

Vanaf 3.5.4 krijgt de overgang van tekst en beeld naar ‘Ons team’ op een rechtsgebieddetailpagina vanaf het tabletbreekpunt een horizontale scheidingslijn over de volledige breedte. Die sluit aan op de bovenrand van het kleurvlak achter het portret.

Vanaf 3.5.5 delen het grijze beeldvlak en de offertekaart op de kantoorlocatiepagina’s dezelfde middenlijn op desktop. Zoals in de Figma-strook ‘tekst+ beeld (kleurvlak)’ loopt het grijs door tot de rechter schermrand. De foto krijgt extra ruimte aan de linkerkant binnen het vlak.

De rechtsgebiedoverzichten tonen SVG’s in dezelfde illustratiestrook als Onroerend goed. SVG-figuren binnen andere pagina’s krijgen een begrensde breedte. Het teamlabel neemt de aanwezige rechtsgebiedkleur over. Verklaring erfrecht gebruikt ook op de zelfstandige URL de Erfrecht-opbouw.

Op de twee kantoorlocaties gebruiken de inhoudsacties de subtiele pijlvariant. De brede hero gebruikt de beschikbare 2560px-bron uit WordPress en levert op mobiel een eigen uitsnede. De homefoto’s wisselen na 5 seconden met dezelfde overgang. Op desktop toont hover of toetsenbordfocus op Kennisoverzicht de bestaande kennisfoto in de grote rechterkolom met een licht vlak.

Vanaf 3.4.0 staat bij de fotogalerij op de homepage het veld ‘Tijd tussen foto’s’. Het interval is instelbaar van 3 tot 30 hele seconden, met 5 seconden als standaard.

## Takeover en uitgelichte rechtsgebieden — 3.5.1

De verdiepingen van het Koch-takeover-menu komen uit één WordPress-menu. Onder Hoofdnavigatie vormt het bovenste niveau het hoofdmenu. De rechtsgebieden en de links onder Over ons staan één niveau dieper. De onderwerpen onder elk rechtsgebied staan nog één niveau dieper. Op mobiel vormen deze niveaus opeenvolgende schermen.

De onderwerpen in Uitgelicht rechtsgebied en het takeover-menu volgen de zichtbare menu-items direct onder het betrokken rechtsgebied in de hoofdnavigatie. De tabopbouw, titel, intro en uitgelichte afbeelding blijven gekoppeld aan de rechtsgebiedpagina. De homepagebewerker kiest het standaard geopende rechtsgebied.

Vanaf 3.5.6 volgen de tabs, de mobiele lijst en de tegels in het takeover-menu de volgorde van de rechtsgebieden onder ‘Onze rechtsgebieden’ in de hoofdnavigatie.

## Onderwerpnavigatie onder de hero

De aangeleverde screenshot van de verdiepingspagina en de filterrij op het Kennisoverzicht zijn de referentie. De onderwerprij deelt de rand, tussenruimte, typografie en lege cirkel met de filters. Onderwerptitels behouden hun eigen schrijfwijze. De rij volgt het inhoudsraster, lijnt vanaf tablet rechts uit en loopt op smalle schermen door op meerdere regels.

De navigatie is een transparante strook in de gedeelde presentatieketen en activeert daar de afstandsregel voor gelijke vlakken. Bij hetzelfde ononderbroken achtergrondvlak vervalt de extra bovenruimte van de volgende strook, zoals bij de cijfers op Samenwonen.

De rij koppelt gepubliceerde, openbare pagina’s met dezelfde directe rechtsgebiedouder. Onderwerpen in de hoofdnavigatie volgen de menuvolgorde, overige onderwerpen volgen de paginavolgorde en titel. De huidige pagina draagt de actieve markering. Het kruisje is een gewone link naar de bovenliggende pagina. Het gebruikt wit op koraal, turquoise en groen, en donker op geel. Hover en focus gebruiken de kleur en tekstvariant van het rechtsgebied.

Het kruisje en de lege cirkel staan op dezelfde plek en nemen evenveel ruimte in. De actieve knop behoudt daardoor zijn afmetingen, met een klikvlak van 2 rem breed rond het kruisje.

Vanaf 3.5.8 opent de eerste beschikbare tab automatisch. De oude gebiedskeuze is verborgen in het paginabeheer.

Vanaf 3.5.10 valt de rechterrand van de offertekaart op desktop precies op het midden tussen de locatiekaarten wanneer het formulier direct op die strook volgt.

Vanaf 3.5.11 eindigt het witte titelvlak in de hero van Utrecht en Maarssen op dezelfde middenlijn als het grijze beeldvlak eronder, vanaf het desktopbreekpunt.

Vanaf 3.5.12 eindigt ieder wit titelvlak in een fotohero op de middenlijn van de pagina, vanaf het desktopbreekpunt.

De kop van een onderwerp krijgt op desktop 24 px extra regelbreedte binnen het witte titelvlak. Als ‘Samenlevingscontract’ moet afbreken, heeft de overgang tussen ‘Samenlevings’ en ‘contract’ de voorkeur.

Vanaf 3.6.0 heeft de strook Aanvraagformulier de keuze Knopstijl. Automatisch gebruikt de tekstlink op Utrecht en Maarssen en de gevulde knop op overige pagina’s. De twee expliciete keuzes gelden per strook.
