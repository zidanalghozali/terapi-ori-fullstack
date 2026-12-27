<?php

use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated admins can visit the dashboard', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $this->actingAs($admin);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
});

test('patients cannot visit the admin dashboard', function () {
    $patient = User::factory()->create(['role' => 'patient']);
    $this->actingAs($patient);

    $response = $this->get(route('dashboard'));
    $response->assertForbidden();
});
