import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, XCircle } from 'lucide-react';
import StatusBadge from '../../../Components/StatusBadge';
import StoreLayout from '../../../Layouts/StoreLayout';
import { formatDate, formatPrice } from '../../../lib/format';

export default function OrderShow({ order, canCancel }) {
    const { errors } = usePage().props;

    function handleCancel() {
        if (!window.confirm('Cancel this order? Stock will be released back to the store.')) {
            return;
        }
        router.patch(`/orders/${order.id}/cancel`, {}, { preserveScroll: true });
    }

    return (
        <StoreLayout>
            <Head title={`Order ${order.order_number}`} />

            <Link
                href="/orders"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 mb-6"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to My Orders
            </Link>

            {errors?.order && (
                <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                    {errors.order}
                </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-xl font-bold font-mono text-slate-900">{order.order_number}</h1>
                            <StatusBadge status={order.status} />
                        </div>
                        <p className="text-sm text-slate-500 mt-1">
                            Placed on {formatDate(order.created_at)} • Payment: Cash on Delivery
                        </p>
                    </div>

                    {canCancel && (
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                        >
                            <XCircle className="h-4 w-4" />
                            Cancel Order
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                    <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                        <h2 className="font-semibold text-slate-900 mb-2">Shipping Details</h2>
                        <p className="font-medium text-slate-800">{order.shipping_name}</p>
                        <p className="text-slate-600">{order.shipping_phone}</p>
                        <p className="text-slate-600 mt-1 whitespace-pre-line">{order.shipping_address}</p>
                    </div>
                    {order.notes && (
                        <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                            <h2 className="font-semibold text-slate-900 mb-2">Delivery Notes</h2>
                            <p className="text-slate-600 whitespace-pre-line">{order.notes}</p>
                        </div>
                    )}
                </div>

                <div>
                    <h2 className="text-base font-semibold text-slate-900 mb-3">Order Items</h2>
                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Product</th>
                                    <th className="px-4 py-3 text-right">Unit Price</th>
                                    <th className="px-4 py-3 text-right">Qty</th>
                                    <th className="px-4 py-3 text-right">Subtotal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {order.items.map((item) => (
                                    <tr key={item.id}>
                                        <td className="px-4 py-3 font-medium text-slate-900">{item.product_name}</td>
                                        <td className="px-4 py-3 text-right text-slate-600">
                                            {formatPrice(item.unit_price_cents)}
                                        </td>
                                        <td className="px-4 py-3 text-right text-slate-600">{item.quantity}</td>
                                        <td className="px-4 py-3 text-right font-semibold text-slate-900">
                                            {formatPrice(item.line_total_cents)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-slate-50 font-bold text-slate-900">
                                <tr>
                                    <td colSpan={3} className="px-4 py-3 text-right">
                                        Order Total
                                    </td>
                                    <td className="px-4 py-3 text-right text-base">
                                        {formatPrice(order.total_cents)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </StoreLayout>
    );
}
