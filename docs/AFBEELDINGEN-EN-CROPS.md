# Afbeeldingen en uitsnedes bij nieuwe sites

## Handleiding voor klanten

WordPress → Handleidingen → Afbeeldingen beheren beschrijft uploaden, alttekst, Uitsnedes aanpassen, slepen/schuifregelaars, inzoomen, focuspunt en Alle uitsnedes opslaan. De handleiding komt uit Blanco’s src/help/customer-guides.php en is aangesloten op Websitebeheer. Bij uitgeschakelde cropmodule blijft alleen de algemene afbeeldingenuitleg van de plugin over.

Kies een scherpe foto die ruimte rond het onderwerp laat. Begin met het belangrijkste onderwerp goed in beeld; zoom zo weinig mogelijk in om scherpte en ruimte te behouden. Stel een algemeen focuspunt in voor automatische uitsnedes en maak daarna zo nodig een eigen uitsnede voor een specifieke verhouding. Een eigen uitsnede gaat voor het focuspunt. Automatische uitsnede verwijdert alleen de eigen keuze voor de geselecteerde verhouding; sla deze verandering ook op. Het origineel blijft behouden.

Een verhouding kiezen in de cropper verandert niet het ontwerp van de pagina. Het selecteert welke uitsnede je bewerkt. Dezelfde afbeelding met dezelfde verhouding gebruikt overal dezelfde uitsnede. Zijn twee verschillende composities binnen dezelfde verhouding nodig, kies dan een andere afbeelding of een bewust uitgewerkte projectoplossing. Alleen een andere maatrol met dezelfde verhouding creëert geen tweede onafhankelijke uitsnede.

## Hoe Blanco de crop kiest

1. De template kiest een beeldrol via size of een expliciete ratio bij de image-helper.
2. Zonder expliciete ratio gebruikt de helper image_size_ratios voor die beeldrol. Standaard is de rol blanco-card.
3. Voor die verhouding gebruikt de cropper de opgeslagen eigen uitsnede van de afbeelding. Zonder eigen uitsnede gebruikt hij het algemene focuspunt; zonder opgeslagen focus is dat het midden.
4. De helper levert de bijbehorende echte beeldbestanden, width/height en srcset. De browser kiest binnen diezelfde uitsnede een passende resolutie. Hij kiest niet zelfstandig een andere beeldverhouding of compositie voor mobiel.
5. contain gebruikt het oorspronkelijke beeld zonder uitsnede. natural kiest eveneens de oorspronkelijke verhouding. Gebruik dit bewust voor logo’s en vrijstaande illustraties. SVG wordt niet als rasterfoto gecropt.

De huidige standaardrollen staan in config/theme.php:

| Rol | Verhouding | Geregistreerde maat | Huidig gebruik |
| --- | --- | --- | --- |
| blanco-card | 3:2 | 900 × 600 | Kaarten, collecties, archiefkaarten en de standaard tekst-met-beeldstrook |
| blanco-wide | 16:9 | 1600 × 900 | Beschikbaar voor brede beelden; de template moet deze rol expliciet kiezen |

Portret 3:4, vierkant 1:1 en liggend 4:3 zijn beschikbaar als verhoudingen. Ze worden pas gebruikt als de template of rolconfiguratie daarvoor kiest. Het thema leidt de juiste verhouding niet automatisch af uit een nieuw Figma-ontwerp.

## Verplichte inrichting bij een nieuw Figma-project

Leg de keuzes per gebruikte beeldplek vast in ONTWERP.md volgens FIGMA-STARTCHECK.md. De uitleg hieronder blijft de bron voor het daadwerkelijke cropgedrag.

- Leg per beeldplek vast welke verhouding het ontwerp vraagt: kaart, portret, hero, tekst-met-beeld en eventuele mobiele variant. Gebruik normale verhoudingen zoals 3:2 of 3:4 tenzij het ontwerp bewust iets anders vraagt.
- Configureer image_ratios, image_size_ratios en de geregistreerde images-maten samen. Voor portretkaarten bijvoorbeeld blanco-card met ratio 3x4 en een passende maat zoals 900 × 1200. Gebruik voor afwijkende rollen een eigen maatnaam en koppel die expliciet in Twig.
- Render foto's via de bestaande image-helper. Een losse HTML-img of CSS-achtergrond gebruikt de gedeelde cropper niet automatisch. Controleer dus ook maatwerkhero’s en pluginbeelden afzonderlijk.
- Houd de CSS-box in dezelfde verhouding als het gekozen beeld. Voorkom dat extra object-fit/vaste hoogtes daarna opnieuw onbedoeld afsnijden. Verschillende desktop-/mobieluitsnedes vereisen een bewuste responsive implementatie; alleen sizes wijzigt de compositie niet.
- Kies een bronbeeld dat groot genoeg is voor de werkelijke weergave en uitsnede. De cropper schaalt niet op. Controleer scherpte op grote schermen en voorkom onnodig veel inzoomen.
- Controleer met echte foto’s desktop en mobiel: gezichten/onderwerp, eigen uitsnede boven focuspunt, lege crop terug naar focus, gedeeld gebruik van hetzelfde beeld, logo zonder afsnijden, srcset en geen vervorming. Het bestaan van cropinstellingen garandeert geen passende beeldcompositie.

## Controle

De bestaande tests/quality.php controleert echte croppixels, een opgeslagen focuspunt, behoud van het origineel, niet opschalen, verhoudingen 3:2/3:4 en de aansluiting van de helper. tests/smoke.php controleert onder meer responsive afbeeldingclasses, contain en verhoudingboxen. Nieuwe Figma-composities vragen daarnaast een eigen visuele controle.
