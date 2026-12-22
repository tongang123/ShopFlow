import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import Pagination from '../../../Components/Pagination';
import StatusBadge from '../../../Components/StatusBadge';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatDate, formatPrice, ORDER_STATUS_META } from '../../../lib/format';

export default function AdminOrdersIndex({ orders, filters, statuses }) {
    const [search, setSearch] = useState(filters.search || '');

    function applyFilter(overrides) {
        router.get(
            '/admin/orders',
            {
                status: filters.status || undefined,
                search: search || undefined,
                ...overrides,
            },
            { preserveState: true, replace: true }
        );
    }

    return (
        <AdminLayout title="Orders">
            <Head title="Admin Orders" />

            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => applyFilter({ status: undefined })}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            !filters.status
                                ? 'bg-indigo-600 text-white'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                        All
                    </button>
                    {statuses.map((st) => (
                        <button
                            key={st}
                            type="button"
                            onClick={() => applyFilter({ status: st })}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                                filters.status === st
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                        >
                            {ORDER_STATUS_META[st]?.label || st}
                        </button>
                    ))}
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilter({ search: search || undefined });
                    }}
                    className="flex items-center gap-2"
                >
                    <div className="relative">
                        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Order # or customer..."
                            className="rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm w-60 focus:border-indigo-500 focus:outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                        Search
                    </button>
                </form>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                            <tr>
                                <th className="px-5 py-3">Order #</th>
                                <th className="px-5 py-3">Customer</th>
                                <th className="px-5 py-3">Date</th>
                                <th className="px-5 py-3">Items</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Total</th>
                                <th className="px-5 py-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {orders.data.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                                        No orders found.
                                    </td>
                                </tr>
                            ) : (
                                orders.data.map((order) => (
                                    <tr key={order.id} className="hover:bg-slate-50">
                                        <td className="px-5 py-3.5 font-mono font-semibold text-slate-900">
                                            {order.order_number}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="font-medium text-slate-900">{order.user?.name}</div>
                                            <div className="text-xs text-slate-500">{order.user?.email}</div>
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-600">{formatDate(order.created_at)}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{order.items_count}</td>
                                        <td className="px-5 py-3.5">
                                            <StatusBadge status={order.status} />
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-semibold text-slate-900">
                                            {formatPrice(order.total_cents)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <Link
                                                href={`/admin/orders/${order.id}`}
                                                className="font-semibold text-indigo-600 hover:text-indigo-800"
                                            >
                                                Manage →
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="px-5 pb-5">
                    <Pagination links={orders.links} />
                </div>
            </div>
        </AdminLayout>
    );
}
