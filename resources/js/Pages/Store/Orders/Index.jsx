import { Head, Link } from '@inertiajs/react';
import { Package } from 'lucide-react';
import Pagination from '../../../Components/Pagination';
import StatusBadge from '../../../Components/StatusBadge';
import StoreLayout from '../../../Layouts/StoreLayout';
import { formatDate, formatPrice } from '../../../lib/format';

export default function OrdersIndex({ orders }) {
    return (
        <StoreLayout>
            <Head title="My Orders" />

            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
                <Link href="/" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                    Continue Shopping →
                </Link>
            </div>

            {orders.data.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <Package className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <p className="font-medium text-slate-700">You have not placed any orders yet.</p>
                    <Link
                        href="/"
                        className="mt-5 inline-flex items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        Start Shopping
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.data.map((order) => (
                        <Link
                            key={order.id}
                            href={`/orders/${order.id}`}
                            className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-indigo-300 hover:shadow-sm transition"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-mono font-bold text-slate-900">
                                            {order.order_number}
                                        </span>
                                        <StatusBadge status={order.status} />
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Placed on {formatDate(order.created_at)} • {order.items_count}{' '}
                                        {order.items_count === 1 ? 'item' : 'items'}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <div className="text-lg font-bold text-slate-900">
                                        {formatPrice(order.total_cents)}
                                    </div>
                                    <span className="text-xs font-medium text-indigo-600">View details →</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            <Pagination links={orders.links} />
        </StoreLayout>
    );
}
