import os
from flask import Flask, request, jsonify
import numpy as np
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import requests
import re
from collections import Counter
import joblib
import time
try:
    import torch
    from dl_model import load_model as load_gru_model
except Exception:
    torch = None
    load_gru_model = None

app = Flask(__name__)

analyzer = SentimentIntensityAnalyzer()

# Optional supervised ML model for order fraud
ml_enabled = False
ml_model = None
ml_scaler = None
try:
    ml_model = joblib.load(os.path.join(os.path.dirname(__file__), "model.pkl"))
    ml_scaler = joblib.load(os.path.join(os.path.dirname(__file__), "scaler.pkl"))
    ml_enabled = True
except Exception:
    ml_enabled = False

# Optional deep learning sequence model (GRU) or MLP fallback
dl_enabled = False
dl_model_torch = None
dl_device = None
dl_model_mlp = None
SEQ_STORE = {}
try:
    if load_gru_model is not None and torch is not None:
        dl_model_torch, dl_device = load_gru_model()
        if dl_model_torch is not None:
            dl_enabled = True
except Exception:
    dl_model_torch = None
    dl_device = None
    dl_enabled = False
if not dl_enabled:
    try:
        dl_model_mlp = joblib.load(os.path.join(os.path.dirname(__file__), "dl_fallback.pkl"))
        dl_enabled = True
    except Exception:
        dl_model_mlp = None
        dl_enabled = False

def normalize(v, low, high):
    if high == low:
        return 0.0
    x = (v - low) / float(high - low)
    return float(np.clip(x, 0, 1))

def supervised_score_simple(price, num_reviews, seller_rating, listing_age_days, sentiment_risk, url_trust_score, hist_rate):
    p = normalize(price, 0, 1000)
    nr = normalize(num_reviews, 0, 500)
    sr = normalize(seller_rating, 0, 5)
    ld = normalize(listing_age_days, 0, 365)
    ss = float(np.clip(sentiment_risk, 0, 1))
    ut = float(np.clip(url_trust_score, 0, 1))
    hf = float(np.clip(hist_rate, 0, 1))
    z = 1.8*p + 0.8*(1-nr) + 1.2*(1-sr) + 0.6*(1-ld) + 1.4*ss + 1.1*(1-ut) + 1.6*hf - 2.0
    return float(1/(1+np.exp(-z)))

def compute_sentiment(reviews):
    if not reviews:
        return 0.5
    scores = []
    for r in reviews[:20]:
        s = analyzer.polarity_scores(str(r))
        pos = s.get('pos',0)
        neg = s.get('neg',0)
        compound = s.get('compound',0)
        risk = max(0, 0.6*neg + 0.4*(1 - max(0, compound)))
        scores.append(risk)
    return float(np.clip(np.mean(scores), 0, 1))

def url_trust(url):
    if not url:
        return 0.5
    low = any(k in url.lower() for k in [".top",".xyz",".zip",".tk","deal-of-deals","freegift"]) 
    https = url.lower().startswith("https://")
    return float(np.clip((0.8 if https else 0.5) - (0.3 if low else 0), 0, 1))

