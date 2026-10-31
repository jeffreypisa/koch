# Geschiedenis, cache en datumkolommen

## Website-inhoud → Geschiedenis

Vanaf Blanco 1.7.0 registreert het opslaan via Website-inhoud wie welke centrale velden heeft gewijzigd en wanneer. Het scherm toont de laatste 100 wijzigingen met vorige en nieuwe waarden; oudere geschiedenis blijft bewaard. Een ongewijzigde opslag maakt geen logregel. Het log is privé en gekoppeld aan het huidige inhoudsdocument.

Deze wijziging terugdraaien herstelt alle betrokken velden samen, alleen als hun huidige waarden nog overeenkomen met de geregistreerde nieuwe waarden. Verwijderde velden/subvelden, ontbrekende keuzewaarden, gewijzigde ACF-validatie of onvoldoende rechten blokkeren herstel vóór enige opslag. Herstel verschijnt zelf als een nieuwe wijziging. De nonce hoort bij de gekozen geschiedenisregel. Dit is geen databaseback-up of vervanging van paginarevisies. Er wordt geen geschiedenis verzonnen voor wijzigingen van vóór installatie.

Beheerders en redacteuren gebruiken edit_pages plus edit_post voor het centrale inhoudsdocument. Alleen momenteel toegestane velden zijn zichtbaar en herstelbaar. Inhoud van uitgeschakelde modules blijft opgeslagen, maar wordt niet via geschiedenis blootgelegd. Geen ontwerppaneel of Skeletor-optieopslag. Bij definitief verwijderen van het inhoudsdocument wordt de bijbehorende geschiedenis ook verwijderd.

## Cache bij gedeelde inhoud

Opslaan van Website-inhoud, herstellen en opslaan van gedeelde sjablonen plannen maximaal één verversing per aanvraag. Die vindt op shutdown plaats, nadat ACF en het log klaar zijn. Als SiteGround Optimizer beschikbaar is, roept Blanco sg_cachepress_purge_cache() aan. De actie blanco/shared_content_cache_purged is beschikbaar voor aanvullende site-eigen cachekoppelingen. Zonder cacheplugin blijft opslaan normaal werken.

Een centrale wijziging kan op veel pagina’s zichtbaar zijn; alleen de cache van de beheerpagina wissen is daarom onvoldoende. Andere hosting- of CDN-koppelingen worden per project bewust aangesloten. De SiteGround-koppeling is lokaal met een testfunctie gecontroleerd; MAMP heeft geen werkelijke SiteGround-servercache.

## Datums in inhoudsoverzichten

DateColumns herkent de werkelijke ACF date_picker- en date_time_picker-velden op het hoogste niveau van de veldgroepen van het huidige type. Hun labels worden eigen sorteerbare kolommen; de normale WordPress-datum heet Publicatiedatum. Geen vaste Nieuws-/Agenda-types of verzonnen veldnamen.

Sortering gebruikt de opgeslagen ACF-datum, houdt items zonder datum zichtbaar onderaan en voorkomt dubbele rijen bij dubbele metadata. Ongeldige of lege datums worden als — weergegeven. Weergave volgt de WordPress-tijdzone en datum-/tijdnotatie. Dit is geen volledige agenda: filters, evenementroutes en verlopen evenementen blijven een bewuste projectimplementatie.

## Controles

wp eval-file tests/content-history.php controleert loggen, herstellen, conflicten, rechten, repeaters, gewijzigde schema’s en eenmalige cacheverversing inclusief de SiteGround-aanroep. wp eval-file tests/date-columns.php controleert detectie, labels, oplopende/aflopende sortering, ontbrekende datums, dubbele metadata en ongeldige kalenderdatums. Gebruik daarnaast tests/website-content.php en tests/workspace.php.
