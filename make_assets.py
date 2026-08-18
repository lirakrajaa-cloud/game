import numpy as np
from PIL import Image, ImageFilter
from collections import deque
import os

DESK = os.path.expanduser('~/Desktop')
os.makedirs('img', exist_ok=True)

# ---------------- Horace cutout ----------------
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

m = lum > 40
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
            while q:
                cy, cx = q.popleft()
                cnt += 1
                for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and union2[ny, nx] and labels[ny, nx] == 0:
                        labels[ny, nx] = comp
                        q.append((ny, nx))
            if best is None or cnt > best[1]:
                best = (comp, cnt)
final = labels == best[0]

# drop tiny noise islands within the bbox that aren't connected (small 4-ccs)
labels2 = np.zeros((h, w), dtype=np.int32)
comp2 = 0
sizes = {}
for y in range(h):
    for x in range(w):
        if final[y, x] and labels2[y, x] == 0:
            comp2 += 1
            q = deque([(y, x)])
            labels2[y, x] = comp2
            cnt = 0
            while q:
                cy, cx = q.popleft()
                cnt += 1
                for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and final[ny, nx] and labels2[ny, nx] == 0:
                        labels2[ny, nx] = comp2
                        q.append((ny, nx))
            sizes[comp2] = cnt
keep = {c for c, s in sizes.items() if s >= 400}
final = np.isin(labels2, list(keep))

alpha = (final * 255).astype(np.uint8)
alpha_im = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(1.5))
rgba = np.dstack([arr.astype(np.uint8), np.asarray(alpha_im)])
out = Image.fromarray(rgba, 'RGBA')
bbox = out.getbbox()
print('horace bbox before trim:', bbox)
out = out.crop(bbox)
# trim top noise: drop top rows whose alpha coverage is < 4% of width
aw, ah = out.size
a = np.asarray(out)[:, :, 3]
top = 0
while top < ah - 10:
    row = a[top]
    if (row > 128).mean() < 0.04:
        top += 1
    else:
        break
if top > 0:
    print('trimming top noise rows:', top)
    out = out.crop((0, top, aw, ah))
out.save('img/horace.png')
print('saved img/horace.png', out.size)

# ---------------- Andromeda + Quantum: trim removebg PNGs ----------------
for src, dst in [
    ('lucid-origin_create_a_character_that_represents_the_present_its_name_is_andromeda_with_brown_-0-removebg-preview.png', 'andromeda'),
    ('gemini-2.5-flash-image_make_it_a_man_with_a_futuristic_costume_that_can_predict_the_future_and_in_an_an-0-removebg-preview.png', 'quantum'),
]:
    im2 = Image.open(os.path.join(DESK, src)).convert('RGBA')
    bbox2 = im2.getbbox()
    im2 = im2.crop(bbox2)
    im2.save('img/%s.png' % dst)
    print('saved img/%s.png' % dst, im2.size, 'bbox was', bbox2)
