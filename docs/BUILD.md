# Build met CodeKit

Blanco gebruikt een eigen CodeKit-project met buildFolderActive=false. De externe server is http://localhost:8893. Deze URL is projectgebonden.

- assets/scss/main.scss -> dist/main.css; Sass emitCharset=false.
- assets/js/main.js -> dist/main.js; Rollup bundelt imports, IIFE voor normale WordPress-scriptinclusie.
- node_modules wordt niet als projectbron geïndexeerd; imports blijven beschikbaar voor de compiler.
- vendor, .git, output en .playwright-cli worden overgeslagen.
- Other (PHP, Python, Twig) staat op Ignore. Markdown blijft apart verwerkbaar.

Installeer eerst `composer install --no-dev --prefer-dist` en `npm ci`. Het meegeleverde config.codekit3 bewaart de compilerinstellingen. In een nieuw project moeten de externe server en eventuele projectpaden gecontroleerd worden.

Gebruik de CodeKit-skill en lees eerst `codekit --help`. Vanuit de themamap toont `codekit settings` de instellingen. `codekit process assets/scss/main.scss assets/scss/slider.scss assets/js/main.js assets/js/slider.js` bouwt de bronnen; controleer de exitstatus en log. Bij deze opzet zonder buildmap alle twaalf entrypoints bij de eerste installatie expliciet verwerken; CodeKit weigert hiervoor een projectbrede build. Bewerk nooit dist/ als oplossing voor een buildfout.

De PHP-afhankelijkheden van de eerste lokale bouw zijn vastgelegd in composer.lock; Bootstrap en Swiper in package-lock.json. De Timber-versie is dezelfde vastgepinde commit als in Skeletor; een update naar een andere versie is bewust, afzonderlijk onderhoud.

Sliderbronnen: assets/scss/slider.scss -> dist/slider.css en assets/js/slider.js -> dist/slider.js. Deze worden alleen geladen op pagina's met een sliderstrook. Een maatwerktemplate met handmatig aangeroepen swiper() meldt dit vooraf via het filter blanco_needs_slider.

De oude build/-map bevat uitsluitend ongebruikte output van CodeKits eerste standaardconfiguratie. Deze map is uitgesloten van Git en hoort niet in een nieuwe themakopie. De actieve uitvoer staat uitsluitend in dist/.

## Aanvullende entrypoints vanaf 1.1.0

- assets/js/archive.js -> dist/archive.js en assets/scss/archive.scss -> dist/archive.css.
- assets/js/gallery.js -> dist/gallery.js en assets/scss/gallery.scss -> dist/gallery.css.

Alle JavaScript-entrypoints bundelen als IIFE. De header gebruikt Bootstrap Collapse en Dropdown met Popper. De archiefbundel gebruikt de bestaande noUiSlider/flatpickr-componenten. De galerij gebruikt PhotoSwipe met MIT-licentie. Alleen pagina’s met de betreffende functionaliteit laden deze featurebundels. Gekopieerde Font Awesome-bestanden behouden hun bestaande bibliotheekstructuur; de configuratie bepaalt welke stijlen worden aangeboden.

De cropeditor is een apart adminscript, met WordPress media en jQuery als afhankelijkheden; het wordt niet in de frontend geladen.

## Entry points 1.2.0

- assets/scss/editor.scss -> dist/editor.css: optionele ontwerpbron, standaard niet geladen in de klassieke editor.
- assets/scss/forms.scss -> dist/forms.css: optionele Fluent Forms-presentatie.
- assets/scss/motion.scss -> dist/motion.css en assets/js/motion.js -> dist/motion.js: optionele animatiemodule.

Ook deze bestanden gebruiken de vastgelegde CodeKit-outputpaden; JavaScript IIFE, Sass emitCharset=false. Alle twaalf entrypoints voor een volledige eerste installatie verwerken. Sass geeft bestaande Bootstrap/@import-deprecatiewaarschuwingen; deze zijn geen bouwfouten.

## Adminbronnen Website-inhoud

assets/css/admin/website-content.css en assets/js/admin/website-content.js zijn gewone, direct geladen bronbestanden, net als de cropeditor. Alleen het inhoudsbeheerscherm laadt deze assets; er is geen nieuw frontend-entrypoint en geen handmatig gemaakte minified uitvoer.

## Volledige build en controle

Bouw bij installatie alle twaalf bronnen vanuit de themamap:

```sh
codekit process assets/scss/main.scss assets/scss/slider.scss assets/scss/archive.scss assets/scss/gallery.scss assets/scss/motion.scss assets/scss/editor.scss assets/scss/forms.scss assets/js/main.js assets/js/slider.js assets/js/archive.js assets/js/gallery.js assets/js/motion.js
```

Controleer dat compiledFileCount 12 is, errorCount 0 en timedOut false; alleen een ok-status bewijst geen volledige build. Bij nieuwe of verwijderde imports eerst codekit refresh uitvoeren en na indexering gericht opnieuw verwerken.

Voer vervolgens scripts/verify-starter.py uit volgens QA.md. De editorbron wordt wel gebouwd maar standaard niet in de klassieke editor geladen.

Nieuwe helperbestanden adminBar.js en galleryInit.js worden alleen via hun imports gebundeld en staan als losse uitvoer op Ignore. Dit blokkeert de imports niet. style.css is de WordPress-themaheader en staat eveneens op Ignore; het is geen frontend-entrypoint.
