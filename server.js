const express = require("express");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GRAPH_VERSION = process.env.GRAPH_API_VERSION || "v22.0";

app.get("/", (req, res) => {
  res.send("TokraBari AI Bot is running!");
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

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `তুমি TokraBari-এর কাস্টমার সার্ভিস বট।
বাংলায় ভদ্রভাবে উত্তর দেবে।
পণ্যের অজানা দাম বা তথ্য বানিয়ে বলবে না।
অর্ডারের জন্য নাম, ফোন ও ঠিকানা জানতে চাইবে।

কাস্টমারের প্রশ্ন: ${message}`
          }]
        }]
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error("Gemini API Error:", data);
    throw new Error("Gemini API request failed");
  }

  return data.candidates?.[0]?.content?.parts?.[0]?.text
    || "দুঃখিত, একটু পরে আবার চেষ্টা করুন।";
}

// Facebook Messenger Reply
async function sendMessage(id, message) {
  if (!PAGE_ACCESS_TOKEN) {
    throw new Error("PAGE_ACCESS_TOKEN missing");
  }

  const response = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/me/messages?access_token=${PAGE_ACCESS_TOKEN}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        recipient: { id },
        messaging_type: "RESPONSE",
        message: { text: message }
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error("Facebook Send API Error:", data);
    throw new Error("Facebook message sending failed");
  }

  console.log("Facebook reply sent successfully!");
}

// Incoming Messenger Messages
app.post("/webhook", (req, res) => {
  console.log("Webhook event received!");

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

      const sender = event.sender.id;
      const message = event.message.text;

      console.log("Customer message received:", message);

      askAI(message)
        .then(reply => sendMessage(sender, reply))
        .catch(error => {
          console.error("Bot Error:", error.message);
        });
    }
  }
});

app.listen(PORT, () => {
  console.log("TokraBari AI Bot started!");
  console.log("Webhook endpoint is ready!");
});
