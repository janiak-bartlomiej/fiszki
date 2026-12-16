# Fiszki

Aplikacja mobilna do nauki angielskich słówek metodą powtórek rozłożonych w czasie. Projekt zaliczeniowy z przedmiotu *Hybrydowe aplikacje mobilne*.

**Dla kogo:** dla uczniów i dorosłych, którzy chcą uczyć się słówek po kilka minut dziennie, oraz dla lektorów, którzy przygotowują słownictwo na zajęcia.

**Co potrafi:**

- talie i fiszki: dodawanie, edycja, usuwanie, wyszukiwanie,
- nauka w systemie Leitnera: im lepiej znasz słowo, tym rzadziej wraca (po 1, 2, 4, 8 i 16 dniach),
- zdjęcie na fiszce, z aparatu lub galerii,
- codzienne przypomnienie o wybranej godzinie,
- wymowa i przykładowe zdanie pobierane ze słownika internetowego,
- udostępnianie talii innym aplikacjom,
- postępy: seria dni, skuteczność, wykresy,
- tryb jasny i ciemny.

Dane zostają w telefonie. Internet jest potrzebny tylko do słownika.

## Zrzuty ekranu

| Talie | Talia | Formularz |
|---|---|---|
| ![Lista talii](docs/talie.png) | ![Fiszki w talii](docs/talia.png) | ![Formularz fiszki](docs/formularz.png) |

| Nauka | Postępy | Tryb ciemny |
|---|---|---|
| ![Nauka](docs/nauka.png) | ![Postępy](docs/postepy.png) | ![Tryb ciemny](docs/ciemny.png) |

## Technologia

**Ionic 9 + React 19 + Capacitor 8**, język TypeScript, narzędzie budujące Vite.

Ionic daje gotowe komponenty wyglądające i działające jak w aplikacji mobilnej, a Capacitor udostępnia funkcje telefonu z poziomu JavaScriptu. Dzięki temu całość powstaje w technologiach webowych i większość pracy można sprawdzać w przeglądarce, bez emulatora. React ułatwia podział interfejsu na małe komponenty i ma dużo materiałów. Fiszki nie wymagają wydajnej grafiki, więc rozwiązanie w pełni natywne nie dałoby tu zauważalnej korzyści.

## Uruchomienie

**Wymagania:** Node.js 22 lub nowszy. Do wersji na Androida także aktualne Android Studio z Android SDK 36.

```bash
npm install
npm run dev        # wersja deweloperska: http://localhost:5173
npm test           # testy
```

Plik `.env` nie jest potrzebny. Aby zmienić adres słownika, skopiuj `.env.example` jako `.env`.

### Android

```bash
npm run android:sync   # buduje część webową i kopiuje ją do projektu Android
npm run android:open   # otwiera projekt w Android Studio
```

W Android Studio wybierz telefon (z włączonym debugowaniem USB) lub emulator i kliknij **Run**. Plik APK można zbudować w terminalu:

```bash
cd android
./gradlew assembleDebug      # Windows: .\gradlew.bat assembleDebug
# wynik: android/app/build/outputs/apk/debug/app-debug.apk
```

APK buduje też GitHub Actions po każdym wysłaniu kodu na gałąź `main` (zakładka **Actions**). Wysłanie tagu, np. `v1.0.0`, publikuje plik w sekcji **Releases**.

## Wymagania → realizacja

