<?php
/**
 * CyberGuard AI - Chat API Endpoint (PHP/XAMPP Porting)
 * 
 * This file processes client-side JSON POST requests and acts as the router matching
 * the Node.js /server.ts backend perfectly.
 */

require_once 'config.php';

// Allow CORS in development
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Ensure it is a POST request
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method Not Allowed. Use POST."]);
    exit;
}

// Read raw body input
$inputRaw = file_get_contents("php://input");
$input = json_decode($inputRaw, true);

$message = isset($input['message']) ? trim($input['message']) : '';
$sessionId = isset($input['sessionId']) ? $input['sessionId'] : 'session_demo';
$tamilMode = isset($input['tamilMode']) ? (bool)$input['tamilMode'] : false;

if (empty($message)) {
    http_response_code(400);
    echo json_encode(["error" => "Message must be a non-empty string."]);
    exit;
}

cyberguard_log("Processing incoming message in PHP: '{$message}' (Session: {$sessionId}, Tamil: " . ($tamilMode ? 'Yes' : 'No') . ")", 'INFO');

$lowerMsg = strtolower($message);

// 1. Predefined Cybersecurity Responses
$predefinedResponses = [
    'help' => [
        'explanation' => "Welcome to CyberGuard AI. I am your specialized cybersecurity awareness assistant. I provide instant guidance on passwords, phishing, malware, safe browsing, and emergency recovery.",
        'tips' => [
            "Use strong, unique passwords for every account.",
            "Enable Multi-Factor Authentication (MFA) wherever possible.",
            "Verify the sender's actual email address before clicking any links.",
            "Keep all software, browsers, and operating systems up to date."
        ],
        'example' => "Example: Typing '/password' to get password tips or asking 'How do I identify phishing?'",
        'doAndDont' => [
            'do' => ["Read cybersecurity tips regularly", "Report suspicious emails to your IT department or mail provider"],
            'dont' => ["Don't ignore software update prompts", "Don't reuse the same password on multiple websites"]
        ],
        'learnMore' => "Explore resources on CISA.gov (Cybersecurity and Infrastructure Security Agency)."
    ],
    'password' => [
        'explanation' => "Passwords are the primary keys to your digital life. Attackers use automated tools to guess millions of combinations every second.",
        'tips' => [
            "Make passwords at least 12-16 characters long.",
            "Include a random mix of uppercase, lowercase, numbers, and special symbols.",
            "Never reuse passwords; use a secure password manager (Bitwarden, 1Password) to store them.",
            "Secure your primary recovery email account with a strong passphrase and Multi-Factor Authentication (MFA)."
        ],
        'example' => "Example of a strong passphrase: 'Purple-Elephant-Baking-Cookies-93!'",
        'doAndDont' => [
            'do' => ["Change passwords immediately if you suspect a breach.", "Utilize a passphrase consisting of 4+ random words."],
            'dont' => ["Do not write down passwords on stickies or save them in text files.", "Do not use personal info like birthdays, names, or pet names."]
        ],
        'learnMore' => "Check password recommendations on NIST.gov or standard cybersecurity guidelines."
    ],
    'phishing' => [
        'explanation' => "Phishing is a social engineering attack where bad actors masquerade as trusted entities to steal usernames, credentials, and financial info.",
        'tips' => [
            "Inspect the sender's domain closely (e.g., support@paypa1-security.com instead of paypal.com).",
            "Be wary of urgent language, warnings of account suspension, or quick-cash prizes.",
            "Never click on links or download attachments in unexpected emails.",
            "Contact companies directly through verified phone numbers if you are unsure."
        ],
        'example' => "Example: You receive an email saying 'Your banking account has been locked! Click here to verify within 24 hours.'",
        'doAndDont' => [
            'do' => ["Hover over hyperlinks to verify the actual URL before clicking.", "Enable MFA to prevent account takeover if you accidentally input credentials."],
            'dont' => ["Do not reply to suspicious emails or text messages.", "Do not input credentials into login pages opened via email links."]
        ],
        'learnMore' => "Visit phishing.org or Anti-Phishing Working Group (APWG.org) for details."
    ],
    'malware' => [
        'explanation' => "Malware (malicious software) is any software designed to harm, disrupt, or exploit computers, servers, or networks.",
        'tips' => [
            "Install a reliable, reputable antivirus program and keep real-time scanning active.",
            "Never download attachments with executable formats (like .exe, .scr, .zip, .vbs) from unknown senders.",
            "Avoid peer-to-peer torrent sites or pirated software portals, which are hubs for Trojan infections.",
            "Regularly back up critical files to an external hard drive or secure cloud storage."
        ],
        'example' => "Example: Ransomware encrypts your personal files and demands payment in cryptocurrency to restore access.",
        'doAndDont' => [
            'do' => ["Keep Windows Defender or macOS security software fully active.", "Run full system scans weekly to inspect for sleeping threats."],
            'dont' => ["Do not click 'Enable Content' or macros in documents downloaded from the web.", "Do not download software 'cracks', 'patchers', or free game cheats."]
        ],
        'learnMore' => "Check malware guidelines on AV-Test.org or malwarebytes.com/resources."
    ],
    'network' => [
        'explanation' => "Network security secures traffic and prevents attackers from listening in on your internet activity or intercepting data packets.",
        'tips' => [
            "Avoid logging into bank accounts or personal portals when connected to open, public Wi-Fi.",
            "Use a trusted Virtual Private Network (VPN) when browsing on public or untrusted connections.",
            "Ensure your home router's default administration credentials have been changed.",
            "Use WPA3 or WPA2-AES encryption protocol for your home router."
        ],
        'example' => "Example: An attacker sets up a fake open Wi-Fi hotspot named 'Airport_Free_Wifi' to record all passwords entered.",
        'doAndDont' => [
            'do' => ["Ensure the sites you visit show the padlock icon and utilize 'HTTPS' for secure transport.", "Turn off Wi-Fi and Bluetooth on your devices when you are not actively using them."],
            'dont' => ["Do not leave your home router configuration panel accessible from the wide internet.", "Do not connect to public open Wi-Fi networks that require no password or registration."]
        ],
        'learnMore' => "Check router configuration hardening guides on consumer websites or your ISP's security guidelines."
    ],
    'privacy' => [
        'explanation' => "Online privacy is about controlling how much personal information you share with corporations, governments, and strangers.",
        'tips' => [
            "Set all social media accounts (Facebook, Instagram, LinkedIn) to 'Private' or 'Friends Only'.",
            "Do not post photos of boarding passes, concert tickets, keys, or work badges.",
            "Review app permissions on your phone; reject access to camera, location, or contacts if not necessary.",
            "Use privacy-focused browsers or search engines."
        ],
        'example' => "Example: Posting a picture celebrating a new car with the license plate visible, or checking into locations in real-time.",
        'doAndDont' => [
            'do' => ["Periodically search your own name online to see what information is publicly discoverable.", "Decline tracking cookies on websites when presented with cookie banner options."],
            'dont' => ["Do not accept friend requests from profiles you don't know in real life.", "Do not complete random viral social media quizzes."]
        ],
        'learnMore' => "Visit Electronic Frontier Foundation (eff.org) for consumer-oriented digital privacy guides."
    ]
];

