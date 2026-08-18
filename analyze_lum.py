import numpy as np
from PIL import Image
import os

DESK = os.path.expanduser('~/Desktop')
im = Image.open(os.path.join(DESK, 'past.jpg')).convert('RGB')
arr = np.asarray(im).astype(np.int16)
h, w, _ = arr.shape
lum = (arr[:, :, 0] * 0.3 + arr[:, :, 1] * 0.59 + arr[:, :, 2] * 0.11)

# luminance histogram for lower half (y > 500) and full
for name, region in [('full', lum), ('upper y<500', lum[:500]), ('lower y>500', lum[500:])]:
    hist, _ = np.histogram(region, bins=16, range=(0, 256))
    print(name, hist.tolist())

# where is the character in the lower half? sample columns
print('\nlower-half columns at y=650..800 (avg lum per x-band):')
for x0 in range(250, 700, 50):
    band = lum[650:800, x0:x0 + 50]
    print('  x=%3d-%3d: avg %.0f  max %d' % (x0, x0 + 50, band.mean(), band.max()))

# find bright pixels in lower half
bright = lum > 55
print('\nbright(lum>55) fraction lower half:', round(bright[500:].mean(), 4))
ys, xs = np.where(bright[500:])
if len(ys):
    print('bright bbox in lower half: x', xs.min(), xs.max(), 'y', ys.min() + 500, ys.max() + 500)

# check connectivity of the head to lower body through the neck at various thresholds
from collections import deque

def head_component(thresh):
    m = lum > thresh
    # find head pixel
    hy, hx = 170, 510
    if not m[hy, hx]:
        # search near
        found = None
        for dy in range(-30, 31):
            for dx in range(-60, 61):
                yy, xx = hy + dy, hx + dx
                if 0 <= yy < h and 0 <= xx < w and m[yy, xx]:
                    found = (yy, xx)
                    break
            if found:
                break
        if not found:
            return 0, None
        hy, hx = found
    vis = np.zeros((h, w), dtype=bool)
    q = deque([(hy, hx)])
    vis[hy, hx] = True
    miny = maxy = hy
    while q:
        y, x = q.popleft()
        miny = min(miny, y); maxy = max(maxy, y)
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]:
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and m[ny, nx] and not vis[ny, nx]:
                vis[ny, nx] = True
                q.append((ny, nx))
    return vis.sum(), (miny, maxy)

for thresh in (40, 45, 50, 55, 60, 65, 70):
    cnt, (miny, maxy) = head_component(thresh)
    print('thresh %2d: head-comp pixels=%6d  y-range=%d..%d' % (thresh, cnt, miny, maxy))
