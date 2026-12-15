# spolu. – koordinácia dobrovoľníkov počas lokálnej krízy

Semestrálny projekt z predmetu Používateľské rozhrania a používateľský zážitok (KPI FEI TUKE).
Autor: Kyrylo Perstnev

## Inštalácia a spustenie
Potrebný je Node.js (verzia 18 alebo novšia).

    npm install
    npm run dev

Aplikácia sa otvorí na adrese, ktorú vypíše príkaz (štandardne http://localhost:5173).

## Video
https://youtu.be/1v0vOfusZxQ

## Reflexia
**Pôvodné rozhodnutie, ktoré sa ukázalo ako nesprávne:** Filter som pôvodne navrhol len ako ikonu bez popisu, aby šetril miesto. Pri testovaní ho účastník P1 hľadal takmer 1,5 minúty, lebo ikona nebola zrejmá. Preto je filter teraz tlačidlo s ikonou aj textom „Filter“.

**Nevyriešený problém:** Sekcia Nastavenia je takmer prázdna – dá sa v nej zmeniť iba jazyk. Tlačidlo sľubuje viac, než ponúka, a nevyriešil som, čo by tam koordinátor naozaj potreboval.

**Čo by som testoval alebo zmenil v ďalšej iterácii:** Testoval by som zmeny na mape s používateľmi a doplnil podrobnejšie situácie priamo na mape, aby koordinátor lepšie videl, čo sa v zónach deje. Overil by som aj, či je jazdec vzdialenosti pre používateľov zrozumiteľný.

**Najdôležitejšie zmeny oproti digitálnemu prototypu:**
- Aplikácia už nie je pevný rámec telefónu, ale je responzívna: na mobile má spodnú navigáciu, na tablete a počítači bočný panel a na počítači sú zoznam dobrovoľníkov a mapa vedľa seba.
- Prístupnosť: slovenské popisy (aria-label) pri ikonových tlačidlách, viditeľné zameranie pri ovládaní klávesnicou, dostatočný kontrast a textová alternatíva mapy (zoznam zón s obsadenosťou).
- Po testovaní som v prototype v1.1 nahradil jazdec vzdialenosti voľbami „1 / 2 / 5 km“, lebo jazdec vo Figme vyzeral posuvne, ale nereagoval. V React aplikácii jazdec funguje (myšou, dotykom aj šípkami na klávesnici), preto som sa k nemu vrátil – umožňuje presnejší výber 1 – 5 km. Na rýchly výber slúži čip „Do 2 km“ nad zoznamom dobrovoľníkov.
- Vlastné logo spolu. (biele srdce na čiernom pozadí).

## Deklarácia použitia generatívnej AI
- **Použil som generatívnu AI:** áno.
- **Nástroje:** Figma Make, Claude.
- **Na čo:** Figma Make vygeneroval prototyp a React kód podľa môjho papierového prototypu, scenárov a mojich promptov so zmenami po testovaní. Claude som použil na štruktúrovanie poznámok a kontrolu textov a chýb.
- **Čo som zmenil alebo odmietol:** Figma Make vytvoril aplikáciu v pevnom rámci telefónu. Odmietol som to, lebo aplikácia má byť responzívna, a nechal som ju prerobiť na rozloženie pre mobil, tablet aj počítač.
