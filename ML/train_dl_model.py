import os
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from dl_model import SmallGRU

class SeqDataset(Dataset):
    def __init__(self, n=1000, max_len=20):
        self.data = []
        rng = np.random.RandomState(42)
        for _ in range(n):
            L = rng.randint(8, max_len+1)
            seq = []
            fraudy = rng.rand() < 0.5
            risk_acc = 0.0
            for t in range(L):
                order_value = rng.uniform(50, 1500)
                attempts = rng.randint(0, 6)
                loc_mismatch = 1.0 if fraudy and rng.rand() < 0.4 else 0.0
                dt = rng.uniform(0.1, 3.0)
                risk_acc = min(1.0, risk_acc + (0.1 if fraudy else 0.02) + 0.05*loc_mismatch + 0.03*attempts)
                x = [order_value/2000.0, attempts/6.0, loc_mismatch, risk_acc, dt/3.0]
                seq.append(x)
            y = 1.0 if (fraudy and risk_acc > 0.6) else 0.0
            self.data.append((np.array(seq, dtype=np.float32), np.array([y], dtype=np.float32)))

    def __len__(self):
        return len(self.data)

    def __getitem__(self, idx):
        s, y = self.data[idx]
        return torch.from_numpy(s), torch.from_numpy(y)

def collate(batch):
    max_len = max(s.shape[0] for s, _ in batch)
    padded = []
    ys = []
    for s, y in batch:
        L = s.shape[0]
        pad = torch.zeros(max_len - L, s.shape[1])
        padded.append(torch.cat([s, pad], dim=0).unsqueeze(0))
        ys.append(y)
    X = torch.cat(padded, dim=0)
    Y = torch.cat(ys, dim=0)
    return X, Y

def train():
    ds = SeqDataset()
    dl = DataLoader(ds, batch_size=32, shuffle=True, collate_fn=collate)
    model = SmallGRU()
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    loss_fn = nn.BCELoss()
    for epoch in range(5):
        for X, Y in dl:
            pred = model(X).squeeze(1)
            loss = loss_fn(pred, Y)
            opt.zero_grad()
            loss.backward()
            opt.step()
    here = os.path.dirname(__file__)
    torch.save(model.state_dict(), os.path.join(here, "dl_model.pt"))
    print("Saved dl_model.pt")

if __name__ == "__main__":
    train()
