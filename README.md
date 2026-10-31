# Koch Notarissen

Zelfstandig maatwerkthema op basis van Blanco 1.13.1.

- Lokale website: https://koch.tst:8890/
- Thema-map en pakketnaam: koch
- Projectkeuzes en resterende inrichting: PROJECT.md
- Figma-startcheck en ontwerpkeuzes: ONTWERP.md (nog in te vullen)
- Werkinstructies: AGENTS.md; lees daarna docs/ARCHITECTUUR.md en docs/START-NIEUWE-SITE.md.
- Bouw met CodeKit volgens docs/BUILD.md; wijzig dist/ nooit handmatig.
- Test de basis met scripts/verify-starter.py en de echte browser via docs/BROWSERTESTS.md.
- Controleer de gevulde site met npm run audit:site volgens docs/OPLEVERCONTROLE.md.

WordPress/ACF beheert inhoud. Twig, SCSS en config/theme.php bepalen het ontwerp.
Interne Blanco-namespaces, vertaaltekstdomein en ACF-veldkeys zijn bewust behouden.
Er is geen database, klantinhoud, bureauprofiel of account uit de starter overgenomen.
