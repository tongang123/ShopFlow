#!/usr/bin/env bash
set -e

PORT="${PORT:-10000}"

# Bind Apache to Render's dynamic PORT
echo "Listen ${PORT}" > /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:[0-9]*>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Ensure public storage symlink and writable permissions
php artisan storage:link --force || true
chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

# Run database migrations
php artisan migrate --force

# Optionally seed idempotent demo data (admin, customer, categories, products, sample orders)
if [ "${SEED_DEMO_DATA:-false}" = "true" ]; then
    php artisan db:seed --force
fi

# Cache Laravel config, routes, and views for production performance
php artisan config:cache
php artisan route:cache
php artisan view:cache

exec apache2-foreground
