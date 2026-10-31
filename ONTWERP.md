# Koch Notarissen — ontwerpkeuzes

Blanco-basis 1.13.1. Zelfstandige installatie: https://koch.tst:8890/.
Figma: https://www.figma.com/design/xNfJlSiMN5xyB4ekfrxPOB/Koch-Def--Copy-?node-id=0-1
Gelezen op 31 oktober 2026. Homepage 1:2856; rechtsgebied 1:3498; kleuren 29:22616.

## Visuele bronnen en keuzes

Scope One 400 voor koppen; Source Sans Pro 300/400/600/700 voor tekst/knoppen. Lokaal gehost, geen externe fontaanvragen. Desktopkop 45px; H3 29px. Mobiel schaalbaar met rem/clamp. Bootstrap lg op 992px blijft behouden; desktopcontainer 1200px bij Figma 1440px. Gewone stroken 100px desktop, 64px tablet en 48px mobiel; collectiegap en kaartpadding apart.

Familie koraal #FD897F; onroerend turquoise #15AF97; erfrecht donkergroen #12806B; onderneming geel #F5CD31. Tekst #505456, footer #3B3F40, rustig vlak #F3F3F3. Kleurthema uit de pagina-hiërarchie / vaste rechtsgebiedslugs, geen kleurvelden. Op gekleurde kaarten donkere tekst voor leesbaarheid; labels donkergroen.

## Beelden en opbouw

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
