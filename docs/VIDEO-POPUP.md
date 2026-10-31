# Video-popup voor YouTube en Vimeo

Vanaf Blanco 1.13.0 gebruikt de optionele video-strook dezelfde PhotoSwipe-videowerking als Skeletor. Geen extra plugin, SDK of betaalde lightboxsleutel. De video-module staat in de schone basis uit; de galerijmodule staat aan.

## Nieuwe website inrichten

1. Zet `modules.video` op `true` in `config/theme.php`. Laat `modules.gallery` aan voor de popup. Er komt geen Thema-tabblad in WordPress.
2. `video.display` staat op `popup`. Kies in code `inline` wanneer het ontwerp een ingesloten player vraagt. Verander dit bewust per project: oude video-stroken gebruiken na deze release standaard de popup wanneer de video-module aanstaat. Opgeslagen URL’s blijven behouden.
3. Voeg in de pagina-editor een Video-strook toe. Vul de titel en een HTTPS-link naar YouTube of Vimeo in. Een eigen Video-voorvertoning is optioneel; zonder beeld verschijnt een duidelijke videoknop in een 16:9 vlak. Er wordt geen externe thumbnail opgehaald.
4. Kies het beeld via de mediabibliotheek en gebruik de bestaande cropper. De helper gebruikt blanco-wide en verhouding 16x9; controleer dit tegen Figma en docs/AFBEELDINGEN-EN-CROPS.md.
5. Bouw bij ontwerpwijzigingen de bestaande CodeKit-bronnen. Controleer openen/sluiten, mobiel, toetsenbord, titel en eigenlijke afspeelbaarheid op de uiteindelijke domeinnaam.

De bestaande ACF-URL en titel blijven hetzelfde. Alleen het optionele inhoudsveld `field_blanco_video_poster` is toegevoegd. ACF JSON wordt rechtstreeks geladen; synchroniseer veldgroepen als je project die in de database beheert. Ontwerp-/displaykeuzes horen in code.

## Gebruik vanuit een maatwerktemplate

```twig
{{ video(section.url, section.titel, section.poster|default(0))|raw }}
```

Voor een expliciete inline-uitzondering: `video(url, titel, poster, 'inline')`. De helper geeft alleen zelf gegenereerde, escaped markup terug. Een handmatige template buiten de normale strokenketen meldt de galerijassets vooraf aan met het bestaande `blanco_needs_gallery`-filter. De normale Video-strook doet dit automatisch. Met gallery uit blijft de gewone videolink beschikbaar.

## Ondersteuning en gedrag

- HTTPS YouTube watch-, youtu.be-, embed- en shorts-links; embeds gebruiken youtube-nocookie.com.
- HTTPS Vimeo- en player.vimeo.com-links, inclusief een niet-openbare video met hash in het pad of `h`-parameter. De hash is onderdeel van de toegangslink: behandel de gedeelde URL passend bij het project. Een private Vimeo-video wordt hierdoor niet openbaar of automatisch afspeelbaar.
- Alleen toegelaten providers worden embeds. Ongeldige URL’s, vreemde hosts en URL’s met gebruikersnaam/wachtwoord leveren geen video-strook op. Willekeurige iframecode wordt niet ingevoerd.
- In popupmodus geen playeraanvraag vóór openen. Alleen de actieve video krijgt een iframe; bij wisselen wordt het vorige iframe verwijderd. Bij sluiten wordt src direct gewist, zodat audio stopt. Opnieuw openen maakt één nieuwe player.
- Referrer policy strict-origin-when-cross-origin blijft behouden voor YouTube. Er is een zichtbare uitwijklink naar de aanbieder. Geen autoplaygarantie: browserbeleid, privacytools en providerinstellingen kunnen afspelen beperken.
- PhotoSwipe houdt toetsenbord, focusherstel, sluitknop, responsive 16:9 en reduced motion. Zonder JavaScript werkt de normale YouTube-/Vimeo-link. Een voorvertoning gebruikt de bestaande responsive crop-/srcset-helper.

De galerijclient begrijpt ook `a.js-gallery-item[data-pswp-type="video"]` binnen een `.js-lightgallery` met `data-lightbox-enabled="1"`. Afbeeldingslinks blijven hun bestaande width/height-attributen en labels gebruiken. Dit voegt geen gemengde-mediarepeater aan het ACF-galerijveld toe; maatwerk kan de bestaande clienthooks gebruiken.

## Privacy en opleveren

PhotoSwipe is geen toestemmingsmanager. Openen van een popup maakt contact met de videoprovider; inline modus kan dat al bij het laden doen. Sluit de player per project aan op de gekozen toestemmingsoplossing als dat nodig is. youtube-nocookie is geen belofte van trackingvrij afspelen. Providerrechten, leeftijds-/regiobeperkingen, domeinrestricties, advertentieblokkers, CSP en fullscreen moeten op de echte site worden beoordeeld.

`tests/test-gallery-video.cjs` controleert URL’s, lazy iframeactivatie, dubbele activatie, stoppen, referrer policy en isolatie van afbeeldingen. `tests/content.php` controleert servervalidatie, escaping, inline/popup en Vimeo-hash. `npm run test:browser` controleert de werkelijk gebouwde popup op desktop en mobiel, met/zonder eigen voorvertoning, sluiten, heropenen, focusherstel en de link zonder JavaScript. De automatische providerframes zijn deterministische testantwoorden; die bewijzen de lokale playerlevenscyclus, niet de beschikbaarheid of daadwerkelijke videoweergave van YouTube/Vimeo. Test die afzonderlijk per project.
