import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import Pagination from '../../../Components/Pagination';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function CategoriesIndex({ categories }) {
    const [editingId, setEditingId] = useState(null);

    const createForm = useForm({
        name: '',
        slug: '',
        description: '',
    });

    const editForm = useForm({
        name: '',
        slug: '',
        description: '',
    });

    function submitCreate(e) {
        e.preventDefault();
        createForm.post('/admin/categories', {
            preserveScroll: true,
            onSuccess: () => createForm.reset(),
        });
    }

    function startEdit(category) {
        setEditingId(category.id);
        editForm.setData({
            name: category.name,
            slug: category.slug,
            description: category.description || '',
        });
        editForm.clearErrors();
    }

    function submitEdit(e, categoryId) {
        e.preventDefault();
        editForm.patch(`/admin/categories/${categoryId}`, {
            preserveScroll: true,
            onSuccess: () => setEditingId(null),
        });
    }

    function deleteCategory(category) {
        if (!window.confirm(`Delete category "${category.name}"?`)) {
            return;
        }
        router.delete(`/admin/categories/${category.id}`, { preserveScroll: true });
    }

    return (
        <AdminLayout title="Categories">
            <Head title="Admin Categories" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                    onSubmit={submitCreate}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs h-fit space-y-4"
                >
                    <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                        <Plus className="h-4 w-4 text-indigo-600" />
                        New Category
                    </h2>

                    <div>
                        <label htmlFor="cat-name" className="block text-sm font-medium text-slate-700">
                            Name
                        </label>
                        <input
                            id="cat-name"
                            type="text"
                            required
                            value={createForm.data.name}
                            onChange={(e) => createForm.setData('name', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                        {createForm.errors.name && (
                            <p className="mt-1 text-xs text-rose-600">{createForm.errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="cat-slug" className="block text-sm font-medium text-slate-700">
                            Slug <span className="text-slate-400 font-normal">(auto if empty)</span>
                        </label>
                        <input
                            id="cat-slug"
                            type="text"
                            value={createForm.data.slug}
                            onChange={(e) => createForm.setData('slug', e.target.value)}
                            placeholder="e.g. smart-home"
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                        {createForm.errors.slug && (
                            <p className="mt-1 text-xs text-rose-600">{createForm.errors.slug}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="cat-desc" className="block text-sm font-medium text-slate-700">
                            Description
                        </label>
                        <textarea
                            id="cat-desc"
                            rows={3}
                            value={createForm.data.description}
                            onChange={(e) => createForm.setData('description', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={createForm.processing}
                        className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition cursor-pointer"
                    >
                        {createForm.processing ? 'Creating...' : 'Create Category'}
                    </button>
                </form>

                <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                                <tr>
                                    <th className="px-5 py-3">Category</th>
                                    <th className="px-5 py-3">Slug</th>
                                    <th className="px-5 py-3 text-right">Products</th>
                                    <th className="px-5 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {categories.data.map((category) => (
                                    <tr key={category.id}>
                                        {editingId === category.id ? (
                                            <td colSpan={4} className="px-5 py-4 bg-indigo-50/40">
                                                <form
                                                    onSubmit={(e) => submitEdit(e, category.id)}
                                                    className="space-y-3"
                                                >
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                        <div>
                                                            <input
                                                                type="text"
                                                                required
                                                                value={editForm.data.name}
                                                                onChange={(e) => editForm.setData('name', e.target.value)}
                                                                placeholder="Name"
                                                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                                                            />
                                                            {editForm.errors.name && (
                                                                <p className="mt-1 text-xs text-rose-600">
                                                                    {editForm.errors.name}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <input
                                                                type="text"
                                                                value={editForm.data.slug}
                                                                onChange={(e) => editForm.setData('slug', e.target.value)}
                                                                placeholder="Slug"
                                                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                                                            />
                                                            {editForm.errors.slug && (
                                                                <p className="mt-1 text-xs text-rose-600">
                                                                    {editForm.errors.slug}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <textarea
                                                        rows={2}
                                                        value={editForm.data.description}
                                                        onChange={(e) => editForm.setData('description', e.target.value)}
                                                        placeholder="Description"
                                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                                                    />
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="submit"
                                                            disabled={editForm.processing}
                                                            className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                                                        >
                                                            Save Changes
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditingId(null)}
                                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                                        >
                                                            <X className="h-3.5 w-3.5" />
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </form>
                                            </td>
                                        ) : (
                                            <>
                                                <td className="px-5 py-3.5">
                                                    <div className="font-semibold text-slate-900">{category.name}</div>
                                                    {category.description && (
                                                        <p className="text-xs text-slate-500 line-clamp-1">
                                                            {category.description}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                                                    {category.slug}
                                                </td>
                                                <td className="px-5 py-3.5 text-right font-semibold text-slate-700">
                                                    {category.products_count}
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => startEdit(category)}
                                                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                                                            title="Edit category"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => deleteCategory(category)}
                                                            className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                                                            title="Delete category"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="px-5 pb-5">
                        <Pagination links={categories.links} />
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
