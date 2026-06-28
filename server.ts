import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  console.log("CyberGuard AI: Google Gemini SDK initialized successfully.");
} else {
  console.warn("CyberGuard AI WARNING: GEMINI_API_KEY environment variable is missing. Chatbot will use custom fallback responses.");
}

// Ensure database directory and file exist
const DATA_DIR = path.join(process.cwd(), "data");
const LOGS_FILE = path.join(DATA_DIR, "chat_logs.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(LOGS_FILE)) {
  fs.writeFileSync(LOGS_FILE, JSON.stringify([], null, 2));
}

// Database Helper Functions
interface ChatLog {
  id: string;
  sessionId: string;
  userMessage: string;
  botResponse: {
    explanation: string;
    tips: string[];
    example: string;
    doAndDont: { do: string[]; dont: string[] };
    learnMore: string;
    source: "predefined" | "ai" | "emergency";
  };
  timestamp: string;
  feedback: "helpful" | "not_helpful" | null;
}

function getChatLogs(): ChatLog[] {
  try {
    const data = fs.readFileSync(LOGS_FILE, "utf-8");
    return JSON.parse(data) as ChatLog[];
  } catch (error) {
    console.error("Error reading chat logs database:", error);
    return [];
  }
}

function saveChatLogs(logs: ChatLog[]) {
  try {
    fs.writeFileSync(LOGS_FILE, JSON.stringify(logs, null, 2));
  } catch (error) {
    console.error("Error writing to chat logs database:", error);
  }
}

// Express Middlewares
app.use(express.json());

// API Endpoints

// 1. Get all chat logs (Admin/Database dashboard viewer)
app.get("/api/logs", (req, res) => {
  const logs = getChatLogs();
  res.json({ status: "success", count: logs.length, data: logs });
});

// 2. Clear all chat logs
app.post("/api/logs/clear", (req, res) => {
  saveChatLogs([]);
  res.json({ status: "success", message: "Database cleared successfully." });
});

// 3. Update feedback
app.post("/api/feedback", (req, res) => {
  const { chatId, feedback } = req.body;
  if (!chatId || !feedback) {
    res.status(400).json({ error: "Missing chatId or feedback direction." });
    return;
  }

  const logs = getChatLogs();
  const logIndex = logs.findIndex(log => log.id === chatId);

  if (logIndex !== -1) {
    logs[logIndex].feedback = feedback;
    saveChatLogs(logs);
    res.json({ status: "success", message: "Feedback updated successfully." });
  } else {
    res.status(404).json({ error: "Chat log not found." });
  }
});

// Helper for Tamil Translations
const TAMIL_RESPONSES: Record<string, typeof PREDEFINED_RESPONSES[keyof typeof PREDEFINED_RESPONSES]> = {
  help: {
    explanation: "சைபர்கார்டு AI-க்கு உங்களை வரவேற்கிறோம். நான் உங்கள் இணையப் பாதுகாப்பு விழிப்புணர்வு வழிகாட்டி. நீங்கள் /help, /password, /phishing, /malware, /network, /privacy போன்ற கட்டளைகளைப் பயன்படுத்தலாம்.",
    tips: [
      "இணையதளத்தில் பாதுகாப்பாக இருக்க வலுவான கடவுச்சொற்களைப் பயன்படுத்தவும்.",
      "தெரியாத நபர்களிடம் இருந்து வரும் இணைப்புகளை (links) கிளிக் செய்ய வேண்டாம்.",
      "உங்களது கணக்குகளில் இரு-காரணி அங்கீகாரத்தை (2FA) செயல்படுத்தவும்."
    ],
    example: "உதாரணம்: மின்னஞ்சலில் வரும் 'வெற்றிப் பரிசு' அறிவிப்புகள் போலியானவை.",
    doAndDont: {
      do: [
        "சந்தேகத்திற்குரிய மின்னஞ்சல்களை உடனடியாக நீக்கவும்.",
        "மென்பொருட்களை எப்போதும் புதுப்பித்துக் கொள்ளுங்கள்."
      ],
      dont: [
        "பொது வைஃபை (Public Wi-Fi) நெட்வொர்க்கில் வங்கிப் பரிவர்த்தனைகளை செய்ய வேண்டாம்.",
        "ஒரே கடவுச்சொல்லை பல கணக்குகளுக்குப் பயன்படுத்த வேண்டாம்."
      ]
    },
    learnMore: "பாதுகாப்பான இணையப் பழக்கங்களை அறிய இந்திய கணினி அவசரநிலைப் பதிலளிப்புக் குழு (CERT-In) இணையதளத்தைப் பார்வையிடவும்."
  }
};

