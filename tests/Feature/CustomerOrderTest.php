<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CustomerOrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_only_sees_own_orders_and_gets_403_on_others(): void
    {
        $owner = User::factory()->customer()->create();
        $other = User::factory()->customer()->create();

        $ownerOrder = Order::factory()->for($owner)->create(['status' => OrderStatus::Pending]);
        $otherOrder = Order::factory()->for($other)->create(['status' => OrderStatus::Pending]);

        $this->actingAs($owner)
            ->get('/orders')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Orders/Index')
                ->has('orders.data', 1)
                ->where('orders.data.0.id', $ownerOrder->id)
            );

        $this->actingAs($owner)
            ->get("/orders/{$otherOrder->id}")
            ->assertForbidden();

        $this->actingAs($owner)
            ->patch("/orders/{$otherOrder->id}/cancel")
            ->assertForbidden();
    }

    public function test_customer_can_cancel_pending_order_and_stock_is_restored(): void
    {
        $customer = User::factory()->customer()->create();
        $product = Product::factory()->create(['stock' => 5]);
        $order = Order::factory()->for($customer)->create(['status' => OrderStatus::Pending]);

        OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'unit_price_cents' => $product->price_cents,
            'quantity' => 3,
            'line_total_cents' => $product->price_cents * 3,
        ]);

        $this->actingAs($customer)
            ->patch("/orders/{$order->id}/cancel")
            ->assertRedirect();

        $this->assertSame(OrderStatus::Cancelled, $order->fresh()->status);
        $this->assertSame(8, $product->fresh()->stock);
    }

    public function test_customer_cannot_cancel_processing_shipped_delivered_or_already_cancelled_order(): void
    {
        $customer = User::factory()->customer()->create();
        $product = Product::factory()->create(['stock' => 5]);

        foreach ([OrderStatus::Processing, OrderStatus::Shipped, OrderStatus::Delivered, OrderStatus::Cancelled] as $status) {
            $order = Order::factory()->for($customer)->create(['status' => $status]);
            OrderItem::create([
                'order_id' => $order->id,
                'product_id' => $product->id,
                'product_name' => $product->name,
                'unit_price_cents' => $product->price_cents,
                'quantity' => 2,
                'line_total_cents' => $product->price_cents * 2,
            ]);

            $this->actingAs($customer)
                ->patch("/orders/{$order->id}/cancel")
                ->assertSessionHasErrors('order');

            $this->assertSame($status, $order->fresh()->status);
            $this->assertSame(5, $product->fresh()->stock);
        }
    }
}
