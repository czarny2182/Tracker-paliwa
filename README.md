# ⛽ Tracker paliwa

Prosta aplikacja do rozliczania paliwa dla handlowca. Czysty HTML + CSS + JS, dane zapisywane w `localStorage` przeglądarki.

- Trasy (licznik start/koniec, służbowa/prywatna, opis), km liczone automatycznie
- Litry należne: km służbowe × norma (domyślnie 6,5 l/100 km, zmienisz ją w Ustawieniach)
- Tankowania z checkboxem „na fakturę firmową” i miniaturą zdjęcia paragonu
- Podsumowanie miesiąca + eksport do CSV (średnik + przecinek dziesiętny, otwiera się poprawnie w polskim Excelu)
- Kopia zapasowa JSON (zapis/wczytanie)

## ⚠️ Ważne
Dane są **tylko na tym urządzeniu, w tej przeglądarce**. iPhone i iPad nie widzą nawzajem swoich danych.
Safari potrafi wyczyścić dane stron nieużywanych przez 7 dni, więc **dodaj apkę do ekranu głównego**
(Udostępnij → „Do ekranu początkowego”) i rób regularnie kopię w Ustawieniach.

## GitHub Pages
Settings → Pages → Source: „Deploy from a branch” → Branch: `main`, folder `/ (root)` → Save.
Po 1–2 minutach apka działa pod adresem `https://<twoj-login>.github.io/<nazwa-repo>/`.
