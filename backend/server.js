require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ reply: "Input required." });
    }

    const response = await fetch(
      `${process.env.CHATANYWHERE_BASE}/v1/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.CHATANYWHERE_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are a professional Neural Interface. Today is February 05, 2026. Wrap all code, commands, terminal outputs, and file paths in backticks so the UI can render them into containers."
            },
            {
              role: "user",
              content: message
            }
          ],
          temperature: 0.6
        })
      }
    );

    const data = await response.json();

    const reply =
      data?.choices?.[0]?.message?.content ||
      "No response generated.";

    res.json({ reply });

  } catch (error) {
    console.error("Neural Link Error:", error);
    res.status(500).json({
      reply: "Interface failure. Check uplink."
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 System Live: Port ${PORT}`)
);
