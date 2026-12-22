<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StorefrontTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_shows_only_active_products_and_paginates_12_per_page(): void
    {
        $category = Category::factory()->create();
        Product::factory()->count(14)->for($category)->create(['is_active' => true]);
        Product::factory()->count(2)->for($category)->inactive()->create();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Catalog')
                ->has('products.data', 12)
                ->where('products.total', 14)
                ->has('categories', 1)
            );
    }

    public function test_catalog_filters_by_category_search_and_sort(): void
    {
        $electronics = Category::factory()->create(['slug' => 'electronics']);
        $apparel = Category::factory()->create(['slug' => 'apparel']);

        Product::factory()->for($electronics)->create([
            'name' => 'Alpha Mechanical Keyboard',
            'price_cents' => 12000,
        ]);
        Product::factory()->for($electronics)->create([
            'name' => 'Beta Mechanical Mouse',
            'price_cents' => 4500,
        ]);
        Product::factory()->for($apparel)->create([
            'name' => 'Mechanical Print Shirt',
            'price_cents' => 2500,
        ]);

        $this->get('/?category=electronics&search=Mechanical&sort=price_asc')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Catalog')
                ->has('products.data', 2)
                ->where('products.data.0.name', 'Beta Mechanical Mouse')
                ->where('products.data.1.name', 'Alpha Mechanical Keyboard')
                ->where('filters.category', 'electronics')
                ->where('filters.search', 'Mechanical')
                ->where('filters.sort', 'price_asc')
            );
    }

    public function test_product_detail_returns_404_for_inactive_product_for_guests_and_customers(): void
    {
        $inactive = Product::factory()->inactive()->create(['slug' => 'hidden-item']);
        $customer = User::factory()->customer()->create();
        $admin = User::factory()->admin()->create();

        $this->get('/products/hidden-item')->assertNotFound();
        $this->actingAs($customer)->get('/products/hidden-item')->assertNotFound();
        $this->actingAs($admin)
            ->get('/products/hidden-item')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/ProductShow')
                ->where('product.id', $inactive->id)
            );
    }

    public function test_product_detail_renders_active_product(): void
    {
        $product = Product::factory()->create(['slug' => 'desk-lamp', 'price_cents' => 6200]);

        $this->get('/products/desk-lamp')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/ProductShow')
                ->where('product.id', $product->id)
                ->where('product.price_cents', 6200)
                ->has('product.category')
            );
    }
}
