<?php

namespace Database\Seeders;

use App\Enums\OrderStatus;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrNew(['email' => 'admin@example.com']);
        $admin->forceFill([
            'name' => 'Store Admin',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'email_verified_at' => now(),
        ])->save();

        $customer = User::firstOrNew(['email' => 'customer@example.com']);
        $customer->forceFill([
            'name' => 'Demo Customer',
            'password' => Hash::make('password'),
            'role' => 'customer',
            'email_verified_at' => now(),
        ])->save();

        $categoriesData = [
            ['name' => 'Electronics', 'slug' => 'electronics', 'description' => 'Everyday gadgets, audio gear, and developer peripherals.'],
            ['name' => 'Apparel', 'slug' => 'apparel', 'description' => 'Minimalist everyday clothing built for comfort.'],
            ['name' => 'Home & Desk', 'slug' => 'home-desk', 'description' => 'Thoughtful workspace upgrades and home essentials.'],
            ['name' => 'Accessories', 'slug' => 'accessories', 'description' => 'Bags, bottles, and daily carry accessories.'],
        ];

        $categories = [];
        foreach ($categoriesData as $cat) {
            $categories[$cat['slug']] = Category::updateOrCreate(
                ['slug' => $cat['slug']],
                $cat
            );
        }

        $productsData = [
            ['category' => 'electronics', 'name' => 'Mechanical Keyboard 75%', 'slug' => 'mechanical-keyboard-75', 'description' => 'Compact hot-swappable mechanical keyboard with tactile switches and aluminum frame.', 'price_cents' => 11900, 'stock' => 18, 'is_active' => true],
            ['category' => 'electronics', 'name' => 'Wireless Noise-Cancelling Headphones', 'slug' => 'wireless-anc-headphones', 'description' => 'Over-ear wireless headphones with 35-hour battery life and clear call microphones.', 'price_cents' => 18900, 'stock' => 12, 'is_active' => true],
            ['category' => 'electronics', 'name' => 'USB-C 8-in-1 Hub', 'slug' => 'usb-c-8-in-1-hub', 'description' => 'Aluminum USB-C hub with 4K HDMI, 100W PD pass-through, SD reader, and Ethernet.', 'price_cents' => 4900, 'stock' => 25, 'is_active' => true],
            ['category' => 'electronics', 'name' => 'Ergonomic Vertical Mouse', 'slug' => 'ergonomic-vertical-mouse', 'description' => 'Wireless rechargeable vertical mouse engineered to reduce wrist strain.', 'price_cents' => 5900, 'stock' => 3, 'is_active' => true],
            ['category' => 'apparel', 'name' => 'Heavyweight Cotton Hoodie', 'slug' => 'heavyweight-cotton-hoodie', 'description' => '420gsm brushed French terry pullover hoodie in relaxed fit.', 'price_cents' => 6800, 'stock' => 22, 'is_active' => true],
            ['category' => 'apparel', 'name' => 'Everyday Merino T-Shirt', 'slug' => 'everyday-merino-t-shirt', 'description' => 'Breathable merino wool blend tee that resists odor all day.', 'price_cents' => 4500, 'stock' => 30, 'is_active' => true],
            ['category' => 'apparel', 'name' => 'Canvas Chore Jacket', 'slug' => 'canvas-chore-jacket', 'description' => 'Durable cotton canvas jacket with four utility pockets.', 'price_cents' => 9800, 'stock' => 0, 'is_active' => true],
            ['category' => 'home-desk', 'name' => 'Walnut Monitor Stand', 'slug' => 'walnut-monitor-stand', 'description' => 'Solid walnut desk shelf with under-shelf storage for notebooks and keyboards.', 'price_cents' => 8400, 'stock' => 9, 'is_active' => true],
            ['category' => 'home-desk', 'name' => 'LED Architect Desk Lamp', 'slug' => 'led-architect-desk-lamp', 'description' => 'Adjustable clamp desk lamp with warm-to-cool color temperature presets.', 'price_cents' => 6200, 'stock' => 15, 'is_active' => true],
            ['category' => 'home-desk', 'name' => 'Felt Desk Mat Large', 'slug' => 'felt-desk-mat-large', 'description' => 'Soft merino-felt desk pad that protects your desk and organizes peripherals.', 'price_cents' => 3400, 'stock' => 40, 'is_active' => true],
            ['category' => 'accessories', 'name' => 'Commuter Laptop Backpack 22L', 'slug' => 'commuter-laptop-backpack-22l', 'description' => 'Weather-resistant backpack with padded 16-inch laptop sleeve and quick-access pocket.', 'price_cents' => 11200, 'stock' => 14, 'is_active' => true],
            ['category' => 'accessories', 'name' => 'Insulated Stainless Bottle 750ml', 'slug' => 'insulated-stainless-bottle-750ml', 'description' => 'Double-wall vacuum insulated bottle that keeps drinks cold for 24 hours.', 'price_cents' => 2900, 'stock' => 4, 'is_active' => true],
            ['category' => 'accessories', 'name' => 'Leather Cable Organizer Pouch', 'slug' => 'leather-cable-organizer-pouch', 'description' => 'Compact zippered travel pouch for chargers, adapters, and earbuds.', 'price_cents' => 3800, 'stock' => 19, 'is_active' => true],
        ];

        $products = [];
        foreach ($productsData as $item) {
            $categoryId = $categories[$item['category']]->id;
            $products[$item['slug']] = Product::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'category_id' => $categoryId,
                    'name' => $item['name'],
                    'description' => $item['description'],
                    'price_cents' => $item['price_cents'],
                    'stock' => $item['stock'],
                    'is_active' => $item['is_active'],
                ]
            );
        }

        if (Order::count() === 0) {
            $keyboard = $products['mechanical-keyboard-75'];
            $deskMat = $products['felt-desk-mat-large'];
            $bottle = $products['insulated-stainless-bottle-750ml'];

            $deliveredOrder = Order::create([
                'order_number' => 'ORD-20261201-DEMO01',
                'user_id' => $customer->id,
                'status' => OrderStatus::Delivered,
                'total_cents' => $keyboard->price_cents + $deskMat->price_cents,
                'payment_method' => 'cod',
                'shipping_name' => $customer->name,
                'shipping_phone' => '555-0101',
                'shipping_address' => '123 Learning Lane, Suite 4, Portland, OR 97205',
                'notes' => 'Leave at front porch.',
            ]);

            OrderItem::create([
                'order_id' => $deliveredOrder->id,
                'product_id' => $keyboard->id,
                'product_name' => $keyboard->name,
                'unit_price_cents' => $keyboard->price_cents,
                'quantity' => 1,
                'line_total_cents' => $keyboard->price_cents,
            ]);

            OrderItem::create([
                'order_id' => $deliveredOrder->id,
                'product_id' => $deskMat->id,
                'product_name' => $deskMat->name,
                'unit_price_cents' => $deskMat->price_cents,
                'quantity' => 1,
                'line_total_cents' => $deskMat->price_cents,
            ]);

            $pendingOrder = Order::create([
                'order_number' => 'ORD-20261220-DEMO02',
                'user_id' => $customer->id,
                'status' => OrderStatus::Pending,
                'total_cents' => $bottle->price_cents * 2,
                'payment_method' => 'cod',
                'shipping_name' => $customer->name,
                'shipping_phone' => '555-0101',
                'shipping_address' => '123 Learning Lane, Suite 4, Portland, OR 97205',
                'notes' => null,
            ]);

            OrderItem::create([
                'order_id' => $pendingOrder->id,
                'product_id' => $bottle->id,
                'product_name' => $bottle->name,
                'unit_price_cents' => $bottle->price_cents,
                'quantity' => 2,
                'line_total_cents' => $bottle->price_cents * 2,
            ]);
        }
    }
}
