# Vaste Figma-startcheck

Blanco levert geteste componentwerking. Voor iedere nieuwe maatwerksite leggen we eerst vast hoe het Figma-ontwerp op die basis aansluit. De projectkeuzes staan in één document: **ONTWERP.md in de themamap**. Het startscript maakt dit automatisch uit het lege sjabloon in docs/templates/ONTWERP.md. Het document in Blanco zelf is een open voorbeeld, geen uitgewerkt of goedgekeurd Figma-ontwerp.

## Werkwijze

1. Noteer het Figma-bestand, de afgesproken versie en de relevante desktop-/mobielnodes. Leg ontbrekende frames of toestanden vast. Vul geen ontwerpwaarden in op basis van aannames die als gemeten feiten worden gepresenteerd.
2. Kies kleuren, fonts en de typografieschaal. Controleer meteen de werkelijk gebruikte tekst-/vlak-/knopcombinaties en focusstaten.
3. Leg containerbreedtes, raster, zijmarges en de responsive vertaling vast. Een frame in Figma bepaalt niet vanzelf een nieuw breakpoint.
4. Scheid strookruimte, collectiegap, kaartpadding en tekstritme. Leg de projectwaarden centraal vast met behoud van de bestaande opbouwregels.
5. Maak per gebruikte beeldplek de koppeling Figma → beeldrol → ratio → geregistreerde maat → template/helper. Controleer of mobiel werkelijk een andere compositie nodig heeft.
6. Koppel maatwerkcomponenten aan de bestaande basis en beschrijf de relevante hover-, focus-, open-, lege en laadtoestanden.
7. Verwerk de keuzes in de code, bouw met CodeKit en vergelijk de nieuwe composities visueel met Figma. De bestaande automatische tests controleren gedrag, geen pixelgelijke ontwerpvertaling.

Geen WordPress-ontwerppaneel toevoegen. De klant beheert inhoud; ontwerp en technische keuzes blijven in SCSS, Twig en codeconfiguratie. Een open keuze is geen reden om al geautoriseerd werk stil te leggen: ga verder met de onafhankelijke onderdelen en vraag alleen ontbrekende informatie die de uitvoering werkelijk bepaalt.

## Eén bestaande bron per onderwerp

| Onderwerp | Leidende code / afspraak |
| --- | --- |
| Palet en Bootstrap-basisvariabelen | `assets/scss/settings/_design.scss` |
| H1–H6, tekstclasses en responsive schaal | `assets/scss/settings/_type.scss` |
| Lokale fonts | `config/theme.php` → `fonts`, met dezelfde familie in SCSS |
| Container/grid | Bootstrap-variabelen vóór de Bootstrap-import, via `_design.scss`; bestaande gridutilities behouden |
| Strook-, kaart- en collectiegedrag | [Opbouw](OPBOUW.md), `assets/scss/_presentation.scss` en `config/theme.php` → `presentation` |
| Header en menu | `config/theme.php` → `header` en de bestaande header-/menu-SCSS en scripts |
| Beeldrollen en cropketen | [Afbeeldingen en crops](AFBEELDINGEN-EN-CROPS.md), `config/theme.php` en de `image()`-helper |
| Controle van nieuw ontwerp | [QA](QA.md) en [browsertests](BROWSERTESTS.md), aangevuld met vergelijking naast Figma |

ONTWERP.md bevat de gekozen waarden en hun onderbouwing; het is geen tweede configuratiebron. De code bepaalt de uitvoer. Bij een ontwerpwijziging werk je ditzelfde projectdocument bij en controleer je de bijbehorende code. Kopieer geen losse kleur-, font- of croplijsten naar meerdere documenten of beheerschermen.

## Wat automatisch gebeurt

Het startscript vult uitsluitend projectnaam, slug, lokale URL en Blanco-basisversie in. Alle Figma-keuzes en afvinkvelden blijven open. Het script leest geen Figma-bestand, raadt geen verhoudingen en wijzigt geen SCSS-/cropwaarden op basis van de checklist.

De bestaande ONTWERP.md uit de bronsite wordt nooit naar een klantproject gekopieerd. Iedere nieuwe site krijgt een verse checklist uit het lege sjabloon. Het invullen gebeurt in de eigen ONTWERP.md; het sjabloon blijft vrij van klantgegevens. Latere updates van PROJECT.md overschrijven de ontwerpkeuzes niet.

Bij een handmatig gekopieerde starter neem je het lege sjabloon over naar de themamap als ONTWERP.md en vul je de vier projectgegevens in. Lees daarnaast [Nieuwe site](START-NIEUWE-SITE.md) en [het startscript](STARTSCRIPT.md).

## Grenzen van de basis

Bestaande starterwaarden zijn bruikbare techniek, geen automatische interpretatie van Figma. Vooral de CSS-box en de werkelijke afbeelding moeten dezelfde bedoelde verhouding gebruiken. Een bredere bron in srcset verandert de compositie niet; twee beeldrollen met dezelfde ratio gebruiken dezelfde opgeslagen crop. De bestaande crop-handleiding blijft hiervoor leidend.

Zonder aangeleverd Figma-ontwerp kan de checklist gereedstaan, maar blijven de ontwerpkeuzes en de visuele vergelijking open. Een ingevuld document alleen bewijst evenmin dat de gebouwde pagina klopt.