$emergencyResponse = [
    'explanation' => "🚨 CRITICAL RECOVERY STEPS: Your cybersecurity safety is compromised. Do not panic, but act immediately to contain the damage.",
    'tips' => [
        "1. ISOLATE: If you suspect malware or a hacking session, immediately disconnect your computer/phone from the Wi-Fi and mobile data.",
        "2. PASSWORD RESET: Change your password immediately for the compromised account AND your primary email account.",
        "3. TERMINATE SESSIONS: Go to security settings of the service and click 'Log out of all other devices'.",
        "4. SECURE 2FA: Enable Multi-Factor Authentication (MFA/2FA) using an authenticator app.",
        "5. REPORT: Contact your bank immediately if financial info was exposed. Report identity scams on official government channels."
    ],
    'example' => "Real-world priority: Hackers often compromise other accounts by resetting passwords via your email, so securing your email inbox is step #1.",
    'doAndDont' => [
        'do' => ["Check your sent emails and account activity logs for unauthorized actions.", "Inform close friends and family that your account was compromised."],
        'dont' => ["Do not use the same compromised password on any other platform.", "Do not reply to the hacker or pay any blackmail/ransom demands."]
    ],
    'learnMore' => "Visit IdentityTheft.gov or Cybercrime.gov.in for official, interactive recovery guidance.",
    'source' => "emergency"
];

