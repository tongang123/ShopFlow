<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function store(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        $throttleKey = Str::transliterate(Str::lower($credentials['email']).'|'.$request->ip());

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            throw ValidationException::withMessages([
                'email' => __('auth.throttle', [
                    'seconds' => $seconds,
                    'minutes' => (int) ceil($seconds / 60),
                ]),
            ]);
        }

        if (! Auth::attempt($credentials, $request->boolean('remember'))) {
            RateLimiter::hit($throttleKey, 60);

            throw ValidationException::withMessages([
                'email' => __('auth.failed'),
            ]);
        }

        RateLimiter::clear($throttleKey);
        $request->session()->regenerate();

        /** @var User $user */
        $user = $request->user();
        $intended = $request->session()->pull('url.intended');

        if (is_string($intended) && $this->isIntendedAllowedForUser($intended, $user)) {
            return redirect()->to($intended);
        }

        return redirect($user->isAdmin() ? '/admin/dashboard' : '/');
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }

    private function isIntendedAllowedForUser(string $intended, User $user): bool
    {
        $path = parse_url($intended, PHP_URL_PATH);
        if (! is_string($path) || $path === '') {
            return false;
        }

        $normalized = '/'.ltrim($path, '/');

        if ($user->isAdmin()) {
            foreach (['/cart', '/checkout', '/orders'] as $customerPrefix) {
                if ($normalized === $customerPrefix || str_starts_with($normalized, $customerPrefix.'/')) {
                    return false;
                }
            }

            return true;
        }

        if ($normalized === '/admin' || str_starts_with($normalized, '/admin/')) {
            return false;
        }

        return true;
    }
}
