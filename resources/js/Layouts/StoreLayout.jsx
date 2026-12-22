import { Link, router, usePage } from '@inertiajs/react';
import { LayoutDashboard, LogOut, Package, Search, ShoppingBag, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import FlashBanner from '../Components/FlashBanner';

export default function StoreLayout({ children, initialSearch = '' }) {
    const { auth, cartCount } = usePage().props;
    const user = auth?.user;
    const [searchQuery, setSearchQuery] = useState(initialSearch);

    function handleSearch(e) {
        e.preventDefault();
        router.get('/', { search: searchQuery || undefined }, { preserveState: true });
    }

    function handleLogout() {
        router.post('/logout');
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    <Link href="/" className="flex items-center gap-2 font-bold text-lg text-slate-900 shrink-0">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                            <ShoppingBag className="h-5 w-5" />
                        </span>
                        <span>ShopFlow</span>
                    </Link>

                    <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
                        <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search products..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </form>

                    <nav className="flex items-center gap-2 sm:gap-4 text-sm font-medium">
                        {user?.role === 'customer' && (
                            <>
                                <Link
                                    href="/orders"
                                    className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 px-2 py-1.5 rounded-lg hover:bg-slate-100"
                                >
                                    <Package className="h-4 w-4" />
                                    <span className="hidden sm:inline">My Orders</span>
                                </Link>
                                <Link
                                    href="/cart"
                                    className="relative inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-slate-800 hover:bg-slate-200 transition"
                                >
                                    <ShoppingCart className="h-4 w-4" />
                                    <span className="hidden sm:inline">Cart</span>
                                    {cartCount > 0 && (
                                        <span className="inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-xs font-bold text-white">
                                            {cartCount}
                                        </span>
                                    )}
                                </Link>
                            </>
                        )}

                        {user?.role === 'admin' && (
                            <Link
                                href="/admin/dashboard"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-indigo-700 hover:bg-indigo-100 transition"
                            >
                                <LayoutDashboard className="h-4 w-4" />
                                <span>Admin Panel</span>
                            </Link>
                        )}

                        {user ? (
                            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                                <span className="hidden lg:inline text-slate-600 max-w-36 truncate">{user.name}</span>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition cursor-pointer"
                                    title="Sign out"
                                >
                                    <LogOut className="h-4 w-4" />
                                    <span className="hidden sm:inline">Logout</span>
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/login"
                                    className="rounded-lg px-3 py-1.5 text-slate-700 hover:bg-slate-100 transition"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-white hover:bg-indigo-700 transition"
                                >
                                    Register
                                </Link>
                            </div>
                        )}
                    </nav>
                </div>
            </header>

            <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
                <FlashBanner />
                {children}
            </main>

            <footer className="border-t border-slate-200 bg-white mt-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
                    <span>ShopFlow — Laravel + Inertia + React E-Commerce Learning Project</span>
                    <span>Cash on Delivery Demo Store</span>
                </div>
            </footer>
        </div>
    );
}