// 4. Predefined Cybersecurity Responses
const PREDEFINED_RESPONSES = {
  help: {
    explanation: "Welcome to CyberGuard AI. I am your specialized cybersecurity awareness assistant. I provide instant guidance on passwords, phishing, malware, safe browsing, and emergency recovery.",
    tips: [
      "Use strong, unique passwords for every account.",
      "Enable Multi-Factor Authentication (MFA) wherever possible.",
      "Verify the sender's actual email address before clicking any links.",
      "Keep all software, browsers, and operating systems up to date."
    ],
    example: "Example: Typing '/password' to get password tips or asking 'How do I identify phishing?'",
    doAndDont: {
      do: [
        "Read cybersecurity tips regularly",
        "Report suspicious emails to your IT department or mail provider"
      ],
      dont: [
        "Don't ignore software update prompts",
        "Don't reuse the same password on multiple websites"
      ]
    },
    learnMore: "Explore resources on CISA.gov (Cybersecurity and Infrastructure Security Agency)."
  },
  password: {
    explanation: "Passwords are the primary keys to your digital life. A secure password acts as a strong shield, blocking automated hacking attacks such as brute-force or credential stuffing.",
    tips: [
      "Make passwords at least 12-16 characters long.",
      "Use a mix of uppercase, lowercase, numbers, and special symbols.",
      "Use passphrases (3-4 random words chained together like 'correct-horse-battery-staple').",
      "Use a trusted Password Manager to store and generate secure keys."
    ],
    example: "Weak: 'Qwerty1234' | Strong: 'Indigo-Forest-99#Gravity-Leap'",
    doAndDont: {
      do: [
        "Enable Two-Factor Authentication (2FA) for crucial email and financial accounts.",
        "Change your password immediately if a service announces a breach."
      ],
      dont: [
        "Do not write passwords on sticky notes attached to your monitor.",
        "Do not use easily guessable info like birthdates, pet names, or sequential numbers."
      ]
    },
    learnMore: "Check out the NIST (National Institute of Standards and Technology) Guidelines on Password Security."
  },
  phishing: {
    explanation: "Phishing is a social engineering attack where hackers impersonate reputable organizations (like banks, Netflix, or government agencies) to trick you into revealing usernames, passwords, or credit card details.",
    tips: [
      "Look closely at the sender's domain (e.g., 'netflix-support-update.com' instead of 'netflix.com').",
      "Look for artificial urgency (e.g., 'Your account will be suspended within 24 hours!').",
      "Hover over links to see the destination URL before clicking.",
      "Verify urgent requests via a secondary trusted channel (like calling the company's official number)."
    ],
    example: "Example: Receiving an email saying 'Urgent: PayPal Account Restricted' containing a link to a fake login portal.",
    doAndDont: {
      do: [
        "Bookmark legitimate login pages for your banking and email sites.",
        "Report phishing emails using your email provider's 'Report Phishing' button."
      ],
      dont: [
        "Do not input login credentials on pages that lack secure HTTPS or have misspelled domain names.",
        "Do not download attachments from unsolicited or unexpected senders."
      ]
    },
    learnMore: "Read phishing guides on Anti-Phishing Working Group (apwg.org) or FTC.gov."
  },
  malware: {
    explanation: "Malware (Malicious Software) is an umbrella term for viruses, ransomware, spyware, and trojans designed to damage, exploit, or steal data from your computer, phone, or network.",
    tips: [
      "Use an active, reputable antivirus and anti-malware scanner.",
      "Never download cracked software, keygens, or games from unofficial sources.",
      "Avoid plugging in random USB drives found in public places.",
      "Back up your important data regularly to an offline external hard drive or secure cloud storage."
    ],
    example: "Example: Downloading a PDF that actually ends in '.pdf.exe', which runs ransomware and encrypts your filesystem.",
    doAndDont: {
      do: [
        "Keep your system's built-in firewall turned on.",
        "Scan downloaded files with antivirus software before running them."
      ],
      dont: [
        "Never disable your antivirus scanner because a crack or keygen installer tells you to.",
        "Do not click 'Enable Content' or 'Enable Macros' on unexpected document attachments."
      ]
    },
    learnMore: "Read Malware prevention guidelines from AV-Comparatives or Microsoft Security Intelligence."
  },
  network: {
    explanation: "Network security protects your data in transit. Unsecured networks, especially public Wi-Fi, allow hackers to intercept your browsing traffic via 'Man-in-the-Middle' (MitM) attacks.",
    tips: [
      "Never do online banking or access sensitive personal accounts on public Wi-Fi without a secure VPN.",
      "Change your home Wi-Fi default router login username and password immediately.",
      "Use WPA3 or WPA2-AES encryption protocol for your home router.",
      "Disable 'Auto-Connect to open networks' on your phone and laptop."
    ],
    example: "Example: An attacker sets up a fake open Wi-Fi hotspot named 'Airport_Free_Wifi' to record all passwords entered by connected users.",
    doAndDont: {
      do: [
        "Ensure the sites you visit show the padlock icon and utilize 'HTTPS' for secure transport.",
        "Turn off Wi-Fi and Bluetooth on your devices when you are not actively using them."
      ],
      dont: [
        "Do not leave your home router configuration panel accessible from the wide internet.",
        "Do not connect to public open Wi-Fi networks that require no password or registration."
      ]
    },
    learnMore: "Check router configuration hardening guides on consumer websites or your ISP's security guidelines."
  },
  privacy: {
    explanation: "Online privacy is about controlling how much personal information you share with corporations, governments, and strangers. Oversharing on social media gives attackers fuel for phishing and identity theft.",
    tips: [
      "Set all social media accounts (Facebook, Instagram, LinkedIn) to 'Private' or 'Friends Only'.",
      "Do not post photos of boarding passes, concert tickets, keys, or work badges.",
      "Review app permissions on your phone; reject access to camera, location, or contacts if not necessary.",
      "Use privacy-focused browsers or search engines (like DuckDuckGo, Brave, or Firefox with privacy extensions)."
    ],
    example: "Example: Posting a picture celebrating a new car with the license plate visible, or checking into locations in real-time.",
    doAndDont: {
      do: [
        "Periodically search your own name online to see what information is publicly discoverable.",
        "Decline tracking cookies on websites when presented with cookie banner options."
      ],
      dont: [
        "Do not accept friend requests from profiles you don't know in real life.",
        "Do not complete random viral social media quizzes that ask for your mother's maiden name or first school."
      ]
    },
    learnMore: "Visit Electronic Frontier Foundation (eff.org) for consumer-oriented digital privacy guides."
  }
};

