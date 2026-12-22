import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Package, ShoppingCart } from 'lucide-react';
import StoreLayout from '../../Layouts/StoreLayout';
import { formatPrice } from '../../lib/format';

export default function ProductShow({ product }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const isAdmin = user?.role === 'admin';
    const outOfStock = product.stock <= 0;

    const { data, setData, post, processing, errors } = useForm({
        product_id: product.id,
        quantity: 1,
    });

    function handleAddToCart(e) {
        e.preventDefault();
        post('/cart/items', { preserveScroll: true });
    }

    return (
        <StoreLayout>
            <Head title={product.name} />

            <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 mb-6"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Catalog
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                <div className="aspect-square rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center">
                    {product.image_url ? (
                        <img
                            src={product.image_url}
                            alt={product.name}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex flex-col items-center text-slate-400">
                            <Package className="h-16 w-16 mb-2" />
                            <span className="text-sm">No product image</span>
                        </div>
                    )}
                </div>

                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                            {product.category?.name}
                        </span>
                        {!product.is_active && (
                            <span className="inline-flex items-center rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                                Inactive (Admin Preview)
                            </span>
                        )}
                    </div>

                    <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">{product.name}</h1>

                    <div className="mt-4 flex items-baseline gap-4">
                        <span className="text-3xl font-bold text-slate-900">
                            {formatPrice(product.price_cents)}
                        </span>
                        {outOfStock ? (
                            <span className="text-sm font-semibold text-rose-600">Out of Stock</span>
                        ) : (
                            <span className="text-sm font-medium text-emerald-700">
                                In stock ({product.stock} available)
                            </span>
                        )}
                    </div>

                    <p className="mt-6 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                        {product.description}
                    </p>

                    <div className="mt-8 pt-6 border-t border-slate-200">
                        {isAdmin ? (
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-600 flex items-center justify-between gap-3">
                                <span>Signed in as Admin. Switch to a customer account to purchase.</span>
                                <Link
                                    href={`/admin/products/${product.id}/edit`}
                                    className="shrink-0 font-semibold text-indigo-600 hover:text-indigo-700"
                                >
                                    Edit Product →
                                </Link>
                            </div>
                        ) : (
                            <form onSubmit={handleAddToCart} className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <label htmlFor="quantity" className="text-sm font-medium text-slate-700">
                                        Quantity
                                    </label>
                                    <input
                                        id="quantity"
                                        type="number"
                                        min={1}
                                        max={Math.max(1, product.stock)}
                                        disabled={outOfStock}
                                        value={data.quantity}
                                        onChange={(e) => setData('quantity', Number(e.target.value))}
                                        className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm text-center disabled:bg-slate-100"
                                    />
                                </div>

                                {(errors.quantity || errors.product_id) && (
                                    <p className="text-sm text-rose-600">{errors.quantity || errors.product_id}</p>
                                )}

                                <button
                                    type="submit"
                                    disabled={outOfStock || processing}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition cursor-pointer"
                                >
                                    <ShoppingCart className="h-4 w-4" />
                                    {outOfStock ? 'Out of Stock' : processing ? 'Adding...' : 'Add to Cart'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </StoreLayout>
    );
}
