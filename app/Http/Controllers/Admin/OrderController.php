<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->trim()->toString();
        $search = $request->string('search')->trim()->toString();

        $query = Order::query()
            ->with('user:id,name,email')
            ->withCount('items');

        if ($status !== '' && in_array($status, OrderStatus::values(), true)) {
            $query->where('status', $status);
        } else {
            $status = '';
        }

        if ($search !== '') {
            $like = '%'.$search.'%';
            $query->where(function ($q) use ($like) {
                $q->where('order_number', 'like', $like)
                    ->orWhere('shipping_name', 'like', $like)
                    ->orWhereHas('user', fn ($u) => $u->where('name', 'like', $like)->orWhere('email', 'like', $like));
            });
        }

        $orders = $query
            ->latest('created_at')
            ->latest('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Admin/Orders/Index', [
            'orders' => $orders,
            'filters' => [
                'status' => $status,
                'search' => $search,
            ],
            'statuses' => OrderStatus::values(),
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load(['user:id,name,email', 'items']);

        $allowedNextStatuses = array_map(
            static fn (OrderStatus $status): string => $status->value,
            OrderStatus::allowedTransitions($order->status)
        );

        return Inertia::render('Admin/Orders/Show', [
            'order' => $order,
            'allowedNextStatuses' => $allowedNextStatuses,
        ]);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order): RedirectResponse
    {
        $nextStatus = OrderStatus::from($request->validated('status'));

        DB::transaction(function () use ($order, $nextStatus): void {
            $lockedOrder = Order::where('id', $order->id)
                ->lockForUpdate()
                ->with('items')
                ->firstOrFail();

            if (! $lockedOrder->status->canTransitionTo($nextStatus)) {
                throw ValidationException::withMessages([
                    'status' => "Cannot change order status from {$lockedOrder->status->value} to {$nextStatus->value}.",
                ]);
            }

            $lockedOrder->update(['status' => $nextStatus]);

            if ($nextStatus === OrderStatus::Cancelled) {
                foreach ($lockedOrder->items as $item) {
                    if ($item->product_id !== null) {
                        Product::where('id', $item->product_id)->increment('stock', $item->quantity);
                    }
                }
            }
        });

        return back()->with('success', "Order {$order->order_number} updated to {$nextStatus->value}.");
    }
}
