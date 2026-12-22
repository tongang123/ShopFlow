import { Link, router, usePage } from '@inertiajs/react';
import {
    ExternalLink,
    FolderTree,
    LayoutDashboard,
    LogOut,
    Package,
    ReceiptText,
    ShoppingBag,
} from 'lucide-react';
import FlashBanner from '../Components/FlashBanner';

const NAV_ITEMS = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Categories', href: '/admin/categories', icon: FolderTree },
    { label: 'Products', href: '/admin/products', icon: Package },
    { label: 'Orders', href: '/admin/orders', icon: ReceiptText },
];

export default function AdminLayout({ children, title }) {
    const { auth } = usePage().props;
    const currentUrl = usePage().url;

    function handleLogout() {
        router.post('/logout');
    }

    return (
        <div className="min-h-screen flex bg-slate-100 text-slate-900">
            <aside className="w-64 shrink-0 bg-slate-900 text-slate-200 flex flex-col">
                <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-800">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-white">
                        <ShoppingBag className="h-4 w-4" />
                    </span>
                    <div>
                        <div className="font-bold text-white leading-tight">ShopFlow</div>
                        <div className="text-[11px] uppercase tracking-wider text-slate-400">Admin Console</div>
                    </div>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1">
                    {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
                        const active = currentUrl.startsWith(href);
                        return (
                            <Link
                                key={href}
                                href={href}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                                    active
                                        ? 'bg-indigo-600 text-white'
                                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                }`}
                            >
                                <Icon className="h-4 w-4" />
                                {label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-3 border-t border-slate-800 space-y-1">
                    <Link
                        href="/"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition"
                    >
                        <ExternalLink className="h-4 w-4" />
                        View Storefront
                    </Link>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-rose-950/60 hover:text-rose-200 transition cursor-pointer"
                    >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                    </button>
                </div>
            </aside>

            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
                    <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
                    <div className="flex items-center gap-3 text-sm">
                        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                            Admin
                        </span>
                        <span className="text-slate-600">{auth?.user?.name}</span>
                    </div>
                </header>

                <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
                    <FlashBanner />
                    {children}
                </main>
            </div>
        </div>
    );
}
