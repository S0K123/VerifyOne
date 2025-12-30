import os
import torch
import torch.nn as nn

class SmallGRU(nn.Module):
    def __init__(self, input_size=5, hidden_size=16):
        super().__init__()
        self.gru = nn.GRU(input_size, hidden_size, batch_first=True)
        self.fc = nn.Sequential(
            nn.Linear(hidden_size, 16),
            nn.ReLU(),
            nn.Linear(16, 1),
            nn.Sigmoid(),
        )

    def forward(self, x):
        _, h = self.gru(x)
        out = self.fc(h.squeeze(0))
        return out

def load_model(path=None, device=None):
    device = device or ("cuda" if torch.cuda.is_available() else "cpu")
    try:
        here = os.path.dirname(__file__)
        p = path or os.path.join(here, "dl_model.pt")
        model = SmallGRU()
        model.load_state_dict(torch.load(p, map_location=device))
        model.eval()
        return model, device
    except Exception:
        return None, None
