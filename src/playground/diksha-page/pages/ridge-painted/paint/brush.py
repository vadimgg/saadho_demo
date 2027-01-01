"""The footer's brush: the shapes of its own strokes, taken out of assets/paintings/footer-painting.svg. Each part of one colour that hangs together is a stroke; the long
and whole ones are kept, laid level, 512 points long, to be laid again along another mountain."""
import re
import subprocess

import cv2
import numpy as np

LONG = 512
SCALE = 2  # points of the drawing for one of its units


def footer_colours(path):
    """Which colour lies on top at each point (0: bare paper), without soft edges and without the tooth of the paper."""
    text = open(path).read()
    body = text[text.index("<g fill"):]
    body = re.sub(r"<!--.*?-->|<defs>.*?</defs>.*?</g>", "", body, flags=re.S)
    count = [0]

    def number(_):
        count[0] += 1
        return f'<g shape-rendering="crispEdges" fill="#{count[0] * 4:02x}0000"'

    body = re.sub(r'<g fill="#[0-9A-F]{6}"', number, body)
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 59 3600 1049" width="{3600 * SCALE}" height="{1049 * SCALE}">{body}'
    png = subprocess.run(["resvg", "-", "-c"], input=svg.encode(), capture_output=True, check=True).stdout
    picture = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_UNCHANGED)
    return np.where(picture[..., 3] > 127, picture[..., 2] // 4, 0).astype(np.uint8)


def dry(level, seed):
    """A long stroke's ends: the brush lifts, the paint runs out, and only single hairs still touch the paper."""
    h, w = level.shape
    r = np.random.default_rng(seed)
    hairs = cv2.resize(r.standard_normal((max(5, h // 9), 7)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    u = np.abs(np.linspace(-1, 1, w))[None]
    lifted = np.clip((u - np.where(np.linspace(-1, 1, w) > 0, .45, .62)) / .42, 0, 1) ** 1.3 * 2.6 - 1.5
    left = np.where(hairs > lifted, level, 0).astype(np.uint8)
    # No crumbs: what is left of a hair is a hair
    _, parts, size, _ = cv2.connectedComponentsWithStats((left > 127).astype(np.uint8))
    return np.where(size[parts, cv2.CC_STAT_AREA] * (parts > 0) > 260, left, 0).astype(np.uint8)


def strokes(path):
    """[(mask LONG wide, how wide it is for its length)], the longest first."""
    colours, found = footer_colours(path), []
    for c in range(1, colours.max() + 1):
        n, labels, stats, _ = cv2.connectedComponentsWithStats((colours == c).astype(np.uint8), connectivity=4)
        for i in range(1, n):
            x, y, w, h, area = stats[i]
            if area < 700 * SCALE or area > 60000 * SCALE or x < 3 or x + w > colours.shape[1] - 3:
                continue
            part = (labels[y:y + h, x:x + w] == i).astype(np.uint8)
            outline = max(cv2.findContours(part, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
            hull = cv2.contourArea(cv2.convexHull(outline))
            whole = cv2.contourArea(outline)
            (_, (a, b), _) = cv2.minAreaRect(outline)
            long, wide = max(a, b), min(a, b)
            ratio, solid = long / max(wide, 1), whole / max(hull, 1)
            if not (1.5 < ratio < 9 and solid > (0.74 if ratio < 3 else 0.7)):
                continue
            # Level: along its own length
            pts = outline[:, 0].astype(np.float32)
            mean, axis = cv2.PCACompute(pts, None, maxComponents=1)[:2]
            angle = np.degrees(np.arctan2(axis[0, 1], axis[0, 0]))
            k = LONG / long * 0.94
            m = cv2.getRotationMatrix2D((float(mean[0, 0]), float(mean[0, 1])), float(angle), k)
            high = int(LONG / ratio * 1.3) + 8
            m[:, 2] += [LONG / 2 - mean[0, 0], high / 2 - mean[0, 1]]
            # Whole: what was laid over it later is filled, what hangs on it by a hair falls off
            part = cv2.drawContours(np.zeros_like(part), [outline], -1, 1, -1)
            round_ = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (max(3, int(wide * (0.2 if ratio < 3 else 0.34))) | 1,) * 2)
            part = cv2.morphologyEx(cv2.copyMakeBorder(part, 40, 40, 40, 40, cv2.BORDER_CONSTANT), cv2.MORPH_OPEN, round_)[40:-40, 40:-40]
            level = cv2.warpAffine(part * 255, m, (LONG, high), flags=cv2.INTER_LINEAR)
            level = cv2.GaussianBlur(level, (0, 0), max(1.0, k * 0.9))
            level = np.clip((level.astype(np.float32) - 127) * 6 + 127, 0, 255).astype(np.uint8)
            found.append((ratio, solid, area, dry(level, len(found)) if ratio > 3.4 else level))
    return found



def tooth(path, scale):
    """The tooth of the footer's paper, one tile of it, 0 to 1, `scale` points for one of the drawing's units."""
    text = open(path).read()
    tile = re.search(r'<path id="tooth"[^>]* d="([^"]+)"', text).group(1)
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 300" width="{round(360 * scale)}" height="{round(300 * scale)}"><rect width="360" height="300"/><path fill="#fff" d="{tile}"/></svg>'
    png = subprocess.run(["resvg", "-", "-c"], input=svg.encode(), capture_output=True, check=True).stdout
    return cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
