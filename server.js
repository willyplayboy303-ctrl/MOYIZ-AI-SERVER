
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.TWELVE_DATA_API_KEY;

app.get("/", (req, res) => {
  res.send("MOYIZ AI SERVER IS RUNNING!");
});

const allowed = ["EUR/USD", "GBP/USD", "USD/JPY"];

app.get("/api/price", async (req, res) => {
  try {
    const symbol = req.query.symbol || "EUR/USD";

    if (!allowed.includes(symbol)) {
      return res.status(400).json({error:"Mache pa otorize"});
    }

    const url = new URL("https://api.twelvedata.com/price");
    url.searchParams.set("symbol", symbol);
    url.searchParams.set("apikey", API_KEY);

    const response = await fetch(url);
    const data = await response.json();

    if (!data.price) {
      return res.status(400).json({
        error: data.message || "Pri pa disponib"
      });
    }

    res.json({
      symbol,
      price: Number(data.price),
      source: "Twelve Data"
    });

  } catch (e) {
    res.status(500).json({error:"Erè koneksyon"});
  }
});

app.get("/api/candles", async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(500).json({
        error:"API Key manke"
      });
    }

    const symbol = req.query.symbol || "EUR/USD";

    if (!allowed.includes(symbol)) {
      return res.status(400).json({
        error:"Mache pa disponib"
      });
    }

    const url = new URL(
      "https://api.twelvedata.com/time_series"
    );

    url.searchParams.set("symbol", symbol);
    url.searchParams.set("interval", "1min");
    url.searchParams.set("outputsize", "60");
    url.searchParams.set("apikey", API_KEY);

    const response = await fetch(url);
    const data = await response.json();

    if (!data.values || data.values.length < 30) {
      return res.status(400).json({
        error: data.message || "Pa gen ase chandèl"
      });
    }

    res.json({
      symbol,
      interval: "1min",
      candles: data.values,
      source: "Twelve Data"
    });

  } catch (e) {
    res.status(500).json({
      error:"Erè pandan analiz chandèl yo"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("MOYIZ AI SERVER ACTIVE ON PORT " + PORT);
});
