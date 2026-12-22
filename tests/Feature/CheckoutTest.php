<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_checkout_page_redirects_to_cart_when_cart_is_empty(): void
    {
        $customer = User::factory()->customer()->create();

        $this->actingAs($customer)
            ->get('/checkout')
            ->assertRedirect('/cart');
    }

    public function test_customer_completes_cod_checkout_decrements_stock_and_clears_cart(): void
    {
        $customer = User::factory()->customer()->create(['name' => 'Jane Buyer']);
        $product = Product::factory()->create([
            'name' => 'Desk Lamp',
            'price_cents' => 4500,
            'stock' => 10,
        ]);

        CartItem::create([
            'user_id' => $customer->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        $response = $this->actingAs($customer)->post('/checkout', [
            'shipping_name' => 'Jane Buyer',
            'shipping_phone' => '555-0199',
            'shipping_address' => '742 Evergreen Terrace',
            'notes' => 'Ring doorbell',
        ]);

        $order = Order::firstOrFail();
        $response->assertRedirect("/orders/{$order->id}");

        $this->assertSame($customer->id, $order->user_id);
        $this->assertSame(OrderStatus::Pending, $order->status);
        $this->assertSame('cod', $order->payment_method);
        $this->assertSame(9000, $order->total_cents);

        $this->assertDatabaseHas('order_items', [
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => 'Desk Lamp',
            'unit_price_cents' => 4500,
            'quantity' => 2,
            'line_total_cents' => 9000,
        ]);

        $this->assertSame(8, $product->fresh()->stock);
        $this->assertSame(0, $customer->cartItems()->count());
    }

    public function test_checkout_uses_current_database_price_and_ignores_client_price(): void
    {
        $customer = User::factory()->customer()->create();
        $product = Product::factory()->create([
            'price_cents' => 1000,
            'stock' => 5,
        ]);

        CartItem::create([
            'user_id' => $customer->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        // Product price changes after adding to cart
        $product->update(['price_cents' => 2500]);

        $this->actingAs($customer)->post('/checkout', [
            'shipping_name' => 'Buyer',
            'shipping_phone' => '555-0100',
            'shipping_address' => '100 Main St',
            'price_cents' => 1,
            'total_cents' => 1,
        ])->assertRedirect();

        $order = Order::firstOrFail();
        $this->assertSame(5000, $order->total_cents);
        $this->assertSame(2500, $order->items()->firstOrFail()->unit_price_cents);
        $this->assertSame(5000, $order->items()->firstOrFail()->line_total_cents);
    }

    public function test_checkout_rejects_insufficient_stock_or_inactive_product_atomically(): void
    {
        $customer = User::factory()->customer()->create();
        $first = Product::factory()->create(['price_cents' => 2000, 'stock' => 10]);
        $second = Product::factory()->create(['price_cents' => 3000, 'stock' => 5]);

        CartItem::create(['user_id' => $customer->id, 'product_id' => $first->id, 'quantity' => 2]);
        CartItem::create(['user_id' => $customer->id, 'product_id' => $second->id, 'quantity' => 3]);

        // Stock drops before checkout submits
        $second->update(['stock' => 1]);

        $this->actingAs($customer)->post('/checkout', [
            'shipping_name' => 'Buyer',
            'shipping_phone' => '555-0100',
            'shipping_address' => '100 Main St',
        ])->assertSessionHasErrors('cart');

        $this->assertSame(0, Order::count());
        $this->assertSame(10, $first->fresh()->stock);
        $this->assertSame(1, $second->fresh()->stock);

        // Now restore stock but deactivate second product
        $second->update(['stock' => 10, 'is_active' => false]);

        $this->actingAs($customer)->post('/checkout', [
            'shipping_name' => 'Buyer',
            'shipping_phone' => '555-0100',
            'shipping_address' => '100 Main St',
        ])->assertSessionHasErrors('cart');

        $this->assertSame(0, Order::count());
        $this->assertSame(10, $first->fresh()->stock);
    }

    public function test_checkout_aborts_atomically_if_cart_items_were_already_consumed_concurrently(): void
    {
        $customer = User::factory()->customer()->create();
        $product = Product::factory()->create(['price_cents' => 2000, 'stock' => 5]);

        CartItem::create([
            'user_id' => $customer->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        // Simulate a concurrent checkout consuming the cart rows before this transaction deletes them
        Order::creating(function () use ($customer) {
            CartItem::where('user_id', $customer->id)->delete();
        });

        try {
            $this->actingAs($customer)->post('/checkout', [
                'shipping_name' => 'Buyer',
                'shipping_phone' => '555-0100',
                'shipping_address' => '100 Main St',
            ])->assertSessionHasErrors('cart');
        } finally {
            Order::flushEventListeners();
        }

        $this->assertSame(0, Order::count());
        $this->assertSame(5, $product->fresh()->stock);
    }
}
