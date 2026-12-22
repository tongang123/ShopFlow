import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Banknote, ShieldCheck } from 'lucide-react';
import StoreLayout from '../../Layouts/StoreLayout';
import { formatPrice } from '../../lib/format';

export default function Checkout({ items, total_cents, defaultShippingName }) {
    const { data, setData, post, processing, errors } = useForm({
        shipping_name: defaultShippingName || '',
        shipping_phone: '',
        shipping_address: '',
        notes: '',
    });

    function submit(e) {
        e.preventDefault();
        post('/checkout');
    }

    return (
        <StoreLayout>
            <Head title="Checkout" />

            <Link
                href="/cart"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 mb-6"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Cart
            </Link>

            <h1 className="text-2xl font-bold text-slate-900 mb-6">Checkout</h1>

            {errors.cart && (
                <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                    {errors.cart}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <form
                    onSubmit={submit}
                    className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
                >
                    <h2 className="text-lg font-semibold text-slate-900">Shipping Information</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="shipping_name" className="block text-sm font-medium text-slate-700">
                                Recipient Name
                            </label>
                            <input
                                id="shipping_name"
                                type="text"
                                required
                                value={data.shipping_name}
                                onChange={(e) => setData('shipping_name', e.target.value)}
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                            {errors.shipping_name && (
                                <p className="mt-1 text-xs text-rose-600">{errors.shipping_name}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="shipping_phone" className="block text-sm font-medium text-slate-700">
                                Phone Number
                            </label>
                            <input
                                id="shipping_phone"
                                type="text"
                                required
                                value={data.shipping_phone}
                                onChange={(e) => setData('shipping_phone', e.target.value)}
                                placeholder="555-0123"
                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                            {errors.shipping_phone && (
                                <p className="mt-1 text-xs text-rose-600">{errors.shipping_phone}</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label htmlFor="shipping_address" className="block text-sm font-medium text-slate-700">
                            Delivery Address
                        </label>
                        <textarea
                            id="shipping_address"
                            rows={3}
                            required
                            value={data.shipping_address}
                            onChange={(e) => setData('shipping_address', e.target.value)}
                            placeholder="Street address, apartment, city, postal code"
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                        {errors.shipping_address && (
                            <p className="mt-1 text-xs text-rose-600">{errors.shipping_address}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="notes" className="block text-sm font-medium text-slate-700">
                            Order Notes <span className="text-slate-400 font-normal">(Optional)</span>
                        </label>
                        <textarea
                            id="notes"
                            rows={2}
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            placeholder="Delivery instructions..."
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </div>

                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 flex items-start gap-3">
                        <Banknote className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                        <div className="text-sm">
                            <p className="font-semibold text-indigo-950">Cash on Delivery (COD)</p>
                            <p className="text-indigo-800/80 mt-0.5">
                                Pay in cash when your order arrives. No online card payment is collected in this demo.
                            </p>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition cursor-pointer"
                    >
                        <ShieldCheck className="h-4 w-4" />
                        {processing ? 'Placing Order...' : `Place Order (${formatPrice(total_cents)})`}
                    </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs h-fit space-y-4">
                    <h2 className="text-lg font-semibold text-slate-900">Items ({items.length})</h2>
                    <ul className="divide-y divide-slate-100">
                        {items.map((item) => (
                            <li key={item.id} className="py-3 flex justify-between gap-3 text-sm">
                                <div>
                                    <p className="font-medium text-slate-900">{item.product.name}</p>
                                    <p className="text-xs text-slate-500">
                                        Qty {item.quantity} × {formatPrice(item.product.price_cents)}
                                    </p>
                                </div>
                                <span className="font-semibold text-slate-900 shrink-0">
                                    {formatPrice(item.line_total_cents)}
                                </span>
                            </li>
                        ))}
                    </ul>
                    <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold text-slate-900">
                        <span>Total</span>
                        <span>{formatPrice(total_cents)}</span>
                    </div>
                </div>
            </div>
        </StoreLayout>
    );
}
