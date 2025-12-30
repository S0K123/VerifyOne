import axios from "axios";

export const riskCheck = async (req, res) => {
  try {
    const payload = req.body || {};
    const mlUrl = (process.env.ML_URL || "http://localhost:5001").replace(/\/$/, "");
    let r;
    try {
      r = await axios.post(`${mlUrl}/risk-check`, payload, { timeout: 20000 });
    } catch (e) {
      return res.status(502).json({ message: "ML service error" });
    }
    return res.status(200).json(r.data);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
};
