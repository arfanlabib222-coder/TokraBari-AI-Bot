
const express = require("express");
const crypto = require("crypto");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const GRAPH_VERSION = process.env.GRAPH_API_VERSION || "v22.0";

const SESSION_SECRET = process.env.SESSION_SECRET || ADMIN_PASSWORD;

const DEFAULTS = {
  welcome_message: "আসসালামু আলাইকুম! TokraBari-তে আপনাকে স্বাগতম।",
  product_info: "আমরা বিভিন্ন ফলের গুঁড়া, মসলা গুঁড়া, আদা, রসুন ও অন্যান্য প্রাকৃতিক খাদ্যপণ্য বিক্রি করি।",
  delivery_info: "ডেলিভারি চার্জ ও সময় জানতে আমাদের সঙ্গে যোগাযোগ করুন।",
  order_info: "অর্ডার করতে আপনার নাম, ফোন নম্বর ও ঠিকানা দিন।",
  ai_tone: "ভদ্র, বন্ধুত্বপূর্ণ ও সহজ বাংলায় উত্তর দেবে।"
};

const LABELS = {
  welcome_message: "Welcome Message",
  product_info: "পণ্যের নাম, বিবরণ ও দাম",
  delivery_info: "ডেলিভারি তথ্য",
  order_info: "অর্ডারের নিয়ম",
  ai_tone: "AI-এর উত্তর দেওয়ার ধরন"
};

const escapeHTML = (value) =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);

// Home
app.get("/", (req, res) => {
  res.send("TokraBari AI Bot is running!");
});

// PRIVACY POLICY
app.get("/privacy", (req, res) => {
  res.type("html").send(`<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>TokraBari Privacy Policy</title>
<style>
body {
  font-family: Arial, sans-serif;
  line-height: 1.7;
  max-width: 850px;
  margin: 30px auto;
  padding: 0 18px;
  color: #263326;
}
h1, h2 { color: #426344; }
</style>
</head>
<body>
<h1>TokraBari Privacy Policy</h1>
<p><strong>সর্বশেষ হালনাগাদ:</strong> ৩০ ডিসেম্বর ২০২৬</p>

<p>TokraBari গ্রাহকদের গোপনীয়তাকে সম্মান করে। এই নীতিতে আমাদের Facebook Messenger AI Bot ব্যবহারের সময় তথ্য কীভাবে প্রক্রিয়াকরণ করা হয় তা ব্যাখ্যা করা হয়েছে।</p>

<h2>১. কোন তথ্য প্রক্রিয়াকরণ করা হয়</h2>
<p>Messenger-এ পাঠানো বার্তা এবং উত্তর দেওয়ার জন্য প্রয়োজনীয় Messenger sender identifier বট প্রক্রিয়াকরণ করে। আপনি স্বেচ্ছায় নাম, ফোন নম্বর, ঠিকানা বা অর্ডারের তথ্য দিলে সেগুলোও আপনার অনুরোধের সহায়তার জন্য প্রক্রিয়াকৃত হতে পারে। প্রয়োজন না হলে সংবেদনশীল ব্যক্তিগত তথ্য পাঠাবেন না।</p>

<h2>২. তথ্য কীভাবে ব্যবহার করা হয়</h2>
<p>আপনার প্রশ্নের উত্তর দেওয়া, পণ্যের তথ্য জানানো এবং ডেলিভারি বা অর্ডার-সংক্রান্ত সহায়তার জন্য বার্তা ব্যবহার করা হয়। AI উত্তর তৈরি করার জন্য বার্তার লেখা Google Gemini সেবায় পাঠানো হয়।</p>

<h2>৩. তৃতীয় পক্ষের সেবা</h2>
<p>বট পরিচালনায় Meta/Facebook Messenger, Google Gemini, Render এবং Supabase ব্যবহার করা হয়। এসব সেবা তাদের নিজস্ব গোপনীয়তা নীতি অনুযায়ী তথ্য প্রক্রিয়াকরণ করতে পারে। গ্রাহকের কথোপকথন Supabase-এ আলাদাভাবে সংরক্ষণ করা হয় না; তবে Render-এর কার্যক্রমের লগে বার্তার লেখা সাময়িকভাবে থাকতে পারে।</p>

<h2>৪. তথ্য শেয়ার ও নিরাপত্তা</h2>
<p>আমরা ব্যক্তিগত তথ্য বিক্রি করি না। সেবা পরিচালনা এবং আইনগত বাধ্যবাধকতা পূরণের প্রয়োজন ছাড়া তথ্য শেয়ার করার উদ্দেশ্য নেই। ইন্টারনেটের মাধ্যমে তথ্য আদান-প্রদানে সম্পূর্ণ নিরাপত্তার নিশ্চয়তা দেওয়া যায় না।</p>

<h2>৫. তথ্য মুছে ফেলার অনুরোধ</h2>
<p>তথ্য-সংক্রান্ত অনুরোধ বা মুছে ফেলার অনুরোধ জানাতে TokraBari Facebook Page-এ মেসেজ করুন অথবা arfanlabib222@gmail.com ঠিকানায় ইমেইল করুন। তৃতীয় পক্ষের নিজস্ব সংরক্ষণ নীতি প্রযোজ্য হতে পারে।</p>

<h2>৬. শিশুদের গোপনীয়তা</h2>
<p>আমাদের বট শিশুদের কাছ থেকে জেনে-শুনে ব্যক্তিগত তথ্য সংগ্রহের জন্য তৈরি করা হয়নি।</p>

<h2>৭. নীতির পরিবর্তন</h2>
<p>সেবা বা তথ্য প্রক্রিয়াকরণে পরিবর্তন হলে এই নীতি হালনাগাদ করা হতে পারে।</p>

<h2>৮. যোগাযোগ</h2>
<p>Facebook Page: Tokra-Bari</p>
<p>Email: arfanlabib222@gmail.com</p>
</body>
</html>`);
});

