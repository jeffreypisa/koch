# Technische oplevercontrole

Vanaf Blanco 1.12.0 maakt `npm run audit:site` een lokaal HTML- en JSON-rapport van de bereikbare publieke voorkant. De controle gebruikt de bestaande Playwright-bibliotheek en een eigen, tijdelijk headless Chrome-profiel. Er wordt geen bestaande beheersessie gebruikt en er worden geen WordPress-inhoud of instellingen gewijzigd.

## Uitvoeren

Gebruik Node.js 22 of nieuwer, `npm ci`, een draaiende site en geïnstalleerde Chrome. Voer vanuit de themamap uit:

```sh
npm run audit:site -- --url https://project.tst/
```

Voor een lokaal MAMP-certificaat dat de testbrowser niet vertrouwt:

```sh
npm run audit:site -- --url https://project.tst/ --allow-local-certificate
```

De certificaatuitzondering werkt alleen voor localhost/.tst/.test/.local die uitsluitend naar loopback verwijzen. Ze verandert geen systeemcertificaten of globale Node-instellingen. Gebruik de vlag niet voor productie. Bij expliciet toegestane externe assets blijft de extra HTTP-certificaatcontrole strikt.

Het rapport staat standaard in `output/delivery-audit/index.html`, met `report.json` ernaast. Het HTML-bestand is zelfstandig te openen en heeft een filter voor fouten/aandachtspunten en een zoekveld. De JSON bevat de bron-URL’s, desktop-/mobielmetingen, gevonden beeldbestanden, afmetingen, bytes en scanbegrenzingen.

Een eigen uitvoermap kan met `--output /pad/naar/eigen-rapportmap`. Een bestaande map zonder herkenbaar eigen auditrapport wordt geweigerd. Het script schrijft nooit rapporten over gewone themabestanden; gebruik output/ of een eigen map buiten de bron. Herhalen in een bestaande eigen rapportmap vernieuwt uitsluitend index.html en report.json. Neem output/ niet mee in Git, een starterkopie of productie-upload.

## Vier controles

| Controle | Meting en resultaat |
| --- | --- |
| Interne links | HTTP-status en veilige redirects van ontdekte `<a href>`-links. Een niet-bereikbaar intern doel geeft een fout met verwijzende pagina. Ook gekoppelde bestanden worden op bereikbaarheid gecontroleerd; alleen HTML-pagina’s worden verder doorlopen. |
| Ontbrekende/kapotte afbeeldingen | Browserbron uit `currentSrc`, echte respons en decodeerbaarheid voor img/picture. Een lege bron, HTTP-fout of afbeelding die de browser niet kan weergeven wordt gemeld. Gewone CSS-background-url’s worden op bereikbaarheid/gewicht gecontroleerd. |
| Zware beelden | De werkelijk geselecteerde responsive variant, niet automatisch het grootste origineel uit de mediabibliotheek. Resource Timing of Content-Length levert de bytes. Een onbekende grootte blijft onbekend en wordt niet als nul weergegeven. |
| Ontbrekende afmetingen | Img zonder positieve numerieke width/height-attributen geeft een aandachtspunt. Controleer of een bewuste CSS-box/aspect-ratio de ruimte al stabiel reserveert; dit is geen bevel om willekeurige maten toe te voegen. |

De standaard beeldgrens is **500 × 1024 bytes per gekozen bestand**. Dit is een instelbaar projectbudget, geen universele prestatienorm:

```sh
npm run audit:site -- --url https://project.tst/ --image-budget-kb 300
```

De scan gebruikt desktop 1440 × 1000 en mobiel 390 × 844 met touch-emulatie en pixelratio 2. Hij scrollt gewone inhoud voor echte lazy loading, maar klikt geen slider, galerij, menu of formulier aan. Een lazy-loaded beeld dat nog buiten een afgeknipte slider staat, is geen mislukte laadactie. IntersectionObserver houdt bij welke beelden werkelijk getoond zijn. HTTP-bereikbaarheid en gekozen bestandsgrootte kunnen wel worden gecontroleerd voordat dat beeld wordt getoond.

CSS-achtergronden hebben geen HTML-width/height nodig. Hun visuele/decoderingscontrole blijft aanvullend ontwerpwerk. Inline/data-beelden worden op browserweergave en beschikbare grootte beoordeeld; blob-URL’s en CSS image-set worden als niet volledig gecontroleerd vermeld.

## Scope en grenzen

Gebruik de canonieke basis-URL van de website, inclusief eventuele WordPress-submap en de afsluitende slash. Alleen die origin en dat padbereik worden doorlopen. URL-fragmenten worden voor de HTTP-controle verwijderd; een bestaande anker-ID, downloadinhoud of ingelogde gebruikersroute wordt hiermee niet inhoudelijk gevalideerd.

Een niet-gelinkte pagina wordt niet vanzelf ontdekt. Voeg belangrijke losse pagina’s of overzichten expliciet toe:

```sh
npm run audit:site -- --url https://project.tst/ \
  --path contact/ --path privacy/ --path projecten/
```

