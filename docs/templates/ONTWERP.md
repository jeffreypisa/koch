# Ontwerpafspraken — %%PROJECT_NAME%%

Status: **nog in te vullen**. Dit document bevat geen goedgekeurde Figma-keuzes.

- Project: %%PROJECT_NAME%% (`%%PROJECT_SLUG%%`)
- Lokale website: %%PROJECT_URL%%
- Blanco-basis bij de start: %%BLANCO_VERSION%%
- Figma-bestand / afgesproken versie of datum: **nog invullen**
- Desktop-frames / node-links: **nog invullen**
- Mobiele frames / node-links: **nog invullen**
- Ontbrekende schermen, toestanden of open vragen: **nog invullen**

Werk dit projectdocument bij; vul het bronsjabloon in `docs/templates/` niet met klantgegevens. De werkwijze staat in `docs/FIGMA-STARTCHECK.md`. Ongewijzigde starterwaarden zijn geen automatisch gekozen Figma-waarden.

## 1. Kleuren en contrast

| Rol | Figma-keuze / bronverwijzing | Toepassing en relevante toestanden |
| --- | --- | --- |
| Primaire actiekleur | Nog invullen | Knoppen, links, hover, focus en actief |
| Secundaire kleur | Nog invullen | Bewuste tweede rol, inclusief contrast |
| Bodytekst en pagina-achtergrond | Nog invullen | Gewone tekst en basisondergrond |
| Subtiele, lichte en donkere vlakken | Nog invullen | Strook-, kaart- en footerachtergronden |
| Aanvullende rollen | Nog invullen of expliciet niet nodig | Alleen als Figma ze werkelijk gebruikt |

Code: `assets/scss/settings/_design.scss` voor Bootstrap-variabelen; `config/theme.php` → `presentation` kiest achtergrondrollen. Voor een nieuwe rol ook de Sass-map en toegestane rollen in `src/Sections.php` controleren.

- [ ] Werkelijke tekst-/achtergrondcombinaties, links en knopvarianten zijn op contrast beoordeeld.
- [ ] Hover, focus, actief en eventuele transparante lagen zijn vastgelegd; er zijn geen losse kleurvelden in wp-admin toegevoegd.

## 2. Typografie en fonts

| Toepassing | Familie / gewicht | Mobiel → desktop: maat, regelhoogte en eventuele tracking |
| --- | --- | --- |
| Body | Nog invullen | Nog invullen |
| H1 en H2 | Nog invullen | Nog invullen |
| H3–H6 | Nog invullen | Nog invullen |
| Intro, kleine tekst en bijschrift | Nog invullen | Nog invullen |
| Menu, knop en formulier | Nog invullen | Nog invullen |

Code: familie/basis in `assets/scss/settings/_design.scss`, koppen en tekstschaal in `assets/scss/settings/_type.scss`, lokale WOFF2-bestanden via `config/theme.php` → `fonts`. Behoud de bestaande typografieclasses en rem-/responsive schaal.

- [ ] Fontbestanden, beschikbare gewichten en gebruiksrechten zijn gecontroleerd.
- [ ] Lokale fontregistratie en de werkelijk gebruikte SCSS-familie sluiten op elkaar aan.
- [ ] Lange koppen, ontbrekende tekst en tekstzoom zijn meegenomen.

## 3. Containers, raster en omslagpunten

| Onderdeel | Figma-keuze mobiel / tablet / desktop | Vertaling naar bestaande code |
| --- | --- | --- |
| Gemeten framebreedtes | Nog invullen | Kies ook de breedtes tussen de frames om te controleren |
| Containerbreedte en zijmarges | Nog invullen | Bootstrap-containers en eventueel `$container-max-widths` in `_design.scss` |
| Tekstkolom / leesbreedte | Nog invullen | Bestaande rich-text/editorial-opmaak |
| Raster, kolommen en gutters | Nog invullen | Bootstrap-grid en collectieafstanden |
| Header en menubreekpunt | Nog invullen | `config/theme.php` → `header`; bij afwijkend omslagpunt ook Sass en gedrag afstemmen |

- [ ] Een Figma-framebreedte is niet zonder beoordeling als nieuw breakpoint overgenomen.
- [ ] Gewone dropdown / mega-dropdown / takeover en static / fixed / reveal zijn bewust gekozen.
- [ ] Tussenbreedtes en lange menuteksten blijven bruikbaar.

## 4. Afstanden, vlakken en afwerking