$tamilResponsesHelp = "சைபர்கார்டு AI-க்கு உங்களை வரவேற்கிறோம். நான் உங்கள் இணையப் பாதுகாப்பு விழிப்புணர்வு வழிகாட்டி. நீங்கள் /help, /password, /phishing, /malware, /network, /privacy போன்ற கட்டளைகளைப் பயன்படுத்தலாம்.";

$matchedResponse = null;
$source = "predefined";

// Detect emergency cybersecurity terms
$emergencyKeywords = [
    "hacked", "hack", "compromised", "scammed", "clicked link", "clicked phishing",
    "gmail hacked", "instagram hacked", "facebook hacked", "whatsapp hacked",
    "stolen", "stole my", "someone logged in", "phishing link", "lost access"
];

$isEmergency = false;
foreach ($emergencyKeywords as $keyword) {
    if (strpos($lowerMsg, $keyword) !== false) {
        $isEmergency = true;
        break;
    }
}

if ($isEmergency) {
    $matchedResponse = $emergencyResponse;
    $source = "emergency";
}

// 2. Direct Quick Command Matching (ONLY exact commands or starting with '/')
if (!$matchedResponse) {
    if ($lowerMsg === "/help" || $lowerMsg === "help" || $lowerMsg === "/welcome") {
        $matchedResponse = $predefinedResponses['help'];
    } else if ($lowerMsg === "/password" || $lowerMsg === "password") {
        $matchedResponse = $predefinedResponses['password'];
    } else if ($lowerMsg === "/phishing" || $lowerMsg === "phishing") {
        $matchedResponse = $predefinedResponses['phishing'];
    } else if ($lowerMsg === "/malware" || $lowerMsg === "malware") {
        $matchedResponse = $predefinedResponses['malware'];
    } else if ($lowerMsg === "/network" || $lowerMsg === "network") {
        $matchedResponse = $predefinedResponses['network'];
    } else if ($lowerMsg === "/privacy" || $lowerMsg === "privacy") {
        $matchedResponse = $predefinedResponses['privacy'];
    }
}

$finalResponse = null;

