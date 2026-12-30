# Krajná pravica aj radikálna ľavica na vrchole

### 👉 [Otvoriť článok: annaku1.github.io/clanok-francuzsko](https://annaku1.github.io/clanok-francuzsko/)

Maketa článku o francúzskych prezidentských voľbách v apríli 2027 (Dátová žurnalistika, FSV UK). Článok sleduje, ako na študentských protestoch získava krajne ľavicový Jean-Luc Mélenchon, zatiaľ čo Marine Le Penová si drží pozíciu favoritky. Respondentom je politológ Florent Parmentier zo Sciences Po.

V článku sú štyri interaktívne grafiky:

- **Volebné preferencie Le Penovej a Mélenchona** (`graf-prieskumy-2026.html`): prieskumy Cluster17 pre Politico zo septembra až novembra 2026, s vyznačeným požiarom radnice v Limoges 17. 10.
- **Víťaz 1. kola volieb 2022 podľa krajov** (`mapa.html`): mapa s prepínaním medzi víťazom a podielom hlasov Le Penovej, Mélenchona a Macrona. Zámorské kraje sú pod mapou ako dlaždice. V článku a na mape sa francúzske departementy pre zrozumiteľnosť nazývajú kraje.
- **Päť najsilnejších kandidátov** (`graf-kandidati-2026.html`): volebné preferencie v 1. kole podľa prieskumu Cluster17 z 24. – 26. 11. 2026.
- **Vývoj popularity Le Penovcov 2002 – 2022** (`graf-vysledky-2002-2022.html`): výsledky Jeana-Marieho a Marine Le Penovcov v 1. a 2. kole.

Po prejdení myšou (alebo ťuknutí) sa zobrazia presné čísla. V časti o protestoch je vlastná fotografia autorky zo študentského protestu v Grenobli (priečinok `foto/`, metadáta z fotoaparátu sú odstránené). Článok funguje na počítači aj na mobile, v svetlom aj tmavom režime.

## Dáta

| Zdroj | Čo z neho je |
|---|---|
| [Ministère de l'Intérieur, archív výsledkov volieb](https://www.archives-resultats-elections.interieur.gouv.fr/) a [data.gouv.fr](https://www.data.gouv.fr/) | Výsledky 1. kola 2022 podľa departementov, celoštátne výsledky Le Penovcov a Mélenchona 2002 – 2022 (Licence Ouverte / Etalab 2.0) |
| [france-geojson](https://github.com/gregoiredavid/france-geojson) (IGN Admin Express, INSEE) | Zjednodušené hranice 96 departementov kontinentálneho Francúzska a Korziky |
| [Cluster17 pre Politico](https://cluster17.com/nos-sondages/) | Volebné preferencie v 1. kole, scenár s Édouardom Philippom ako jediným kandidátom stredu (zverejnené 24. 9., 26. 10., 11. 11. a 30. 11. 2026) |
| [Ifop-Fiducial, barometer vlna 8](https://www.ifopgroup.com/en/article/presidential-election-barometer-wave-8) | Druhé kolo Le Penová proti Mélenchonovi (len v texte, nie v grafe) |

Súbory v priečinku `data/`:

- `vysledky-2022-1kolo-departementy.csv`: 106 departementov (bez hlasov zo zahraničia), počet zapísaných voličov, platné hlasy, účasť, hlasy a podiely Le Penovej, Mélenchona a Macrona, víťaz.
- `prezidentske-volby-2002-2022.csv`: hlasy a podiely Le Penovcov v 1. a 2. kole a Mélenchona v 1. kole.
- `cluster17-prieskumy-2026.csv`: dátum zverejnenia, termín zberu dát, podiel Le Penovej a Mélenchona a odkaz na konkrétny scenár v pôvodnom PDF.
- `cluster17-kandidati-2026-11.csv`: všetkých deväť kandidátov zo scenára s Philippom ako jediným kandidátom stredu (prieskum Cluster17 z 24. – 26. 11. 2026); graf ukazuje prvých päť.
- `departements.geojson`: hranice departementov.

Pôvodné PDF prieskumov v repozitári nie sú. Ifop zakazuje ich ďalšie šírenie bez súhlasu, preto sú v tabuľke vyššie odkazy na stránky agentúr.

## Postup spracovania

1. Výsledky podľa departementov pochádzajú zo súboru ministerstva `resultats-par-niveau-dpt-t1-france-entiere.xlsx`, ktorý som previedla do CSV.
2. Kontrola: súčet za departementy spolu s hlasmi zo zahraničia sa presne zhoduje s oficiálnymi celoštátnymi výsledkami (Macron 9 783 058, Le Penová 8 133 828, Mélenchon 7 712 520 hlasov z 35 132 947 platných).
3. Víťazi 1. kola 2022: Macron v 52 departementoch, Le Penová v 42, Mélenchon v 12.
4. Čísla z prieskumov Cluster17 som prepísala ručne z pôvodných PDF. Septembrovú vlnu som overila v podaní na [Commission des sondages](https://www.commission-des-sondages.fr/).

## Úprava textu

Text článku sa dá upravovať priamo v prehliadači. Funguje to len lokálne, na zverejnenej stránke sa tlačidlo nezobrazí.

1. Dvakrát kliknite na `Upraviť článok.command` (alebo v Termináli spustite `python3 serve.py`).
2. V prehliadači sa otvorí článok s tlačidlom **✎ Upraviť text**. Upravený text uložíte tlačidlom **Uložiť** alebo klávesmi ⌘S.
3. Pred každým uložením sa predchádzajúca verzia `index.html` odloží do priečinka `zalohy/` (ten sa na GitHub nenahráva).

Aby sa zmena dostala na web, treba ju potom nahrať na GitHub (`git commit` a `git push`).

Grafiky sú do článku vložené s číslom verzie (`mapa.html?v=2`). Po zmene niektorej grafiky zvýšte toto číslo v `index.html`, inak môžu prehliadače čitateľov ešte chvíľu zobrazovať starú verziu.

## Technológie

Čisté HTML, CSS a JavaScript s knižnicou [D3.js v7](https://d3js.org). Písma Archivo, IBM Plex Sans a Source Serif 4 z Google Fonts. Lokálny server na úpravy (`serve.py`) potrebuje len Python 3 bez ďalších knižníc.
