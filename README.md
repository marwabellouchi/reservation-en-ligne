# Application de Gestion de Réservation en Ligne
Marwa BELLOUCHI et Imane BOUHOU. HTML, CSS, JavaScript, Supabase, Netlify.

## Installation
1. Supabase > SQL Editor : exécuter `database.sql`.
2. Authentication > Sign In / Providers > Email : garder « Confirm email » activé (règle 3).
3. Mettre l'URL du projet et la clé publique (anon) dans `js/supabase.js`.
4. Netlify : importer le dépôt GitHub (aucune commande de build ; publier le dossier qui contient index.html).
5. Supabase > Authentication > URL Configuration : Site URL = lien Netlify.
6. Admin : créer un compte, puis exécuter `update profiles set role='admin' where email='VOTRE_EMAIL';`

En local : `python3 -m http.server`, puis http://localhost:8000.

## Limites
Paiement simulé. Pas d'email de confirmation de réservation, ni de filtre par date.
