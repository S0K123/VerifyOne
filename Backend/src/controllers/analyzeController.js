import { scrapeProduct } from "../services/scraper.js";
import axios from "axios";

export const analyzeProductLink = async (req, res) => {
  try {
    const { productLink } = req.body || {};
    if (!productLink) {
      return res.status(400).json({ message: "productLink required" });
    }

  const scraped = await scrapeProduct(productLink);
    const product = scraped || {
      url: productLink,
      title: null,
      price: null,
      images: [],
      rating: null,
      seller: null,
      description: null,
      reviews: [],
    };

    const mlPayload = {
      product,
    };

    let mlResponse;
    try {
      const r = await axios.post(process.env.ML_URL || "http://localhost:5001/analyze", mlPayload, {
        timeout: 20000,
      });
      mlResponse = r.data;
    } catch (e) {
      // Fallback if ML is unavailable: compute a simple, safe analysis
      const price = typeof product.price === "number" ? product.price : null;
      const rating = typeof product.rating === "number" ? product.rating : null;
      const numReviews = Array.isArray(product.reviews) ? product.reviews.length : 0;
      let supervised = 0.3;
      if (price != null && price < 5) supervised += 0.2;
      if (rating != null && rating > 4.8 && numReviews < 5) supervised += 0.2;
      if (!product.seller) supervised += 0.1;
      supervised = Math.max(0, Math.min(1, supervised));
      let anomaly = 0.4;
      if (price != null) {
        const diff = Math.abs(price - 400);
        anomaly = Math.max(0, Math.min(1, diff / 600));
      }
      const sentiment = 0.5;
      const llmRisk = 0.5;
      const final = Math.max(0, Math.min(1, (supervised + anomaly + sentiment + llmRisk) / 4));
      const level = final < 0.33 ? "low" : final < 0.66 ? "medium" : "high";
      mlResponse = {
        product,
        supervised_score: supervised,
        anomaly_score: anomaly,
        sentiment_score: sentiment,
        llm_risk_score: llmRisk,
        final_score: final,
        risk_level: level,
        ml_reasons: [
          !product.seller ? "Seller missing" : null,
          price != null && price < 5 ? "Unusually low price" : null,
          rating != null && rating > 4.8 && numReviews < 5 ? "Very high rating with few reviews" : null
        ].filter(Boolean),
        llm_reasons: []
      };
    }

    if (scraped && scraped.is_product === false) {
      mlResponse = { ...mlResponse, message: "Link does not appear to be a product page" };
    }
    return res.status(200).json(mlResponse);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
};
