# Afhankelijkheden en gebruik bij nieuwe sites

Blanco gebruikt vastgelegde npm- en Composer-lockfiles. Installeer bij een nieuwe site vanuit deze bestanden; werk bibliotheken bewust bij en test de betreffende functies opnieuw. Bewaar de licentieteksten bij distributie.

## Galerij

Sinds 1.8.0 gebruikt Blanco PhotoSwipe 5.4.4 onder MIT, zonder betaalde sleutel of extra WordPress-plugin. De MIT-kennisgeving staat in licenses/photoswipe.txt. Bron en voorwaarden: https://github.com/dimsemenov/PhotoSwipe/blob/v5.4.4/LICENSE. De galerij ondersteunt afbeeldingen, zoom, thumbnails, teller, pijlen, toetsenbord, focusherstel en mobiel vegen. Reduced motion zet de animatieduur op nul. Afbeeldingsmaten komen uit WordPress; zonder geldige maten blijft de gewone link beschikbaar.

De oude js-lightgallery-/js-gallery-item-selectors blijven als markupcompatibiliteit behouden; de LightGallery-afhankelijkheid en betaalde/demosleutel zijn verwijderd. Er wordt geen Vimeo-/YouTube-lightbox meegeleverd. De afzonderlijke optionele video-strook blijft ongewijzigd.

LightGallery is vervangen op gebruikersverzoek nadat de audit de demosleutel vaststelde. De oorspronkelijke bibliotheek heeft GPLv3-/commerciële voorwaarden (https://www.lightgalleryjs.com/license/); er is geen commerciële sleutel overgenomen of waarschuwing verborgen.

## Overige projectlicenties

ACF Pro blijft een apart te installeren plugin waarvoor je passend eigen gebruiksrecht nodig hebt. De meegeleverde Font Awesome-bestanden zijn Font Awesome Pro 6.5.1 met een commerciële licentievermelding in de bronbestanden. Controleer je eigen recht om die op klantprojecten te gebruiken; PhotoSwipe vervangt deze iconen niet. Websitebeheer wordt als zelfstandige plugin geïnstalleerd en geüpdatet. Fonts en eventuele andere plugins krijgen hun eigen projectcontrole; de aanwezigheid in een lokale demo bewijst geen licentie voor een nieuwe site.
