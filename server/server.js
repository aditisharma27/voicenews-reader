const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

let cachedArticles = {};

const CACHE_DURATION = 10 * 60 * 1000;

app.get("/api/news", async (req, res) => {
  try {
    const category = req.query.category || "general";

    const now = Date.now();
     if (
    //   cachedArticles &&
      cachedArticles[category] &&
      now - cachedArticles[category].time < CACHE_DURATION
    ) {
      console.log(`Returning cached ${category} news`);
      return res.json(cachedArticles[category].articles);
    }

    const response = await axios.get("https://newsapi.org/v2/top-headlines", {
      params: {
        country: "us",
        category,
        apiKey: process.env.NEWS_API_KEY,
      },
    });

 const articles = response.data.articles;

    // if (!cachedArticles) {
    //   cachedArticles = {};
    // }

    cachedArticles[category] = {
      articles,
      time: now,
    };

    console.log("Fetched fresh news from NewsAPI");

   res.json(articles);
  } catch (error) {
    console.error("News API error:", error.response?.data || error.message);

    res.status(500).json({
      message: "Unable to fetch news right now.",
    });
  }
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`News server running on http://localhost:${PORT}`);
});
