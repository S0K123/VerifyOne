import axios from "axios";
import * as cheerio from "cheerio";

const parsePrice = (text) => {
  if (!text) return null;
  const cleaned = String(text).replace(/[^0-9.,]/g, "").replace(/,/g, "");
  const m = cleaned.match(/(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : null;
};

export async function scrapeProduct(url) {
  const fetchHtml = async () => {
    try {
      const resp = await axios.get(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
        timeout: 15000,
      });
      return resp.data;
    } catch (e) {
      try {
        const stripped = url.replace(/^https?:\/\//, "");
        const readerUrl = `https://r.jina.ai/http://${stripped}`;
        const r = await axios.get(readerUrl, { timeout: 15000 });
        return r.data;
      } catch (e2) {
        return null;
      }
    }
  };

  try {
    const html = await fetchHtml();
    if (!html) return null;
    const $ = cheerio.load(html);

    let title =
      $("meta[property='og:title']").attr("content") ||
      $("meta[name='title']").attr("content") ||
      $("[itemprop='name']").first().text().trim() ||
      $(".product-title, .pdp-title, .B_NuCI, ._2rQP1z").first().text().trim() ||
      $("title").text().trim() ||
      $("h1").first().text().trim();
    let priceText =
      $("meta[property='product:price:amount']").attr("content") ||
      $("[itemprop='price']").attr("content") ||
      $("[itemprop='price']").first().text().trim() ||
      $("[data-price]").attr("data-price") ||
      $(".a-price .a-offscreen, .price__current, .selling-price, .product-price, .pdp-price, ._30jeq3, ._3I9_wc").first().text().trim() ||
      $("[class*='price']").first().text().trim();
    let hasProductSchema = false;
    $("script[type='application/ld+json']").each((_, el) => {
      try {
        const txt = $(el).contents().text();
        const data = JSON.parse(txt);
        const arr = Array.isArray(data) ? data : [data];
        arr.forEach((d) => {
          const t = d && (d["@type"] || d.type);
          if (t && String(t).toLowerCase().includes("product")) {
            hasProductSchema = true;
            if (!title && d.name) title = String(d.name).trim();
            if (d.offers) {
              const offers = d.offers;
              if (Array.isArray(offers) && offers.length) {
                const o = offers[0];
                if (!priceText && (o.price || o.lowPrice || o.highPrice)) {
                  priceText = String(o.price || o.lowPrice || o.highPrice || "").trim();
                }
              } else if (typeof offers === "object") {
                if (!priceText && (offers.price || offers.lowPrice || offers.highPrice)) {
                  priceText = String(offers.price || offers.lowPrice || offers.highPrice || "").trim();
                }
              }
            }
          }
        });
      } catch (err) {}
    });
    const price = parsePrice(priceText);
    const images = [];
    const ogImg = $("meta[property='og:image']").attr("content");
    if (ogImg) images.push(ogImg);
    $("link[rel='preload'][as='image']").each((_, el) => {
      const href = $(el).attr("href");
      if (href && images.length < 8) images.push(href);
    });
    $("img").each((_, el) => {
      const src = $(el).attr("src") || $(el).attr("data-src");
      if (src && images.length < 8) images.push(src);
    });
    const ratingText =
      $("meta[itemprop='ratingValue']").attr("content") ||
      $("[itemprop='ratingValue']").first().text() ||
      $("[aria-label*='out of 5']").first().text() ||
      $(".a-icon-alt, .rating, ._3LWZlK, .pdpRating, .review-rating").first().text();
    const ratingMatch =
      ratingText && ratingText.match(/([0-9]+(?:\.[0-9]+)?)/);
    const rating = ratingMatch ? parseFloat(ratingMatch[1]) : null;
    const seller =
      $("meta[name='author']").attr("content") ||
      $("[itemprop='brand'] [itemprop='name']").first().text().trim() ||
      $("[itemprop='brand']").first().text().trim() ||
      $("#bylineInfo").text().trim() ||
      $(".seller, .seller-name, .brand, .pdp-seller-info, ._2yc1DH").first().text().trim();
    const description =
      $("meta[property='og:description']").attr("content") ||
      $("[itemprop='description']").first().text().trim() ||
      $("#productDescription").text().trim() ||
      $(".product-description, .pdp-product-description, ._1AN87F").text().trim() ||
      $("#feature-bullets").text().trim();
    const reviews = [];
    $(".review, .a-section.review, [data-hook='review'], .review-text, .review-content, .yotpo-review, .jdgm-rev__body")
      .slice(0, 10)
      .each((_, el) => {
        const text = $(el).text().trim();
        if (text) reviews.push(text);
      });

    const hasCTA =
      $("button, a").filter((_, el) =>
        /add to cart|buy now|checkout|add to bag|add to basket/i.test($(el).text())
      ).length > 0;
    const signals = [];
    if (title) signals.push("t");
    if (price != null) signals.push("p");
    if (images.length > 0) signals.push("i");
    if (hasCTA) signals.push("c");
    if (hasProductSchema) signals.push("s");
    const isProduct = signals.includes("s") || signals.length >= 2;

    return {
      url,
      title: title || null,
      price: price || null,
      images: Array.from(new Set(images)).slice(0, 8),
      rating: rating || null,
      seller: seller || null,
      description: description || null,
      reviews,
      is_product: isProduct,
    };
  } catch (e) {
    return null;
  }
}
