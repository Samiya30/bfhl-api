const express = require("express");
const dotenv = require("dotenv");
const axios = require("axios");

dotenv.config();
const app = express();
app.use(express.json());

const EMAIL = process.env.OFFICIAL_EMAIL;
const GEMINI_KEY = process.env.GEMINI_API_KEY;

const isPrime = (n) => {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;

    if (!body || typeof body !== "object") {
      return res.status(400).json({
        is_success: false,
        message: "Invalid JSON body"
      });
    }

    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        message: "Exactly one key is required"
      });
    }

    const key = keys[0];
    const value = body[key];
    let data;

    switch (key) {
      case "fibonacci":
        if (!Number.isInteger(value) || value < 0) {
          return res.status(400).json({
            is_success: false,
            message: "Invalid fibonacci input"
          });
        }

        data = [];
        let a = 0, b = 1;
        for (let i = 0; i < value; i++) {
          data.push(a);
          [a, b] = [b, a + b];
        }
        break;

      case "prime":
        if (!Array.isArray(value)) {
          return res.status(400).json({
            is_success: false,
            message: "Prime input must be an array"
          });
        }

        data = value.filter(isPrime);
        break;

      case "lcm":
        if (!Array.isArray(value) || value.length === 0) {
          return res.status(400).json({
            is_success: false,
            message: "LCM input must be a non-empty array"
          });
        }

        data = value.reduce((acc, cur) => lcm(acc, cur));
        break;

      case "hcf":
        if (!Array.isArray(value) || value.length === 0) {
          return res.status(400).json({
            is_success: false,
            message: "HCF input must be a non-empty array"
          });
        }

        data = value.reduce((acc, cur) => gcd(acc, cur));
        break;

      case "AI":
  if (typeof value !== "string" || value.trim().length === 0) {
    return res.status(400).json({
      is_success: false,
      message: "AI input must be a non-empty string"
    });
  }

  data = "Unknown";

  try {
    const aiResponse = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        contents: [
          {
            role: "user",
            parts: [{ text: value }]
          }
        ]
      },
      {
        params: { key: GEMINI_KEY },
        headers: { "Content-Type": "application/json" },
        timeout: 10000
      }
    );

    const text = aiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (text) {
      const match = text.match(/\b[A-Z][a-z]+\b/g);
      data = match ? match[match.length - 1] : "Unknown";
    }
  } catch (e) {
  }
  break;


      default:
        return res.status(400).json({
          is_success: false,
          message: "Invalid key"
        });
    }

    res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data
    });

  } catch (err) {
    res.status(500).json({
      is_success: false,
      message: "Internal server error"
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
