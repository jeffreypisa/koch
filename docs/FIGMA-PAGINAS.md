# Koch: uitgewerkte Figma-pagina’s

Uitwerking 1.17.0 — 2 november 2026. Figma-bestand xNfJlSiMN5xyB4ekfrxPOB, pagina’s Ontwerp (0:1) en Ontwerp mobile (131:6486). Ontwerpkeuzes staan in ONTWERP.md; dit is de inhouds-/templatekaart.

| Figma | Website | Uitwerking |
| --- | --- | --- |
| Homepage 1:2856 | / | Eigen korte foto-/actiestrook en reviewtype; bestaande gebieden, stroken, locaties en formulier behouden. |
| Subpage rechtsgebied 1:3498 | /rechtsgebieden/{gebied}/ | Illustraties/tekst, korte artikelactie, specialist, vragen en formulier. Vier bestaande pagina’s behouden hun kleur. |
| Verdiepingspagina 1:3759 | Alle 17 onderwerppagina’s onder de rechtsgebieden | Grote tekst/foto, SVG-staaf- en ringgrafiek, artikelverwijzing, specialist, vragen en formulier. Cijfersblok bij Samenwonen/Trouwen. |
| Over ons 1:1710 | /over-ons/ | Originele kantoorhero, bewerkbare cijfers, geschiedeniscarrousel/tijdlijn, specialist, locaties en formulier. |
| Geschiedenis 117:6578; mobiel 228:6214 | Strook op /over-ons/ | Gecentreerde Swiper, vijf aanklikbare perioden, pijlen, toetsenbord en reduced motion; zonder JS leesbare kaarten. |
| Cijfers mobiel 228:6034 | Cijfersstrook | Mobiel eerst cijfers onder elkaar, daarna de introductie. |
| Contact 1:1893 | /contact/ | Originele Figma-foto, formulier vóór locaties. |
| Kennisoverzicht 1:4004 | /kennisoverzicht/ | Eigen hero, categorieknoppen, publicatiekaarten, AJAX/URL-herstel, laad meer en formulier. |
| Artikel 1:1357 | Bestaande kennisartikelen | Hero, metadata, artikelkop/intro, blokquote, tussenkop/beeld en gerelateerde kaarten; optionele echte download. |
| Team 1:1510 | /ons-team/ | Eigen hero, functie-/rechtsgebiedfilters en teamkaarten met aparte e-mail-/telefoonlinks. |
| FAQ 117:5937 | /veelgestelde-vragen/ | Hero, zoeken/rechtsgebiedfilter, native toegankelijke vragen en lege toestand. |
| Zoekpagina 1:1129 | /?s= | Turquoise zoekvlak en resultaatregels; bestaande query-/AJAX-/privacyscope behouden. |
| 404 1:1101 | Onbekende URL | OCH-vlak, centrale inhoud/link, echte 404-status. |
| Vacature 1:1469 | Niet aangemaakt | Expliciet overgeslagen na gebruikersbevestiging van de Figma-markering ‘wordt niet gebouwd’. |

De bestaande offerte- en locatiepagina’s blijven bruikbaar. Referentieborden voor kleuren, typografie, inspiratie en losse componentvarianten zijn geen extra openbare pagina’s.

## Inhoud en beheer

Nieuwe stroken: koch_cijfers, koch_grafiek_staaf, koch_grafiek_ring, koch_geschiedenis, koch_tekst_foto, koch_cta en koch_review. Alleen inhoudsvelden toegevoegd; geen lokaal kleur-/font-/pixelpaneel. De oorspronkelijke veldkeys en andere stroken blijven bestaan. Foto’s/grafieken staan in de WordPress-mediabibliotheek; geen klantmedia in het thema. De drie SVG’s komen rechtstreeks uit Figma. De image-helper en SVG-uploadmetadata bewaren intrinsieke afmetingen, ook bij een viewBox-only SVG.

De teamgegevens blijven beperkt tot de bestaande benoemde persoon. Herhaalde voorbeeldnamen in Figma zijn niet gebruikt om fictieve medewerkers te publiceren. Kennisartikelen blijven het bestaande site-eigen berichttype; rechtsgebieden blijven gewone pagina’s met kleur-overerving. Functie is een inhoudsveld; rechtsgebied gebruikt de bestaande taxonomie.

Nieuwe beeldrollen: koch-history (358:301, 1074×903) en koch-text-photo (732:575, 1464×1150), aangesloten op ratio’s, maten en de gedeelde helper. De nieuwe historische foto heeft uitsluitend voor de geschiedenisrol een eigen niet-destructieve uitsnede op basis van de Figma-compositie; originelen en bestaande crops zijn behouden.

## Voorbeeldinhoud en toestemming

De gebruiker heeft na het concrete opslagvoorstel expliciet ingestemd met het opslaan van de voorbereide paginaopbouw, cijfers en Figma-voorbeeldteksten. Dat volgde op een automatische afwijzing van de eerste gecombineerde opslag. De afwijzing is niet omzeild; inhoud is pas na de bevestiging opgeslagen. Momentopnamen en het uitvoeringsvoorstel staan lokaal onder output/figma-complete en horen niet op productie.

De Figma-voorbeelden zijn geen inhoudelijk geverifieerde bedrijfs- of juridische gegevens. Met name 1935 bij de cijfers en 1936 in de tijdlijn verschillen al in Figma. Tijdlijnkoppen, grafiektitels, grafiekpercentages, statistieken en Lorem ipsum vragen definitieve redactie. Bestaande inhoud is in momentopnamen bewaard; het opslagproces weigerde pagina’s die sinds die opname waren gewijzigd. Geen fictieve historische gebeurtenissen of extra teamleden toegevoegd. Er is geen niet-bestaand whitepaperbestand gekoppeld.

## Controlegrenzen

Hercontrole 1.18.0: alle bovenstaande gebouwde paginatypen opnieuw naast Figma gelegd op desktop en mobiel. Het mobiele menu volgt nu de afzonderlijke frames 135:616 / 135:770 / 135:567; de contactkaart volgt ook mobiel 178:8214. Artikelraster, introductiematen, contactkaart, kantoorlinks en 404-beeldmerk zijn aangescherpt. Zie ONTWERP.md en de lokale vergelijkingsmatrix output/figma-review-1177/VERGELIJKING.md. Geen nieuwe inhoudsrecords of schemawijzigingen in deze ronde.

Designcontext en screenshots van de genoemde desktopframes zijn opnieuw gelezen, plus de mobiele cijfers/geschiedenis en tabletvarianten. De bestaande menuwerking is behouden. Functionele checks en actuele rapporten staan in QA-RESULTATEN.md. Browser-/linktests bewijzen geen inhoudelijke juistheid, definitieve fotografie van niet aangeleverde personen of pixelgelijke invulling van herhaalde voorbeeldkaarten. Formulierverzending en juridische redactie blijven afzonderlijke projectcontroles.
