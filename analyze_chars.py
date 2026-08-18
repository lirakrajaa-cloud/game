from PIL import Image

def analyze(f, is_rgba):
    im = Image.open(f)
    w, h = im.size
    print('=' * 60)
    print(f, im.size, im.mode)
    if is_rgba:
        alpha = im.split()[3]
        px = im.convert('RGBA')
    else:
        px = im.convert('RGB')
        alpha = None
    bands = []
    for y0 in range(0, h, h // 10):
        y1 = min(y0 + h // 10, h)
        cnt = 0
        tot = 0
        for y in range(y0, y1, 3):
            for x in range(0, w, 3):
                a = alpha.getpixel((x, y)) if alpha is not None else 255
                if a > 40:
                    cnt += 1
                tot += 1
        bands.append(round(cnt / tot, 3))
    print('  content per band (top->bottom):', bands)
    y0 = int(h * 0.85)
    cols = []
    for x in range(0, w, 6):
        cnt = 0
        for y in range(y0, h, 4):
            a = alpha.getpixel((x, y)) if alpha is not None else 255
            if a > 40:
                cnt += 1
        cols.append(cnt)
    runs = 0
    inrun = False
    for c in cols:
        if c > 0 and not inrun:
            runs += 1
            inrun = True
        elif c == 0:
            inrun = False
    print('  occupied column runs at bottom:', runs)
    y0 = int(h * 0.08)
    y1 = int(h * 0.25)
    cols_top = []
    for x in range(0, w, 6):
        cnt = 0
        for y in range(y0, y1, 4):
            a = alpha.getpixel((x, y)) if alpha is not None else 255
            if a > 40:
                cnt += 1
        cols_top.append(cnt)
    truns = 0
    inrun = False
    for c in cols_top:
        if c > 0 and not inrun:
            truns += 1
            inrun = True
        elif c == 0:
            inrun = False
    print('  occupied column runs at top (head):', truns)
    small = px.resize((40, 40))
    colors = small.getcolors(1600)
    colors.sort(reverse=True)
    print('  top colors:', [(c, '#%02x%02x%02x' % rgb[:3]) for c, rgb in colors[:6]])

analyze('gemini-2.5-flash-image_make_it_a_man_with_a_futuristic_costume_that_can_predict_the_future_and_in_an_an-0-removebg-preview.png', True)
analyze('lucid-origin_create_a_character_that_represents_the_present_its_name_is_andromeda_with_brown_-0-removebg-preview.png', True)
analyze('past.jpg', False)
