<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PatientMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->user()) {
            abort(401, 'Silakan login terlebih dahulu.');
        }

        if ($request->user()->role !== 'patient') {
            abort(403, 'Anda tidak memiliki akses ke halaman pasien.');
        }

        return $next($request);
    }
}
