<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('users')->insert([
            [
                'first_name' => 'System',
                'middle_name' => null,
                'last_name' => 'Admin',
                'email' => 'admin@example.com',
                'email_verified' => false,
                'password' => Hash::make('password123'),
                'role' => 'admin',
                'remember_token' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'first_name' => 'John',
                'middle_name' => null,
                'last_name' => 'Doe',
                'email' => 'john@example.com',
                'email_verified' => false,
                'password' => Hash::make('password123'),
                'role' => 'client',
                'remember_token' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'first_name' => 'Jane',
                'middle_name' => null,
                'last_name' => 'Smith',
                'email' => 'jane@example.com',
                'email_verified' => false,
                'password' => Hash::make('password123'),
                'role' => 'client',
                'remember_token' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}
