import numpy as np
import joblib

loaded_scaler = joblib.load("scaler.pkl")
loaded_model = joblib.load("model.pkl")

def preprocess_transaction(name,email,amount):
    amount = float(amount) if amount else 0.0
    email_length = len(email) if email else 0   

    X = np.array([amount,email_length]).reshape(1,-1)
    X_scaled = loaded_scaler.transform(X)
    return X_scaled[0]