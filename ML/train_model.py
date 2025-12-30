import numpy as np
import joblib
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

np.random.seed(42)
# Normal transactions (clean)
normal_amounts = np.random.normal(2000, 500, 300).clip(100, 5000)
normal_email_len = np.random.normal(15, 4, 300).clip(5, 40)

# Fraud transactions (anomalies)
fraud_amounts = np.random.normal(9000, 2000, 20).clip(5000, 20000)
fraud_email_len = np.random.normal(5, 2, 20).clip(2, 10)

# Combine data
amounts = np.concatenate([normal_amounts, fraud_amounts])
email_lengths = np.concatenate([normal_email_len, fraud_email_len])

X = np.column_stack((amounts, email_lengths))

# Standardize features
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Train Isolation Forest
model = IsolationForest(n_estimators=100,
    contamination=0.06,  # 6% anomalies
    random_state=42)
model.fit(X_scaled)

# Save the model and scaler
joblib.dump(model, "model.pkl")
joblib.dump(scaler, "scaler.pkl")

print("Model and scaler saved as model.pkl and scaler.pkl")






