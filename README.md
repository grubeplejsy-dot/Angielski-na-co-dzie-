# Angielski na co dzień

Aplikacja na telefon (Android i iOS) do nauki angielskiego dla wszystkich poziomów: od dzieci po dorosłych, którzy chcą swobodniej rozmawiać. Nacisk na popularne zwroty, a nie na gramatykę.

## Co potrafi

- **Lekcja dnia (15 minut)**: fiszki, quiz, scenka z życia, pisownia i rozmowa po kolei, z licznikiem czasu.
- **Scenki z życia**: lektor gra kelnera, celnika, lekarza…, a Ty prowadzisz rozmowę (src/data/scenes.ts).
- **Codzienne przypomnienie** o wybranej godzinie z aktualną serią dni (expo-notifications).
- Bez wykładów z gramatyki: zrozumiała odpowiedź w złej formie jest zaliczana, a lektor pokazuje poprawną wersję.
- **Rozmowa po angielsku.** Lektor zadaje pytanie po angielsku, Ty odpowiadasz po angielsku. Gdy utkniesz, tłumaczy pytanie i podpowiada początek odpowiedzi, a potem podsuwa przykładową odpowiedź do powtórzenia. W trybie „bez rąk” aplikacja sama zaczyna słuchać, gdy lektor skończy mówić.
- **Jak to powiedzieć?** Lektor mówi po polsku „Jak powiesz po angielsku…”, a Ty odpowiadasz głosem albo wpisujesz. Gdy odpowiedź jest zła, dostajesz podpowiedź i drugą szansę. Potem lektor pokazuje i czyta poprawną wersję, dodaje skojarzenie do zapamiętania i prosi, żeby powtórzyć. Zwroty, z którymi masz kłopot, wracają jeszcze w tej samej rozmowie i w kolejnych dniach.
- **Napisy.** Wszystko, co lektor mówi, widać na ekranie, a bieżące słowo jest podświetlone.
- **Trzy poziomy:** Dla dzieci (z obrazkami), Początkujący, Średni.
- **Tłumacz rozmów na żywo (Android).** Ty mówisz po polsku, telefon mówi po angielsku; rozmówca odpowiada po angielsku, a Ty słyszysz to po polsku. Tłumaczy w telefonie (Google ML Kit, moduł `modules/ml-translate`), bez opłat, po pobraniu pakietów także offline.
- **Słownik** z ponad 15 tysiącami haseł i wymową, a 6000 najczęstszych słów można się uczyć w zestawach.
- **Fiszki** z powtórkami w odstępach (słówka, które umiesz, wracają coraz rzadziej).
- **Quiz** z czterema odpowiedziami.
- **Pisownia:** układanie słowa z liter (dla dzieci) albo wpisywanie.
- **Postępy:** dzienny cel, seria dni, punkty. Zapisują się w telefonie.

Treści: `src/data/words.ts` (słówka), `src/data/phrases.ts` (zwroty „jak powiesz po angielsku”), `src/data/questions.ts` (pytania po angielsku do rozmowy) i `src/data/dict.json` (słownik).

## Źródła danych

- Słownik angielsko-polski: [FreeDict English-Polish](https://github.com/freedict/fd-dictionaries/tree/master/eng-pol) (T. Piotrowski, Z. Saloni), licencja GNU FDL 1.2 lub nowsza.
- Lista częstości słów: [FrequencyWords](https://github.com/hermitdave/FrequencyWords) (H. Dave, na podstawie napisów OpenSubtitles), licencja MIT / CC-BY-SA 4.0.

## Jak uruchomić na telefonie

Potrzebny jest Node.js na komputerze.

```bash
npm install
npx expo start
```

### Szybko: Expo Go (bez mikrofonu)

1. Zainstaluj **Expo Go** ze sklepu Google Play albo App Store.
2. Uruchom `npx expo start` na komputerze i zeskanuj kod QR telefonem (Android: w Expo Go, iPhone: aparatem).

W Expo Go działa wszystko poza rozpoznawaniem mowy, więc w rozmowie z lektorem odpowiedzi się wpisuje.

### Pełna wersja z mikrofonem (EAS Build)

Rozpoznawanie mowy wymaga zbudowanej aplikacji. Najprościej w chmurze Expo (darmowe konto na expo.dev):

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile preview --platform android   # plik APK do zainstalowania na Androidzie
npx eas-cli@latest build --profile development --platform ios    # iPhone, wymaga konta Apple Developer
```

Po zbudowaniu Expo da link do pobrania aplikacji na telefon.

## Dla programisty

- Expo SDK 58, Expo Router (`src/app/`), TypeScript.
- `npx tsc --noEmit` sprawdza typy.
- Logika powtórek: `src/lib/srs.ts`, sprawdzanie odpowiedzi mówionych: `src/lib/match.ts`.
