import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';
import StatusBadge from '../../../Components/StatusBadge';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatDate, formatPrice, ORDER_STATUS_META } from '../../../lib/format';

export default function AdminOrderShow({ order, allowedNextStatuses }) {
    const { data, setData, patch, processing, errors } = useForm({
        status: allowedNextStatuses[0] || '',
    });

    useEffect(() => {
        setData('status', allowedNextStatuses[0] || '');
    }, [order.status]);

    function submitStatus(e) {
        e.preventDefault();
        if (!data.status) return;
        patch(`/admin/orders/${order.id}/status`, { preserveScroll: true });
    }

    return (
        <AdminLayout title={`Order ${order.order_number}`}>
            <Head title={`Admin Order ${order.order_number}`} />

            <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 mb-6"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Orders
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                        <div>
                            <div className="flex items-center gap-3">
                                <h2 className="text-xl font-bold font-mono text-slate-900">{order.order_number}</h2>
                                <StatusBadge status={order.status} />
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                                Placed {formatDate(order.created_at)} • Payment: Cash on Delivery
                            </p>
                        </div>
                        <div className="text-right">
                            <div className="text-xs text-slate-500">Order Total</div>
                            <div className="text-2xl font-bold text-slate-900">{formatPrice(order.total_cents)}</div>
                        </div>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Product</th>
                                    <th className="px-4 py-3 text-right">Unit Price</th>
                                    <th className="px-4 py-3 text-right">Qty</th>
                                    <th className="px-4 py-3 text-right">Subtotal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {order.items.map((item) => (
                                    <tr key={item.id}>
                                        <td className="px-4 py-3 font-medium text-slate-900">
                                            {item.product_name}
                                            {item.product_id === null && (
                                                <span className="ml-2 text-xs text-slate-400">(product deleted)</span>
                                            )}
                                        </td>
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
                        </table>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <h3 className="font-semibold text-slate-900 mb-3">Update Status</h3>
                        {allowedNextStatuses.length === 0 ? (
                            <p className="text-sm text-slate-500">
                                This order is in a terminal state (<span className="font-semibold">{order.status}</span>)
                                and can no longer be modified.
                            </p>
                        ) : (
                            <form onSubmit={submitStatus} className="space-y-3">
                                <select
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                >
                                    {allowedNextStatuses.map((st) => (
                                        <option key={st} value={st}>
                                            {ORDER_STATUS_META[st]?.label || st}
                                        </option>
                                    ))}
                                </select>
                                {errors.status && <p className="text-xs text-rose-600">{errors.status}</p>}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition cursor-pointer"
                                >
                                    {processing ? 'Updating...' : 'Apply Status Update'}
                                </button>
                                {data.status === 'cancelled' && (
                                    <p className="text-xs text-amber-700">
                                        Cancelling will automatically restore stock for existing products.
                                    </p>
                                )}
                            </form>
                        )}
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs text-sm space-y-3">
                        <h3 className="font-semibold text-slate-900">Customer & Shipping</h3>
                        <div>
                            <p className="font-medium text-slate-800">{order.user?.name}</p>
                            <p className="text-xs text-slate-500">{order.user?.email}</p>
                        </div>
                        <div className="border-t border-slate-100 pt-3">
                            <p className="font-medium text-slate-800">{order.shipping_name}</p>
                            <p className="text-slate-600">{order.shipping_phone}</p>
                            <p className="text-slate-600 mt-1 whitespace-pre-line">{order.shipping_address}</p>
                        </div>
                        {order.notes && (
                            <div className="border-t border-slate-100 pt-3">
                                <p className="text-xs font-semibold uppercase text-slate-400">Notes</p>
                                <p className="text-slate-600 mt-0.5 whitespace-pre-line">{order.notes}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
