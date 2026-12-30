
const express = require("express");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const GRAPH_VERSION = process.env.GRAPH_API_VERSION || "v22.0";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// Home
app.get("/", (req, res) => {
  res.status(200).send("TokraBari AI Bot is running!");
});

// Facebook Webhook Verification
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("Webhook verified successfully!");
    return res.status(200).send(challenge);
  }

  console.log("Webhook verification failed!");
  return res.sendStatus(403);
});

// Gemini AI
async function askAI(message) {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY missing");
  }

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

  const prompt = `
তুমি TokraBari নামের একটি বাংলা অনলাইন ফুড শপের AI কাস্টমার সার্ভিস প্রতিনিধি।

আমাদের পণ্যের ধরন:
- বিভিন্ন ফলের শুকনো গুঁড়া
- মসলা গুঁড়া
- আদা ও রসুনের গুঁড়া
- ধনিয়া গুঁড়া
- অন্যান্য প্রাকৃতিক খাদ্যপণ্য।

নিয়ম:
1. সবসময় ভদ্র, সুন্দর ও সহজ বাংলায় উত্তর দেবে।
2. গ্রাহক ইংরেজিতে লিখলে ইংরেজিতে উত্তর দিতে পারবে।
3. পণ্যের দাম, স্টক, ডেলিভারি চার্জ বা অফার জানা না থাকলে বানিয়ে বলবে না।
4. প্রয়োজন হলে পণ্যের নাম ও পরিমাণ জানতে চাইবে।
5. অর্ডার করতে চাইলে গ্রাহকের নাম, ফোন নম্বর ও ঠিকানা জানতে চাইবে।
6. গ্রাহককে অপ্রয়োজনীয় বড় উত্তর দেবে না।
7. নিজের পরিচয় TokraBari AI Assistant হিসেবে দিতে পারবে।

গ্রাহকের মেসেজ:
${message}
`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: prompt
            }
          ]
        }
      ],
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
    console.error("Gemini returned no text:", data);
    throw new Error("Empty Gemini response");
  }

  return reply;
}

// Facebook Messenger Reply
async function sendMessage(senderId, message) {
  if (!PAGE_ACCESS_TOKEN) {
    throw new Error("PAGE_ACCESS_TOKEN missing");
  }

  const url =
    `https://graph.facebook.com/${GRAPH_VERSION}/me/messages?access_token=${encodeURIComponent(PAGE_ACCESS_TOKEN)}`;

  // Messenger text limit
  const text = message.slice(0, 2000);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      recipient: {
        id: senderId
      },
      messaging_type: "RESPONSE",
      message: {
        text
      }
    })
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("Facebook Send API Error:", data);
    throw new Error("Facebook message sending failed");
  }

  console.log("Facebook reply sent successfully!", data);
}

// Process incoming messages
async function processMessage(senderId, message) {
  try {
    console.log("Customer message received:", message);

    const reply = await askAI(message);

    await sendMessage(senderId, reply);

  } catch (error) {
    console.error("Bot Error:", error.message);
  }
}

// Facebook Incoming Webhook
app.post("/webhook", (req, res) => {
  console.log("Webhook event received!");

  // Respond quickly to Facebook
  res.sendStatus(200);

  if (req.body.object !== "page") {
    console.log("Not a page event");
    return;
  }

  for (const entry of req.body.entry || []) {
    for (const event of entry.messaging || []) {

      if (!event.message?.text || event.message.is_echo) {
        continue;
      }

      const senderId = event.sender?.id;
      const message = event.message.text;

      if (!senderId) {
        continue;
      }

      processMessage(senderId, message);
    }
  }
});

// Start Server
app.listen(PORT, () => {
  console.log("TokraBari AI Bot started!");
  console.log("Webhook endpoint is ready!");
  console.log("Gemini model:", GEMINI_MODEL);
});
