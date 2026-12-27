<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->text('payment_url')->nullable()->after('qr_string');
            $table->string('va_bank', 30)->nullable()->after('payment_url');
            $table->string('va_number', 50)->nullable()->after('va_bank');
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn([
                'payment_url',
                'va_bank',
                'va_number',
            ]);
        });
    }
};
