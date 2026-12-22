<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $totalRevenueCents = (int) Order::where('status', '!=', OrderStatus::Cancelled->value)
            ->sum('total_cents');

        $metrics = [
            'total_revenue_cents' => $totalRevenueCents,
            'total_orders' => Order::count(),
            'pending_orders' => Order::where('status', OrderStatus::Pending->value)->count(),
            'active_products' => Product::where('is_active', true)->count(),
            'total_customers' => User::where('role', 'customer')->count(),
            'low_stock_count' => Product::where('stock', '<=', 5)->count(),
        ];

        $recentOrders = Order::with('user:id,name,email')
            ->withCount('items')
            ->latest('created_at')
            ->latest('id')
            ->limit(5)
            ->get();

        $lowStockProducts = Product::with('category:id,name')
            ->where('stock', '<=', 5)
            ->orderBy('stock')
            ->orderBy('name')
            ->limit(8)
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'metrics' => $metrics,
            'recentOrders' => $recentOrders,
            'lowStockProducts' => $lowStockProducts,
        ]);
    }
}
