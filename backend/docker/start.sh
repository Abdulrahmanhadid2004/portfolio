#!/bin/sh
# Container entrypoint: prepare Laravel, update the database, then start Apache.
set -e
cd /var/www/html

# Hosts like Render can generate a random base64 key; Laravel expects a "base64:" prefix.
if [ -z "$APP_KEY" ]; then
  echo "APP_KEY is not set" >&2
  exit 1
fi
case "$APP_KEY" in
  base64:*) ;;
  *) export APP_KEY="base64:$APP_KEY" ;;
esac

# Listen on the port the host gives us (Render sets PORT).
PORT="${PORT:-8080}"
sed -ri "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Local SQLite fallback when no external database is configured.
if [ "${DB_CONNECTION:-sqlite}" = "sqlite" ]; then
  touch database/database.sqlite
  chown www-data:www-data database/database.sqlite
fi

php artisan migrate --force
php artisan db:seed --force      # creates the admin (from ADMIN_EMAIL / ADMIN_PASSWORD) + starter content only if missing

# Free hosts restart the container whenever it wakes up, so the login is NOT reset on every start
# (that would undo a password changed from the dashboard). Set ADMIN_FORCE_SYNC=true for one deploy
# to apply new ADMIN_EMAIL / ADMIN_PASSWORD values, then set it back to false.
if [ "${ADMIN_FORCE_SYNC:-false}" = "true" ]; then
  php artisan admin:sync
fi
php artisan view:cache >/dev/null 2>&1 || true
chown -R www-data:www-data storage bootstrap/cache

exec apache2-foreground
