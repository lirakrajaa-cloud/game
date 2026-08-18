from PIL import Image

def ascii_alpha(f, cols=60, rows=30, threshold=40):
    im = Image.open(f)
    w, h = im.size
    if im.mode == 'RGBA':
        alpha = im.split()[3]
    else:
        alpha = im.convert('L')
    print('=' * 70)
    print(f, im.size)
    cw = w / cols
    ch = h / rows
    for ry in range(rows):
        line = ''
        for cx in range(cols):
            x0 = int(cx * cw)
            x1 = max(x0 + 1, int((cx + 1) * cw))
            y0 = int(ry * ch)
            y1 = max(y0 + 1, int((ry + 1) * ch))
            tot = 0
            n = 0
            for y in range(y0, y1, 2):
                for x in range(x0, x1, 2):
                    a = alpha.getpixel((x, y))
                    tot += a
                    n += 1
            avg = tot / max(n, 1)
            if avg > 200:
                line += '#'
            elif avg > 120:
                line += '+'
            elif avg > threshold:
                line += '.'
            else:
                line += ' '
        print(line)
    print()

def ascii_lum(f, cols=60, rows=30, dark=True):
    im = Image.open(f).convert('L')
    w, h = im.size
    print('=' * 70)
    print(f, im.size)
    cw = w / cols
    ch = h / rows
    chars = ' .:-=+*#%@'
    for ry in range(rows):
        line = ''
        for cx in range(cols):
            x0 = int(cx * cw)
            x1 = max(x0 + 1, int((cx + 1) * cw))
            y0 = int(ry * ch)
            y1 = max(y0 + 1, int((ry + 1) * ch))
            tot = 0
            n = 0
            for y in range(y0, y1, 2):
                for x in range(x0, x1, 2):
                    tot += im.getpixel((x, y))
                    n += 1
            avg = tot / max(n, 1)
            idx = int(avg / 256 * len(chars))
            idx = min(idx, len(chars) - 1)
            line += chars[idx]
        print(line)
    print()

ascii_alpha('gemini-2.5-flash-image_make_it_a_man_with_a_futuristic_costume_that_can_predict_the_future_and_in_an_an-0-removebg-preview.png')
ascii_alpha('lucid-origin_create_a_character_that_represents_the_present_its_name_is_andromeda_with_brown_-0-removebg-preview.png')
ascii_lum('past.jpg')
