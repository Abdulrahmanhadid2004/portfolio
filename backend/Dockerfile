# Laravel API image for Render (or any Docker host).
# Build context: this folder (backend/).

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

WORKDIR /var/www/html
COPY --from=vendor /app /var/www/html
RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
 && chown -R www-data:www-data storage bootstrap/cache database \
 && chmod +x docker/start.sh

EXPOSE 8080
CMD ["docker/start.sh"]