// Supabase helpers
async function supabaseRequest(path, options = {}) {
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
    throw new Error("Supabase environment variables missing");
  }

  const base = SUPABASE_URL.replace(/\/+$/, "");

  const response = await fetch(
    `${base}/rest/v1/${path}`,
    {
      ...options,
      headers: {
        "apikey": SUPABASE_SECRET_KEY,
        "Content-Type": "application/json",
        ...options.headers
      }
    }
  );

  const resultText = await response.text();

  if (!response.ok) {
    console.error("Supabase Error:", resultText);
    throw new Error("Supabase request failed");
  }

  return resultText ? JSON.parse(resultText) : null;
}

async function getSettings() {
  const rows = await supabaseRequest(
    "bot_settings?select=setting_key,setting_value"
  );

  const settings = { ...DEFAULTS };

  for (const row of rows || []) {
    settings[row.setting_key] = row.setting_value;
  }

  return settings;
}

async function saveSettings(settings) {
  const rows = Object.entries(settings).map(([key, value]) => ({
    setting_key: key,
    setting_value: value,
    updated_at: new Date().toISOString()
  }));

  await supabaseRequest(
    "bot_settings?on_conflict=setting_key",
    {
      method: "POST",
      headers: {
        "Prefer": "resolution=merge-duplicates,return=minimal"
      },
      body: JSON.stringify(rows)
    }
  );
}

// Admin session
function createSession() {
  const expires = Date.now() + 24 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({ expires })
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

function validSession(req) {
  if (!SESSION_SECRET) return false;

  const cookie = req.headers.cookie || "";
  const match = cookie.match(/(?:^|;\s*)tokra_admin=([^;]+)/);

  if (!match) return false;

  const parts = match[1].split(".");
  if (parts.length !== 2) return false;

  const [payload, signature] = parts;

  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString()
    );

    return data.expires > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req, res, next) {
  if (!validSession(req)) {
    return res.redirect("/admin");
  }

  next();
}

