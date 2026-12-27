<?php

namespace App\Services;

use Midtrans\Config;
use Midtrans\CoreApi;
use Midtrans\Snap;
use Midtrans\Transaction;

class MidtransService
{
    public function __construct()
    {
        Config::$serverKey = config('midtrans.server_key');
        Config::$clientKey = config('midtrans.client_key');
        Config::$isProduction = (bool) config('midtrans.is_production');
        Config::$isSanitized = true;
        Config::$is3ds = true;

        $this->configureCaBundle();
    }

    public function createQris(array $params): object
    {
        return CoreApi::charge($params);
    }

    public function createBankTransfer(array $params): object
    {
        return CoreApi::charge($params);
    }

    public function createSnapTransaction(array $params): object
    {
        return Snap::createTransaction($params);
    }

    public function getStatus(string $orderId): object
    {
        return (object) Transaction::status($orderId);
    }

    private function configureCaBundle(): void
    {
        $configuredCa = (string) ini_get('curl.cainfo');

        if ($configuredCa !== '' && file_exists($configuredCa)) {
            return;
        }

        $candidates = [
            dirname(PHP_BINARY, 3) . DIRECTORY_SEPARATOR . 'etc' . DIRECTORY_SEPARATOR . 'ssl' . DIRECTORY_SEPARATOR . 'cacert.pem',
            'D:\\Zidan\\laragon\\etc\\ssl\\cacert.pem',
            base_path('vendor/composer/ca-bundle/res/cacert.pem'),
        ];

        foreach ($candidates as $candidate) {
            if (file_exists($candidate)) {
                Config::$curlOptions[CURLOPT_CAINFO] = $candidate;
                Config::$curlOptions[CURLOPT_HTTPHEADER] ??= [];

                return;
            }
        }
    }
}
