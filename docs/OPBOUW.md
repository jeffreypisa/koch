# Opbouw en ontwerpafspraken voor Blanco

Blanco 1.4.0 — 30 oktober 2026. Deze afspraken vertalen Skeletors geteste opbouwprincipes naar een maatwerkstarter. Het Figma-ontwerp bepaalt de concrete compositie en waarden. Geen algemeen ontwerppaneel in WordPress.

## Eén presentatieketen

src/Sections.php bereidt stroken voor: inhoud, codekeuzes, lege toestand en presentatie worden vóór de buitenste wrapper bepaald. Alleen ondersteunde templates kunnen renderen. Lege tekst, kaarten, accordions en galerijen laten geen lege strook achter. Een ontbrekende afbeelding maakt de tekstkolom breder; een ontbrekende actie laat geen lege actiekolom achter. Een bewust geschreven strooktitel blijft inhoud; een lege collectie volgt expliciet verbergen of melding tonen.

Dezelfde section-/surfaceafspraken gelden voor hero, gewone inhoud, artikel, gerelateerde inhoud en gekoppelde slotstroken. Slotstroken staan binnen main, op pagina’s in dezelfde inhoudskolom en op singles na gerelateerde inhoud. Een verborgen visuele hero behoudt één semantische H1. Plaats in bewerkbare artikeltekst geen tweede H1. Bij aangepaste Figma-wrappers moeten aangrenzende stroken binnen dezelfde inhoudsreeks blijven; een extra wrapper kan CSS-adjacentie onderbreken.

## Gelijke achtergronden en afstand

- De tweede van twee opeenvolgende stroken met dezelfde effectieve achtergrond krijgt padding-top:0. De onderruimte van de eerste blijft bestaan.
- Transparant volgt presentation.page_surface. Daardoor sluiten transparant op wit en expliciet wit op elkaar aan. Sass vergelijkt ook rollen die in het actuele ontwerp dezelfde kleurwaarde hebben.
- Bij verschillende vlakken blijft de normale bovenruimte bestaan. Achtergrondmedia of een overlay onderbreekt samenvoegen, op beide zijden van de overgang. Een los beeld naast tekst is geen achtergrondmedia.
- Bekende Skeletor-lagen (.extra-background, directe .achtergrond en .archive-title__media) worden in CSS herkend. Markeer andere Figma-achtergrondlagen via background_media/overlay in de code of data-section-background-media op een eigen component. Ook een op mobiel verborgen laag blijft een bewuste onderbreking.
- Headerafstand staat los van deze regel. Hero en eerste strook volgen onderling wel de surface-afspraak. Een proofbar die zelfstandig moet blijven, krijgt een inhoudelijk passende eigen vlakkeuze; maak geen lege tussenstrook als reparatie.
- Standaard schaal: strookruimte 48px mobiel, 64px tablet en 80px desktop, beheerd in SCSS. Een expliciete spacing:false laat nulruimte staan. Pas de schaal centraal aan het Figma-ontwerp aan.

Kleurcodes staan uitsluitend in SCSS. De PHP-presentatie kiest rollen. Voor aanvullende paletrollen breid je de toegestane rol en de Sass-map bewust samen uit. Bij een verloop of transparante gelaagde compositie controleer je het werkelijke resultaat; gelijknamige basiskleuren bewijzen daar geen identiek vlak. Deze starter voegt geen willekeurige verloopontwerpen toe.

## Codekeuzes en overerving

config/theme.php → presentation bevat defaults, keuzes per strooktype en hero. Een doelgerichte codeaanpassing kan _design per strook meegeven of blanco_section_design gebruiken. Er komen geen lokale kleur-/font-/pixelvelden in de klanteditor bij.

Sections::inherit combineert defaults en expliciete afwijkingen. Alleen theme en inherit betekenen overerven. Nee/false, nul en een bewust lege selectie blijven behouden. Inhoudsvelden worden niet als ontwerpinstellingen overgeërfd. Ongeldige achtergrondrollen komen niet als vrije classes of styles in de uitvoer.

## Binnenruimte en collecties

Introducties hebben één consistente afstand tussen kop, tekst en actie. Eerste/laatste marges van rijke tekst en de laatste alinea in een accordion tellen niet dubbel op bij componentpadding. Lijsten, citaten, code, tabellen en bijschriften gebruiken dezelfde tekstbasis; lange code en tabellen scrollen binnen hun eigen breedte.

