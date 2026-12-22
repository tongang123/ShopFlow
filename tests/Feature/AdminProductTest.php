<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminProductTest extends TestCase
{
    use RefreshDatabase;

    private function fakePng(string $name = 'product.png'): UploadedFile
    {
        $pngBytes = base64_decode(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
        );

        return UploadedFile::fake()->createWithContent($name, $pngBytes);
    }

    public function test_admin_can_create_product_with_image_and_dollar_to_cents_conversion(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();
        $category = Category::factory()->create();

        $this->actingAs($admin)
            ->post('/admin/products', [
                'category_id' => $category->id,
                'name' => 'Canvas Sneakers',
                'description' => 'Everyday low-top sneakers.',
                'price' => '49.95',
                'stock' => 15,
                'is_active' => true,
                'image' => $this->fakePng('sneakers.png'),
            ])
            ->assertRedirect('/admin/products');

        $product = Product::where('name', 'Canvas Sneakers')->firstOrFail();
        $this->assertSame(4995, $product->price_cents);
        $this->assertSame(15, $product->stock);
        $this->assertTrue($product->is_active);
        $this->assertNotNull($product->image_path);
        Storage::disk('public')->assertExists($product->image_path);
    }

    public function test_admin_updating_product_image_deletes_old_image(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();
        $oldPath = $this->fakePng('old.png')->store('products', 'public');
        $product = Product::factory()->create(['image_path' => $oldPath]);

        Storage::disk('public')->assertExists($oldPath);

        $this->actingAs($admin)
            ->patch("/admin/products/{$product->id}", [
                'category_id' => $product->category_id,
                'name' => 'Updated Product Name',
                'slug' => $product->slug,
                'description' => 'Updated description',
                'price' => '75.50',
                'stock' => 20,
                'is_active' => false,
                'image' => $this->fakePng('new.png'),
            ])
            ->assertRedirect('/admin/products');

        $product->refresh();
        $this->assertSame(7550, $product->price_cents);
        $this->assertFalse($product->is_active);
        $this->assertNotSame($oldPath, $product->image_path);
        Storage::disk('public')->assertMissing($oldPath);
        Storage::disk('public')->assertExists($product->image_path);
    }

    public function test_admin_deleting_product_removes_image_and_preserves_order_item_snapshot(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();
        $imagePath = $this->fakePng('delete-me.png')->store('products', 'public');
        $product = Product::factory()->create([
            'name' => 'Legacy Gadget',
            'price_cents' => 3300,
            'image_path' => $imagePath,
        ]);

        $order = Order::factory()->create(['total_cents' => 6600]);
        $orderItem = OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'unit_price_cents' => 3300,
            'quantity' => 2,
            'line_total_cents' => 6600,
        ]);

        $this->actingAs($admin)
            ->delete("/admin/products/{$product->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('products', ['id' => $product->id]);
        Storage::disk('public')->assertMissing($imagePath);

        $orderItem->refresh();
        $this->assertNull($orderItem->product_id);
        $this->assertSame('Legacy Gadget', $orderItem->product_name);
        $this->assertSame(3300, $orderItem->unit_price_cents);
        $this->assertSame(6600, $orderItem->line_total_cents);
    }

    public function test_admin_update_keeps_old_image_and_cleans_up_new_image_if_db_update_fails(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();
        $oldPath = $this->fakePng('keep-me.png')->store('products', 'public');
        $product = Product::factory()->create(['image_path' => $oldPath]);

        Product::updating(function () {
            throw new \RuntimeException('Simulated DB failure');
        });

        try {
            $this->withoutExceptionHandling();
            $this->expectException(\RuntimeException::class);

            $this->actingAs($admin)->patch("/admin/products/{$product->id}", [
                'category_id' => $product->category_id,
                'name' => 'Should Fail',
                'slug' => $product->slug,
                'description' => 'Updated description',
                'price' => '50.00',
                'stock' => 5,
                'is_active' => true,
                'image' => $this->fakePng('orphan.png'),
            ]);
        } finally {
            Product::flushEventListeners();
            Storage::disk('public')->assertExists($oldPath);
            $this->assertSame([$oldPath], Storage::disk('public')->files('products'));
        }
    }

    public function test_admin_can_update_product_when_slug_key_is_omitted(): void
    {
        $admin = User::factory()->admin()->create();
        $product = Product::factory()->create(['name' => 'Old Name', 'slug' => 'old-name']);

        $this->actingAs($admin)
            ->patch("/admin/products/{$product->id}", [
                'category_id' => $product->category_id,
                'name' => 'Brand New Name',
                'description' => 'Updated description',
                'price' => '19.99',
                'stock' => 7,
                'is_active' => true,
            ])
            ->assertRedirect('/admin/products');

        $this->assertSame('brand-new-name', $product->fresh()->slug);
    }
}
