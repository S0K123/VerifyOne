from flask import Flask, request, jsonify
import joblib

model = joblib.load("model.pkl")
scaler = joblib.load("scaler.pkl")

app = Flask(__name__)

@app.route("/", methods=["GET"])
def home():
    return "API Running"

@app.route("/predict", methods=["POST"])
def predict():
    data = request.json
    name = data.get("name")
    email = data.get("email")
    amount = data.get("amount")
        
    f1 = float(amount)
    f2 = len(email)
    f3 = 1
    f4 = 0
    f5 = 0.6

    features = scaler.transform([[f1, f2, f3, f4, f5]])

    score = model.decision_function(features.reshape(1, -1))[0]
    prob = 1 - score
    label = 1 if prob > 0.5 else 0

    return jsonify({
        "fraud_label": int(label),
        "fraud_probability": round(float(prob), 4)
    })

if __name__ == "__main__":
    app.run(port=5001, debug=True)

