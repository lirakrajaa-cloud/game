import numpy as np
from PIL import Image, ImageFilter
from collections import deque
import os

DESK = os.path.expanduser('~/Desktop')
im = Image.open(os.path.join(DESK, 'past.jpg')).convert('RGB')
arr = np.asarray(im).astype(np.int16)
h, w, _ = arr.shape
lum = (arr[:, :, 0] * 0.3 + arr[:, :, 1] * 0.59 + arr[:, :, 2] * 0.11)

# --- mask A: flood fill from borders (except bottom strip) tol 30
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
    return ~vis  # foreground

maskA = flood(30)

# --- mask B: head-connected luminance component at thresh 45
m = lum > 45
vis = np.zeros((h, w), dtype=bool)
q = deque()
# seed: brightest pixel in the head zone (y 100..250, x 380..640)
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
maskB = vis
print('maskA px:', maskA.sum(), ' maskB px:', maskB.sum(), ' head seed:', hy, hx)

# union + close (bridge neck) + remove small islands + feather
union = maskA | maskB
mu = Image.fromarray((union * 255).astype(np.uint8))
mu = mu.filter(ImageFilter.MaxFilter(9))
mu = mu.filter(ImageFilter.MinFilter(9))
union2 = np.asarray(mu) > 128

# keep only largest connected component (should be the person)
labels = np.zeros((h, w), dtype=np.int32)
comp = 0
sizes = []
for y in range(h):
    for x in range(w):
        if union2[y, x] and labels[y, x] == 0:
            comp += 1
            q = deque([(y, x)])
            labels[y, x] = comp
            cnt = 0
            while q:
                cy, cx = q.popleft()
                cnt += 1
                for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and union2[ny, nx] and labels[ny, nx] == 0:
                        labels[ny, nx] = comp
                        q.append((ny, nx))
            sizes.append((comp, cnt))
sizes.sort(key=lambda s: s[1], reverse=True)
print('components:', sizes[:6])
final = labels == sizes[0][0]

rows, cols = 26, 52
print('--- final silhouette ---')
for ry in range(rows):
    line = ''
    for cx in range(cols):
        y0, y1 = ry * h // rows, (ry + 1) * h // rows
        x0, x1 = cx * w // cols, (cx + 1) * w // cols
        frac = final[y0:y1, x0:x1].mean()
        line += '#' if frac > 0.5 else ('+' if frac > 0.2 else ('.' if frac > 0.05 else ' '))
    print(line)

ys, xs = np.where(final)
print('bbox:', xs.min(), ys.min(), xs.max(), ys.max(), 'kept %:', round(100 * final.mean(), 1))

# --- save with feathered alpha ---
alpha = (final * 255).astype(np.uint8)
alpha_im = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(2))
rgba = np.dstack([arr.astype(np.uint8), np.asarray(alpha_im)])
out = Image.fromarray(rgba, 'RGBA')
bbox = out.getbbox()
out = out.crop(bbox)
os.makedirs('img', exist_ok=True)
out.save('img/horace_raw.png')
print('saved img/horace_raw.png', out.size)
