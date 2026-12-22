<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCartItemRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function index(Request $request): Response
    {
        $cartItems = $request->user()
            ->cartItems()
            ->with('product.category:id,name,slug')
            ->latest('id')
            ->get();

        $totalCents = 0;
        $hasIssues = false;

        $items = $cartItems->map(function (CartItem $item) use (&$totalCents, &$hasIssues): array {
            $product = $item->product;
            $isUnavailable = ! $product || ! $product->is_active || $product->stock <= 0;
            $exceedsStock = $product && $product->is_active && $item->quantity > $product->stock;

            if ($isUnavailable || $exceedsStock) {
                $hasIssues = true;
            }

            $lineTotal = $product ? $product->price_cents * $item->quantity : 0;
            $totalCents += $lineTotal;

            return [
                'id' => $item->id,
                'quantity' => $item->quantity,
                'line_total_cents' => $lineTotal,
                'is_unavailable' => $isUnavailable,
                'exceeds_stock' => $exceedsStock,
                'product' => $product ? [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'price_cents' => $product->price_cents,
                    'stock' => $product->stock,
                    'is_active' => $product->is_active,
                    'image_url' => $product->image_url,
                ] : null,
            ];
        })->values();

        return Inertia::render('Store/Cart', [
            'items' => $items,
            'total_cents' => $totalCents,
            'has_issues' => $hasIssues,
        ]);
    }

    public function store(StoreCartItemRequest $request): RedirectResponse
    {
        $product = Product::findOrFail($request->integer('product_id'));

        if (! $product->is_active) {
            throw ValidationException::withMessages([
                'product_id' => 'This product is no longer available.',
            ]);
        }

        if ($product->stock <= 0) {
            throw ValidationException::withMessages([
                'quantity' => 'This product is currently out of stock.',
            ]);
        }

        $existing = CartItem::where('user_id', $request->user()->id)
            ->where('product_id', $product->id)
            ->first();

        $desiredQty = ($existing?->quantity ?? 0) + $request->integer('quantity');

        if ($desiredQty > $product->stock) {
            throw ValidationException::withMessages([
                'quantity' => "Only {$product->stock} units available in stock.",
            ]);
        }

        if ($existing) {
            $existing->update(['quantity' => $desiredQty]);
        } else {
            CartItem::create([
                'user_id' => $request->user()->id,
                'product_id' => $product->id,
                'quantity' => $desiredQty,
            ]);
        }

        return back()->with('success', "{$product->name} added to your cart.");
    }

    public function update(UpdateCartItemRequest $request, CartItem $cartItem): RedirectResponse
    {
        Gate::authorize('update', $cartItem);

        $product = $cartItem->product;
        $quantity = $request->integer('quantity');

        if (! $product || ! $product->is_active) {
            throw ValidationException::withMessages([
                'quantity' => 'This product is no longer available.',
            ]);
        }

        if ($quantity > $product->stock) {
            throw ValidationException::withMessages([
                'quantity' => "Only {$product->stock} units available in stock.",
            ]);
        }

        $cartItem->update(['quantity' => $quantity]);

        return back()->with('success', 'Cart quantity updated.');
    }

    public function destroy(CartItem $cartItem): RedirectResponse
    {
        Gate::authorize('delete', $cartItem);

        $cartItem->delete();

        return back()->with('success', 'Item removed from cart.');
    }
}
