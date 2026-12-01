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

# Listen on the port the host gives us (Render sets PORT).
PORT="${PORT:-8080}"
sed -ri "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Local SQLite fallback when no external database is configured.
if [ "${DB_CONNECTION:-sqlite}" = "sqlite" ]; then
  touch database/database.sqlite
  chown www-data:www-data database/database.sqlite
fi

php artisan app:deploy       # migrate + seed (+ admin sync when ADMIN_FORCE_SYNC=true)

php artisan view:cache >/dev/null 2>&1 || true
chown -R www-data:www-data storage bootstrap/cache

exec apache2-foreground