De scanner behandelt mailto/tel/javascript niet als HTTP-links. Beheer-, login-, REST-, cron- en bekende actie-/nonce-URL’s worden niet gevolgd. Formulieren worden niet verstuurd; POST en andere schrijvende HTTP-methoden worden in de browser geblokkeerd; WebSockets worden gesloten zonder verbinding met de server. De scan geeft dus geen oordeel over AJAX-interactie, formulieraflevering, spam/toestemming of klantaccounts. Gebruik daarvoor de functionele browsertests en eigen projectcontroles.

Externe links worden niet gevolgd. Externe scripts, embeds en beelden worden standaard niet opgevraagd. Een extern beeld levert een zichtbare melding dat het niet gecontroleerd is. Voor een werkelijk gebruikt CDN kun je zijn origin toestaan; dat maakt het CDN nog geen extra te crawlen website:

```sh
npm run audit:site -- --url https://project.tst/ \
  --asset-origin https://cdn.example.com
```

Standaardgrenzen, afzonderlijk aanpasbaar:

| Optie | Standaard | Betekenis |
| --- | --- | --- |
| `--max-pages` | 30 | Unieke te bezoeken HTML-URL’s, elk op desktop en mobiel |
| `--max-links` | 500 | Unieke interne linkdoelen |
| `--max-requests` | 1000 | Extra HTTP-statuscontrole-aanvragen, inclusief redirects/fallbacks; gewone browserdownloads vallen hier niet onder |
| `--max-images` | 200 | Beeldverwijzingen per paginaweergave |
| `--timeout` | 15000 | Wachttijd in milliseconden voor navigatie of HTTP-controle |

Het scrollbereik is maximaal twintig schermstappen; CSS-backgroundcontrole maximaal vijfduizend elementen per paginaweergave. Bereikte grenzen worden als aandachtspunt gemeld. Een korte scan wordt nooit als een volledige controle van alle sitepagina’s gepresenteerd. Een server die HEAD niet ondersteunt kan een beperkte GET als fallback krijgen.

Gebruik `--channel chromium` wanneer je vooraf `npx playwright install chromium` hebt uitgevoerd. De standaard is het reeds geïnstalleerde Chrome.

## Rapport lezen

- **Fout**: bijvoorbeeld een kapotte interne link, ontbrekend beeld, decodeerfout of mislukte paginacontrole.
- **Aandachtspunt**: bijvoorbeeld beeldbudget, ontbrekende afmetingen, onbekende grootte, niet-gecontroleerde CDN-asset of bereikte scanlimiet.
- **Geen bevindingen binnen de gecontroleerde scope** betekent precies dat; geen automatische productiegoedkeuring of bewijs van Figma-overeenkomst.

Exitstatus: 0 bij geen fouten, 1 bij gevonden fouten en 2 bij een uitvoerings-/configuratiefout. Met `--fail-on-warning` geeft ook een aandachtspunt exitstatus 1. Ontwerpcompositie, scherpte/crops, focus, contrast, pseudo-elementbeelden, video, externe embeds, mail, vertalingen en hostinginstellingen blijven afzonderlijke controles. De bestaande `scripts/verify-starter.py` en `npm run test:browser` blijven daarnaast nodig.

## Tests en hergebruik

De snelle regressie `node tests/test-delivery-audit.cjs` controleert veilige scope, rapportbescherming, HTML-escaping en classificatie van bevindingen. Deze draait in verify-starter.py en CI zonder browser of WordPress.

De expliciete browserintegratie `node tests/browser/delivery-audit.integration.cjs` gebruikt een tijdelijke loopback-fixture met opzettelijke fouten. Ze controleert desktop/mobiel, srcset/picture/inlinebeelden, lazy loading, afgeschermde sliderbeelden, CSS-achtergronden, 404/HTML-als-beeld, beeldgewicht, redirects en zichtbare scanlimieten. Er wordt ook bewezen dat geen admin-/actie-, POST- of externe aanvraag de fixture verlaat. De fixtures en rapporten worden na afloop opgeruimd.

Het startscript kopieert de audittool en npm-opdracht naar nieuwe thema’s, maar voert een website-audit niet automatisch uit op een nog lege of onbereikbare site. Voer hem uit nadat de werkelijke projectinhoud en URL’s klaarstaan.


## Controle op Blanco — 31 oktober 2026

Release 1.12.0 is uitgevoerd op de lokale Blanco-site, met `--path berichten/` als aanvullend startpad. Resultaat: 5 unieke URL’s (Home, Berichten, Componenten, Over Blanco en Contact), 10 desktop-/mobielweergaven, 8 gecontroleerde links en 36 beeldverwijzingen. Geen fouten, aandachtspunten of bereikte scanlimieten. Het lokale rapport staat in `output/delivery-audit/index.html`, met `report.json` ernaast. Dit rapport is geen bewijs voor toekomstige projectinhoud: voer de controle opnieuw uit per nieuwe website.
