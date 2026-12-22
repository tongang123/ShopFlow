<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Http\Requests\StoreOrderRequest;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function create(Request $request): Response|RedirectResponse
    {
        $cartItems = $request->user()
            ->cartItems()
            ->with('product')
            ->get();

        if ($cartItems->isEmpty()) {
            return redirect('/cart')->with('error', 'Your cart is empty.');
        }

        $totalCents = 0;
        $items = [];

        foreach ($cartItems as $item) {
            $product = $item->product;

            if (! $product || ! $product->is_active || $item->quantity > $product->stock) {
                return redirect('/cart')->with(
                    'error',
                    'Please resolve unavailable or out-of-stock items in your cart before checking out.'
                );
            }

            $lineTotal = $product->price_cents * $item->quantity;
            $totalCents += $lineTotal;

            $items[] = [
                'id' => $item->id,
                'quantity' => $item->quantity,
                'line_total_cents' => $lineTotal,
                'product' => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'price_cents' => $product->price_cents,
                    'image_url' => $product->image_url,
                ],
            ];
        }

        return Inertia::render('Store/Checkout', [
            'items' => $items,
            'total_cents' => $totalCents,
            'defaultShippingName' => $request->user()->name,
        ]);
    }

    public function store(StoreOrderRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $order = DB::transaction(function () use ($user, $validated): Order {
            $cartItems = CartItem::where('user_id', $user->id)
                ->orderBy('id')
                ->lockForUpdate()
                ->get();

            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => 'Your cart is empty.',
                ]);
            }

            $productIds = $cartItems->pluck('product_id')->unique()->sort()->values()->all();
            $products = Product::whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $totalCents = 0;
            $preparedLines = [];

            foreach ($cartItems as $item) {
                $product = $products->get($item->product_id);

                if (! $product || ! $product->is_active) {
                    throw ValidationException::withMessages([
                        'cart' => 'One or more items in your cart are no longer available.',
                    ]);
                }

                if ($product->stock < $item->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => "Insufficient stock for {$product->name}. Only {$product->stock} left.",
                    ]);
                }

                $unitPrice = $product->price_cents;
                $lineTotal = $unitPrice * $item->quantity;
                $totalCents += $lineTotal;

                $preparedLines[] = [
                    'product' => $product,
                    'quantity' => $item->quantity,
                    'unit_price_cents' => $unitPrice,
                    'line_total_cents' => $lineTotal,
                ];
            }

            $order = Order::create([
                'order_number' => Order::generateOrderNumber(),
                'user_id' => $user->id,
                'status' => OrderStatus::Pending,
                'total_cents' => $totalCents,
                'payment_method' => 'cod',
                'shipping_name' => $validated['shipping_name'],
                'shipping_phone' => $validated['shipping_phone'],
                'shipping_address' => $validated['shipping_address'],
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($preparedLines as $line) {
                /** @var Product $product */
                $product = $line['product'];
                $product->decrement('stock', $line['quantity']);

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'unit_price_cents' => $line['unit_price_cents'],
                    'quantity' => $line['quantity'],
                    'line_total_cents' => $line['line_total_cents'],
                ]);
            }

            $deleted = CartItem::where('user_id', $user->id)
                ->whereIn('id', $cartItems->pluck('id'))
                ->delete();

            if ($deleted !== $cartItems->count()) {
                throw ValidationException::withMessages([
                    'cart' => 'Your cart changed during checkout. Please review your cart and try again.',
                ]);
            }

            return $order;
        });

        return redirect("/orders/{$order->id}")
            ->with('success', "Order {$order->order_number} placed successfully!");
    }
}
