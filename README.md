# Лекало

Расчёт выкроек для гимнастических купальников, комбинезонов и лосин по меркам.

- Страница: GitHub Pages, вход по почте и паролю (Firebase Auth).
- Данные (Firestore): `users/{uid}/orgs` учреждения, `users/{uid}/people` люди (orgId), `users/{uid}/records` замеры (orgId, personId), `users/{uid}/settings/main` изделия и формулы, `shares/{id}` ссылки «только просмотр».
- Правила доступа: `firestore.rules`.
- `firebase.js` собран esbuild из npm firebase 13.5.1.
