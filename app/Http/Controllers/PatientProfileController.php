<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PatientProfileController extends Controller
{
    /**
     * Menampilkan profil pasien yang sedang login.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();

        // Admin tidak menggunakan halaman profil pasien.
        if ($user->isAdmin()) {
            abort(403, 'Halaman ini khusus untuk pasien.');
        }

        $patient = $user->patient()->firstOrFail();

        return Inertia::render('pasien/profile', [
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
            ],
            'patient' => [
                'whatsapp' => $patient->whatsapp,
                'gender' => $patient->gender,
                'birth_date' => $patient->birth_date?->format('Y-m-d'),
                'address' => $patient->address,
            ],
        ]);
    }

    /**
     * Memperbarui profil pasien yang sedang login.
     */
    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        // Admin tidak diperbolehkan mengubah profil melalui halaman pasien.
        if ($user->isAdmin()) {
            abort(403, 'Halaman ini khusus untuk pasien.');
        }

        $patient = $user->patient()->firstOrFail();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],

            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],

            'whatsapp' => ['required', 'string', 'max:20'],

            'gender' => [
                'required',
                Rule::in(['Laki-laki', 'Perempuan']),
            ],

            'birth_date' => [
                'required',
                'date',
                'before_or_equal:today',
            ],

            'address' => ['required', 'string'],
        ]);

        DB::transaction(function () use ($user, $patient, $validated) {

            $emailChanged = $user->email !== $validated['email'];

            $user->name = $validated['name'];
            $user->email = $validated['email'];

            if ($emailChanged) {
                $user->email_verified_at = null;
            }

            $user->save();

            $patient->update([
                'name' => $validated['name'],
                'whatsapp' => $validated['whatsapp'],
                'gender' => $validated['gender'],
                'birth_date' => $validated['birth_date'],
                'address' => $validated['address'],
            ]);
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Profil berhasil diperbarui.',
        ]);

        return to_route('patient.profile.edit');
    }
}
