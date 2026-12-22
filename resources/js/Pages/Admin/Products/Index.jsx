import { Head, Link, router } from '@inertiajs/react';
import { Package, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Pagination from '../../../Components/Pagination';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatPrice } from '../../../lib/format';

export default function ProductsIndex({ products, categories, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [categoryId, setCategoryId] = useState(filters.category_id || '');

    function applyFilters(e) {
        if (e) e.preventDefault();
        router.get(
            '/admin/products',
            {
                search: search || undefined,
                category_id: categoryId || undefined,
            },
            { preserveState: true, replace: true }
        );
    }

    function deleteProduct(product) {
        if (!window.confirm(`Delete "${product.name}"? Past order records will be preserved.`)) {
            return;
        }
        router.delete(`/admin/products/${product.id}`, { preserveScroll: true });
    }

    return (
        <AdminLayout title="Products">
            <Head title="Admin Products" />

            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <form onSubmit={applyFilters} className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search products..."
                            className="rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm w-56 focus:border-indigo-500 focus:outline-none"
                        />
                    </div>

                    <select
                        value={categoryId}
                        onChange={(e) => {
                            const val = e.target.value;
                            setCategoryId(val);
                            router.get(
                                '/admin/products',
                                { search: search || undefined, category_id: val || undefined },
                                { preserveState: true, replace: true }
                            );
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                    >
                        <option value="">All Categories</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>

                    <button
                        type="submit"
                        className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                        Filter
                    </button>
                </form>

                <Link
                    href="/admin/products/create"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
                >
                    <Plus className="h-4 w-4" />
                    Add Product
                </Link>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                            <tr>
                                <th className="px-5 py-3">Product</th>
                                <th className="px-5 py-3">Category</th>
                                <th className="px-5 py-3 text-right">Price</th>
                                <th className="px-5 py-3 text-right">Stock</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {products.data.map((product) => (
                                <tr key={product.id} className="hover:bg-slate-50">
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <div className="h-11 w-11 rounded-lg bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                                                {product.image_url ? (
                                                    <img
                                                        src={product.image_url}
                                                        alt={product.name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <Package className="h-5 w-5 text-slate-300" />
                                                )}
                                            </div>
                                            <div>
                                                <div className="font-semibold text-slate-900">{product.name}</div>
                                                <div className="text-xs font-mono text-slate-400">{product.slug}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5 text-slate-600">{product.category?.name}</td>
                                    <td className="px-5 py-3.5 text-right font-semibold text-slate-900">
                                        {formatPrice(product.price_cents)}
                                    </td>
                                    <td className="px-5 py-3.5 text-right">
                                        <span
                                            className={`font-semibold ${
                                                product.stock === 0
                                                    ? 'text-rose-600'
                                                    : product.stock <= 5
                                                    ? 'text-amber-600'
                                                    : 'text-slate-700'
                                            }`}
                                        >
                                            {product.stock}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                product.is_active
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : 'bg-slate-200 text-slate-600'
                                            }`}
                                        >
                                            {product.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 text-right">
                                        <div className="inline-flex items-center gap-1">
                                            <Link
                                                href={`/admin/products/${product.id}/edit`}
                                                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                                                title="Edit product"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => deleteProduct(product)}
                                                className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                                                title="Delete product"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="px-5 pb-5">
                    <Pagination links={products.links} />
                </div>
            </div>
        </AdminLayout>
    );
}
