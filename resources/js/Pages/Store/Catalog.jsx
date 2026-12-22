import { Head, Link, router } from '@inertiajs/react';
import { Package, Search } from 'lucide-react';
import { useState } from 'react';
import Pagination from '../../Components/Pagination';
import StoreLayout from '../../Layouts/StoreLayout';
import { formatPrice } from '../../lib/format';

export default function Catalog({ products, categories, filters }) {
    const [search, setSearch] = useState(filters.search || '');

    function applyFilter(overrides) {
        const next = {
            category: filters.category || undefined,
            search: filters.search || undefined,
            sort: filters.sort && filters.sort !== 'newest' ? filters.sort : undefined,
            ...overrides,
        };
        router.get('/', next, { preserveState: true, replace: true });
    }

    function handleSearchSubmit(e) {
        e.preventDefault();
        applyFilter({ search: search || undefined });
    }

    return (
        <StoreLayout initialSearch={filters.search || ''}>
            <Head title="Shop" />

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                        Explore Products
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Showing {products.total} {products.total === 1 ? 'item' : 'items'}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <form onSubmit={handleSearchSubmit} className="flex md:hidden relative flex-1 min-w-52">
                        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search products..."
                            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm"
                        />
                    </form>

                    <select
                        aria-label="Sort products"
                        value={filters.sort || 'newest'}
                        onChange={(e) =>
                            applyFilter({ sort: e.target.value === 'newest' ? undefined : e.target.value })
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
                    >
                        <option value="newest">Newest</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                    </select>
                </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-8">
                <button
                    type="button"
                    onClick={() => applyFilter({ category: undefined })}
                    className={`rounded-full px-4 py-1.5 text-sm font-medium transition cursor-pointer ${
                        !filters.category
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                >
                    All Categories
                </button>
                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        type="button"
                        onClick={() => applyFilter({ category: cat.slug })}
                        className={`rounded-full px-4 py-1.5 text-sm font-medium transition cursor-pointer ${
                            filters.category === cat.slug
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                    >
                        {cat.name}
                    </button>
                ))}
            </div>

            {products.data.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <Package className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                    <p className="font-medium text-slate-700">No products matched your filters.</p>
                    <button
                        type="button"
                        onClick={() => {
                            setSearch('');
                            router.get('/');
                        }}
                        className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 cursor-pointer"
                    >
                        Reset Filters
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.data.map((product) => (
                        <Link
                            key={product.id}
                            href={`/products/${product.slug}`}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs hover:shadow-md hover:border-indigo-200 transition"
                        >
                            <div className="aspect-4/3 bg-slate-100 relative overflow-hidden flex items-center justify-center">
                                {product.image_url ? (
                                    <img
                                        src={product.image_url}
                                        alt={product.name}
                                        className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center text-slate-400">
                                        <Package className="h-10 w-10 mb-1" />
                                        <span className="text-xs">No image</span>
                                    </div>
                                )}
                                {product.stock === 0 && (
                                    <span className="absolute top-3 left-3 rounded-full bg-slate-900/85 px-2.5 py-0.5 text-xs font-semibold text-white">
                                        Out of Stock
                                    </span>
                                )}
                                {product.stock > 0 && product.stock <= 5 && (
                                    <span className="absolute top-3 left-3 rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-semibold text-white">
                                        Only {product.stock} left
                                    </span>
                                )}
                            </div>
                            <div className="flex-1 p-4 flex flex-col">
                                <span className="text-xs font-medium text-indigo-600">
                                    {product.category?.name}
                                </span>
                                <h2 className="mt-1 font-semibold text-slate-900 group-hover:text-indigo-600 line-clamp-1">
                                    {product.name}
                                </h2>
                                <p className="mt-1 text-xs text-slate-500 line-clamp-2 flex-1">
                                    {product.description}
                                </p>
                                <div className="mt-4 flex items-center justify-between">
                                    <span className="text-lg font-bold text-slate-900">
                                        {formatPrice(product.price_cents)}
                                    </span>
                                    <span className="text-xs font-medium text-indigo-600">View details →</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            <Pagination links={products.links} />
        </StoreLayout>
    );
}
