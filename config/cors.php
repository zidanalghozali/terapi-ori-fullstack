<?php

return [
    'paths' => ['api/*'],

    'allowed_methods' => [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS',
    ],

    'allowed_origins' => array_values(array_filter([
        'http://localhost:5173',
        'https://terapi-ori.vercel.app',
        'https://terapi-ori-frontend-oxr6m8q5m-zidanalghozali.vercel.app',
        env('FRONTEND_URL'),
    ])),

    'allowed_origins_patterns' => [
        '#^https://terapi-ori.*\.vercel\.app$#',
    ],

    'allowed_headers' => [
        'Accept',
        'Authorization',
        'Content-Type',
        'Origin',
        'X-Requested-With',
    ],

    'exposed_headers' => [],

    'max_age' => 86400,

    'supports_credentials' => false,
];
