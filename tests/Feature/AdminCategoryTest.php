<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminCategoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_and_update_category_with_auto_slug(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post('/admin/categories', [
                'name' => 'Smart Home',
                'description' => 'Connected devices',
            ])
            ->assertRedirect();

        $category = Category::where('slug', 'smart-home')->firstOrFail();
        $this->assertSame('Smart Home', $category->name);

        $this->actingAs($admin)
            ->patch("/admin/categories/{$category->id}", [
                'name' => 'Smart Living',
                'slug' => 'smart-living',
                'description' => 'Updated description',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('categories', [
            'id' => $category->id,
            'name' => 'Smart Living',
            'slug' => 'smart-living',
        ]);
    }

    public function test_admin_can_delete_empty_category(): void
    {
        $admin = User::factory()->admin()->create();
        $category = Category::factory()->create();

        $this->actingAs($admin)
            ->delete("/admin/categories/{$category->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_admin_cannot_delete_category_with_products(): void
    {
        $admin = User::factory()->admin()->create();
        $category = Category::factory()->create();
        Product::factory()->for($category)->create();

        $this->actingAs($admin)
            ->delete("/admin/categories/{$category->id}")
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertDatabaseHas('categories', ['id' => $category->id]);
    }

    public function test_admin_can_update_category_when_slug_key_is_omitted(): void
    {
        $admin = User::factory()->admin()->create();
        $category = Category::factory()->create(['name' => 'Old Cat', 'slug' => 'old-cat']);

        $this->actingAs($admin)
            ->patch("/admin/categories/{$category->id}", [
                'name' => 'New Cat Name',
                'description' => 'Updated',
            ])
            ->assertRedirect();

        $this->assertSame('new-cat-name', $category->fresh()->slug);
    }
}
