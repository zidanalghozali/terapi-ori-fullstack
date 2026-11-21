<?php

namespace App\Http\Responses;

use Laravel\Fortify\Contracts\LoginResponse;
use Laravel\Fortify\Contracts\RegisterResponse;
use Symfony\Component\HttpFoundation\Response;

class RoleBasedRedirectResponse implements LoginResponse, RegisterResponse
{
    public function toResponse($request): Response
    {
        $user = $request->user();

        if ($user && $user->isAdmin()) {
            return redirect('/dashboard');
        }

        return redirect('/dashboard-pasien');
    }
}
