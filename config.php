<?php
/**
 * CyberGuard AI - Security Configuration & API Controller (PHP/XAMPP Porting)
 * 
 * This file serves as the configuration file and core Gemini SDK wrapper for PHP,
 * allowing full compatibility if the project is exported or deployed on XAMPP.
 */

// 1. Enable secure error logging to php_error.log instead of exposing details to end-users
ini_set('display_errors', 1); // Set to 0 in production
ini_set('log_errors', 1);
define('PHP_ERROR_LOG_PATH', dirname(__FILE__) . '/php_error.log');
ini_set('error_log', PHP_ERROR_LOG_PATH);

// 2. Define API Key with multi-source fallback verification (getenv, $_ENV, $_SERVER)
$env_key = getenv('GEMINI_API_KEY');
if (!$env_key && isset($_ENV['GEMINI_API_KEY'])) {
    $env_key = $_ENV['GEMINI_API_KEY'];
}
if (!$env_key && isset($_SERVER['GEMINI_API_KEY'])) {
    $env_key = $_SERVER['GEMINI_API_KEY'];
}

define('GEMINI_API_KEY', $env_key ?: 'MY_GEMINI_API_KEY'); // Replace with your real API Key if needed

/**
 * Log message with a precise timestamp and level
 */
function cyberguard_log($message, $level = 'INFO') {
    $timestamp = date('Y-m-d H:i:s');
    $logMessage = "[{$timestamp}] [{$level}] {$message}" . PHP_EOL;
    error_log($logMessage, 3, PHP_ERROR_LOG_PATH);
}

/**
 * Execute Gemini Generative AI Request via PHP cURL
 * 
 * Matches the Node.js /server.ts structured schema implementation perfectly,
 * including multi-model fallback, exponential backoff, and verbose logging.
 * 
 * @param string $prompt            The user message to send to Gemini
 * @param string $systemInstruction The strict behavior instructions
 * @param array  $responseSchema    The JSON schema matching Type constraints
 * @return array                    An array with 'success' (bool) and 'data' or 'error' (string)
 */
