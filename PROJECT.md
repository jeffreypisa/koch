# Project Koch Notarissen

Blanco-basis: 1.13.1. Lokale URL: https://koch.tst:8890/. Thema: koch.
Startstatus: **gereed**. De machineleesbare overdracht staat in project-start.json.

## Pluginselectie

- fluentform: 6.2.16
- advanced-custom-fields-pro: 6.8.1
- websitebeheer: 1.1.2

## Nog projectmatig inrichten en controleren

- Vul ONTWERP.md in volgens docs/FIGMA-STARTCHECK.md vóór maatwerkcomponenten bouwen. Koppel Figma aan bestaande tokens, containers, afstanden en beeldrollen/crops. De checklist maakt geen ontwerpkeuzes automatisch.
- Website-inhoud en het eigen bureau-/supportprofiel invullen. Menu’s en gewenste berichttypen inrichten.
- ACF Pro en Websitebeheer gebruiken met passende eigen pakketten/licenties; Font Awesome Pro-rechten controleren.
- Bij formulieren: Fluent Forms-configuratie, formulierinhoud, validatie, spam/toestemming en echte mailaflevering controleren. Het script importeert geen projectformulier. Fluent Forms kan eigen voorbeeldformulieren aanmaken; controleer of vervang die vóór gebruik.
- Bij meertaligheid: talen, standaardtaal, URL-opzet, taalmenu’s, vertalingen, centrale inhoud en eventuele formulieren per taal inrichten en controleren. Polylang-installatie is geen afgeronde meertalige integratie.
- De lokale site blijft bij activering noindex; productie-indexeerbaarheid pas bewust bij oplevering instellen.
- Automatische basis- en browsertests uitvoeren volgens docs/QA.md en docs/BROWSERTESTS.md. Voer daarna npm run audit:site uit volgens docs/OPLEVERCONTROLE.md met de echte pagina’s en beelden. Het nieuwe ontwerp, plugins en hosting apart controleren.

Het startscript verwijdert geen bestaande WordPress-inhoud. Een aanwezige homepage en primaire menutoewijzing blijven behouden. De standaard WordPress-berichten blijven verborgen door de themabasis.

## Uitwerking Koch — 31 oktober 2026

Zelfstandige WordPress-installatie met eigen database, eigen beheeraccount, eigen uploads en een zelfstandig Koch-thema. Geen Blanco-database, bestaande accounts, uploads of licentiegegevens gekopieerd. Website: https://koch.tst:8890/. De vaste MAMP-host koch.tst is aangemaakt en actief. De tijdelijke ontwikkelserver is niet meer nodig. Beheergegevens staan uitsluitend in /tmp/koch-local-login.txt; niet in het thema of versiebeheer.

Figma-bronnen en codekeuzes staan in ONTWERP.md. Vier rechtsgebiedpagina's met eigen thema en inhoudelijke verdiepingspagina's. Kennisartikelen en teamleden zijn eigen inhoudstypen in `config/content-types.php` van het Koch-thema. De taxonomie Rechtsgebieden staat in dezelfde configuratie. Eén echt benoemd teamlid uit Figma; andere teamnamen in het ontwerp waren herhaalde voorbeeldtekst en zijn niet als echte personen ingevoerd. Kennis- en onderwerppagina's bevatten concepttekst, geen juridisch goedgekeurde artikelen. Dossierlink, privacy-/juridische documenten en definitieve teaminformatie moeten nog worden aangeleverd.

Fluent Forms is ingericht met één eigen aanvraagformulier; de plugin heeft daarnaast eigen voorbeeldformulieren aangemaakt en die zijn niet verwijderd. Lokaal is uitgaande mail geblokkeerd door het Koch-thema bij WP_ENVIRONMENT_TYPE=local. Productie vraagt een bewuste mailconfiguratie, spam-/toestemmingskeuzes en een echte afleveringstest. Geen vertaalplugin geïnstalleerd: geen meertalige inhoud gevraagd.

ACF Pro 6.8.1, Websitebeheer 1.1.2 en Fluent Forms 6.2.16. Eigen ACF-/Font Awesome-gebruiksrechten blijven een productiecontrole. Fontlicenties staan bij licenses/. Gegenereerde rapporten en schermopnames staan uitsluitend onder output/ en horen niet op productie.

De uitgevoerde controles en resterende grenzen staan in QA-RESULTATEN.md. Basis: 75 geslaagd. Browser: 23 geslaagd / 1 niet van toepassing. Technische scan: 37 URL’s, 0 fouten, 0 aandachtspunten.

## Pagina-uitwerking 1.17.0 — 2 november 2026

De ontbrekende Figma-stroken en opgeslagen paginaopbouwen zijn na expliciete gebruikersbevestiging aangevuld; zie docs/FIGMA-PAGINAS.md. Over ons en Contact gebruiken nu de originele Figma-foto’s. Cijfers, geschiedenis/tijdlijn, grote tekst/foto en SVG-grafieken zijn bewerkbare ACF-stroken. Kennis, team, FAQ, zoeken en 404 hebben hun ontworpen presentatie en bediening. De vacature blijft op verzoek buiten scope. Definitieve voorbeeldteksten, historische gegevens, grafiekduiding en aanvullende echte teamgegevens blijven redactioneel werk.
