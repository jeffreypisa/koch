# Website-inhoud voor nieuwe Blanco-sites

Website-inhoud behoudt de beheerervaring uit Skeletor. Dit is de standaard voor iedere nieuwe maatwerksite: rechtstreeks één verzorgde beheerpagina, tabbladen met herkenbare pictogrammen, rustige veldgroepen, praktische invulhulp en één vaste knop **Alles opslaan**. Gebruik geen tussenpagina met een knop naar de algemene berichteditor. Gebruikersfeedback 30 oktober 2026.

## Veldhulp

Houd veldhulp kort: hoogstens één korte zin en alleen als die iets toevoegt. Laat uitleg weg wanneer label, veldtype of placeholder al duidelijk zijn. Geen herhaling van zichtbare keuzes of lange voorbeelden; validatieregels horen in foutmeldingen. Dit geldt voor alle ACF-velden.

## Wat de klant ziet

Contact & sociale media, Algemene teksten en 404-pagina zijn standaard aanwezig. Bovenaan de website verschijnt wanneer de berichtenbalkmodule actief is. Toon alleen onderdelen waarvoor werkelijk gebruikte inhoudsvelden bestaan. Lege tabs voor bijvoorbeeld een afsluitende uitnodiging of footer horen niet in een nieuwe site. Voeg die pas toe wanneer het Figma-ontwerp daar eigen bewerkbare inhoud gebruikt.

Meerdere groepen binnen een tabblad zijn inklapbaar; één groep staat direct open. Een groep of tabblad sluiten schakelt de invoervelden nooit uit. Wisselen tussen onderdelen behoudt de nog niet opgeslagen invoer. Alles opslaan verwerkt alle onderdelen samen. Validatiefouten openen het juiste tabblad en de juiste groep. Bij weggaan met onopgeslagen wijzigingen verschijnt een waarschuwing. Op mobiel staan de tabbladen boven de velden. Bekijk website opent de voorkant in een nieuw tabblad.

## Een nieuwe site inrichten

1. Inventariseer vanuit het ontwerp welke algemene inhoud de klant moet kunnen wijzigen: contactgegevens, sociale profielen, balkberichten, footer-/uitnodigingsteksten, overzichtsintroducties en systeemteksten.
2. Gebruik de bestaande ACF-groep group_blanco_website. Behoud bestaande veldkeys bij uitbreidingen; vervang ze niet om alleen labels of hulpteksten te veranderen. Neem geen klantwaarden mee in de starterkopie.
3. Sluit nieuwe velden bewust aan in WebsiteContent::FIELDS met een onderdeel, groep en duidelijk label; voeg alleen noodzakelijke, korte invulhulp toe. Voeg alleen bij een echt nieuw onderdeel een titel, pictogram en uitleg toe. Onbekende velden verschijnen niet automatisch en mogen niet worden opgeslagen via dit formulier.
4. Laat de frontend dezelfde opgeslagen velden gebruiken via website_content. Leg leeg laten alleen kort uit als het gedrag niet vanzelf spreekt; controleer die uitleg tegen de betreffende Twig-template. Voeg geen kleur-, font-, ruimte- of andere ontwerpinstellingen toe.
5. Beperk modulevelden in active_areas() op basis van de codeconfiguratie. Uitschakelen verbergt de velden en blokkeert inzending daarvan, maar verwijdert hun bestaande inhoud niet. Gebruik voor berichttypekeuzes de werkelijk geregistreerde typen.
6. Controleer beheerders- en redacteursrechten, alle onderdelen samen opslaan, heropenen, repeaterregels, links, rijke tekst, foutmeldingen, toetsenbordbediening en mobiel. Controleer ook dat de inhoud op de bedoelde plek aan de voorkant verschijnt.

## Technische grens

De vormgeving en interactie komen uit Skeletors assets/css/admin/website-content.css en assets/js/admin/website-content.js, zelfstandig gekopieerd naar Blanco. Deze gewone bronbestanden worden uitsluitend op dit beheerscherm geladen, net als de bestaande cropeditor; geen frontendbundel of handmatig bewerkte minified versie. ACF verzorgt repeaters, linkkiezer, rijke tekst en validatie.

De opslag blijft Blanco’s private blanco_content-document met optie blanco_content_id. Er is geen migratie naar Skeletors thema-opties en geen tweede set inhoudswaarden. Bestaande directe bewerklinks naar dit document leiden naar het verzorgde scherm. Het opslaan vereist edit_pages én edit_post voor dit document, een geldige nonce en een volledige veldallowlist, inclusief repeatersubvelden. Onbekende of inmiddels uitgeschakelde velden worden vóór enige opslag afgewezen. De hele inzending wordt eerst door ACF gevalideerd.

Pas de presentatie bij een nieuw klantontwerp bewust aan waar nodig, maar behoud deze beheerlogica en de regressietests. Dit document is de inhoudelijke bron; AGENTS.md, README.md en de architectuur verwijzen hiernaar.

Vanaf 1.7.0 is Website-inhoud → Geschiedenis beschikbaar. Gewijzigde velden worden met auteur en vorige/nieuwe waarden vastgelegd; veilig herstel gebruikt dezelfde veldscope en opslagroute. Zie GESCHIEDENIS-CACHE-DATUMS.md.