const EMERGENCY_RESPONSE = {
  explanation: "🚨 CRITICAL RECOVERY STEPS: Your cybersecurity safety is compromised. Do not panic, but act immediately to contain the damage.",
  tips: [
    "1. ISOLATE: If you suspect malware or a hacking session, immediately disconnect your computer/phone from the Wi-Fi and mobile data.",
    "2. PASSWORD RESET: Change your password immediately for the compromised account AND your primary email account.",
    "3. TERMINATE SESSIONS: Go to security settings of the service (e.g., Google Account, Instagram settings) and click 'Log out of all other devices'.",
    "4. SECURE 2FA: Enable Multi-Factor Authentication (MFA/2FA) using an authenticator app (like Google Authenticator).",
    "5. REPORT: Contact your bank immediately if financial info was exposed. Report identity scams on official government channels (e.g., Cybercrime.gov.in in India or IC3.gov in the US)."
  ],
  example: "Real-world priority: Hackers often compromise other accounts by resetting passwords via your email, so securing your email inbox is step #1.",
  doAndDont: {
    do: [
      "Check your sent emails and account activity logs for unauthorized actions.",
      "Inform close friends and family that your account was compromised so they do not fall for scams sent in your name."
    ],
    dont: [
      "Do not use the same compromised password on any other platform.",
      "Do not reply to the hacker or pay any blackmail/ransom demands, as it invites further extortion."
    ]
  },
  learnMore: "Visit IdentityTheft.gov (US) or Cybercrime.gov.in (India) for official, interactive recovery guidance.",
  source: "emergency" as const
};

