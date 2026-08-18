from PIL import Image

im = Image.open('past.jpg').convert('RGB')
w, h = im.size
print('size', w, h)

# sample border ring colors (background)
import collections
border = collections.Counter()
for x in range(0, w, 8):
    for y in list(range(0, 40, 4)) + list(range(h - 40, h, 4)):
        border[im.getpixel((x, y))] += 1
for x in range(0, w, 8):
    for y in range(0, h, 8):
        if x < 40 or x > w - 40:
            border[im.getpixel((x, y))] += 1
print('top border colors:', border.most_common(8))

# luminance histogram
small = im.resize((128, 128))
lum = small.convert('L')
hist = lum.histogram()
print('lum buckets (0-255 in 16 bins):')
for i in range(16):
    lo = i * 16
    hi = lo + 16
    print('  %3d-%3d: %d' % (lo, hi - 1, sum(hist[lo:hi])))

# check a vertical strip through the character center (x=512)
print('center column samples (x=512, every 32px):')
for y in range(0, h, 32):
    print('  y=%3d' % y, im.getpixel((512, y)))
