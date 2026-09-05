<?php

function httpReq($method, $url, $token = null, $data = null) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    $headers = ['Accept: application/json'];
    if ($data !== null) {
        $payload = json_encode($data);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
        $headers[] = 'Content-Type: application/json';
    }
    if ($token) {
        $headers[] = 'Authorization: Bearer ' . $token;
    }
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    $response = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return ['code' => $code, 'data' => json_decode($response, true), 'raw' => $response];
}

$base = "http://localhost:8000/api";

// 1. Login Admin
$adminAuth = httpReq('POST', "$base/auth/login", null, [
    'email' => 'admin@etecjob.com',
    'password' => 'admin123'
]);
$adminToken = $adminAuth['data']['data']['token'] ?? null;
echo "Admin token: " . ($adminToken ? "OK" : "FAILED") . "\n";

// 2. Login Seeker
$seekerAuth = httpReq('POST', "$base/auth/login", null, [
    'email' => 'seeker@etecjob.com',
    'password' => 'password'
]);
$seekerToken = $seekerAuth['data']['data']['token'] ?? null;
echo "Seeker token: " . ($seekerToken ? "OK" : "FAILED") . "\n";

// 3. Login Employer
$empAuth = httpReq('POST', "$base/auth/login", null, [
    'email' => 'employer@etecjob.com',
    'password' => 'password'
]);
$empToken = $empAuth['data']['data']['token'] ?? null;
echo "Employer token: " . ($empToken ? "OK" : "FAILED") . "\n";

echo "\n--- TEST 1: Seeker Experience Creation with 'company' fallback & empty end_date ---\n";
$expRes = httpReq('POST', "$base/seeker/experiences", $seekerToken, [
    'company' => 'ETEC Center Tech Test',
    'position' => 'Full Stack Developer',
    'start_date' => '2025-01-01',
    'end_date' => '',
    'is_current' => 1,
    'description' => 'Test experience description'
]);
echo "POST /seeker/experiences code: {$expRes['code']}\n";
$expId = $expRes['data']['data']['id'] ?? null;
echo "Created Experience ID: " . ($expId ?? 'NONE') . " (Company: " . ($expRes['data']['data']['company_name'] ?? 'NONE') . ")\n";

if ($expId) {
    echo "\n--- TEST 2: Seeker Experience Update ---\n";
    $upRes = httpReq('PUT', "$base/seeker/experiences/$expId", $seekerToken, [
        'company_name' => 'ETEC Center Tech Updated',
        'position' => 'Lead Developer',
        'start_date' => '2025-01-01',
        'is_current' => 1
    ]);
    echo "PUT /seeker/experiences/$expId code: {$upRes['code']}\n";
    echo "Updated title: " . ($upRes['data']['data']['position'] ?? 'NONE') . "\n";

    // Clean up experience
    $delExp = httpReq('DELETE', "$base/seeker/experiences/$expId", $seekerToken);
    echo "DELETE /seeker/experiences/$expId code: {$delExp['code']}\n";
}

echo "\n--- TEST 3: Admin User Routes ---\n";
// Admin tries to delete himself
$adminUser = $adminAuth['data']['data']['user'];
$delSelf = httpReq('DELETE', "$base/admin/users/{$adminUser['id']}", $adminToken);
echo "Admin delete self code: {$delSelf['code']} (Message: " . ($delSelf['data']['message'] ?? '') . ")\n";

// Create a temp user to delete
$tempUserRes = httpReq('POST', "$base/auth/register", null, [
    'name' => 'Temp User To Delete',
    'email' => 'temp_del_' . time() . '@example.com',
    'password' => 'password123',
    'password_confirmation' => 'password123',
    'role' => 'seeker'
]);
$tempUserId = $tempUserRes['data']['data']['user']['id'] ?? null;
echo "Temp User Created: ID $tempUserId\n";

if ($tempUserId) {
    // Admin GET user by id
    $getUser = httpReq('GET', "$base/admin/users/$tempUserId", $adminToken);
    echo "Admin GET /users/$tempUserId code: {$getUser['code']} (Name: " . ($getUser['data']['data']['name'] ?? 'NONE') . ")\n";

    // Admin DELETE user by id
    $delUser = httpReq('DELETE', "$base/admin/users/$tempUserId", $adminToken);
    echo "Admin DELETE /users/$tempUserId code: {$delUser['code']} (Message: " . ($delUser['data']['message'] ?? '') . ")\n";
}

echo "\n--- TEST 4: Job Update (nullable job_type_id & salary_type) ---\n";
// Find an existing job owned by employer
$myJobs = httpReq('GET', "$base/employer/jobs", $empToken);
$firstJob = $myJobs['data']['data']['data'][0] ?? $myJobs['data']['data'][0] ?? null;
if ($firstJob) {
    $jobId = $firstJob['id'];
    echo "Testing update on Job ID: $jobId\n";
    $upJob = httpReq('PUT', "$base/jobs/$jobId", $empToken, [
        'title' => $firstJob['title'],
        'description' => $firstJob['description'],
        'location' => $firstJob['location'],
        'category_id' => $firstJob['category_id'],
        'job_type_id' => null,
        'salary_type' => 'monthly',
        'deadline' => $firstJob['deadline']
    ]);
    echo "PUT /jobs/$jobId code: {$upJob['code']}\n";
    if ($upJob['code'] !== 200) {
        echo "Errors: " . json_encode($upJob['data']) . "\n";
    } else {
        echo "Job update SUCCESS\n";
    }
} else {
    echo "No employer job found to test update.\n";
}

echo "\nALL TESTS COMPLETED!\n";
