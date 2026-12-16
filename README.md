# ⛽ Tracker paliwa

Prosta aplikacja do śledzenia własnych przejazdów i paliwa, w stylu iOS. Czysty HTML + CSS + JS, dane zapisywane w `localStorage` przeglądarki.

- Trasy (licznik start/koniec, kategoria, opis), km liczone automatycznie
- Kategorie: Zakupy, Jula, Vibing, Wyjazdy, Inne – można dodawać, zmieniać nazwy i usuwać
- Spalone litry = km × spalanie (domyślnie 6,5 l/100 km), koszt = litry × średnia cena z tankowań
- Tankowania z przełącznikiem „na fakturę firmową” i miniaturą zdjęcia paragonu
- Podsumowanie miesiąca wg kategorii + eksport do CSV (średnik + przecinek dziesiętny, pod polski Excel)
- Kopia zapasowa JSON (zapis/wczytanie)

## ⚠️ Ważne
Dane są **tylko na tym urządzeniu, w tej przeglądarce**. iPhone i iPad nie widzą nawzajem swoich danych.
Safari potrafi wyczyścić dane stron nieużywanych przez 7 dni, więc **dodaj apkę do ekranu głównego**
(Udostępnij → „Do ekranu początkowego”) i rób regularnie kopię w Ustawieniach.

## GitHub Pages
Settings → Pages → Source: „Deploy from a branch” → Branch: `main`, folder `/ (root)` → Save.
Po 1–2 minutach apka działa pod adresem `https://<twoj-login>.github.io/<nazwa-repo>/`.
