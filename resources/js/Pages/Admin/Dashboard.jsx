import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, Clock, DollarSign, Package, ReceiptText, Users } from 'lucide-react';
import StatusBadge from '../../Components/StatusBadge';
import AdminLayout from '../../Layouts/AdminLayout';
import { formatDate, formatPrice } from '../../lib/format';

export default function Dashboard({ metrics, recentOrders, lowStockProducts }) {
    const cards = [
        {
            label: 'Total Revenue',
            value: formatPrice(metrics.total_revenue_cents),
            icon: DollarSign,
            accent: 'bg-emerald-50 text-emerald-700',
        },
        {
            label: 'Total Orders',
            value: metrics.total_orders,
            icon: ReceiptText,
            accent: 'bg-indigo-50 text-indigo-700',
        },
        {
            label: 'Pending Orders',
            value: metrics.pending_orders,
            icon: Clock,
            accent: 'bg-amber-50 text-amber-700',
        },
        {
            label: 'Active Products',
            value: metrics.active_products,
            icon: Package,
            accent: 'bg-sky-50 text-sky-700',
        },
        {
            label: 'Customers',
            value: metrics.total_customers,
            icon: Users,
            accent: 'bg-violet-50 text-violet-700',
        },
        {
            label: 'Low Stock (≤ 5)',
            value: metrics.low_stock_count,
            icon: AlertTriangle,
            accent: 'bg-rose-50 text-rose-700',
        },
    ];

    return (
        <AdminLayout title="Dashboard">
            <Head title="Admin Dashboard" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {cards.map(({ label, value, icon: Icon, accent }) => (
                    <div
                        key={label}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between"
                    >
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
                            <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
                        </div>
                        <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
                            <Icon className="h-5 w-5" />
                        </span>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                        <h2 className="font-semibold text-slate-900">Recent Orders</h2>
                        <Link href="/admin/orders" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                            View all →
                        </Link>
                    </div>
                    {recentOrders.length === 0 ? (
                        <p className="p-6 text-sm text-slate-500">No orders yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100 text-sm">
                                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3">Order</th>
                                        <th className="px-5 py-3">Customer</th>
                                        <th className="px-5 py-3">Status</th>
                                        <th className="px-5 py-3 text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {recentOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-slate-50">
                                            <td className="px-5 py-3">
                                                <Link
                                                    href={`/admin/orders/${order.id}`}
                                                    className="font-mono font-semibold text-indigo-600 hover:text-indigo-800"
                                                >
                                                    {order.order_number}
                                                </Link>
                                                <div className="text-xs text-slate-400">
                                                    {formatDate(order.created_at)}
                                                </div>
                                            </td>
                                            <td className="px-5 py-3 text-slate-700">{order.user?.name}</td>
                                            <td className="px-5 py-3">
                                                <StatusBadge status={order.status} />
                                            </td>
                                            <td className="px-5 py-3 text-right font-semibold text-slate-900">
                                                {formatPrice(order.total_cents)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                        <h2 className="font-semibold text-slate-900">Low Stock Alerts</h2>
                        <Link
                            href="/admin/products"
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                            Manage →
                        </Link>
                    </div>
                    {lowStockProducts.length === 0 ? (
                        <p className="p-6 text-sm text-slate-500">All products are well stocked.</p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {lowStockProducts.map((product) => (
                                <li
                                    key={product.id}
                                    className="px-5 py-3.5 flex items-center justify-between gap-3 text-sm"
                                >
                                    <div className="min-w-0">
                                        <Link
                                            href={`/admin/products/${product.id}/edit`}
                                            className="font-medium text-slate-900 hover:text-indigo-600 block truncate"
                                        >
                                            {product.name}
                                        </Link>
                                        <p className="text-xs text-slate-500">{product.category?.name}</p>
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                            product.stock === 0
                                                ? 'bg-rose-100 text-rose-700'
                                                : 'bg-amber-100 text-amber-800'
                                        }`}
                                    >
                                        {product.stock === 0 ? 'Out' : `${product.stock} left`}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
