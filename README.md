# CyberGuard AI - Intelligent Security Awareness Platform

CyberGuard AI is a professional, responsive, and highly interactive cybersecurity education platform and chatbot. It empowers users to spot phishing emails, evaluate password entropy, take defensive academy drills, and ask cybersecurity questions in a fully structured generative sandbox environment.

---

## 🚀 Key Modules & Features

### 1. **Bilingual CyberGuard Chatbot**
- **Hybrid Intent Matching**: Handles direct quick commands (`/help`, `/password`, `/phishing`, `/malware`, `/network`, `/privacy`) instantly without incurring API cost.
- **Emergency Terms Override**: Immediately detects safety critical terms (e.g. *hacked*, *compromised*, *clicked suspicious link*) and serves an actionable emergency containment checklist.
- **Generative AI Responses**: Utilizes the modern **Google Gemini 3.5 Flash** model with custom schemas to structure custom cyber advisories into concise paragraphs, practical tips, concrete examples, DOs/DON'Ts, and official agency references.
- **Bilingual support**: Features a high-contrast **Tamil Language Mode (தமிழ்)** supporting full Tamil-script advice and query explanations.
- **Feedback & Rating System**: Users can mark bot responses as 👍 Helpful or 👎 Not Helpful. Ratings are persistently saved to the database.

### 2. **Academy Defensive Quiz**
- Features multiple interactive scenarios focusing on modern threats (such as Ransomware, credential stuffing, open Wi-Fi sniffing, social engineering).
- Highlights deep defensive rationale and expert recommendations upon submission.

### 3. **Threat Sandbox Simulator**
- Mimics a desktop mail client interface to analyze real-world headers and body texts.
- Highlights deceptive domain markers and specific artificial urgency triggers upon user interaction.

### 4. **Vulnerability Password Scanner**
- Audits passwords in real-time against 5 key cryptographic complexity criteria.
- Features an un-crackable military-grade passphrase generator.

### 5. **Admin Database Console**
- A live diagnostic dashboard connected directly to the persistent backend storage.
- Displays total chat interactions, feedback percentages, and full log structures with a single-click database wipe tool.

---

## 🛠️ Project Stack & Porting

### **Modern Full-Stack Runtime (Active)**
- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide icons
- **Backend API**: Node.js & Express
- **Database Layer**: File-based persistent JSON Database (`/data/chat_logs.json`)
- **Generative SDK**: `@google/genai` (V2.4.0)

### **College Evaluation Guide (XAMPP Porting)**
For college demonstrations utilizing the classic **Apache / PHP / MySQL** architecture specified in your layout plan:
1. Copy files under `CyberGuardAI/` to your local XAMPP directory (`C:/xampp/htdocs/CyberGuardAI/`).
2. Create a MySQL database named `cyberguard_ai` via `phpMyAdmin`.
3. Import the schema template containing the `chat_logs` logs table with feedback parameters.
4. Replace the API token inside `config.php` with your Gemini credentials to start serving local PHP sessions!

---

## 🔒 Security Configuration
- To protect secrets, the **Gemini API Key** is managed entirely server-side, never exposed to client-side browsers.
- Automatically handles network blips or missing API keys gracefully with elegant pre-configured offline guides.
