import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function ProductEdit({ product, categories }) {
    const { data, setData, post, processing, errors, transform } = useForm({
        category_id: product.category_id,
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: (product.price_cents / 100).toFixed(2),
        stock: product.stock,
        is_active: Boolean(product.is_active),
        image: null,
    });

    function submit(e) {
        e.preventDefault();
        transform((formData) => ({
            ...formData,
            _method: 'PATCH',
            is_active: formData.is_active ? 1 : 0,
        }));
        post(`/admin/products/${product.id}`, { forceFormData: true });
    }

    return (
        <AdminLayout title={`Edit: ${product.name}`}>
            <Head title={`Edit ${product.name}`} />

            <Link
                href="/admin/products"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 mb-6"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Products
            </Link>

            <form
                onSubmit={submit}
                className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
            >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-slate-700">
                            Product Name
                        </label>
                        <input
                            id="name"
                            type="text"
                            required
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                    </div>

                    <div>
                        <label htmlFor="category_id" className="block text-sm font-medium text-slate-700">
                            Category
                        </label>
                        <select
                            id="category_id"
                            required
                            value={data.category_id}
                            onChange={(e) => setData('category_id', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                        >
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                        {errors.category_id && <p className="mt-1 text-xs text-rose-600">{errors.category_id}</p>}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="price" className="block text-sm font-medium text-slate-700">
                            Price (USD)
                        </label>
                        <input
                            id="price"
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            value={data.price}
                            onChange={(e) => setData('price', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        {errors.price && <p className="mt-1 text-xs text-rose-600">{errors.price}</p>}
                    </div>

                    <div>
                        <label htmlFor="stock" className="block text-sm font-medium text-slate-700">
                            Stock Quantity
                        </label>
                        <input
                            id="stock"
                            type="number"
                            min="0"
                            required
                            value={data.stock}
                            onChange={(e) => setData('stock', Number(e.target.value))}
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        {errors.stock && <p className="mt-1 text-xs text-rose-600">{errors.stock}</p>}
                    </div>

                    <div>
                        <label htmlFor="slug" className="block text-sm font-medium text-slate-700">
                            Slug
                        </label>
                        <input
                            id="slug"
                            type="text"
                            value={data.slug}
                            onChange={(e) => setData('slug', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        {errors.slug && <p className="mt-1 text-xs text-rose-600">{errors.slug}</p>}
                    </div>
                </div>

                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-slate-700">
                        Description
                    </label>
                    <textarea
                        id="description"
                        rows={4}
                        required
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description}</p>}
                </div>

                <div className="space-y-3">
                    {product.image_url && (
                        <div>
                            <p className="text-xs font-medium text-slate-500 mb-1.5">Current Image</p>
                            <img
                                src={product.image_url}
                                alt={product.name}
                                className="h-28 w-28 rounded-xl object-cover border border-slate-200"
                            />
                        </div>
                    )}
                    <div>
                        <label htmlFor="image" className="block text-sm font-medium text-slate-700">
                            Replace Image <span className="text-slate-400 font-normal">(optional, max 2MB)</span>
                        </label>
                        <input
                            id="image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => setData('image', e.target.files[0] || null)}
                            className="mt-1 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                        {errors.image && <p className="mt-1 text-xs text-rose-600">{errors.image}</p>}
                    </div>
                </div>

                <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <input
                        type="checkbox"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    Active (visible in storefront)
                </label>

                <div className="flex items-center gap-3 pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                    >
                        {processing ? 'Saving...' : 'Update Product'}
                    </button>
                    <Link
                        href="/admin/products"
                        className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        Cancel
                    </Link>
                </div>
            </form>
        </AdminLayout>
    );
}