| Wymaganie | Gdzie | Jak |
|---|---|---|
| Interfejs i nawigacja (min. 4 ekrany) | `src/App.tsx`, `src/pages/` | 6 ekranów; 3 zakładki i stos ekranów w talii |
| Formularz z walidacją | `src/pages/CardFormPage.tsx`, `src/components/DeckFormModal.tsx`, `src/services/validation.ts` | pola wymagane, limity długości, duplikaty; komunikat przy polu |
| Pełny CRUD | `src/services/database.ts`, `src/pages/DecksPage.tsx`, `src/pages/DeckPage.tsx`, `src/pages/CardFormPage.tsx` | dla talii i dla fiszek |
| Trwałość danych | `src/services/database.ts`, `src/services/settings.ts` | IndexedDB (talie, fiszki, historia), Preferences (ustawienia) |
| REST API | `src/services/dictionary.ts` | [Free Dictionary API](https://dictionaryapi.dev/), bez klucza |
| Funkcja natywna: aparat i galeria | `src/services/camera.ts`, `src/components/PhotoField.tsx` | `@capacitor/camera` |
| Funkcja natywna: powiadomienia lokalne | `src/services/reminders.ts`, `src/pages/SettingsPage.tsx` | `@capacitor/local-notifications` |
| Funkcja natywna: udostępnianie | `src/services/shareDeck.ts` | `@capacitor/share` |
| Funkcja natywna: wibracje | `src/services/haptics.ts` | `@capacitor/haptics` |
| Obsługa braku uprawnień | `src/services/camera.ts`, `src/services/reminders.ts` | komunikat i alternatywa; aplikacja działa dalej |
| Build na Androida | `android/`, `.github/workflows/android.yml` | APK |
| Brak sieci i błędy API | `src/services/dictionary.ts` | osobne komunikaty, limit 8 sekund |
| Puste listy, ładowanie, błędy odczytu | `src/components/Status.tsx`, `src/hooks/useLoad.ts` | wspólne komponenty ekranów |
| Brak sekretów w repozytorium | `.gitignore`, `.env.example` | aplikacja nie używa kluczy |

**Elementy dodatkowe:** testy (`tests/`), tryb ciemny (`src/theme.css`, `src/services/settings.ts`), wykresy (`src/components/Charts.tsx`), publikacja APK w Releases (`.github/workflows/android.yml`).

## Struktura

```
src/
  pages/        ekrany
  components/   elementy interfejsu używane na ekranach
  hooks/        wczytywanie danych, komunikaty
  services/     logika i dostęp do danych, bez interfejsu
  types.ts      typy danych
tests/          testy logiki i bazy danych
android/        projekt natywny utworzony przez Capacitor
```

## Testy na emulatorze

Aplikację z pliku APK uruchomiłem na emulatorze Pixel 8 (Android 17) w Android Studio.

| Nauka | Aparat | Powiadomienie |
| ![Nauka](docs/emulator-nauka.png) | ![Aparat](docs/emulator-aparat.png) | ![Powiadomienie](docs/emulator-powiadomienie.png) |

## Napotkane problemy

- **Odświeżanie listy po powrocie z formularza.** Ionic nie usuwa poprzedniego ekranu, więc `useEffect` nie uruchamia się drugi raz. Dane wczytuje hook `useLoad`, oparty na zdarzeniu `useIonViewWillEnter`.
- **Niezgodne wersje Capacitora.** Narzędzie wiersza poleceń w wersji 9 wymaga Node.js 24, więc na Node.js 22 npm zainstalował je w wersji 8, a resztę bibliotek w 9. Wszystkie pakiety Capacitora mają teraz wersję 8.
- **Pomieszana kolejność fiszek.** Fiszki z przykładowej talii powstawały w tej samej milisekundzie i miały identyczny czas utworzenia. Każda dostaje teraz czas późniejszy od poprzedniej, co sprawdza test.
- **Odmowa dostępu do aparatu.** Po pierwszej odmowie Android zwraca stan `prompt-with-rationale`, a nie `denied`. Aplikacja sprawdza więc, czy zgoda jest udzielona, a nie czy jej odmówiono.
- **Dodatkowa zgoda na dokładne alarmy.** Wtyczka powiadomień domyślnie otwiera w nowszych wersjach Androida ekran ustawień alarmów. Przypomnienie o nauce nie musi być co do minuty, więc korzysta z alarmu niedokładnego (`isExactNotification: false`). 
