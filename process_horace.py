import numpy as np
from PIL import Image, ImageFilter
from collections import deque
import os

DESK = os.path.expanduser('~/Desktop')
im = Image.open(os.path.join(DESK, 'past.jpg')).convert('RGB')
arr = np.asarray(im).astype(np.int16)
h, w, _ = arr.shape

# flood fill bg from borders
ring = np.concatenate([
    arr[:12, :, :].reshape(-1, 3),
    arr[-12:, :, :].reshape(-1, 3),
    arr[:, :12, :].reshape(-1, 3),
    arr[:, -12:, :].reshape(-1, 3),
])
bg_med = np.median(ring, axis=0)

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

bg = flood(30)
fg = ~bg  # candidate foreground (character + noise)

# morphological close to bridge gaps: dilate 6, erode 6 (via PIL)
m = Image.fromarray((fg * 255).astype(np.uint8))
m = m.filter(ImageFilter.MaxFilter(13))   # dilate ~6px
m = m.filter(ImageFilter.MinFilter(13))   # erode ~6px
fg2 = np.asarray(m) > 128

# connected components on fg2
labels = np.zeros((h, w), dtype=np.int32)
comp = 0
sizes = []
for y in range(h):
    for x in range(w):
        if fg2[y, x] and labels[y, x] == 0:
            comp += 1
            q = deque([(y, x)])
            labels[y, x] = comp
            cnt = 0
            miny, maxy, minx, maxx = y, y, x, x
            while q:
                cy, cx = q.popleft()
                cnt += 1
                miny = min(miny, cy); maxy = max(maxy, cy)
                minx = min(minx, cx); maxx = max(maxx, cx)
                for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and fg2[ny, nx] and labels[ny, nx] == 0:
                        labels[ny, nx] = comp
                        q.append((ny, nx))
            sizes.append((cnt, miny, maxy, minx, maxx))

sizes.sort(reverse=True)
print('components (cnt, y-range, x-range):')
for s in sizes[:8]:
    print('  ', s)

# keep all components whose bbox overlaps the largest component's bbox (padded)
big = sizes[0]
keep = set()
for i, s in enumerate(sizes):
    if s[0] < 60:
        continue
    # vertical overlap with big, and horizontal overlap
    if s[2] >= big[1] and s[1] <= big[2] and s[4] >= big[3] and s[3] <= big[4]:
        keep.add(i + 1)
final = np.isin(labels, list(keep))

# ASCII preview
rows, cols = 26, 52
print('--- final silhouette ---')
for ry in range(rows):
    line = ''
    for cx in range(cols):
        y0, y1 = ry * h // rows, (ry + 1) * h // rows
        x0, x1 = cx * w // cols, (cx + 1) * w // cols
        block = final[y0:y1, x0:x1]
        frac = block.mean()
        line += '#' if frac > 0.5 else ('+' if frac > 0.2 else ('.' if frac > 0.05 else ' '))
    print(line)

# bbox
ys, xs = np.where(final)
print('bbox:', xs.min(), ys.min(), xs.max(), ys.max(), 'kept %:', round(100 * final.mean(), 1))
