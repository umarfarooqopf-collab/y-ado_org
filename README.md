# YADO website

Website and admin dashboard of the Youth Awareness and Development Organization, [y-ado.org](https://y-ado.org).

- `src/` React website. `src/admin/` is the admin dashboard.
- `backend/` PHP API and MySQL. `backend/page.php` serves every page with its title, description and content.
- `src/data/defaults.json` first content of the website. It is copied into the database once; after that, edit content at `/admin`.
- `public/.htaccess` routing for Apache / LiteSpeed.

## Build

```sh
npm install
npm run build
```

`dist/` then holds the complete site, including `dist/backend/`.

## Put it online (Hostinger)

1. In hPanel, back up `public_html` and export the database in phpMyAdmin.
2. Copy `backend/config.example.php` to `backend/config.php` and fill in the database details. This file is private and is not in Git.
3. Run `npm run build` and upload everything inside `dist/` to `public_html`, hidden `.htaccess` files included.
   Do not delete `public_html/backend/uploads`: it holds volunteer CVs, photos and receipts.
4. Open the website once. The database upgrades itself: it adds tables and columns and keeps all existing rows.
5. Log in at `/admin` and change the password.

The first admin of a new, empty database is added in phpMyAdmin: insert a row in the `admin` table with an email and a password. The password is encrypted at the first login.

## Work locally

Needs PHP 8 and MySQL. Create `backend/config.php`, then:

```sh
php -S localhost:8000   # in this folder
npm run dev             # http://localhost:8080
```
