from PIL import Image

def ascii_alpha(path, cols=44, rows=24):
    im = Image.open(path)
    w, h = im.size
    alpha = im.split()[3]
    print('=' * 60)
    print(path, im.size)
    for ry in range(rows):
        line = ''
        for cx in range(cols):
            x0 = int(cx * w / cols)
            x1 = max(x0 + 1, int((cx + 1) * w / cols))
            y0 = int(ry * h / rows)
            y1 = max(y0 + 1, int((ry + 1) * h / rows))
            tot = 0
            n = 0
            for y in range(y0, y1, 2):
                for x in range(x0, x1, 2):
                    tot += alpha.getpixel((x, y))
                    n += 1
            avg = tot / max(n, 1)
            line += '#' if avg > 200 else ('+' if avg > 120 else ('.' if avg > 40 else ' '))
        print(line)
    print()

ascii_alpha('game/img/horace.png')
ascii_alpha('game/img/andromeda.png')
ascii_alpha('game/img/quantum.png')
