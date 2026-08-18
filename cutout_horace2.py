import numpy as np
from PIL import Image, ImageFilter
from collections import deque
import os

DESK = os.path.expanduser('~/Desktop')
im = Image.open(os.path.join(DESK, 'past.jpg')).convert('RGB')
arr = np.asarray(im).astype(np.int16)
h, w, _ = arr.shape
lum = (arr[:, :, 0] * 0.3 + arr[:, :, 1] * 0.59 + arr[:, :, 2] * 0.11)

def flood(tol):
    vis = np.zeros((h, w), dtype=bool)
    q = deque()
    bottom_cut = h - 8
    for y in range(h):
        for x in range(w):
            if y < 3 or y >= bottom_cut or x < 3 or x >= w - 3:
                vis[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        c = arr[y, x]
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not vis[ny, nx]:
                if np.abs(arr[ny, nx] - c).sum() <= tol:
                    vis[ny, nx] = True
                    q.append((ny, nx))
    return ~vis

maskA = flood(30)

for thresh in (38, 40, 42, 45):
    m = lum > thresh
    vis = np.zeros((h, w), dtype=bool)
    q = deque()
    zone = lum[100:260, 380:650]
    hy, hx = np.unravel_index(np.argmax(zone), zone.shape)
    hy += 100; hx += 380
    q.append((hy, hx)); vis[hy, hx] = True
    while q:
        y, x = q.popleft()
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]:
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and m[ny, nx] and not vis[ny, nx]:
                vis[ny, nx] = True
                q.append((ny, nx))
    union = maskA | vis
    mu = Image.fromarray((union * 255).astype(np.uint8))
    mu = mu.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))
    union2 = np.asarray(mu) > 128
    # largest CC
    labels = np.zeros((h, w), dtype=np.int32)
    comp = 0
    best = None
    for y in range(h):
        for x in range(w):
            if union2[y, x] and labels[y, x] == 0:
                comp += 1
                q = deque([(y, x)])
                labels[y, x] = comp
                cnt = 0
                miny = maxy = y
                while q:
                    cy, cx = q.popleft()
                    cnt += 1
                    miny = min(miny, cy); maxy = max(maxy, cy)
                    for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and union2[ny, nx] and labels[ny, nx] == 0:
                            labels[ny, nx] = comp
                            q.append((ny, nx))
                if best is None or cnt > best[1]:
                    best = (comp, cnt, miny, maxy)
    final = labels == best[0]
    ys, xs = np.where(final)
    print('--- thresh', thresh, 'best comp px:', best[1], 'y-range:', best[2], best[3], 'bbox y:', ys.min(), ys.max())
    rows, cols = 20, 44
    for ry in range(rows):
        line = ''
        for cx in range(cols):
            y0, y1 = ry * h // rows, (ry + 1) * h // rows
            x0, x1 = cx * w // cols, (cx + 1) * w // cols
            frac = final[y0:y1, x0:x1].mean()
            line += '#' if frac > 0.5 else ('+' if frac > 0.2 else ('.' if frac > 0.05 else ' '))
        print(line)
