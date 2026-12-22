<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontController extends Controller
{
    public function index(Request $request): Response
    {
        $categorySlug = $request->string('category')->trim()->toString();
        $search = $request->string('search')->trim()->toString();
        $sort = $request->string('sort')->trim()->toString();

        if (! in_array($sort, ['newest', 'price_asc', 'price_desc'], true)) {
            $sort = 'newest';
        }

        $query = Product::query()
            ->active()
            ->with('category:id,name,slug');

        if ($categorySlug !== '') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        if ($search !== '') {
            $like = '%'.$search.'%';
            $query->where(function ($q) use ($like) {
                $q->where('name', 'like', $like)
                    ->orWhere('description', 'like', $like);
            });
        }

        match ($sort) {
            'price_asc' => $query->orderBy('price_cents')->orderByDesc('id'),
            'price_desc' => $query->orderByDesc('price_cents')->orderByDesc('id'),
            default => $query->orderByDesc('created_at')->orderByDesc('id'),
        };

        $products = $query->paginate(12)->withQueryString();
        $categories = Category::query()
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Store/Catalog', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'category' => $categorySlug,
                'search' => $search,
                'sort' => $sort,
            ],
        ]);
    }

    public function show(Request $request, Product $product): Response
    {
        if (! $product->is_active && ! $request->user()?->isAdmin()) {
            abort(404);
        }

        $product->load('category:id,name,slug');

        return Inertia::render('Store/ProductShow', [
            'product' => $product,
        ]);
    }
}
