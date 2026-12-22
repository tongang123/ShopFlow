<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthAndRoleTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_registration_always_assigns_customer_role_even_if_role_admin_sent(): void
    {
        $response = $this->post('/register', [
            'name' => 'Sneaky Shopper',
            'email' => 'sneaky@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'admin',
        ]);

        $response->assertRedirect('/');
        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', [
            'email' => 'sneaky@example.com',
            'role' => 'customer',
        ]);
    }

    public function test_admin_login_redirects_to_admin_dashboard(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'boss@example.com',
        ]);

        $response = $this->post('/login', [
            'email' => $admin->email,
            'password' => 'password',
        ]);

        $response->assertRedirect('/admin/dashboard');
        $this->assertAuthenticatedAs($admin);
    }

    public function test_customer_login_redirects_to_storefront(): void
    {
        $customer = User::factory()->customer()->create([
            'email' => 'buyer@example.com',
        ]);

        $response = $this->post('/login', [
            'email' => $customer->email,
            'password' => 'password',
        ]);

        $response->assertRedirect('/');
        $this->assertAuthenticatedAs($customer);
    }

    public function test_guest_is_redirected_to_login_for_admin_and_customer_routes(): void
    {
        $this->get('/admin/dashboard')->assertRedirect('/login');
        $this->get('/cart')->assertRedirect('/login');
        $this->get('/checkout')->assertRedirect('/login');
        $this->get('/orders')->assertRedirect('/login');
    }

    public function test_customer_receives_403_on_admin_routes(): void
    {
        $customer = User::factory()->customer()->create();

        $this->actingAs($customer)
            ->get('/admin/dashboard')
            ->assertForbidden();
    }

    public function test_admin_receives_403_on_customer_cart_and_order_routes(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->get('/cart')->assertForbidden();
        $this->actingAs($admin)->get('/checkout')->assertForbidden();
        $this->actingAs($admin)->get('/orders')->assertForbidden();
    }

    public function test_authenticated_user_can_logout(): void
    {
        $customer = User::factory()->customer()->create();

        $this->actingAs($customer)
            ->post('/logout')
            ->assertRedirect('/');

        $this->assertGuest();
    }

    public function test_customer_logging_in_after_visiting_admin_route_does_not_land_on_403(): void
    {
        $customer = User::factory()->customer()->create();

        $this->get('/admin/dashboard')->assertRedirect('/login');

        $this->post('/login', [
            'email' => $customer->email,
            'password' => 'password',
        ])->assertRedirect('/');
    }

    public function test_admin_logging_in_after_visiting_customer_route_does_not_land_on_403(): void
    {
        $admin = User::factory()->admin()->create();

        $this->get('/cart')->assertRedirect('/login');

        $this->post('/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->assertRedirect('/admin/dashboard');
    }

    public function test_login_is_rate_limited_after_five_failed_attempts(): void
    {
        $customer = User::factory()->customer()->create([
            'email' => 'throttle@example.com',
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', [
                'email' => $customer->email,
                'password' => 'wrong-password',
            ])->assertSessionHasErrors('email');
        }

        // 6th attempt even with valid password must be throttled
        $this->post('/login', [
            'email' => $customer->email,
            'password' => 'password',
        ])->assertSessionHasErrors('email');

        $this->assertGuest();
    }
}