// Admin login page
function loginPage(error = "") {
  return `
  <!DOCTYPE html>
  <html lang="bn">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>TokraBari Admin Login</title>
    <style>
      body {
        background:#f5f1e8;
        font-family:Arial,sans-serif;
        padding:25px;
      }
      .box {
        max-width:400px;
        margin:70px auto;
        background:white;
        padding:25px;
        border-radius:15px;
        box-shadow:0 4px 20px #0001;
      }
      h2 {color:#426344;text-align:center}
      input,button {
        width:100%;
        padding:14px;
        margin-top:15px;
        box-sizing:border-box;
        border-radius:8px;
        font-size:16px;
      }
      input {border:1px solid #ccc}
      button {
        background:#426344;
        color:white;
        border:0;
        font-weight:bold;
      }
      .error {color:#c22;text-align:center}
    </style>
  </head>
  <body>
    <div class="box">
      <h2>TokraBari Admin</h2>
      <p style="text-align:center">Admin Panel Login</p>
      ${error ? `<p class="error">${escapeHTML(error)}</p>` : ""}
      <form method="POST" action="/admin/login">
        <input type="password" name="password"
          placeholder="Admin Password" required>
        <button type="submit">Login</button>
      </form>
    </div>
  </body>
  </html>`;
}

app.get("/admin", (req, res) => {
  if (validSession(req)) {
    return res.redirect("/admin/panel");
  }

  res.send(loginPage());
});

app.post("/admin/login", (req, res) => {
  if (!ADMIN_PASSWORD || !SESSION_SECRET) {
    return res.status(500).send("Admin environment missing.");
  }

  const supplied = Buffer.from(String(req.body.password || ""));
  const expected = Buffer.from(ADMIN_PASSWORD);

  const matches =
    supplied.length === expected.length &&
    crypto.timingSafeEqual(supplied, expected);

  if (!matches) {
    return res.status(401).send(loginPage("Password ভুল হয়েছে!"));
  }

  res.setHeader(
    "Set-Cookie",
    `tokra_admin=${createSession()}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=86400`
  );

  res.redirect("/admin/panel");
});

// Admin dashboard
app.get("/admin/panel", requireAdmin, async (req, res) => {
  try {
    const settings = await getSettings();

    const fields = Object.entries(LABELS).map(([key, label]) => `
      <label>${escapeHTML(label)}</label>
      <textarea name="${key}" rows="5">${escapeHTML(settings[key] || "")}</textarea>
    `).join("");

    res.send(`
    <!DOCTYPE html>
    <html lang="bn">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>TokraBari Admin Panel</title>
      <style>
        body {
          margin:0;
          padding:18px;
          background:#f5f1e8;
          font-family:Arial,sans-serif;
        }
        .container {
          max-width:650px;
          margin:auto;
        }
        .header {
          background:#426344;
          color:white;
          padding:22px;
          border-radius:14px;
          margin-bottom:20px;
        }
        .card {
          background:white;
          padding:20px;
          border-radius:12px;
          margin-bottom:15px;
        }
        label {
          display:block;
          font-weight:bold;
          margin:15px 0 8px;
        }
        textarea {
          width:100%;
          box-sizing:border-box;
          padding:12px;
          border:1px solid #ccc;
          border-radius:8px;
          font-size:15px;
          resize:vertical;
        }
        button {
          width:100%;
          padding:15px;
          background:#426344;
          color:white;
          border:0;
          border-radius:9px;
          font-size:17px;
          font-weight:bold;
        }
        .logout {
          background:#777;
          margin-top:12px;
        }
        .note {color:#666;font-size:13px}
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>TokraBari Admin Panel</h2>
          <p>আপনার বটের তথ্য এখান থেকে পরিবর্তন করুন।</p>
        </div>

        <form method="POST" action="/admin/save">
          <div class="card">
            ${fields}
          </div>
          <button type="submit">Save All Changes</button>
        </form>

        <p class="note">
          পরিবর্তনগুলো Supabase Database-এ সংরক্ষিত হবে।
        </p>

        <form method="POST" action="/admin/logout">
          <button class="logout" type="submit">Logout</button>
        </form>
      </div>
    </body>
    </html>
    `);
  } catch (error) {
    console.error("Admin Panel Error:", error);
    res.status(500).send("Database error. Check Render Logs.");
  }
});

