<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['key' => 'site_name', 'value' => 'JobPortal'],
            ['key' => 'site_description', 'value' => 'Find your dream job today'],
            ['key' => 'contact_email', 'value' => 'contact@jobportal.com'],
            ['key' => 'contact_phone', 'value' => '+1-234-567-8900'],
            ['key' => 'address', 'value' => '123 Main Street, City, Country'],
            ['key' => 'jobs_per_page', 'value' => '12'],
            ['key' => 'featured_jobs_limit', 'value' => '6'],
            ['key' => 'enable_registration', 'value' => 'true'],
            ['key' => 'maintenance_mode', 'value' => 'false'],
        ];

        foreach ($settings as $setting) {
            DB::table('settings')->updateOrInsert(
                ['key' => $setting['key']],
                [
                    'value' => $setting['value'],
                    'updated_at' => now(),
                ]
            );
        }
    }
}
