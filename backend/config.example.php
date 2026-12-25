<?php
// ============================================================
//  YADO – private settings (example without real passwords)
//
//  On Hostinger: name the copy  config.php  and put it in the
//  folder  yado-private , which stands NEXT TO public_html:
//
//    domains/y-ado.org/public_html/            the website
//    domains/y-ado.org/yado-private/config.php this file
//    domains/y-ado.org/yado-private/uploads/   CVs, photos, receipts
//
//  Fill in the details from hPanel → Databases.
//  config.php is never committed to GitHub.
// ============================================================
return [
    'db_host' => 'localhost',
    'db_name' => 'your_database_name',
    'db_user' => 'your_database_user',
    'db_pass' => 'your_database_password',
];
