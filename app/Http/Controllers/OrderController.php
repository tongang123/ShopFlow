<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $orders = $request->user()
            ->orders()
            ->withCount('items')
            ->latest('created_at')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Store/Orders/Index', [
            'orders' => $orders,
        ]);
    }

    public function show(Order $order): Response
    {
        Gate::authorize('view', $order);

        $order->load('items');

        return Inertia::render('Store/Orders/Show', [
            'order' => $order,
            'canCancel' => $order->status === OrderStatus::Pending,
        ]);
    }

    public function cancel(Order $order): RedirectResponse
    {
        Gate::authorize('cancel', $order);

        DB::transaction(function () use ($order): void {
            $lockedOrder = Order::where('id', $order->id)
                ->lockForUpdate()
                ->with('items')
                ->firstOrFail();

            if ($lockedOrder->status !== OrderStatus::Pending) {
                throw ValidationException::withMessages([
                    'order' => 'Only pending orders can be cancelled.',
                ]);
            }

            $lockedOrder->update(['status' => OrderStatus::Cancelled]);

            foreach ($lockedOrder->items as $item) {
                if ($item->product_id !== null) {
                    Product::where('id', $item->product_id)->increment('stock', $item->quantity);
                }
            }
        });

        return back()->with('success', "Order {$order->order_number} has been cancelled.");
    }
}
