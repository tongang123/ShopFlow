<?php

namespace Tests\Feature;

use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_adding_to_cart_is_redirected_to_login(): void
    {
        $product = Product::factory()->create(['stock' => 5]);

        $this->post('/cart/items', [
            'product_id' => $product->id,
            'quantity' => 1,
        ])->assertRedirect('/login');
    }

    public function test_customer_can_add_merge_update_and_remove_cart_items(): void
    {
        $customer = User::factory()->customer()->create();
        $product = Product::factory()->create(['stock' => 5, 'price_cents' => 2500]);

        $this->actingAs($customer)
            ->post('/cart/items', ['product_id' => $product->id, 'quantity' => 2])
            ->assertRedirect();

        $this->actingAs($customer)
            ->post('/cart/items', ['product_id' => $product->id, 'quantity' => 1])
            ->assertRedirect();

        $cartItem = CartItem::where('user_id', $customer->id)->where('product_id', $product->id)->firstOrFail();
        $this->assertSame(3, $cartItem->quantity);

        $this->actingAs($customer)
            ->get('/cart')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Cart')
                ->where('cartCount', 3)
                ->where('total_cents', 7500)
                ->where('has_issues', false)
                ->has('items', 1)
            );

        $this->actingAs($customer)
            ->patch("/cart/items/{$cartItem->id}", ['quantity' => 4])
            ->assertRedirect();

        $this->assertSame(4, $cartItem->fresh()->quantity);

        $this->actingAs($customer)
            ->delete("/cart/items/{$cartItem->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('cart_items', ['id' => $cartItem->id]);
    }

    public function test_cannot_add_inactive_product_or_exceed_available_stock(): void
    {
        $customer = User::factory()->customer()->create();
        $inactive = Product::factory()->inactive()->create(['stock' => 10]);
        $limited = Product::factory()->create(['stock' => 3]);

        $this->actingAs($customer)
            ->post('/cart/items', ['product_id' => $inactive->id, 'quantity' => 1])
            ->assertSessionHasErrors('product_id');

        $this->actingAs($customer)
            ->post('/cart/items', ['product_id' => $limited->id, 'quantity' => 2])
            ->assertRedirect();

        $this->actingAs($customer)
            ->post('/cart/items', ['product_id' => $limited->id, 'quantity' => 2])
            ->assertSessionHasErrors('quantity');

        $this->assertSame(2, CartItem::where('user_id', $customer->id)->where('product_id', $limited->id)->value('quantity'));
    }

    public function test_customer_cannot_update_or_delete_another_customers_cart_item(): void
    {
        $owner = User::factory()->customer()->create();
        $other = User::factory()->customer()->create();
        $product = Product::factory()->create(['stock' => 10]);

        $item = CartItem::create([
            'user_id' => $owner->id,
            'product_id' => $product->id,
            'quantity' => 1,
        ]);

        $this->actingAs($other)
            ->patch("/cart/items/{$item->id}", ['quantity' => 3])
            ->assertForbidden();

        $this->actingAs($other)
            ->delete("/cart/items/{$item->id}")
            ->assertForbidden();

        $this->assertSame(1, $item->fresh()->quantity);
    }

    public function test_out_of_stock_active_product_is_flagged_unavailable_without_contradictory_exceeds_stock(): void
    {
        $customer = User::factory()->customer()->create();
        $product = Product::factory()->create(['stock' => 2, 'is_active' => true]);

        CartItem::create([
            'user_id' => $customer->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        $product->update(['stock' => 0]);

        $this->actingAs($customer)
            ->get('/cart')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Cart')
                ->where('has_issues', true)
                ->where('items.0.is_unavailable', true)
                ->where('items.0.exceeds_stock', false)
            );
    }
}
