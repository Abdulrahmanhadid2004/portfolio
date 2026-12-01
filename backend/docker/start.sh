#!/bin/sh
# Container entrypoint: prepare Laravel, update the database, then start Apache.
set -e
cd /var/www/html

# Hosts like Render can generate a random base64 key; Laravel expects a "base64:" prefix.
if [ -z "$APP_KEY" ] && [ -z "$DB_URL" ]; then   # (bootstrap derives APP_KEY from DB_URL when unset)
  echo "Set APP_KEY or DB_URL" >&2
  exit 1
fi
case "$APP_KEY" in
  base64:*|"") ;;
  *) export APP_KEY="base64:$APP_KEY" ;;
esac

# Listen on the port the host gives us (Render sets PORT; Hugging Face uses 8080).
PORT="${PORT:-8080}"
sed -ri "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# A DB_URL (e.g. from Neon) means PostgreSQL; otherwise fall back to a local SQLite file.
if [ -n "$DB_URL" ] && [ -z "$DB_CONNECTION" ]; then
  export DB_CONNECTION=pgsql
fi
if [ "${DB_CONNECTION:-sqlite}" = "sqlite" ]; then
  touch database/database.sqlite
fi

php artisan app:deploy       # migrate + seed (+ admin sync when ADMIN_FORCE_SYNC=true)
php artisan view:cache >/dev/null 2>&1 || true

# When started as root (Render, plain Docker), let Apache's www-data user write Laravel's files.
if [ "$(id -u)" = "0" ]; then
  chown -R www-data:www-data storage bootstrap/cache database
fi

exec apache2-foreground
