# Project Koch Notarissen

Blanco-basis: 1.13.1. Lokale URL: http://localhost:8893/. Thema: koch.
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
