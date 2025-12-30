import axios from "axios";

export const chatAboutProduct = async (req, res) => {
  try {
    const payload = req.body || {};
    if (!payload.product && !payload.analysis) {
      return res.status(400).json({ message: "product or analysis required" });
    }
    const mlUrl = (process.env.ML_URL || "http://localhost:5001").replace(/\/$/, "");
    let r;
    try {
      r = await axios.post(`${mlUrl}/chat`, payload, { timeout: 20000 });
    } catch (e) {
      return res.status(502).json({ message: "ML service error" });
    }
    return res.status(200).json(r.data);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
};
