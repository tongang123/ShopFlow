<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_dashboard_calculates_revenue_excluding_cancelled_orders_and_lists_low_stock(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->customer()->create();

        Order::factory()->for($customer)->create([
            'status' => OrderStatus::Delivered,
            'total_cents' => 5000,
        ]);
        Order::factory()->for($customer)->create([
            'status' => OrderStatus::Pending,
            'total_cents' => 3000,
        ]);
        Order::factory()->for($customer)->create([
            'status' => OrderStatus::Cancelled,
            'total_cents' => 9999,
        ]);

        Product::factory()->create(['stock' => 5, 'is_active' => true]);
        Product::factory()->create(['stock' => 6, 'is_active' => true]);
        Product::factory()->inactive()->create(['stock' => 2]);

        $this->actingAs($admin)
            ->get('/admin/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->where('metrics.total_revenue_cents', 8000)
                ->where('metrics.total_orders', 3)
                ->where('metrics.pending_orders', 1)
                ->where('metrics.active_products', 2)
                ->where('metrics.total_customers', 1)
                ->where('metrics.low_stock_count', 2)
                ->has('recentOrders', 3)
                ->has('lowStockProducts', 2)
            );
    }
}