def llm_scores(product):
    api_key = os.environ.get("OPENAI_API_KEY")
    model = os.environ.get("OPENAI_MODEL","gpt-4o-mini")
    content = {
        "title": product.get("title"),
        "seller": product.get("seller"),
        "rating": product.get("rating"),
        "price": product.get("price"),
        "url": product.get("url"),
        "reviews": product.get("reviews", [])[:10]
    }
    prompt = (
        "You are a fraud-detection assistant for an e-commerce platform. "
        "Analyze the following product details and reviews and determine if they show signs of fake reviews, AI-generated descriptions, or scam patterns. "
        "Return a JSON with keys: review_fakeness_score (0-1), listing_risk_score (0-1), reasons (array).\n\n"
        f"Data: {content}"
    )
    if not api_key:
        heur = 0.5
        if content.get("rating") and content["rating"] > 4.8 and content.get("num_reviews", 0) < 5:
            heur += 0.2
        if content.get("price") and content["price"] < 5:
            heur += 0.2
        return {
            "llm_risk_score": float(np.clip(heur,0,1)),
            "llm_reasons": ["No API key provided, heuristic applied"]
        }
    try:
        r = requests.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json={
                "model": model,
                "messages": [
                    {"role": "system", "content": "You return only valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                "temperature": 0.2
            },
            timeout=20
        )
        data = r.json()
        txt = data.get("choices", [{}])[0].get("message", {}).get("content", "{}")
        try:
            parsed = eval(txt) if txt.strip().startswith("{") else {}
        except Exception:
            parsed = {}
        review_fakeness = float(parsed.get("review_fakeness_score", 0.5))
        listing_risk = float(parsed.get("listing_risk_score", 0.5))
        reasons = parsed.get("reasons", [])
        llm_risk = float(np.clip(0.6*review_fakeness + 0.4*listing_risk, 0, 1))
        return {"llm_risk_score": llm_risk, "llm_reasons": reasons if isinstance(reasons, list) else []}
    except Exception:
        return {"llm_risk_score": 0.5, "llm_reasons": ["LLM call failed"]}

def combine_scores(supervised, anomaly_scaled, sentiment_risk, llm_risk):
    final = 0.45*supervised + 0.20*anomaly_scaled + 0.15*sentiment_risk + 0.20*llm_risk
    if final < 0.33:
        risk_level = "low"
    elif final < 0.66:
        risk_level = "medium"
    else:
        risk_level = "high"
    return float(final), risk_level

@app.get("/")
def root():
    return "ML service running"

@app.post("/analyze")
def analyze():
    payload = request.get_json() or {}
    product = payload.get("product") or {}
    price = float(product.get("price") or 0)
    num_reviews = int(len(product.get("reviews", [])))
    seller_rating = float(product.get("rating") or 0)
    listing_age_days = float(90)
    sentiment_risk = compute_sentiment(product.get("reviews", []))
    url_score = url_trust(product.get("url"))
    historical_fraud_rate = float(0.1)

    supervised_score = supervised_score_simple(price, num_reviews, seller_rating, listing_age_days, sentiment_risk, url_score, historical_fraud_rate)

    means = np.array([400, 50, 4.2, 0.4])
    scales = np.array([300, 40, 0.5, 0.3])
    vec = np.array([price, num_reviews, seller_rating, sentiment_risk])
    z = np.abs((vec - means) / (scales + 1e-6))
    anomaly_scaled = float(np.clip(np.mean(np.tanh(z)), 0, 1))

    llm = llm_scores(product)
    llm_risk = float(llm.get("llm_risk_score", 0.5))
    final_score, risk_level = combine_scores(supervised_score, anomaly_scaled, sentiment_risk, llm_risk)

    # NLP text risk
    text = (str(product.get("title") or "") + " \n" + str(product.get("description") or "")).strip()
    if not text:
        text = " ".join([str(x) for x in product.get("reviews", [])[:5]])

    def text_risk_keywords(t):
        scam_words = [
            "limited time", "deal", "free", "gift", "guarantee",
            "best quality", "top rated", "official", "authentic",
            "70% off", "exclusive", "no risk", "moneyback"
        ]
        lower = t.lower()
        hits = sum(1 for w in scam_words if w in lower)
        tokens = re.findall(r"[a-zA-Z0-9]+", lower)
        freq = Counter(tokens)
        if not tokens:
            return 0.5, ["empty_text"]
        rep = max(freq.values())/max(1,len(tokens))
        risk = float(np.clip(0.2*hits + 0.8*rep*3, 0, 1))
        reasons = []
        if hits>0: reasons.append("scam_keywords")
        if rep>0.1: reasons.append("repetitive_text")
        return risk, reasons

    def text_risk_tfidf_lr(t):
        try:
            from sklearn.feature_extraction.text import TfidfVectorizer
            from sklearn.linear_model import LogisticRegression
            samples = [
                "free gift best quality deal",
                "authentic official store limited time",
                "moneyback guarantee exclusive offer",
                "genuine product with specs and details",
                "durable build and natural description",
                "customer reviews and standard listing"
            ]
            y = [1,1,1,0,0,0]
            vec = TfidfVectorizer(max_features=200)
            X = vec.fit_transform(samples)
            clf = LogisticRegression(max_iter=200)
            clf.fit(X, y)
            Xq = vec.transform([t])
            prob = float(clf.predict_proba(Xq)[0][1])
            return prob, ["tfidf_lr"]
        except Exception:
            return None, []

    tr_prob, tr_reasons_ml = text_risk_tfidf_lr(text)
    if tr_prob is None:
        tr_prob, tr_reasons_ml = text_risk_keywords(text)

    # Image authenticity risk
    def image_risk(urls):
        if not urls:
            return 0.5, ["no_image"]
        u = urls[0]
        reasons = []
        risk = 0.5
        low_ext = any(u.lower().endswith(ext) for ext in [".webp",".jpg",".jpeg",".png"])
        if not low_ext:
            risk += 0.1; reasons.append("unknown_extension")
        stock_patterns = ["shutterstock","unsplash","pexels","stock"]
        if any(sp in u.lower() for sp in stock_patterns):
            risk += 0.3; reasons.append("stock_domain")
        try:
            r = requests.get(u, timeout=6, stream=True)
            size = int(r.headers.get("Content-Length") or 0)
            if size and size < 20000:
                risk += 0.2; reasons.append("very_small_image")
        except Exception:
            reasons.append("fetch_failed")
        return float(np.clip(risk,0,1)), reasons

    ir_prob, ir_reasons = image_risk(product.get("images", []))

    feature_names = [
        "price",
        "number_of_reviews",
        "seller_rating",
        "listing_age_days",
        "sentiment_score",
        "url_trust_score",
        "historical_fraud_rate"
    ]
    weights = [1.8, 0.8, 1.2, 0.6, 1.4, 1.1, 1.6]
    top_idx = list(np.argsort(weights)[::-1][:3])
    ml_reasons = [f"high_weight:{feature_names[i]}" for i in top_idx]

    return jsonify({
        "product": product,
        "supervised_score": supervised_score,
        "anomaly_score": anomaly_scaled,
        "sentiment_score": sentiment_risk,
        "llm_risk_score": llm_risk,
        "final_score": final_score,
        "risk_level": risk_level,
        "llm_reasons": llm.get("llm_reasons", []),
        "ml_reasons": ml_reasons,
        "text_risk_score": tr_prob,
        "text_reasons": tr_reasons_ml,
        "image_risk_score": ir_prob,
        "image_reasons": ir_reasons
    })

@app.post("/risk-check")
def risk_check():
    payload = request.get_json() or {}
    order_value = float(payload.get("orderValue") or 0)
    payment_attempts = float(payload.get("paymentAttempts") or 0)
    cod_requested = bool(payload.get("codRequested") or False)
    card_declines = float(payload.get("cardDeclines") or 0)
    refund_reason = str(payload.get("refundReason") or "")
    ip_country = str(payload.get("ipCountry") or "")
    shipping_country = str(payload.get("shippingCountry") or "")
    billing_country = str(payload.get("billingCountry") or "")
    profile_age_days = float(payload.get("profileAgeDays") or 0)
    past_orders = float(payload.get("pastOrders") or 0)
    failed_tx = float(payload.get("failedTransactions") or 0)

    w = 0.0
    reasons = []
    if cod_requested and payment_attempts >= 3:
        w += 0.25; reasons.append("multiple_attempts_with_cod")
    if card_declines >= 2:
        w += 0.25; reasons.append("high_card_declines")
    if order_value > 500 and past_orders < 1:
        w += 0.20; reasons.append("high_value_new_profile")
    if profile_age_days < 7:
        w += 0.15; reasons.append("new_account")
    if failed_tx >= 2:
        w += 0.20; reasons.append("repeated_failed_transactions")
    if ip_country and shipping_country and ip_country != shipping_country:
        w += 0.20; reasons.append("ip_shipping_mismatch")
    if billing_country and shipping_country and billing_country != shipping_country:
        w += 0.20; reasons.append("billing_shipping_mismatch")
    if refund_reason and ("gift" in refund_reason.lower() or "coupon" in refund_reason.lower()):
        w += 0.10; reasons.append("suspicious_refund_reason")

    # behavior anomaly score (unsupervised style)
    try:
        from sklearn.ensemble import IsolationForest
        X = np.array([
            [order_value, payment_attempts, card_declines, profile_age_days, past_orders, failed_tx],
        ])
        base = np.array([
            [100,1,0,90,3,0], [80,1,0,120,4,0], [50,0,0,30,1,0], [200,2,1,365,10,1]
        ])
        iso = IsolationForest(n_estimators=50, contamination=0.1, random_state=42)
        iso.fit(base)
        score = iso.decision_function(X)[0]
        beh = float(np.clip(1 - (score+1)/2, 0, 1))
    except Exception:
        vec = np.array([order_value/600, payment_attempts/5, card_declines/5, (1-max(profile_age_days,1)/365), (1-max(past_orders,0)/20), failed_tx/5])
        beh = float(np.clip(np.mean(np.tanh(vec)), 0, 1))

    w_rule = float(np.clip(w, 0, 1))
    w = float(np.clip(w_rule + 0.4*beh, 0, 1))
    level = "low" if w < 0.33 else ("medium" if w < 0.66 else "high")

    # Optional supervised ML probability using trained model
    ml_probability = None
    if ml_enabled and ml_model is not None and ml_scaler is not None:
        try:
            # Map payload fields to training feature schema
            # amount -> order_value
            amount = float(order_value)
            # transaction_per_min -> approximate by payment_attempts
            tpm = float(payment_attempts)
            # email_length not present; use neutral default
            email_len = float(12)
            # same_phone_email not present; assume 1 (same)
            same_phone_email = float(1 if not cod_requested else 0)
            # location_risk from mismatches
            loc_risk = float(1 if ((ip_country and shipping_country and ip_country != shipping_country) or (billing_country and shipping_country and billing_country != shipping_country)) else 0)

            X = np.array([[amount, tpm, email_len, same_phone_email, loc_risk]])
            Xs = ml_scaler.transform(X)
            prob = float(ml_model.predict_proba(Xs)[0][1])
            ml_probability = prob
            # Combine rule score with ML probability
            w = float(np.clip(0.6*w + 0.4*prob, 0, 1))
            level = "low" if w < 0.33 else ("medium" if w < 0.66 else "high")
        except Exception:
            ml_probability = None

    # Update behavior sequence store
    key = f"{ip_country}-{shipping_country}-{billing_country}"
    now = time.time()
    entry = {
        "order_value": order_value,
        "payment_attempts": payment_attempts,
        "loc_mismatch": 1.0 if ((ip_country and shipping_country and ip_country != shipping_country) or (billing_country and shipping_country and billing_country != shipping_country)) else 0.0,
        "prev_rule": w_rule,
        "dt": 1.0,
        "ts": now,
    }
    last = SEQ_STORE.get(key, [])
    if last:
        entry["dt"] = max(0.001, now - last[-1]["ts"]) / 60.0
    seq = last + [entry]
    if len(seq) > 20:
        seq = seq[-20:]
    SEQ_STORE[key] = seq

    # Deep learning probability
    dl_prob = None
    dl_reasons = []
    if dl_enabled and seq:
        try:
            X = np.array([[
                s["order_value"]/2000.0,
                s["payment_attempts"]/6.0,
                s["loc_mismatch"],
                float(np.clip(s["prev_rule"],0,1)),
                float(np.clip(s["dt"]/5.0,0,1)),
            ] for s in seq], dtype=np.float32)
            if dl_model_torch is not None and torch is not None:
                import torch
                t = torch.from_numpy(X).unsqueeze(0)
                with torch.no_grad():
                    p = dl_model_torch(t).item()
                dl_prob = float(np.clip(p, 0, 1))
            elif dl_model_mlp is not None:
                # MLP expects fixed-length summary: mean and last of each signal
                feats = []
                feats += list(np.mean(X, axis=0))
                feats += list(X[-1])
                p = dl_model_mlp.predict_proba(np.array([feats]))[0][1]
                dl_prob = float(np.clip(p, 0, 1))
        except Exception:
            dl_prob = None

    # Simple explainability
    if seq:
        pats = [s["payment_attempts"] for s in seq[-5:]]
        if len(pats) >= 3 and all(pats[i] <= pats[i+1] for i in range(len(pats)-1)) and pats[-1] >= 3:
            dl_reasons.append("retry_escalation")
        locs = [s["loc_mismatch"] for s in seq[-5:]]
        if sum(locs) >= 3:
            dl_reasons.append("consistent_location_mismatch")

    # Final fusion
    w_rule_final = w_rule
    w_anom_final = beh
    if dl_prob is not None:
        wr, wa, wd = 0.5, 0.3, 0.2
        final = float(np.clip(wr*w_rule_final + wa*w_anom_final + wd*dl_prob, 0, 1))
    else:
        wr, wa = 0.5, 0.3
        scale = 1.0/(wr+wa)
        final = float(np.clip(scale*(wr*w_rule_final + wa*w_anom_final), 0, 1))
    level = "low" if final < 0.33 else ("medium" if final < 0.66 else "high")

    return jsonify({
        "risk_score": final,
        "risk_level": level,
        "reasons": reasons,
        "behavior_anomaly_score": beh,
        "ml_probability": ml_probability,
        "ml_enabled": ml_enabled,
        "dl_enabled": dl_enabled,
        "dl_fraud_probability": dl_prob,
        "behavior_sequence_length": len(seq) if seq else 0,
        "dl_reasons": dl_reasons,
    })

@app.post("/chat")
def chat():
    payload = request.get_json() or {}
    analysis = payload.get("analysis") or {}
    product = payload.get("product") or analysis.get("product") or {}
    question = str(payload.get("question") or "")

    # If OpenAI key is present, try a guided chat completion
    api_key = os.environ.get("OPENAI_API_KEY")
    model = os.environ.get("OPENAI_MODEL","gpt-4o-mini")
    context = {
        "product": product,
        "analysis": {
            "final_score": analysis.get("final_score"),
            "risk_level": analysis.get("risk_level"),
            "supervised_score": analysis.get("supervised_score"),
            "anomaly_score": analysis.get("anomaly_score"),
            "sentiment_score": analysis.get("sentiment_score"),
            "llm_risk_score": analysis.get("llm_risk_score"),
            "text_risk_score": analysis.get("text_risk_score"),
            "image_risk_score": analysis.get("image_risk_score"),
            "text_reasons": analysis.get("text_reasons", []),
            "image_reasons": analysis.get("image_reasons", []),
            "ml_reasons": analysis.get("ml_reasons", []),
            "llm_reasons": analysis.get("llm_reasons", []),
        }
    }

    if api_key and question:
        try:
            prompt = (
                "You are a helpful fraud-analysis assistant. Given product details and scores, answer the user's question clearly. "
                "If asked for a recommendation, be cautious and mention risk level. Keep responses short and practical.\n\n"
                f"Question: {question}\n\nContext: {context}"
            )
            r = requests.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={
                    "model": model,
                    "messages": [
                        {"role":"system","content":"Be concise and return plain text."},
                        {"role":"user","content": prompt}
                    ],
                    "temperature": 0.3
                },
                timeout=20
            )
            data = r.json()
            txt = data.get("choices", [{}])[0].get("message", {}).get("content", "")
            if txt and txt.strip():
                return jsonify({"answer": txt})
        except Exception:
            pass

    # Fallback: rule-based response using analysis
    def fmt(v):
        return f"{float(v):.2f}" if isinstance(v,(int,float)) else str(v)

    title = product.get("title") or "Untitled"
    seller = product.get("seller") or "Unknown"
    price = product.get("price")
    rating = product.get("rating")
    final_score = analysis.get("final_score")
    risk_level = analysis.get("risk_level")
    text_risk = analysis.get("text_risk_score")
    image_risk = analysis.get("image_risk_score")

    q = question.lower()
    reasons_rule = analysis.get("ml_reasons", [])
    reasons_llm = analysis.get("llm_reasons", [])
    reasons_text = analysis.get("text_reasons", [])
    reasons_image = analysis.get("image_reasons", [])
    num_reviews = len(product.get("reviews", []) or [])

    if "price" in q:
        ans = f"Price is {'$' + str(price) if price is not None else 'N/A'}."
    elif "seller" in q:
        ans = f"Seller is {seller}."
    elif "rating" in q:
        ans = f"Rating is {fmt(rating) if rating is not None else 'N/A'} out of 5."
    elif "review" in q or "reviews" in q:
        if num_reviews > 0:
            show = product.get("reviews", [])[:2]
            ans = "\n".join([f"Top reviews:", *[f"- {str(r)[:280]}" for r in show]])
        else:
            ans = "No reviews scraped."
    elif "risk" in q or "fraud" in q:
        ans = f"Risk level is {risk_level}. Final score {fmt(final_score)}. Text risk {fmt(text_risk)} · Image risk {fmt(image_risk)}."
        if reasons_rule or reasons_llm or reasons_text or reasons_image:
            parts = []
            if reasons_rule:
                parts.append("Rule: " + ", ".join(reasons_rule[:3]))
            if reasons_llm:
                parts.append("LLM: " + ", ".join(reasons_llm[:3]))
            if reasons_text:
                parts.append("Text: " + ", ".join(reasons_text[:3]))
            if reasons_image:
                parts.append("Image: " + ", ".join(reasons_image[:3]))
            ans += "\n" + "\n".join(parts)
    elif "buy" in q or "safe" in q or "recommend" in q:
        if risk_level == "low":
            ans = f"Overall looks low risk (final {fmt(final_score)}). Rating {fmt(rating) if rating is not None else 'N/A'} and price {'$' + str(price) if price is not None else 'N/A'}. I would consider it reasonable."
        elif risk_level == "medium":
            ans = f"Medium risk (final {fmt(final_score)}). Suggest checking seller details, recent reviews, and return policy before buying."
        else:
            ans = f"High risk (final {fmt(final_score)}). I would avoid purchasing unless you can verify authenticity and seller credibility."
    elif "text" in q or "description" in q:
        ans = f"Text risk {fmt(text_risk)} based on keywords/repetition."
    elif "image" in q or "photo" in q:
        ans = f"Image risk {fmt(image_risk)} based on stock-like patterns and size."
    elif "summary" in q or "details" in q or "overview" in q:
        ans = (
            f"{title} — Seller: {seller} — Price {'$' + str(price) if price is not None else 'N/A'} — Rating {fmt(rating) if rating is not None else 'N/A'}\n"
            f"Risk: {risk_level} (final {fmt(final_score)}). Reviews: {num_reviews}."
        )
    else:
        ans = (
            f"{title} by {seller}. Price {'$' + str(price) if price is not None else 'N/A'}, rating {fmt(rating) if rating is not None else 'N/A'}.\n"
            f"Risk {risk_level} (final {fmt(final_score)})."
        )

    return jsonify({"answer": ans})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5001)))