// 5. Main Chatbot Router API
app.post("/api/chat", async (req, res) => {
  try {
    const { message, sessionId, tamilMode } = req.body;

    if (!message || typeof message !== "string") {
      res.status(400).json({ error: "Message must be a non-empty string." });
      return;
    }

    const cleanMsg = message.trim();
    const lowerMsg = cleanMsg.toLowerCase();
    const activeSessionId = sessionId || "session_demo";

    let matchedResponse: typeof PREDEFINED_RESPONSES[keyof typeof PREDEFINED_RESPONSES] | null = null;
    let source: "predefined" | "ai" | "emergency" = "predefined";

    // Detect emergency cybersecurity terms
    const emergencyKeywords = [
      "hacked", "hack", "compromised", "scammed", "clicked link", "clicked phishing",
      "gmail hacked", "instagram hacked", "facebook hacked", "whatsapp hacked",
      "stolen", "stole my", "someone logged in", "phishing link", "lost access"
    ];

    const isEmergency = emergencyKeywords.some(keyword => lowerMsg.includes(keyword));

    if (isEmergency) {
      matchedResponse = EMERGENCY_RESPONSE;
      source = "emergency";
    }

    // Direct Quick Command and Keyword Matching if not an emergency
    if (!matchedResponse) {
      if (lowerMsg === "/help" || lowerMsg === "help" || lowerMsg === "/welcome") {
        matchedResponse = PREDEFINED_RESPONSES.help;
      } else if (lowerMsg === "/password" || lowerMsg === "password") {
        matchedResponse = PREDEFINED_RESPONSES.password;
      } else if (lowerMsg === "/phishing" || lowerMsg === "phishing") {
        matchedResponse = PREDEFINED_RESPONSES.phishing;
      } else if (lowerMsg === "/malware" || lowerMsg === "malware") {
        matchedResponse = PREDEFINED_RESPONSES.malware;
      } else if (lowerMsg === "/network" || lowerMsg === "network") {
        matchedResponse = PREDEFINED_RESPONSES.network;
      } else if (lowerMsg === "/privacy" || lowerMsg === "privacy") {
        matchedResponse = PREDEFINED_RESPONSES.privacy;
      }
    }

    let finalResponse;

    if (matchedResponse) {
      // Use Predefined Response
      if (tamilMode) {
        // Provide Tamil equivalent or Tamil translated predefined message
        finalResponse = {
          explanation: `[தமிழ் மொழி] ${TAMIL_RESPONSES.help.explanation}\n\n(Original: ${matchedResponse.explanation})`,
          tips: matchedResponse.tips,
          example: matchedResponse.example,
          doAndDont: matchedResponse.doAndDont,
          learnMore: matchedResponse.learnMore,
          source: source
        };
      } else {
        finalResponse = {
          ...matchedResponse,
          source: source
        };
      }
    } else if (ai) {
      // Call Google Gemini API
      try {
        console.log(`[Gemini SDK Request] Sending user query to Gemini: "${cleanMsg}"`);
        const responseSchema = {
          type: Type.OBJECT,
          properties: {
            explanation: {
              type: Type.STRING,
              description: "A friendly, professional 2-3 sentence overview answering the user query from a cybersecurity standpoint."
            },
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 concise, highly practical, actionable security tips for the user."
            },
            example: {
              type: Type.STRING,
              description: "A concrete, real-world example explaining how this threat manifests or how to practice this safety rule."
            },
            doAndDont: {
              type: Type.OBJECT,
              properties: {
                do: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "2 crucial things the user SHOULD do."
                },
                dont: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "2 crucial things the user MUST avoid."
                }
              },
              required: ["do", "dont"]
            },
            learnMore: {
              type: Type.STRING,
              description: "A recommendation of an official agency (like CISA, FTC, or CERT-In) or specialized resources to check out."
            }
          },
          required: ["explanation", "tips", "example", "doAndDont", "learnMore"]
        };

        const systemInstruction = `You are CyberGuard AI, a professional and extremely knowledgeable cybersecurity awareness chatbot.
Your goal is to educate the user about cybersecurity, phishing, password safety, malware, social engineering, and safe browsing.
You must strictly respond in structured JSON matching the provided schema.
Always keep your suggestions friendly, authoritative, simple, and direct. Avoid complex computer science jargon; focus on actionable user safety.
If the user's message is completely unrelated to cybersecurity, computer safety, digital privacy, or general computer tech, politely guide them back to cybersecurity topics while still returning the correct schema structure (stating that you are a cyber safety expert).
${tamilMode ? "The user requested the response in Tamil. Please write all JSON field text values in elegant, highly professional Tamil script." : ""}`;

        // Implement automatic model fallback and exponential backoff
        const fallbackModels = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
        const backoffTimesMs = [2000, 4000, 8000];
        let successfulResponse: any = null;
        let lastError: any = null;

        for (let m = 0; m < fallbackModels.length; m++) {
          const currentModel = fallbackModels[m];
          let attempt = 1;
          const maxAttempts = 4; // 1 initial + 3 retries

          while (attempt <= maxAttempts) {
            try {
              console.log(`[Gemini SDK Request] Attempting model "${currentModel}" (Attempt ${attempt}/${maxAttempts}) for user query: "${cleanMsg}"`);

              const response = await ai.models.generateContent({
                model: currentModel,
                contents: cleanMsg,
                config: {
                  systemInstruction: systemInstruction,
                  responseMimeType: "application/json",
                  // @ts-ignore
                  responseSchema: responseSchema,
                  temperature: 0.7
                }
              });

              const textResponse = response.text;
              console.log(`[Gemini SDK Response] Raw Response (Model: ${currentModel}):`, textResponse);

              if (textResponse) {
                const parsed = JSON.parse(textResponse.trim());
                successfulResponse = {
                  explanation: parsed.explanation || "",
                  tips: parsed.tips || [],
                  example: parsed.example || "",
                  doAndDont: parsed.doAndDont || { do: [], dont: [] },
                  learnMore: parsed.learnMore || "Visit CISA.gov for more details.",
                  source: "ai" as const
                };
                break; // Break the retry loop on success
              } else {
                throw new Error("Empty text response from Gemini API.");
              }
            } catch (err: any) {
              lastError = err;
              const errMsg = err?.message || String(err);
              const errStatus = err?.status || err?.statusCode || err?.code || (err?.error?.code) || "UNKNOWN_CODE";
              
              // Log exact HTTP status/error details
              console.error(`[Gemini SDK Error] Model: "${currentModel}", Attempt: ${attempt}, Status: ${errStatus}, Error: ${errMsg}`);

              // Check if it's 503 or transient/high demand
              const lowerErrMsg = errMsg.toLowerCase();
              const isTransient = (
                errStatus === 503 ||
                errStatus === "503" ||
                lowerErrMsg.includes("503") ||
                lowerErrMsg.includes("unavailable") ||
                lowerErrMsg.includes("temporary") ||
                lowerErrMsg.includes("high demand") ||
                lowerErrMsg.includes("busy") ||
                lowerErrMsg.includes("resource_exhausted")
              );

              if (isTransient) {
                if (attempt < maxAttempts) {
                  const delayMs = backoffTimesMs[attempt - 1];
                  console.warn(`CyberGuard AI is temporarily busy. Retrying model "${currentModel}" in ${delayMs / 1000} seconds...`);
                  await new Promise((resolve) => setTimeout(resolve, delayMs));
                  attempt++;
                  continue; // Retry same model
                } else {
                  console.warn(`Model "${currentModel}" failed after ${maxAttempts} attempts. Moving to next fallback model.`);
                }
              } else {
                console.warn(`Non-transient error on model "${currentModel}". Skipping immediately to next model.`);
                break; // Skip to next model immediately
              }
            }
            attempt++;
          }

          if (successfulResponse) {
            break; // Exit the model loop on success
          }
        }

        if (successfulResponse) {
          finalResponse = successfulResponse;
        } else {
          // Both fallback models and all retries failed
          const lastErrMsg = lastError?.message || String(lastError);
          const lastErrStatus = lastError?.status || lastError?.statusCode || lastError?.code || "UNKNOWN";
          console.error(`[Gemini SDK Failure] All fallback models and retries failed. Last Error Status: ${lastErrStatus}, Msg: ${lastErrMsg}`);

          // Display a user-friendly error message instead of exposing raw JSON error
          finalResponse = {
            explanation: `⚠️ CyberGuard AI is temporarily busy. We are experiencing high query volumes across all our secure backup servers. Please try sending your message again in a few moments.`,
            tips: [
              "Wait a few seconds and try resubmitting your inquiry.",
              "Ensure your internet connection is stable and active.",
              "Verify that your GEMINI_API_KEY is active and valid if you are running this in a custom development environment."
            ],
            example: `Diagnostic Info: Connection failed with last model error (${lastErrStatus})`,
            doAndDont: {
              do: [
                "Give the AI servers 10-15 seconds to recover from high traffic.",
                "Verify your developer credentials inside the Settings -> Secrets panel."
              ],
              dont: [
                "Do not spam multiple requests continuously, which might worsen high-demand limits.",
                "Do not expose your private API credentials in client-side code."
              ]
            },
            learnMore: "Consult official Google Gemini API status updates or try again shortly.",
            source: "predefined" as const
          };
        }
      } catch (outerError: any) {
        console.error("Critical outer error in Gemini router:", outerError);
        finalResponse = {
          explanation: `⚠️ CyberGuard AI is temporarily busy. Connection error: ${outerError?.message || outerError}. Please try again.`,
          tips: ["Verify GEMINI_API_KEY is configured in the environment."],
          example: String(outerError),
          doAndDont: {
            do: ["Check server logs for errors."],
            dont: ["Do not expose API secrets."]
          },
          learnMore: "Google Gemini API error handling.",
          source: "predefined" as const
        };
      }
    } else {
      // Local fallback if no Gemini client initialized (Offline demo mode)
      finalResponse = {
        explanation: `Thank you for asking about "${cleanMsg}". (Note: Chatbot is in offline education mode because GEMINI_API_KEY is not defined). I am dedicated to keeping you safe from cyber threats.`,
        tips: [
          "Set up strong, unique passwords with a password manager.",
          "Inspect domain links closely before entering credentials.",
          "Keep hardware systems and firewalls fully enabled."
        ],
        example: "Many common cyberattacks rely on credential theft and lack of software updates.",
        doAndDont: {
          do: ["Verify identity credentials of sender.", "Set accounts to private on social networks."],
          dont: ["Never reuse security credentials across platforms.", "Never share multi-factor verification PIN codes."]
        },
        learnMore: "Consult APWG.org for full reports on contemporary phishing and scams.",
        source: "predefined" as const
      };
    }

    // Save Chat Log to local JSON file database
    const chatLog: ChatLog = {
      id: "log_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      sessionId: activeSessionId,
      userMessage: cleanMsg,
      botResponse: finalResponse,
      timestamp: new Date().toISOString(),
      feedback: null
    };

    const logs = getChatLogs();
    logs.unshift(chatLog); // Prepend new logs to display recent first
    saveChatLogs(logs);

    res.json({
      status: "success",
      chatId: chatLog.id,
      response: finalResponse
    });

  } catch (error) {
    console.error("General API Error inside /api/chat:", error);
    res.status(500).json({ error: "An unexpected server error occurred." });
  }
});

// Start Express server and serve Vite dev middleware or production bundle
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // In development mode, mount Vite middleware to handle live code editing on port 3000
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
    console.log("CyberGuard AI: Dev server initialized with Vite middleware.");
  } else {
    // In production mode, serve compiled static files from dist directory
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("CyberGuard AI: Production mode active. Serving static files.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CyberGuard AI is running on http://localhost:${PORT}`);
  });
}

startServer();