Compact/Normaal/Ruim is 16/24/40px tussen collectie-items, horizontaal én verticaal. Kaarten, collecties, galerijen en sliders volgen diezelfde codekeuze. Dit is geen kaartpadding of strookruimte. Een doelbewuste selectie van twee kaarten vult bij het standaard driekolomskader twee kolommen; een onvolledige laatste rij in een grotere collectie wordt niet uitgerekt. Lijst blijft één kolom.

Kaarten volgen de werkelijke omgeving. Auto kiest een bestaand afwijkend paletvlak. Een expliciet kaartvlak dat exact gelijk is aan de omgeving volgt eveneens Auto. Transparante kaarten hebben geen buitenste binnenruimte. Tekst- en linkcontrast worden op het eigen kaartvlak bepaald, ook als de strook donker is. Knoppen behouden hun eigen Bootstrap-variant; kies bij een afwijkende Figma-achtergrond een passende variant, geen algemene kleurcorrectie op alle knoppen. Kaartacties blijven onderaan uitgelijnd zonder vaste teksthoogtes.

## Sliders

De oorspronkelijke Swiper-interactie blijft behouden. PHP, Twig en CSS werken nu samen voor de bediening:

- arrows/dots ondersteunen boolean of desktop/mobile/1/0. Een boolean false schakelt de betreffende bediening overal uit, tenzij desktopArrows/desktopDots expliciet afwijkt.
- Standaard pijlen alleen desktop, dots alleen mobiel; omslagpunt 992px. Verborgen bediening reserveert geen marge. Als alles zichtbaar is, verdwijnt de bediening.
- mobileOnly of de inhoudskeuze mobile_slider is onder 768px een slider en daarboven een raster. Desktopbediening verdwijnt volledig; loop staat uit. Tablet- en desktopkolommen komen uit dezelfde breakpointconfiguratie.
- Vanaf 992px krijgt een actieve horizontale slider dezelfde transparante randfade als Skeletor. Compensatie van 1,5rem aan de zijkanten en 3rem boven/onder houdt kaarten op de inhoudskantlijn en geeft schaduwen tekenruimte. Een mask gebruikt de werkelijke achtergrond, geen vast wit overlayvlak.
- Bij minimaal 72px vrije ruimte aan beide zijden staan desktoppijlen naast de kaarten. Anders blijven ze onder de kaarten. De verticale positie volgt de gemeten trackhoogte; bestaande Swiper-resize-/breakpointafhandeling houdt dit bij. Pijlen staan buiten het gemaskeerde vlak.
- De fade verdwijnt bij toetsenbordfocus binnen de track, bij een volledig zichtbare/gelockte slider en bij een desktopraster van mobileOnly. Zonder het script blijft alle inhoud in een leesbaar raster, zonder masker of niet-werkende bediening.
- Horizontale trackpadgebaren op een actieve slider gaan één stap per gebaar. Verticaal scrollen, pinch-zoom en voorbij de uiteinden bewegen behouden hun browsergedrag. De sliders die doorlopend afspelen kunnen ook handmatig terug naar het andere uiteinde.
- Mobiele slides mogen tot de vensterrand schilderen; de betreffende strook voorkomt horizontale documentoverloop. Focusranden houden tekenruimte. Nieuwe Figma-schaduwen/hovereffecten moeten hun benodigde tekenruimte krijgen.

De componentendemonstratie toont dit mobiele-sliderpatroon. Het is demonstratie-inhoud, geen vaste volgorde voor klantpagina’s.

## Menuherkenning

Eigen megamenupanelen behouden hun gedrag via data-dropdown-panel en de class mega-dropdown-panel. Sass erft hiervoor de bestaande dropdownopmaak. Voeg niet ook dropdown-menu toe aan zo’n paneel: Bootstrap luistert daarop met zijn eigen toetsenbord-API. De eigen handler regelt pijltjes/Escape en focusherstel; gewone dropdowns blijven de Bootstrap-API gebruiken. Behoud bij templatewijzigingen ook de selectors voor paneelhoogte, paneelwissel en sluiten bij scrollen.

## Footer op korte en lange pagina’s

De pagina gebruikt een verticale flexopbouw met de werkelijke dynamische schermhoogte. Main vult de resterende ruimte; header en footer behouden hun eigen hoogte. Een lege/korte pagina eindigt daardoor aan de onderkant van het scherm. Langere inhoud groeit normaal door tot de footer. Er is geen resize-script met afgetrokken footerhoogte nodig. De bestaande fixed/reveal-header kan zijn eigen compensatieruimte blijven gebruiken. Voor de gewone WordPress-adminbalk wordt 32px/46px afgetrokken; controleer een afwijkende beheertoolbar afzonderlijk.

