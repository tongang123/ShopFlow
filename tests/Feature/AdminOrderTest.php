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

class AdminOrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_filter_orders_by_status_and_search_by_order_number_or_customer(): void
    {
        $admin = User::factory()->admin()->create();
        $alice = User::factory()->customer()->create(['name' => 'Alice Wonderland']);
        $bob = User::factory()->customer()->create(['name' => 'Bob Builder']);

        $match = Order::factory()->for($alice)->create([
            'order_number' => 'ORD-20261222-ALICE1',
            'status' => OrderStatus::Processing,
        ]);
        Order::factory()->for($bob)->create([
            'order_number' => 'ORD-20261222-BOB001',
            'status' => OrderStatus::Processing,
        ]);
        Order::factory()->for($alice)->create([
            'order_number' => 'ORD-20261222-ALICE2',
            'status' => OrderStatus::Delivered,
        ]);

        $this->actingAs($admin)
            ->get('/admin/orders?status=processing&search=Alice')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Orders/Index')
                ->has('orders.data', 1)
                ->where('orders.data.0.id', $match->id)
            );
    }

    public function test_admin_can_advance_order_through_valid_transitions(): void
    {
        $admin = User::factory()->admin()->create();
        $order = Order::factory()->create(['status' => OrderStatus::Pending]);

        foreach (['processing', 'shipped', 'delivered'] as $next) {
            $this->actingAs($admin)
                ->patch("/admin/orders/{$order->id}/status", ['status' => $next])
                ->assertRedirect();

            $this->assertSame($next, $order->fresh()->status->value);
        }
    }

    public function test_admin_cannot_perform_invalid_or_terminal_transitions(): void
    {
        $admin = User::factory()->admin()->create();

        $cases = [
            [OrderStatus::Pending, 'delivered'],
            [OrderStatus::Pending, 'shipped'],
            [OrderStatus::Shipped, 'cancelled'],
            [OrderStatus::Delivered, 'cancelled'],
            [OrderStatus::Cancelled, 'processing'],
        ];

        foreach ($cases as [$from, $to]) {
            $order = Order::factory()->create(['status' => $from]);

            $this->actingAs($admin)
                ->patch("/admin/orders/{$order->id}/status", ['status' => $to])
                ->assertSessionHasErrors('status');

            $this->assertSame($from, $order->fresh()->status);
        }
    }

    public function test_admin_cancelling_order_restores_stock_once_and_skips_deleted_products(): void
    {
        $admin = User::factory()->admin()->create();
        $existingProduct = Product::factory()->create(['stock' => 4]);
        $deletedProduct = Product::factory()->create(['stock' => 10]);

        $order = Order::factory()->create(['status' => OrderStatus::Processing]);

        OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $existingProduct->id,
            'product_name' => $existingProduct->name,
            'unit_price_cents' => $existingProduct->price_cents,
            'quantity' => 3,
            'line_total_cents' => $existingProduct->price_cents * 3,
        ]);

        OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $deletedProduct->id,
            'product_name' => $deletedProduct->name,
            'unit_price_cents' => $deletedProduct->price_cents,
            'quantity' => 2,
            'line_total_cents' => $deletedProduct->price_cents * 2,
        ]);

        // Delete the second product so order_items.product_id becomes null
        $deletedProduct->delete();

        $this->actingAs($admin)
            ->patch("/admin/orders/{$order->id}/status", ['status' => 'cancelled'])
            ->assertRedirect();

        $this->assertSame(OrderStatus::Cancelled, $order->fresh()->status);
        $this->assertSame(7, $existingProduct->fresh()->stock);

        // Trying to cancel a second time must fail and NOT restore stock again
        $this->actingAs($admin)
            ->patch("/admin/orders/{$order->id}/status", ['status' => 'cancelled'])
            ->assertSessionHasErrors('status');

        $this->assertSame(7, $existingProduct->fresh()->stock);
    }
}
