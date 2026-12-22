<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchemaAndSeedTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_creates_demo_users_catalog_and_orders(): void
    {
        $this->seed();

        $this->assertDatabaseHas('users', [
            'email' => 'admin@example.com',
            'role' => 'admin',
        ]);
        $this->assertDatabaseHas('users', [
            'email' => 'customer@example.com',
            'role' => 'customer',
        ]);

        $this->assertGreaterThanOrEqual(4, Category::count());
        $this->assertGreaterThanOrEqual(12, Product::count());
        $this->assertTrue(Product::where('stock', '<=', 5)->where('stock', '>', 0)->exists());
        $this->assertTrue(Product::where('stock', 0)->exists());
        $this->assertGreaterThanOrEqual(2, Order::count());
    }

    public function test_order_status_transition_rules(): void
    {
        $this->assertTrue(OrderStatus::Pending->canTransitionTo(OrderStatus::Processing));
        $this->assertTrue(OrderStatus::Pending->canTransitionTo(OrderStatus::Cancelled));
        $this->assertFalse(OrderStatus::Pending->canTransitionTo(OrderStatus::Delivered));
        $this->assertFalse(OrderStatus::Pending->canTransitionTo(OrderStatus::Shipped));

        $this->assertTrue(OrderStatus::Processing->canTransitionTo(OrderStatus::Shipped));
        $this->assertTrue(OrderStatus::Processing->canTransitionTo(OrderStatus::Cancelled));
        $this->assertFalse(OrderStatus::Processing->canTransitionTo(OrderStatus::Delivered));

        $this->assertTrue(OrderStatus::Shipped->canTransitionTo(OrderStatus::Delivered));
        $this->assertFalse(OrderStatus::Shipped->canTransitionTo(OrderStatus::Cancelled));

        $this->assertSame([], OrderStatus::allowedTransitions(OrderStatus::Delivered));
        $this->assertSame([], OrderStatus::allowedTransitions(OrderStatus::Cancelled));
    }
}