## Afbeeldingen en verhoudingen

Kaartbeelden zijn standaard liggend 3:2. Portret 3:4 is beschikbaar in dezelfde centrale ratio-/cropdefinities. Een nieuw Figma-project kan de rol blanco-card centraal naar 3x4 zetten of een helperaanroep een expliciete verhouding geven. 1:1, 4:3 en 16:9 blijven beschikbaar; bestaande uitsnedes en originelen worden niet verwijderd.

De image-helper behoudt img-fluid ook bij een eigen class zoals card-img-top. Breedte, hoogte, srcset en sizes blijven in de markup staan; de responsive CSS voorkomt dat een vaste HTML-hoogte blijft staan bij een kleinere CSS-breedte. De box en werkelijke crop volgen dezelfde gekozen verhouding, met cover voor gewone beelden en contain voor volledige/vrijstaande beelden. Flexkaarten laten hun beeld niet ongelijk krimpen door verschillende tekstlengtes. Gebruik voor logo’s en vrijstaande illustraties bewust contain/natural.

## Typografie en inhoud

settings/_type.scss beheert één schaal voor h1–h6, .h1–.h6, .fs-* en lead, met rem plus viewportinterpolatie. Navigatie en editor gebruiken dezelfde kopvariabelen. Bodybasis is 1,6; de bestaande controlhoogtes voor knoppen/invoer blijven 1,5. Neem bij Figma de techniek over en wijzig de centrale maten; strooi geen losse fontmaten door templates.

Website-inhoud beheert ook 404-titel/tekst/link, lege-resultaatmelding, titel van gerelateerde inhoud en introducties per werkelijk geregistreerd archief. Dezelfde lege-resultaattekst wordt gebruikt in native en AJAX-resultaten. Technische selectie, aantallen en filters blijven codekeuzes. Controleer algemene teksten in de echte klantinhoud; vul geen fictieve bedrijfsclaims als standaard.

## Ontwerpcontrole per project

Gebruik FIGMA-STARTCHECK.md en het projectdocument ONTWERP.md voor de concrete ontwerpkeuzes. De opbouwprincipes in dit document blijven de gedeelde bron; leg geen tweede afwijkende implementatie vast.

- Eén afsluitende CTA. Een eigen pagina-afsluiting en een gedeelde afsluiting mogen niet ongemerkt dubbel verschijnen. Contact-, bedank- en juridische pagina’s krijgen uitsluitend passende acties.
- Beoordeel alle aangrenzende composities en de hele pagina. Andere kleuren of gespiegelde foto’s lossen herhaald label/kop/tekst/knop-ritme niet vanzelf op. Geen automatische afwisselregel die het Figma-ontwerp verandert.
- Kies beeldverhoudingen per rol; voorkom beeldherhaling en onbedoelde verschillen tussen vergelijkbare composities. Een korte tekst vraagt niet automatisch een groot vierkant beeld.
- Controleer desktop en smal mobiel: afstanden, echte achtergronden, leesbaarheid, links, focus, kopvolgorde, slidergrenzen en overflow. Controleer bij grotere tekstzoom dat maten blijven meeschalen.
- De startertests controleren componentgedrag. Nieuwe templates, media, achtergronden en plugins vragen hun eigen projectcontrole. Noteer beperkingen en uitgevoerde checks eerlijk.

Bronnen: Skeletor PROMPT.md, ai-rules/sections/indeling.md, ai-rules/design/visueel-ontwerpen.md, docs/typografie.md, docs/content-layouts.md en docs/beheer/WEBSITE-INHOUD.md. Historische kwaliteitsverslagen zijn gebruikt om oorzaken en reparaties terug te vinden; ze zijn geen vaste bouwtemplate voor Blanco.

Niet-beschikbare sliderpijlen zijn onzichtbaar: terug aan het begin, vooruit aan het einde. Behoud de ruimte van de verborgen knop zodat de andere pijl niet verspringt. Een vergrendelde slider verbergt de volledige bediening zoals voorheen. Gebruikersfeedback 30 oktober 2026.

De volledige cropkeuzeketen en verplichte inrichting per nieuw Figma-project staan in AFBEELDINGEN-EN-CROPS.md. Een andere viewport kiest via srcset alleen de resolutie; een andere compositie/verhouding vereist een bewuste templatekeuze.
