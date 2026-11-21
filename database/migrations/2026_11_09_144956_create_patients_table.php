
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('patients', function (Blueprint $table) {
            // ID pasien
            $table->id();

            // Data pribadi pasien
            $table->string('name');
            $table->string('whatsapp', 20);
            $table->enum('gender', ['Laki-laki', 'Perempuan']);
            $table->date('birth_date');
            $table->text('address');
            $table->text('complaint')->nullable();

            // Data jadwal kunjungan
            $table->date('appointment_date');
            $table->time('appointment_time');

            // Data nomor antrean
            $table->string('queue_number', 10)->nullable();

            // Status pendaftaran pasien
            $table->string('status')->default('Menunggu');

            // Waktu pembuatan dan perubahan data
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('patients');
    }
};
