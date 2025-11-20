const { Client, LocalAuth } = require("whatsapp-web.js");
const QRCode = require("qrcode");
const express = require("express");

const app = express();
app.use(express.json());

let groupId = "YOUR_GROUP_ID@g.us"; // Replace with your group ID

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { headless: true, args: ["--no-sandbox","--disable-setuid-sandbox"] }
});

client.on("qr", (qr) => {
  QRCode.toFile("whatsapp-qr.png", qr, (err) => {
    if (err) console.error(err);
    console.log("QR saved as whatsapp-qr.png. Download and scan it with WhatsApp.");
  });
});

client.on("ready", async () => {
  console.log("WhatsApp bot is ready!");
});

client.initialize();

app.post("/trigger", async (req, res) => {
  const msg = req.body.message || "🚍 Bus Alert!";
  try {
    const chat = await client.getChatById(groupId);
    await chat.sendMessage(msg);
    console.log(`Message sent: ${msg}`);
    res.send("Message sent to WhatsApp group");
  } catch (err) {
    console.error(err);
    res.status(500).send("Failed to send message");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
