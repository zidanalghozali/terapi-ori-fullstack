<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            $table->string('queue_number', 20)->nullable()->change();
        });
    }

    public function down(): void
    {
        // Tidak memperkecil kolom agar data nomor antrean
        // yang sudah tersimpan tetap aman.
    }
};
