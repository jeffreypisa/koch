# Nieuwe maatwerksite starten met Blanco

Gebruik de zelfstandige themabestanden, niet een kopie van de Blanco-database of uploads. Neem geen .git, node_modules, vendor, build, output, testbestanden uit /tmp of site-eigen mu-plugins mee. Installeer afhankelijkheden opnieuw vanuit beide lockfiles. Gedistribueerde bibliotheken behouden hun licentieteksten. Bewaar de MIT-kennisgeving van PhotoSwipe in licenses/.

1. Geef het nieuwe thema en project een passende naam. Behoud bestaande ACF-veldkeys en interne namespaces; blind zoeken/vervangen kan opgeslagen inhoud breken.
2. Activeer ACF Pro en de losse Emonks Dashboard/Websitebeheer-plugin met eigen project-/bureaugegevens. Gebruik een passende ACF Pro-licentie. De meegeleverde Font Awesome-bestanden zijn Pro; controleer je eigen gebruiksrecht vóór productie. PhotoSwipe heeft geen betaalde sleutel nodig.
3. Stel CodeKit op de nieuwe themamap en eigen MAMP-/site-URL in. Bouw alle twaalf entrypoints volgens BUILD.md.
4. Maak en selecteer een statische homepage. De standaardblog, blogfeed, Gutenberg en reacties zijn uit. Een nieuwe installatie heeft pas een ingerichte voorkant nadat de homepage en inhoud zijn gekozen.
5. Registreer alleen de werkelijk benodigde eigen berichttypen/taxonomieën in een siteplugin of site-eigen model. Kies labels, rechten, detailroutes en eventueel een archief. Koppel gewenste archieven expliciet in config/theme.php. Een ontbrekende configuratie geeft een 404. Gebruik bij een agenda echte evenementvelden en een bewuste aanpak voor verlopen items.
6. Lees FIGMA-STARTCHECK.md en vul de projectkeuzes in ONTWERP.md in vóór maatwerkcomponenten bouwen. Vertaal Figma naar Twig en SCSS; activeer alleen benodigde modules. Behoud de beheeropzet van Website-inhoud, menuvarianten en gedeelde componenten. Kies beeldrollen/crops volgens AFBEELDINGEN-EN-CROPS.md.
7. Vul eigen inhoud, stel menu’s in en configureer lokale fonts en eventuele gekoppelde sjablonen. Kopieer geen demo-ID’s, klantbeelden, contactgegevens, bureauprofielen of lokale e-mailblokkades naar productie.
8. Gebruik de volledige controleopdracht uit QA.md. Controleer de aangepaste pagina’s op desktop, mobiel, toetsenbord en bij voorkeur de browsers die het project ondersteunt. Test bij actieve formulieren ook echte validatie, spam/toestemming en aflevering.
9. Controleer op de doelhosting cache, redirects, HTTPS, pluginlicenties, noindex/sitemap, mail en back-ups. Zet pas na oplevercontrole de juiste indexeerbaarheid aan. De lokale Blanco-demo blijft noindex.

De starter beperkt herhaald testwerk aan ongewijzigde basisfuncties. Een nieuw ontwerp, andere plugins en andere hosting blijven projectcontroles nodig hebben. Zie AUDIT-2026-10-31.md voor wat op de basis daadwerkelijk is getest.


Voer bij wijzigingen aan menu’s, header, filters, sliders, galerij of footer ook `npm run test:browser` uit op een lokale WordPress-installatie. De tijdelijke fixtures, installatiepaden, desktop-/mobielscenario’s, rapportage en opruimopdracht staan in [BROWSERTESTS.md](BROWSERTESTS.md). De PHP-/Node-controleopdracht voert deze browsercheck niet automatisch uit.


## Startscript en pluginselectie

Gebruik STARTSCRIPT.md om deze stappen voor een bestaande nieuwe lokale WordPress-installatie uit te voeren. `--forms` installeert/activeert Fluent Forms en schakelt de bestaande formulierpresentatie in. `--multilingual` installeert/activeert Polylang. Beide zijn op gebruikersverzoek toegestaan wanneer het nieuwe project ze nodig heeft; geen verplichte plugins voor iedere site. `--activate` richt waar nodig een lege homepage en basismenu in en houdt de lokale site noindex. Controleer daarna het projectdossier in PROJECT.md.


Voer na het vullen ook `npm run audit:site -- --url <basis-url>` uit volgens OPLEVERCONTROLE.md. Controleer het rapport op echte links en afbeeldingen van het nieuwe project; hergebruik geen rapport van de Blanco-demo.
