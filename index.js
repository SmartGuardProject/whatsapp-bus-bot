// ==================== IMPORTS ====================
const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const express = require("express");

// ==================== EXPRESS SETUP ====================
const app = express();
app.use(express.json());

// ✅ Replace this with your WhatsApp group ID
let groupId = "120363421645751856@g.us"; // example group ID

// ==================== WHATSAPP CLIENT ====================
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { 
        headless: true,
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-gpu",
            "--disable-software-rasterizer"
        ]
    }
});

// QR code for first-time login
client.on("qr", (qr) => {
    qrcode.generate(qr, { small: true });
    console.log("Scan this QR code with WhatsApp to connect the bot.");
});

// Bot is ready
client.on("ready", async () => {
    console.log("WhatsApp bot is ready and connected!");

    // Optional: print all chats to verify group ID
    const chats = await client.getChats();
    console.log("Available chats:");
    chats.forEach(chat => console.log(chat.id._serialized, chat.name));
});

// Simple command for testing
client.on("message", (msg) => {
    if (msg.body.toLowerCase() === "!ping") {
        msg.reply("pong ✅");
    }
});

// Initialize WhatsApp client
client.initialize();

// ==================== ARDUINO TRIGGER ENDPOINT ====================
app.post("/trigger", async (req, res) => {
    const msg = req.body.message || "🚍 Bus Alert!";

    if (!groupId) return res.status(500).send("Group ID is not set yet.");

    try {
        // Ensure the chat exists
        const chat = await client.getChatById(groupId);
        await chat.sendMessage(msg);
        console.log(`Message sent to group: ${msg}`);
        res.send("Message sent to WhatsApp group");
    } catch (err) {
        console.error("Error sending message:", err);
        res.status(500).send("Failed to send message");
    }
});

// ==================== START EXPRESS SERVER ====================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// ==================== GLOBAL ERROR HANDLING ====================
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection:', reason);
});
