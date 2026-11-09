<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller
{
    /**
     * Display the password reset link request view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword', [
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming password reset link request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user) {
            throw ValidationException::withMessages([
                'email' => ['Kami tidak dapat menemukan akun dengan alamat email tersebut.'],
            ]);
        }

        // Buat token reset password yang sah
        $token = Password::getRepository()->create($user);

        // Jika mode email lokal (log), langsung arahkan ke form reset password
        if (config('mail.default') === 'log') {
            return redirect()->route('password.reset', [
                'token' => $token,
                'email' => $request->email,
            ])->with('status', 'Silakan buat password baru untuk akun Anda di bawah ini.');
        }

        // Jika SMTP email eksternal aktif, kirim link via email
        $status = Password::sendResetLink(
            $request->only('email')
        );

        if ($status == Password::RESET_LINK_SENT) {
            return back()->with('status', __($status));
        }

        throw ValidationException::withMessages([
            'email' => [trans($status)],
        ]);
    }
}