function call_gemini_api($prompt, $systemInstruction = '', $responseSchema = null) {
    $apiKey = GEMINI_API_KEY;
    
    if (empty($apiKey) || $apiKey === 'MY_GEMINI_API_KEY') {
        $errorMsg = "GEMINI_API_KEY is not configured in config.php or environment variables.";
        cyberguard_log($errorMsg, 'ERROR');
        return [
            'success' => false,
            'error' => $errorMsg
        ];
    }

    // Define automatic fallback models in requested order
    $fallbackModels = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
    $backoffTimes = [2, 4, 8]; // Backoff seconds: 2s, 4s, 8s
    $lastError = 'No models attempted.';

    foreach ($fallbackModels as $model) {
        $attempt = 1;
        $maxAttempts = 4; // 1 initial + 3 retries

        while ($attempt <= $maxAttempts) {
            cyberguard_log("Attempting Gemini call. Model: '{$model}', Attempt: {$attempt}/{$maxAttempts}", 'INFO');

            // Update the API endpoint dynamically to Google's latest Generative Language API format
            $url = 'https://generativelanguage.googleapis.com/v1beta/models/' . $model . ':generateContent?key=' . $apiKey;

            // Construct the structured payload
            $payload = [
                'contents' => [
                    'parts' => [
                        ['text' => $prompt]
                    ]
                ],
                'config' => [
                    'temperature' => 0.7,
                    'responseMimeType' => 'application/json'
                ]
            ];

            if (!empty($systemInstruction)) {
                $payload['config']['systemInstruction'] = [
                    'parts' => [
                        ['text' => $systemInstruction]
                    ]
                ];
            }

            if ($responseSchema) {
                $payload['config']['responseSchema'] = $responseSchema;
            }

            $jsonPayload = json_encode($payload);
            
            // Log outbound request for transparency & security audit trail
            cyberguard_log("Outgoing request (Model: {$model}, Attempt: {$attempt}): Prompt: '{$prompt}'", 'DEBUG');

            // Initialize cURL
            $ch = curl_init($url);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, $jsonPayload);
            curl_setopt($ch, CURLOPT_TIMEOUT, 30); // 30-second timeout
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Content-Type: application/json',
                'User-Agent: aistudio-build-php'
            ]);

            $startTime = microtime(true);
            $response = curl_exec($ch);
            $endTime = microtime(true);
            $latency = round(($endTime - $startTime) * 1000, 2);

            // Check cURL execution errors (network failures, timeouts)
            if (curl_errno($ch)) {
                $curlError = curl_error($ch);
                curl_close($ch);
                $lastError = "cURL execution failed: " . $curlError;
                cyberguard_log("cURL Error (Model: {$model}, Attempt: {$attempt}): " . $curlError, 'ERROR');

                if ($attempt < $maxAttempts) {
                    $sleepTime = $backoffTimes[$attempt - 1];
                    cyberguard_log("CyberGuard AI is temporarily busy. Retrying model '{$model}' in {$sleepTime} seconds...", 'WARNING');
                    sleep($sleepTime);
                    $attempt++;
                    continue; // Retry same model
                } else {
                    cyberguard_log("Model '{$model}' connection failed after all retries. Falling back to next model.", 'WARNING');
                    break; // Move to next fallback model
                }
            }

            $statusCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            // Log exact HTTP status code and API response (Task 7)
            cyberguard_log("Gemini Response. Model: '{$model}', Latency: {$latency}ms, HTTP Status: {$statusCode}", 'INFO');
            cyberguard_log("Inbound Raw API Response Body (Model: '{$model}'): " . $response, 'DEBUG');

            if ($statusCode === 200) {
                $parsedJson = json_decode($response, true);
                if ($parsedJson) {
                    // Success! Return the response
                    return [
                        'success' => true,
                        'data' => $parsedJson,
                        'model' => $model
                    ];
                } else {
                    $lastError = "Failed to parse JSON response from Google API.";
                    cyberguard_log("JSON Decode Error for model '{$model}' response", 'ERROR');
                }
            } else {
                $errorResponse = json_decode($response, true);
                $detailedMsg = isset($errorResponse['error']['message']) ? $errorResponse['error']['message'] : $response;
                $lastError = "Google API responded with error code {$statusCode}: {$detailedMsg}";
                
                cyberguard_log("Gemini API Error (Model: '{$model}', Status: {$statusCode}): {$detailedMsg}", 'ERROR');

                // Determine if error is transient (HTTP 503, UNAVAILABLE, resource_exhausted, rate limit, etc.)
                $lowerDetailedMsg = strtolower($detailedMsg);
                $isTransient = (
                    $statusCode === 503 ||
                    $statusCode === 429 ||
                    strpos($lowerDetailedMsg, 'unavailable') !== false ||
                    strpos($lowerDetailedMsg, 'temporary') !== false ||
                    strpos($lowerDetailedMsg, 'high demand') !== false ||
                    strpos($lowerDetailedMsg, 'busy') !== false ||
                    strpos($lowerDetailedMsg, 'resource_exhausted') !== false
                );

                if ($isTransient) {
                    if ($attempt < $maxAttempts) {
                        $sleepTime = $backoffTimes[$attempt - 1];
                        cyberguard_log("CyberGuard AI is temporarily busy. Retrying model '{$model}' in {$sleepTime} seconds...", 'WARNING');
                        sleep($sleepTime);
                        $attempt++;
                        continue; // Retry same model
                    } else {
                        cyberguard_log("Model '{$model}' returned 503 / busy after {$maxAttempts} attempts. Falling back to next model.", 'WARNING');
                    }
                } else {
                    // Non-transient error (e.g. invalid permissions/bad request). Log and proceed to next fallback model immediately.
                    cyberguard_log("Non-transient error on model '{$model}'. Skipping to next model.", 'WARNING');
                    break; 
                }
            }

            $attempt++;
        }
    }

    // All retries and models failed - return a friendly message instead of raw JSON errors
    $userFriendlyError = "CyberGuard AI is temporarily busy. We are experiencing high query volumes across all our secure backup servers. Please try sending your message again in a few moments.";
    cyberguard_log("CRITICAL: All fallback models and retries failed. Last error: " . $lastError, 'CRITICAL');

    return [
        'success' => false,
        'error' => $userFriendlyError,
        'diagnostic' => $lastError
    ];
}
