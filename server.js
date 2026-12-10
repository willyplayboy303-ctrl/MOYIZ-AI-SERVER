
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const API_KEY = process.env.TWELVE_DATA_API_KEY;

app.get("/", (req, res) => {
  res.send("MOYIZ AI SERVER IS RUNNING!");
});

app.get("/api/price", async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(500).json({
        error: "API Key pa konfigire."
      });
    }

    const symbol = req.query.symbol || "EUR/USD";

    const allowed = ["EUR/USD", "GBP/USD", "USD/JPY"];

    if (!allowed.includes(symbol)) {
      return res.status(400).json({
        error: "Mache sa pa otorize."
      });
    }

    const url = new URL(
      "https://api.twelvedata.com/price"
    );

    url.searchParams.set("symbol", symbol);
    url.searchParams.set("apikey", API_KEY);

    const response = await fetch(url);
    const data = await response.json();

    if (data.status === "error" || !data.price) {
      return res.status(400).json({
        error: data.message || "Pa gen done disponib."
      });
    }

    res.json({
      app: "MOYIZ AI",
      symbol: symbol,
      price: Number(data.price),
      source: "Twelve Data"
    });

  } catch (error) {
    res.status(500).json({
      error: "Erè koneksyon ak mache a."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("MOYIZ AI SERVER ACTIVE ON PORT " + PORT);
});
