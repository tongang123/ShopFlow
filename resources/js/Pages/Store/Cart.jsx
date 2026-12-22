import { Head, Link, router, usePage } from '@inertiajs/react';
import { AlertTriangle, Minus, Package, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import StoreLayout from '../../Layouts/StoreLayout';
import { formatPrice } from '../../lib/format';

export default function Cart({ items, total_cents, has_issues }) {
    const { errors } = usePage().props;

    function updateQuantity(item, nextQty) {
        if (nextQty < 1) return;
        const clampedQty = item.product && nextQty > item.product.stock ? item.product.stock : nextQty;
        if (clampedQty < 1) return;
        router.patch(`/cart/items/${item.id}`, { quantity: clampedQty }, { preserveScroll: true });
    }

    function removeItem(item) {
        router.delete(`/cart/items/${item.id}`, { preserveScroll: true });
    }

    return (
        <StoreLayout>
            <Head title="Shopping Cart" />

            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Your Shopping Cart</h1>
                <Link href="/" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                    Continue Shopping →
                </Link>
            </div>

            {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <ShoppingCart className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-base font-medium text-slate-700">Your cart is empty</p>
                    <p className="text-sm text-slate-500 mt-1">Browse our catalog to add items to your cart.</p>
                    <Link
                        href="/"
                        className="mt-5 inline-flex items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
                    >
                        Browse Products
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-4">
                        {errors?.quantity && (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                                {errors.quantity}
                            </div>
                        )}

                        {has_issues && (
                            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
                                <span>
                                    One or more items in your cart are unavailable or exceed current stock. Please adjust
                                    or remove them before checking out.
                                </span>
                            </div>
                        )}

                        {items.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                            >
                                <div className="h-20 w-20 rounded-xl bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                                    {item.product?.image_url ? (
                                        <img
                                            src={item.product.image_url}
                                            alt={item.product.name}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <Package className="h-8 w-8 text-slate-300" />
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    {item.product ? (
                                        <Link
                                            href={`/products/${item.product.slug}`}
                                            className="font-semibold text-slate-900 hover:text-indigo-600 block truncate"
                                        >
                                            {item.product.name}
                                        </Link>
                                    ) : (
                                        <span className="font-semibold text-slate-500">Removed Product</span>
                                    )}

                                    <p className="text-sm text-slate-500 mt-0.5">
                                        {formatPrice(item.product?.price_cents || 0)} each
                                    </p>

                                    {item.is_unavailable && (
                                        <p className="text-xs font-medium text-rose-600 mt-1">
                                            Currently unavailable — please remove this item.
                                        </p>
                                    )}
                                    {item.exceeds_stock && (
                                        <div className="mt-1 flex flex-wrap items-center gap-2">
                                            <p className="text-xs font-medium text-amber-700">
                                                Only {item.product.stock} left in stock.
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => updateQuantity(item, item.product.stock)}
                                                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
                                            >
                                                Adjust to {item.product.stock}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-3 self-end sm:self-center">
                                    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                                        <button
                                            type="button"
                                            onClick={() => updateQuantity(item, item.quantity - 1)}
                                            disabled={item.quantity <= 1 || item.is_unavailable}
                                            className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                                            aria-label="Decrease quantity"
                                        >
                                            <Minus className="h-3.5 w-3.5" />
                                        </button>
                                        <span className="w-9 text-center text-sm font-semibold">{item.quantity}</span>
                                        <button
                                            type="button"
                                            onClick={() => updateQuantity(item, item.quantity + 1)}
                                            disabled={
                                                item.is_unavailable ||
                                                (item.product && item.quantity >= item.product.stock)
                                            }
                                            className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                                            aria-label="Increase quantity"
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                        </button>
                                    </div>

                                    <div className="w-24 text-right font-bold text-slate-900">
                                        {formatPrice(item.line_total_cents)}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => removeItem(item)}
                                        className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                                        aria-label="Remove item"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs h-fit space-y-4">
                        <h2 className="text-lg font-semibold text-slate-900">Order Summary</h2>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between text-slate-600">
                                <span>Subtotal</span>
                                <span>{formatPrice(total_cents)}</span>
                            </div>
                            <div className="flex justify-between text-slate-600">
                                <span>Payment Method</span>
                                <span>Cash on Delivery</span>
                            </div>
                            <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold text-slate-900">
                                <span>Total</span>
                                <span>{formatPrice(total_cents)}</span>
                            </div>
                        </div>

                        {has_issues ? (
                            <button
                                type="button"
                                disabled
                                className="w-full rounded-xl bg-slate-300 px-4 py-3 text-sm font-semibold text-slate-600 cursor-not-allowed"
                            >
                                Resolve Cart Issues to Checkout
                            </button>
                        ) : (
                            <Link
                                href="/checkout"
                                className="block w-full text-center rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition"
                            >
                                Proceed to Checkout
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </StoreLayout>
    );
}
