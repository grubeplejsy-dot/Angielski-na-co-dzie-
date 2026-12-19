# Angielski na co dzień

Aplikacja na telefon (Android i iOS) do nauki angielskiego dla wszystkich poziomów: od dzieci po dorosłych, którzy chcą swobodniej rozmawiać. Nacisk na popularne zwroty, a nie na gramatykę.

## Co potrafi

- **Rozmowa z lektorem.** Lektor mówi po polsku „Jak powiesz po angielsku…”, a Ty odpowiadasz głosem albo wpisujesz. Gdy odpowiedź jest zła, dostajesz podpowiedź i drugą szansę. Potem lektor pokazuje i czyta poprawną wersję, dodaje skojarzenie do zapamiętania i prosi, żeby powtórzyć. Zwroty, z którymi masz kłopot, wracają jeszcze w tej samej rozmowie i w kolejnych dniach.
- **Napisy.** Wszystko, co lektor mówi, widać na ekranie, a bieżące słowo jest podświetlone.
- **Trzy poziomy:** Dla dzieci (z obrazkami), Początkujący, Średni.
- **Fiszki** z powtórkami w odstępach (słówka, które umiesz, wracają coraz rzadziej).
- **Quiz** z czterema odpowiedziami.
- **Pisownia:** układanie słowa z liter (dla dzieci) albo wpisywanie.
- **Postępy:** dzienny cel, seria dni, punkty. Zapisują się w telefonie.

Treści: `src/data/words.ts` (słówka) i `src/data/phrases.ts` (zwroty do rozmowy z podpowiedziami).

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
