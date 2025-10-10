<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\SearchHistory;
use App\Models\User;

class SearchHistorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Clear existing search histories to start fresh
        SearchHistory::truncate();

        // Sample IP addresses with location data
        $sampleIPs = [
            [
                'ip_address' => '8.8.8.8',
                'country' => 'United States',
                'region' => 'California',
                'city' => 'Mountain View',
                'lat' => 37.4056,
                'lon' => -122.0775,
                'isp' => 'Google LLC',
                'timezone' => 'America/Los_Angeles'
            ],
            [
                'ip_address' => '1.1.1.1',
                'country' => 'Australia',
                'region' => 'New South Wales',
                'city' => 'Sydney',
                'lat' => -33.8688,
                'lon' => 151.2093,
                'isp' => 'Cloudflare',
                'timezone' => 'Australia/Sydney'
            ],
            [
                'ip_address' => '208.67.222.222',
                'country' => 'United States',
                'region' => 'California',
                'city' => 'San Francisco',
                'lat' => 37.7749,
                'lon' => -122.4194,
                'isp' => 'OpenDNS',
                'timezone' => 'America/Los_Angeles'
            ],
            [
                'ip_address' => '9.9.9.9',
                'country' => 'United States',
                'region' => 'California',
                'city' => 'Berkeley',
                'lat' => 37.8715,
                'lon' => -122.2730,
                'isp' => 'Quad9',
                'timezone' => 'America/Los_Angeles'
            ],
            [
                'ip_address' => '76.76.19.19',
                'country' => 'United States',
                'region' => 'Georgia',
                'city' => 'Atlanta',
                'lat' => 33.7490,
                'lon' => -84.3880,
                'isp' => 'Comcast',
                'timezone' => 'America/New_York'
            ],
            [
                'ip_address' => '185.228.168.9',
                'country' => 'Netherlands',
                'region' => 'North Holland',
                'city' => 'Amsterdam',
                'lat' => 52.3676,
                'lon' => 4.9041,
                'isp' => 'CleanBrowsing',
                'timezone' => 'Europe/Amsterdam'
            ],
            [
                'ip_address' => '77.88.8.8',
                'country' => 'Russia',
                'region' => 'Moscow',
                'city' => 'Moscow',
                'lat' => 55.7558,
                'lon' => 37.6176,
                'isp' => 'Yandex',
                'timezone' => 'Europe/Moscow'
            ],
            [
                'ip_address' => '156.154.70.1',
                'country' => 'United States',
                'region' => 'Delaware',
                'city' => 'Wilmington',
                'lat' => 39.7391,
                'lon' => -75.5398,
                'isp' => 'Neustar',
                'timezone' => 'America/New_York'
            ],
            [
                'ip_address' => '8.26.56.26',
                'country' => 'United States',
                'region' => 'California',
                'city' => 'Los Angeles',
                'lat' => 34.0522,
                'lon' => -118.2437,
                'isp' => 'Comodo Secure DNS',
                'timezone' => 'America/Los_Angeles'
            ],
            [
                'ip_address' => '168.95.1.1',
                'country' => 'Taiwan',
                'region' => 'Taipei',
                'city' => 'Taipei',
                'lat' => 25.0330,
                'lon' => 121.5654,
                'isp' => 'Hinet',
                'timezone' => 'Asia/Taipei'
            ],
            [
                'ip_address' => '114.114.114.114',
                'country' => 'China',
                'region' => 'Beijing',
                'city' => 'Beijing',
                'lat' => 39.9042,
                'lon' => 116.4074,
                'isp' => '114DNS',
                'timezone' => 'Asia/Shanghai'
            ],
            [
                'ip_address' => '208.67.220.220',
                'country' => 'United States',
                'region' => 'California',
                'city' => 'San Francisco',
                'lat' => 37.7749,
                'lon' => -122.4194,
                'isp' => 'OpenDNS',
                'timezone' => 'America/Los_Angeles'
            ],
            [
                'ip_address' => '64.6.64.6',
                'country' => 'United States',
                'region' => 'California',
                'city' => 'San Jose',
                'lat' => 37.3382,
                'lon' => -121.8863,
                'isp' => 'Verisign',
                'timezone' => 'America/Los_Angeles'
            ],
            [
                'ip_address' => '199.85.126.10',
                'country' => 'United States',
                'region' => 'New York',
                'city' => 'New York',
                'lat' => 40.7128,
                'lon' => -74.0060,
                'isp' => 'Norton ConnectSafe',
                'timezone' => 'America/New_York'
            ],
            [
                'ip_address' => '180.76.76.76',
                'country' => 'China',
                'region' => 'Beijing',
                'city' => 'Beijing',
                'lat' => 39.9042,
                'lon' => 116.4074,
                'isp' => 'Baidu',
                'timezone' => 'Asia/Shanghai'
            ],
            [
                'ip_address' => '129.250.35.250',
                'country' => 'United States',
                'region' => 'California',
                'city' => 'Sunnyvale',
                'lat' => 37.3688,
                'lon' => -122.0363,
                'isp' => 'NTT Communications',
                'timezone' => 'America/Los_Angeles'
            ],
            [
                'ip_address' => '91.239.100.100',
                'country' => 'Switzerland',
                'region' => 'Zurich',
                'city' => 'Zurich',
                'lat' => 47.3769,
                'lon' => 8.5417,
                'isp' => 'UncensoredDNS',
                'timezone' => 'Europe/Zurich'
            ]
        ];

        // User 1: 5 search histories
        $this->createSearchHistoriesForUser(1, 5, $sampleIPs);

        // User 2: 10 search histories
        $this->createSearchHistoriesForUser(2, 10, $sampleIPs);

        // User 3: 2 search histories
        $this->createSearchHistoriesForUser(3, 2, $sampleIPs);

        $this->command->info('Search histories seeded successfully!');
        $this->command->info('User 1 (System Admin): 5 search histories');
        $this->command->info('User 2 (John Doe): 10 search histories');
        $this->command->info('User 3 (Jane Smith): 2 search histories');
    }

    /**
     * Create search histories for a specific user
     *
     * @param int $userId
     * @param int $count
     * @param array $sampleIPs
     * @return void
     */
    private function createSearchHistoriesForUser(int $userId, int $count, array $sampleIPs): void
    {
        // Shuffle the sample IPs to get random selection
        $shuffledIPs = collect($sampleIPs)->shuffle();

        for ($i = 0; $i < $count; $i++) {
            $ipData = $shuffledIPs[$i % count($sampleIPs)];

            SearchHistory::create([
                'user_id' => $userId,
                'ip_address' => $ipData['ip_address'],
                'country' => $ipData['country'],
                'region' => $ipData['region'],
                'city' => $ipData['city'],
                'lat' => $ipData['lat'],
                'lon' => $ipData['lon'],
                'isp' => $ipData['isp'],
                'timezone' => $ipData['timezone'],
                'created_at' => now()->subDays(rand(0, 30))->subHours(rand(0, 23))->subMinutes(rand(0, 59)),
                'updated_at' => now()->subDays(rand(0, 30))->subHours(rand(0, 23))->subMinutes(rand(0, 59))
            ]);
        }
    }
}