// Save settings
app.post("/admin/save", requireAdmin, async (req, res) => {
  try {
    const settings = {};

    for (const key of Object.keys(LABELS)) {
      settings[key] = String(req.body[key] || "").slice(0, 10000);
    }

    await saveSettings(settings);

    res.send(`
      <meta name="viewport" content="width=device-width">
      <div style="font-family:Arial;text-align:center;padding:40px">
        <h2>সফলভাবে সংরক্ষিত হয়েছে!</h2>
        <p>TokraBari Bot-এর তথ্য আপডেট হয়েছে।</p>
        <a href="/admin/panel">Admin Panel-এ ফিরে যান</a>
      </div>
    `);
  } catch (error) {
    console.error("Settings Save Error:", error);
    res.status(500).send("Save failed. Check Render Logs.");
  }
});

// Logout
app.post("/admin/logout", requireAdmin, (req, res) => {
  res.setHeader(
    "Set-Cookie",
    "tokra_admin=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0"
  );
  res.redirect("/admin");
});

// Gemini AI
async function askAI(message) {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY missing");
  }

  const settings = await getSettings();

  const prompt = `
তুমি TokraBari অনলাইন ফুড শপের AI Customer Assistant।

স্বাগতম বার্তা:
${settings.welcome_message}

আমাদের পণ্যের তথ্য:
${settings.product_info}

ডেলিভারি তথ্য:
${settings.delivery_info}

অর্ডারের নিয়ম:
${settings.order_info}

উত্তর দেওয়ার ধরন:
${settings.ai_tone}

নিয়ম:
- গ্রাহকের প্রশ্ন অনুযায়ী উত্তর দেবে।
- অজানা দাম, স্টক বা অফার বানিয়ে বলবে না।
- গ্রাহককে ভদ্রভাবে সাহায্য করবে।
- অপ্রয়োজনীয় বড় উত্তর দেবে না।
- প্রয়োজন হলে অর্ডারের জন্য নাম, ফোন ও ঠিকানা চাইবে।
- গ্রাহক প্রথমবার কথা বললে উপযুক্তভাবে স্বাগত জানাবে।

গ্রাহকের মেসেজ:
${message}
`;

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 700
      }
    })
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("Gemini API Error:", data);
    throw new Error("Gemini API request failed");
  }

  const reply = data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("")
    .trim();

  if (!reply) {
    throw new Error("Gemini returned empty response");
  }

  return reply;
}

// Facebook Messenger
async function sendMessage(senderId, message) {
  if (!PAGE_ACCESS_TOKEN) {
    throw new Error("PAGE_ACCESS_TOKEN missing");
  }

  const url =
    `https://graph.facebook.com/${GRAPH_VERSION}/me/messages?access_token=${encodeURIComponent(PAGE_ACCESS_TOKEN)}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      recipient: { id: senderId },
      messaging_type: "RESPONSE",
      message: { text: message.slice(0, 2000) }
    })
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("Facebook Send API Error:", data);
    throw new Error("Facebook message sending failed");
  }

  console.log("Facebook reply sent successfully!");
}

async function processMessage(senderId, message) {
  try {
    console.log("Customer message received:", message);

    const reply = await askAI(message);

    await sendMessage(senderId, reply);
  } catch (error) {
    console.error("Bot Error:", error.message);
  }
}

// Facebook Webhook Verification
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("Webhook verified!");
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

// Facebook Incoming Messages
app.post("/webhook", (req, res) => {
  console.log("Webhook event received!");

  res.sendStatus(200);

  if (req.body.object !== "page") return;

  for (const entry of req.body.entry || []) {
    for (const event of entry.messaging || []) {
      if (!event.message?.text || event.message.is_echo) continue;

      const senderId = event.sender?.id;
      const message = event.message.text;

      if (senderId) {
        processMessage(senderId, message);
      }
    }
  }
});

// Start
app.listen(PORT, () => {
  console.log("TokraBari AI Bot started!");
  console.log("Admin Panel: /admin");
  console.log("Webhook endpoint ready!");
  console.log("Gemini model:", GEMINI_MODEL);
});
