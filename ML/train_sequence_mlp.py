import os
import numpy as np
import joblib
from sklearn.neural_network import MLPClassifier

def make_sequences(n=1000, max_len=20, rng=None):
    rng = rng or np.random.RandomState(123)
    seqs = []
    labels = []
    for _ in range(n):
        L = rng.randint(8, max_len+1)
        fraudy = rng.rand() < 0.5
        risk_acc = 0.0
        xs = []
        for t in range(L):
            order_value = rng.uniform(50, 1500)
            attempts = rng.randint(0, 6)
            loc_mismatch = 1.0 if fraudy and rng.rand() < 0.4 else 0.0
            dt = rng.uniform(0.1, 3.0)
            risk_acc = min(1.0, risk_acc + (0.1 if fraudy else 0.02) + 0.05*loc_mismatch + 0.03*attempts)
            xs.append([order_value/2000.0, attempts/6.0, loc_mismatch, risk_acc, dt/3.0])
        y = 1 if (fraudy and risk_acc > 0.6) else 0
        seqs.append(np.array(xs))
        labels.append(y)
    return seqs, np.array(labels)

def summarize(seq):
    m = seq.mean(axis=0)
    last = seq[-1]
    return np.concatenate([m, last])

def train():
    seqs, y = make_sequences()
    X = np.stack([summarize(s) for s in seqs])
    clf = MLPClassifier(hidden_layer_sizes=(32,16), max_iter=500, random_state=42)
    clf.fit(X, y)
    here = os.path.dirname(__file__)
    joblib.dump(clf, os.path.join(here, "dl_fallback.pkl"))
    print("Saved dl_fallback.pkl")

if __name__ == "__main__":
    train()
