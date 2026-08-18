import numpy as np
from PIL import Image, ImageFilter
from collections import deque
import os

DESK = os.path.expanduser('~/Desktop')
im = Image.open(os.path.join(DESK, 'past.jpg')).convert('RGB')
arr = np.asarray(im).astype(np.int16)
h, w, _ = arr.shape

# flood fill bg from borders EXCEPT bottom rows (floor is part of scene)
def flood(tol, exclude_bottom=True):
    vis = np.zeros((h, w), dtype=bool)
    q = deque()
    bottom_cut = h - 8 if exclude_bottom else h
    for y in range(h):
        for x in range(w):
            if y < 3 or y >= bottom_cut or x < 3 or x >= w - 3:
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
fg = ~bg

# connected components
labels = np.zeros((h, w), dtype=np.int32)
comp = 0
comps = []
for y in range(h):
    for x in range(w):
        if fg[y, x] and labels[y, x] == 0:
            comp += 1
            q = deque([(y, x)])
            labels[y, x] = comp
            pts = []
            while q:
                cy, cx = q.popleft()
                pts.append((cy, cx))
                for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and fg[ny, nx] and labels[ny, nx] == 0:
                        labels[ny, nx] = comp
                        q.append((ny, nx))
            ys = [p[0] for p in pts]
            xs = [p[1] for p in pts]
            comps.append((len(pts), min(ys), max(ys), min(xs), max(xs)))

comps.sort(reverse=True)
print('components (cnt, y-range, x-range):')
for s in comps[:10]:
    print('  ', s)

# keep components in character zone: y centroid < 585, x overlap with 250..720
keep = set()
for i, s in enumerate(comps):
    cnt, miny, maxy, minx, maxx = s
    if cnt < 80:
        continue
    if (miny + maxy) / 2 < 585 and maxx > 250 and minx < 720:
        keep.add(i + 1)
print('keeping comps:', sorted(keep))
final = np.isin(labels, list(keep))

# morphological close to bridge neck gap
m = Image.fromarray((final * 255).astype(np.uint8))
m = m.filter(ImageFilter.MaxFilter(15))
m = m.filter(ImageFilter.MinFilter(15))
final2 = np.asarray(m) > 128

# ASCII preview
rows, cols = 26, 52
print('--- final silhouette ---')
for ry in range(rows):
    line = ''
    for cx in range(cols):
        y0, y1 = ry * h // rows, (ry + 1) * h // rows
        x0, x1 = cx * w // cols, (cx + 1) * w // cols
        frac = final2[y0:y1, x0:x1].mean()
        line += '#' if frac > 0.5 else ('+' if frac > 0.2 else ('.' if frac > 0.05 else ' '))
    print(line)

ys, xs = np.where(final2)
print('bbox:', xs.min(), ys.min(), xs.max(), ys.max(), 'kept %:', round(100 * final2.mean(), 1))
