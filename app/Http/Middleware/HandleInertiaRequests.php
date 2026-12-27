<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),

            'name' => config('app.name'),

            'auth' => [
                'user' => $request->user(),
            ],

            'patientProfile' => fn () => (
                $request->user() && ! $request->user()->isAdmin()
            )
                ? $request->user()->patient()->first()?->only([
                    'name',
                    'whatsapp',
                    'gender',
                    'birth_date',
                    'address',
                ])
                : null,

            'sidebarOpen' => ! $request->hasCookie('sidebar_state')
                || $request->cookie('sidebar_state') === 'true',

            'midtransPaymentLinkUrl' => fn () => config('midtrans.payment_link_url'),
        ];
    }
}