if ($matchedResponse) {
    // Return the matched predefined response
    if ($tamilMode) {
        $finalResponse = [
            'explanation' => "[தமிழ் மொழி] " . $tamilResponsesHelp . "\n\n(Original: " . $matchedResponse['explanation'] . ")",
            'tips' => $matchedResponse['tips'],
            'example' => $matchedResponse['example'],
            'doAndDont' => $matchedResponse['doAndDont'],
            'learnMore' => $matchedResponse['learnMore'],
            'source' => $source
        ];
    } else {
        $finalResponse = array_merge($matchedResponse, ['source' => $source]);
    }
} else {
    // 3. Fallback or call Gemini API via cURL
    // Construct schema identical to TypeScript definitions
    $responseSchema = [
        'type' => 'OBJECT',
        'properties' => [
            'explanation' => [
                'type' => 'STRING',
                'description' => 'A friendly, professional 2-3 sentence overview answering the user query from a cybersecurity standpoint.'
            ],
            'tips' => [
                'type' => 'ARRAY',
                'items' => ['type' => 'STRING'],
                'description' => '3-4 concise, highly practical, actionable security tips for the user.'
            ],
            'example' => [
                'type' => 'STRING',
                'description' => 'A concrete, real-world example explaining how this threat manifests or how to practice this safety rule.'
            ],
            'doAndDont' => [
                'type' => 'OBJECT',
                'properties' => [
                    'do' => [
                        'type' => 'ARRAY',
                        'items' => ['type' => 'STRING'],
                        'description' => '2 crucial things the user SHOULD do.'
                    ],
                    'dont' => [
                        'type' => 'ARRAY',
                        'items' => ['type' => 'STRING'],
                        'description' => '2 crucial things the user MUST avoid.'
                    ]
                ],
                'required' => ["do", "dont"]
            ],
            'learnMore' => [
                'type' => 'STRING',
                'description' => 'A recommendation of an official agency (like CISA, FTC, or CERT-In) or specialized resources to check out.'
            ]
        ],
        'required' => ["explanation", "tips", "example", "doAndDont", "learnMore"]
    ];

    $systemInstruction = "You are CyberGuard AI, a professional and extremely knowledgeable cybersecurity awareness chatbot. " .
                         "Your goal is to educate the user about cybersecurity, phishing, password safety, malware, social engineering, and safe browsing. " .
                         "You must strictly respond in structured JSON matching the provided schema. " .
                         "Always keep your suggestions friendly, authoritative, simple, and direct. Avoid complex computer science jargon; focus on actionable user safety. " .
                         "If the user's message is completely unrelated to cybersecurity, politely guide them back. " .
                         ($tamilMode ? "The user requested the response in Tamil. Please write all JSON field text values in elegant, highly professional Tamil script." : "");

    // Call Gemini (Objective 2 & 5)
    $apiResult = call_gemini_api($message, $systemInstruction, $responseSchema);

    if ($apiResult['success']) {
        // Extract raw JSON output
        $rawText = isset($apiResult['data']['candidates'][0]['content']['parts'][0]['text']) 
                   ? trim($apiResult['data']['candidates'][0]['content']['parts'][0]['text']) 
                   : '';
        
        $parsed = json_decode($rawText, true);
        if ($parsed) {
            $finalResponse = [
                'explanation' => isset($parsed['explanation']) ? $parsed['explanation'] : '',
                'tips' => isset($parsed['tips']) ? $parsed['tips'] : [],
                'example' => isset($parsed['example']) ? $parsed['example'] : '',
                'doAndDont' => isset($parsed['doAndDont']) ? $parsed['doAndDont'] : ['do' => [], 'dont' => []],
                'learnMore' => isset($parsed['learnMore']) ? $parsed['learnMore'] : 'Visit CISA.gov for more details.',
                'source' => 'ai'
            ];
        }
    }

    // Objective 7: Display exact error instead of silently falling back
    if (!$finalResponse) {
        $errorMessage = isset($apiResult['error']) ? $apiResult['error'] : 'Unknown Google Gemini API Parsing Error.';
        cyberguard_log("Gemini Call Failed: " . $errorMessage, 'ERROR');

        $finalResponse = [
            'explanation' => "⚠️ PHP Porting Gemini AI API Error: " . $errorMessage . ". Please confirm that your GEMINI_API_KEY is configured inside config.php and your hosting has outbound connection permissions.",
            'tips' => [
                "Configure GEMINI_API_KEY inside config.php.",
                "Ensure that PHP extension php_curl is enabled in php.ini.",
                "Check php_error.log in this directory for detailed API latency and full diagnostics."
            ],
            'example' => "Error Diagnostics: HTTP call to v1beta API returned negative results or response was empty.",
            'doAndDont' => [
                'do' => ["Inspect php_error.log for full cURL dump", "Test api.php with tools like Postman"],
                'dont' => ["Do not leave raw API keys visible in the public folder", "Do not ignore error log updates"]
            ],
            'learnMore' => "Read PHP cURL diagnostics and Google Gemini JSON Schema integration guidelines.",
            'source' => "predefined"
        ];
    }
}

echo json_encode([
    "status" => "success",
    "chatId" => "log_php_" . round(microtime(true) * 1000),
    "response" => $finalResponse
]);