| Soort afstand of afwerking | Figma-keuze mobiel → desktop | Codeplek / bewuste uitzondering |
| --- | --- | --- |
| Strookruimte boven/onder | Nog invullen | `assets/scss/_presentation.scss` |
| Afstand tussen collectie-items | Nog invullen | `presentation` → `gap` en gedeelde collectieopmaak |
| Binnenruimte van kaarten | Nog invullen | Kaartcomponent; dit is geen strook- of collectieruimte |
| Label, kop, tekst en actie | Nog invullen | Bestaand tekst- en componentritme |
| Afrondingen, randen en schaduwen | Nog invullen | Centrale Bootstrap-variabelen en bestaande componenten |

- [ ] Gelijke opeenvolgende achtergronden voegen afstand samen; foto/video/overlay blijft een bewuste onderbreking.
- [ ] Heroafstand, kaartpadding en collectiegap worden niet door elkaar gebruikt.
- [ ] Sliderfade, schaduwen en focusranden hebben tekenruimte; korte pagina’s houden de footer onderaan.

Volg `docs/OPBOUW.md` voor de werking; noteer hier alleen de projectkeuzes en bedoelde uitzonderingen.

## 5. Beeldrollen en uitsnedes

Voeg één rij toe voor iedere werkelijk gebruikte beeldplek. Hero, kaart, portret en tekst-met-beeld zijn voorbeelden, geen verplichte onderdelen. Neem geen maat of verhouding over omdat die toevallig in de starter staat.

| Beeldplek + Figma-node | Rol / `size` | Ratio desktop / mobiel | Geregistreerde maat en CSS-box | Template/helper + cropkeuze gecontroleerd |
| --- | --- | --- | --- | --- |
| Nog invullen | Nog invullen | Nog invullen | Nog invullen | Nog invullen |

Bron van de actuele starterrollen: `config/theme.php` → `images`, `image_ratios` en `image_size_ratios`. Koppel de gekozen rol expliciet aan de bestaande `image()`-helper. De volledige werkwijze staat in `docs/AFBEELDINGEN-EN-CROPS.md`.

- [ ] Rol, geregistreerde maat, verhouding en CSS-box sluiten op elkaar aan.
- [ ] Iedere gebruikte beeldplek kiest de juiste rol; ook een maatwerkhero en pluginbeeld zijn nagezien.
- [ ] Eigen crop → focuspunt → midden is met echte beelden gecontroleerd; originelen blijven behouden.
- [ ] Een afwijkende mobiele compositie is expliciet gebouwd; `srcset`/`sizes` alleen verandert de uitsnede niet.
- [ ] Logo’s/vrijstaande beelden gebruiken waar passend natural/contain; er is geen onbedoelde tweede crop door CSS.
- [ ] Hetzelfde beeld met dezelfde ratio mag dezelfde crop delen. Zo niet: een andere bron of bewuste projectoplossing kiezen; alleen een tweede maatnaam lost dit niet op.

## 6. Componenten en interactietoestanden

| Component of patroon | Bestaande Blanco-basis / template | Figma-afwijking en te controleren toestanden |
| --- | --- | --- |
| Nog invullen | Nog invullen | Normaal, hover, focus, actief/open, leeg en eventuele fout-/laadtoestand |

- [ ] Bestaande menu-, filter-, slider-, accordion- en galerijwerking is behouden waar deze gebruikt wordt.
- [ ] Eventuele animaties zijn bewust gekozen; inhoud blijft bruikbaar zonder JS en bij reduced motion.
- [ ] Bij formulieren of meertaligheid zijn de projectkeuzes uit `PROJECT.md` uitgewerkt.

## 7. Startbesluit en oplevercontrole

Dit is een werkchecklist, geen automatische goedkeuring. Ontbrekende informatie wordt met een concrete vervolgstap genoteerd; de checklist veroorzaakt geen nieuwe toestemmingsvraag als de gebruiker de bouw al heeft opgedragen.

- [ ] Figma-bronnen en open keuzes zijn ingevuld of als bewuste uitzondering onderbouwd.
- [ ] Centrale tokens, layout- en beeldrollen zijn vóór het bouwen van maatwerkcomponenten gekozen.
- [ ] De gekozen waarden zijn op de genoemde codeplekken verwerkt en met CodeKit gebouwd.
- [ ] Nieuwe composities zijn naast Figma vergeleken op desktop, mobiel en tussenbreedtes.
- [ ] Basis- en browsercontroles uit `docs/QA.md` en `docs/BROWSERTESTS.md` zijn uitgevoerd voor de gebruikte functies.
- [ ] Resultaten, beperkingen en eventuele afwijkingen zijn hieronder vastgelegd.

Ontwerpkeuzes vastgelegd door / datum: **nog invullen**.

Uitgevoerde visuele controles, resultaat en resterende punten: **nog invullen**.
