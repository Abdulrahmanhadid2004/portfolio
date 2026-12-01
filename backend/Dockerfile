# Laravel API image for any Docker host (Hugging Face Spaces, Render, Koyeb, a VPS…).
# Build context: this folder (backend/). Works whether the container runs as root or as a
# normal user (Hugging Face runs Spaces as user 1000).

# ---- 1. PHP dependencies ----
FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --no-interaction --prefer-dist --ignore-platform-reqs
COPY . .
RUN composer dump-autoload --no-dev --optimize --no-interaction

# ---- 2. Runtime: Apache + PHP 8.4 ----
FROM php:8.4-apache-bookworm

RUN apt-get update \
 && apt-get install -y --no-install-recommends libpq-dev libicu-dev libzip-dev libsqlite3-dev \
 && docker-php-ext-install pdo_pgsql pdo_sqlite intl zip opcache \
 && rm -rf /var/lib/apt/lists/*

# Serve public/, allow Laravel's .htaccess rewrites
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
 && sed -ri 's!AllowOverride None!AllowOverride All!g' /etc/apache2/apache2.conf \
 && a2enmod rewrite headers \
 && printf 'upload_max_filesize=12M\npost_max_size=14M\nmemory_limit=256M\nexpose_php=Off\n' > /usr/local/etc/php/conf.d/app.ini \
 && printf 'opcache.enable=1\nopcache.validate_timestamps=0\n' > /usr/local/etc/php/conf.d/opcache-app.ini

# Listen on 8080 (no root needed); start.sh can still switch to $PORT.
RUN sed -ri 's/^Listen 80$/Listen 8080/' /etc/apache2/ports.conf \
 && sed -ri 's/<VirtualHost \*:80>/<VirtualHost *:8080>/' /etc/apache2/sites-available/000-default.conf

# Production defaults (override with the host's environment variables)
ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    SESSION_DRIVER=database \
    SESSION_SECURE_COOKIE=true \
    CACHE_STORE=database

WORKDIR /var/www/html
COPY --from=vendor /app /var/www/html
RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
 && chmod +x docker/start.sh \
 && chmod -R a+rwX storage bootstrap/cache database /var/run/apache2 /var/lock/apache2 /var/log/apache2 \
 && chmod a+w /etc/apache2/ports.conf /etc/apache2/sites-available/000-default.conf

EXPOSE 8080
CMD ["docker/start.sh"]
