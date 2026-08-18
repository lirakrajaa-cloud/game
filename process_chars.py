import numpy as np
from PIL import Image
from collections import deque
import os

os.makedirs('img', exist_ok=True)
DESK = os.path.expanduser('~/Desktop')

# ---------------- 1) Horace: remove dark bg from past.jpg via flood fill ----------------
im = Image.open(os.path.join(DESK, 'past.jpg')).convert('RGB')
arr = np.asarray(im).astype(np.int16)
h, w, _ = arr.shape

# background model: median color of the border ring
ring = np.concatenate([
    arr[:12, :, :].reshape(-1, 3),
    arr[-12:, :, :].reshape(-1, 3),
    arr[:, :12, :].reshape(-1, 3),
    arr[:, -12:, :].reshape(-1, 3),
])
bg_med = np.median(ring, axis=0)
print('bg median:', bg_med)

def flood(tol):
    vis = np.zeros((h, w), dtype=bool)
    q = deque()
    for y in range(h):
        for x in range(w):
            if y < 3 or y >= h - 3 or x < 3 or x >= w - 3:
                vis[y, x] = True
                q.append((y, x))
    neigh = [(-1, 0), (1, 0), (0, -1), (0, 1)]
    while q:
        y, x = q.popleft()
        c = arr[y, x]
        for dy, dx in neigh:
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not vis[ny, nx]:
                d = np.abs(arr[ny, nx].astype(np.int16) - c).sum()
                if d <= tol:
                    vis[ny, nx] = True
                    q.append((ny, nx))
    return vis

for tol in (24, 30, 36, 42):
    vis = flood(tol)
    # ASCII preview of the alpha mask
    rows, cols = 26, 52
    print('--- tol', tol, 'kept %:', round(100 * (1 - vis.mean()), 1))
    for ry in range(rows):
        line = ''
        for cx in range(cols):
            y0, y1 = ry * h // rows, (ry + 1) * h // rows
            x0, x1 = cx * w // cols, (cx + 1) * w // cols
            block = vis[y0:y1, x0:x1]
            frac = 1 - block.mean()
            line += '#' if frac > 0.5 else ('+' if frac > 0.2 else ('.' if frac > 0.05 else ' '))
        print(line)
