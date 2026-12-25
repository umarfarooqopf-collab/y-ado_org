# YADO website

Website and admin dashboard of the Youth Awareness and Development Organization, [y-ado.org](https://y-ado.org).

- `src/` React website. `src/admin/` is the admin dashboard.
- `backend/` PHP API and MySQL. `backend/page.php` serves every page with its title, description and content.
- `src/data/defaults.json` first content of the website. It is copied into the database once; after that, edit content at `/admin`.
- `public/.htaccess` routing for Apache / LiteSpeed.

## How it goes online

1. Push to `main`.
2. GitHub Actions (`.github/workflows/deploy.yml`) builds the website and commits the finished files to the `deploy` branch.
3. Hostinger publishes the `deploy` branch in `public_html`. Never connect `main`, and never edit `deploy` by hand.

A deployment **deletes** everything in `public_html` that is not in the `deploy` branch. Keep nothing private or hand-made there.

## Private data

Passwords and uploads stay outside `public_html` and outside Git, in a folder next to it:

```
domains/y-ado.org/
  public_html/          the website, replaced by every deployment
  yado-private/
    config.php          database login, see backend/config.example.php
    uploads/            CVs, receipts, photos
    logins/             failed login counters, created automatically
```

## Database

Nothing changes the database by itself. If the database is older than the code, the website shows its built-in texts and `/admin` shows an "Update the database" button to a logged-in admin. It only adds tables and columns, and running it again does nothing. Make a backup first.

The first admin of a new, empty database: create the `admin` table from `backend/migrate.php` in phpMyAdmin and insert a row with an email and a password. The password is encrypted at the first login after the update.

## Work locally

Needs PHP 8 and MySQL. Create `backend/config.php`, then:

```sh
php -S localhost:8000   # in this folder
npm run dev             # http://localhost:8080
```

## Photos

Every photo is served as WebP at 400, 800 and 1600 px wide plus its full original width, never enlarged.

- **Uploaded in the admin:** nothing to do. The copies are made at upload (older uploads: at the first visit) and kept in `yado-private/uploads/sizes/`. Originals are never changed.
- **Built into the site (`public/`):** put the better original in `_originals/photos/` under the same path as in `public/` (for example `_originals/photos/media/events/previous/CVE1.jpg`), run `npm run images`, commit and push.
