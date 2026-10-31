# Websitebeheer bij Blanco

Installeer bij iedere nieuwe Blanco-site de zelfstandige plugin **Emonks Dashboard** (intern Websitebeheer). Deze levert het klantdashboard, Handleidingen en Instellingen → Bureau & whitelabel. De plugin blijft buiten het thema en krijgt eigen updates. Er is geen extra Thema-ontwerppaneel nodig.

Op blanco.tst is versie 1.1.2 geïnstalleerd uit het runtimepakket van de bestaande pluginbron. Alleen pluginbestanden zijn overgenomen; geen bureauprofiel, wachtwoorden, Git-map of gegevens uit Skeletor. De plugin is actief als websitebeheer/websitebeheer.php. Nieuwe sites gebruiken het officiële releasepakket van jeffreypisa/emonks-dashboard en controleren hun eigen bureau- en supportgegevens.

Blanco’s WorkspaceIntegration voegt Websitegegevens aanpassen aan het dashboard toe en gebruikt eigen handleidingen in src/help/customer-guides.php. Die beschrijven stroken, uitsnedes en Website-inhoud met de juiste Blanco-links. Uitleg over sjablonen verschijnt alleen als de module aan staat en de gebruiker daarvoor rechten heeft. Algemene WordPress-uitleg blijft uit de plugin komen. De herstelhandleiding verwijst vanaf 1.7.0 naar Website-inhoud → Geschiedenis. Ontwerpinstellingen blijven buiten deze klantgerichte hulp.

Behoud de scheiding: algemene dashboard-/brandingfuncties horen in de plugin; uitleg over Blanco-componenten en hun snelkoppelingen hoort in het thema. Kopieer geen Skeletor-opties en stel niet automatisch een footercredit of actief supportcontract in. De plugin hoeft geen ontwerp of inhoud op de voorkant te wijzigen.

Controleer bij installatie als beheerder en redacteur het dashboard, Handleidingen, Website-inhoud en de mediabibliotheek. Een abonnee krijgt geen beheeracties. Controleer bij modulewijzigingen of de hulp nog overeenkomt met de beschikbare onderdelen. Tests: wp eval-file tests/workspace.php. Zonder thema kan ook de zelfstandige plugintest worden uitgevoerd.


Het startscript kan een eigen officieel releasepakket via `--websitebeheer-zip` installeren. Een bestaande installatie wordt hergebruikt, zonder automatisch updaten of overschrijven. Activering van een nieuwe site via `--activate` vereist dat Websitebeheer en ACF Pro beschikbaar zijn; bureaugegevens worden daarna per project ingevuld.
