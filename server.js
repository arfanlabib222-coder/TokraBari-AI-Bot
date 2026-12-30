
const express = require("express");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.get("/", (req, res) => {
  res.send("TokraBari AI Bot is running!");
});

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }

  res.sendStatus(403);
});

async function askAI(message) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `তুমি TokraBari-এর কাস্টমার সার্ভিস বট।
বাংলায় ভদ্রভাবে উত্তর দেবে।
পণ্য সম্পর্কে অজানা দাম বা তথ্য বানিয়ে বলবে না।
অর্ডারের জন্য কাস্টমারের নাম, ফোন ও ঠিকানা জানতে চাইবে।

কাস্টমারের প্রশ্ন: ${message}`
          }]
        }]
      })
    }
  );

  const data = await response.json();

  return data.candidates?.[0]?.content?.parts?.[0]?.text
    || "দুঃখিত, একটু পরে আবার চেষ্টা করুন।";
}

async function sendMessage(id, message) {
  await fetch(
    `https://graph.facebook.com/${process.env.GRAPH_API_VERSION || "v22.0"}/me/messages?access_token=${PAGE_ACCESS_TOKEN}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipient: { id },
        messaging_type: "RESPONSE",
        message: { text: message }
      })
    }
  );
}

app.post("/webhook", (req, res) => {
  res.sendStatus(200);

  if (req.body.object !== "page") return;

  for (const entry of req.body.entry || []) {
    for (const event of entry.messaging || []) {
      if (!event.message?.text || event.message.is_echo) continue;

      const sender = event.sender.id;

      askAI(event.message.text)
        .then(reply => sendMessage(sender, reply))
        .catch(err => console.error(err));
    }
  }
});

app.listen(PORT, () => {
  console.log("TokraBari AI Bot started!");
});
