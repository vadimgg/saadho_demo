/*!
 * Himalaya background: a quiet, layered Himalayan backdrop. Scrolling the page is a slow descent.
 * At the top you are up among the snow peaks and clouds. Going down, the peaks settle behind the
 * forested foothills and the deodar forest rises from below. The page ends at dusk on the footer,
 * whose ridge carries the outline of the ashram among the cedars, its lamp lit.
 * Saadho. Vanilla JS, no dependencies.
 *
 * Drop-in:   <script src="himalaya-bg.js" defer></script>
 *            Mounts itself behind the page and finds the footer: an element with
 *            data-hbg-footer, otherwise the last <footer> on the page.
 *
 * Manual:    <script src="himalaya-bg.js" data-manual defer></script>
 *            const bg = HimalayaBg.mount(document.body, { intensity: 1 });
 *            bg.setIntensity(.6);  bg.refresh();  bg.destroy();
 *
 * Options:   intensity    0 to 1.5   how far the layers travel (default 1 = the full descent, 0 = still)
 *            footer       selector, element or false   (default: [data-hbg-footer] or last <footer>)
 *            footerColor  '#2D221C'  only if the footer's background can't be read from CSS
 *            veil         0 to 1     mid-page softening of the scene for reading (default .3)
 *            dusk         'alpenglow' | 'warm'   the evening light the page ends in (default 'alpenglow')
 *            smooth       0 to 1     how quickly the scene catches up with the scroll, where the browser
 *                                    has no scroll timelines (default .12)
 *            timeline     false      always use the frame loop, even where scroll timelines exist
 *            seed         integer    varies the small ridge, tree and cloud details (default 7)
 *
 * Still picture: HimalayaBg.footerSceneSvg({ footerColor, dusk, seed, tolerance }) returns the page's end state (the
 *            evening sky, ranges, clouds, the ashram on its knoll, the footer's near ridge and the lit
 *            lamp) as one SVG string, with no DOM, so it works in node too (require this file). Its paths are
 *            trimmed to the frame and simplified to within `tolerance` units (default .7, under a pixel).
 *            build-footer-scene.mjs writes it to footer-scene.svg. The live site serves that
 *            still image on its footer instead of running this script.
 *
 * Page needs: keep the page colour on <html>/<body> (the scene sits at z-index -1), and leave
 * about max(140px, 16vw) of space above the footer: its ridge, trees and the ashram are drawn there.
 * With prefers-reduced-motion (or intensity 0) nothing moves: the scene holds a middle view of the
 * descent, and the dusk colour change still follows the scroll.
 *
 * Night:     a dark section marked data-hbg-night brings a night over the scene as it passes. While
 *            its top edge climbs the screen the scene turns to its evening light, then night falls on
 *            it from the valleys up: the land darkens into silhouette (it is shaded, not painted
 *            over) until its brightest sky meets the footer's colour. While the section's bottom edge
 *            climbs the screen the night lifts the same way, upwards, and the morning returns. The
 *            page lays its own dark over the deepest part. Two custom properties on the section move
 *            the night relative to its edges, in screens of scroll (default 0: the night falls as the
 *            top edge crosses the screen, lifts as the bottom edge does):
 *            --hbg-night-fall: .2;  --hbg-night-lift: -.25;   (sections are found when the scene mounts)
 *            Under reduced motion the night fades in and out in place, late in the fall and early
 *            in the lift, so the page's words are never read through it.
 *
 * Motion: where the browser has scroll timelines (ScrollTimeline), the whole descent runs on the
 * browser's own scroll, on the compositor: no script per frame, and the far ranges stay locked to
 * the footer's ridge as it arrives. Elsewhere a frame loop eases the descent towards the scroll.
 */
(function () {
  'use strict';

  var VW = 1600, VH = 900;           // artwork coordinate space (16:9)
  var DEEP = 3200;                   // ridges are filled down to here, so a risen layer never shows its bottom
  var uidCounter = 0;

  /* ----------------------------------------------------------------- palettes */
  // Day is the resting look. Dusk is the same geometry in evening light; it fades in as the
  // footer approaches so the page ends on a dark foreground range (the footer itself).
  // Nearer layers carry a little more of the deodar green, and every layer dissolves into mist.
  var DAY = {
    snow: '#FFFDF8', snowCap: '#FFFEFA', snowShade: '#DFE2E1', rockStreak: '#DCDCD7', rock: '#E7E5E0', rockLow: '#EFEBE3',
    haze: '#F0ECE4', hazeLow: '#F6F1E7', mist: '#FAF1DF',
    ridgeMid: '#D8DDD5', ridgeMid2: '#E2E4DB', ridgeMidL: '#DDE1D8', ridgeMidL2: '#EAE9DF',
    ridgeNear: '#CED6CC', ridgeNear2: '#DCE0D6', ridgeNearL: '#D2D9CF', ridgeNearL2: '#E3E4DA',
    forestBack: '#C8D1C5', forest: '#BBC7BA', forest2: '#D2D9CE',
    cloudLight: '#FDF9F1', cloudShade: '#F5E9D6', cloudWarm: '#F7EAD5', cloudSky: '#FAF0E1', wisp: '#FFFBF3'
  };
  // Two evenings. 'alpenglow' (the default): the Himalayan sunset as it really looks: a pale aqua
  // sky warming to cream, a band of rose above the earth's blue-grey shadow, the snow lit peach and
  // pink with lavender shade, and the near hills an earthy taupe and umber. 'warm': an amber haze over everything.
  var WARM = {
    snow: '#F8E0CF', snowCap: '#FBE4D4', snowShade: '#CDB9B9', rockStreak: '#C9B3AD', rock: '#D2BEB3', rockLow: '#DBC4B5',
    haze: '#D9C0B2', hazeLow: '#E2C7B4', mist: '#E9CDB6',
    ridgeMid: '#AB988E', ridgeMid2: '#BAA599', ridgeMidL: '#B6A297', ridgeMidL2: '#CFB5A4',
    ridgeNear: '#87736A', ridgeNear2: '#A08A7E', ridgeNearL: '#907B71', ridgeNearL2: '#B39A8B',
    forestBack: '#7C6C63', forest: '#6A5C55', forest2: '#988474',
    cloudLight: '#F3D8C4', cloudShade: '#DFBEA8', cloudWarm: '#ECCFBA', cloudSky: '#F1D9C7', wisp: '#F6DFCD'
  };
  var ALPENGLOW = {
    snow: '#FADBCF', snowCap: '#FDE7DE', snowShade: '#B3B2C6', rockStreak: '#C3A9AE', rock: '#D9BEBB', rockLow: '#D4BFC0',
    haze: '#D6C3C7', hazeLow: '#CFC1C7', mist: '#CEC3C9',
    ridgeMid: '#A69CA6', ridgeMid2: '#B4AAB2', ridgeMidL: '#AB9FA7', ridgeMidL2: '#BFB4BA',
    ridgeNear: '#8B7D79', ridgeNear2: '#A09290', ridgeNearL: '#928480', ridgeNearL2: '#AFA29E',
    forestBack: '#7A6B65', forest: '#62524A', forest2: '#8C7D77',
    cloudLight: '#F6DED6', cloudShade: '#C9BFC8', cloudWarm: '#EFD3CA', cloudSky: '#EBDBD7', wisp: '#F3E5DF'
  };
  // sky: the evening sky behind everything; tone: its colour where it meets the footer's ridge;
  // glow: the afterglow on the edge of a night's shadow, as it climbs the land and as it lifts
  var DUSKS = {
    warm: { C: WARM, tone: '#F0D0B7', glow: '#E6A88C',
      skyStops: '<stop offset="0" stop-color="#F7EBDF"/><stop offset=".38" stop-color="#F5E0CD"/><stop offset=".62" stop-color="#F0D0B7"/><stop offset="1" stop-color="#E9C6AC"/>',
      sky: 'radial-gradient(60% 45% at 70% 40%,rgba(255,212,172,.8),rgba(255,212,172,0) 72%),' +
           'linear-gradient(180deg,#F7EBDF 0%,#F5E0CD 38%,#F0D0B7 62%,#E9C6AC 100%)' },
    alpenglow: { C: ALPENGLOW, tone: '#E9C4BE', glow: '#D99CA4',
      sky: 'radial-gradient(70% 38% at 32% 44%,rgba(255,238,218,.6),rgba(255,238,218,0) 72%),' +
           'linear-gradient(180deg,#CFE4E5 0%,#E6F0EC 16%,#F6F3E8 28%,#FBE9DA 38%,#F5D3C6 50%,#E8BFBE 62%,#C9B3BA 76%,#9FA9B3 100%)' }
  };
  var SKY = { top: '#FAF5EC', mid: '#FAF2E3', low: '#FAF0DD', mist: '#FAF1DF' };
  var LAMP = '#EFB877';              // the ashram's light at dusk
  var FOOTER_FALLBACK = '#2D221C';

  /* --------------------------------------------------------- seeded randomness */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function makeNoise(rand) {
    var n = 512, v = new Float32Array(n);
    for (var i = 0; i < n; i++) v[i] = rand() * 2 - 1;
    return function (x) {
      var i0 = Math.floor(x), f = x - i0, u = f * f * (3 - 2 * f);
      var a = v[((i0 % n) + n) % n], b = v[(((i0 + 1) % n) + n) % n];
      return a + (b - a) * u;
    };
  }
  function fbm(noise, x, oct, gain) {
    var s = 0, amp = 1, f = 1, t = 0;
    for (var o = 0; o < oct; o++) { s += amp * noise(x * f + o * 31.7); t += amp; amp *= gain; f *= 2.07; }
    return s / t;
  }

  /* ------------------------------------------------------------ geometry utils */
  var f1 = function (n) { return Math.round(n * 10) / 10; };
  function pts2d(pts) {
    var s = '';
    for (var i = 0; i < pts.length; i++) s += (i ? 'L' : 'M') + f1(pts[i][0]) + ',' + f1(pts[i][1]);
    return s;
  }
  function closedDown(pts, bottom) {
    var b = bottom == null ? DEEP : bottom;
    return 'M' + f1(pts[0][0]) + ',' + b + 'L' + pts2d(pts).slice(1) + 'L' + f1(pts[pts.length - 1][0]) + ',' + b + 'Z';
  }

  // A mountain silhouette: the lowest envelope of concave "cones", roughened with fractal noise.
  // Sampled every 3 units from x = -160 (yAt relies on that spacing).
  function ridge(o) {
    var pts = [];
    for (var x = -160; x <= VW + 160; x += 3) {
      var y = Infinity, near = Infinity;
      for (var i = 0; i < o.peaks.length; i++) {
        var p = o.peaks[i], d = x - p.x, ad = Math.abs(d), s = d < 0 ? p.l : p.r, k = p.k || 900;
        var py = p.y + s * ad / (1 + ad / k);
        if (py < y) y = py;
        if (ad < near) near = ad;
      }
      var damp = o.calm ? Math.min(1, 0.2 + near / o.calm) : 1;
      y += o.amp * damp * fbm(o.noise, x * o.freq, o.oct || 5, o.gain || 0.5);
      pts.push([x, y]);
    }
    return pts;
  }
  function yAt(pts, x) {
    var i = (x + 160) / 3, i0 = Math.max(0, Math.min(pts.length - 2, Math.floor(i))), f = i - i0;
    return pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * f;
  }
  function apexIndex(pts, x, win) {
    var best = -1, by = Infinity;
    for (var i = 0; i < pts.length; i++) {
      if (Math.abs(pts[i][0] - x) <= win && pts[i][1] < by) { by = pts[i][1]; best = i; }
    }
    return best;
  }
  // A facet hanging off a spur line: one crisp edge (the spur) and one soft swelling edge.
  // side -1 puts the facet left of the spur, +1 right of it. Used for rock shade and snow runnels.
  function facet(x, y, len, lean, w0, side, rand, noise) {
    var spur = [], edge = [], n = Math.max(5, Math.round(len / 4)), cx = x, cy = y, ph = rand() * 100;
    for (var i = 0; i <= n; i++) {
      var t = i / n, w = w0 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.9) * (0.75 + 0.25 * noise(ph + i * 0.6));
      spur.push([cx, cy]); edge.push([cx + side * w, cy + w * 0.25]);
      cy += len / n;
      cx += lean * (len / n) + noise(ph + i * 0.35) * 1.3;
    }
    return pts2d(spur.concat(edge.reverse())) + 'Z';
  }

  /* -------------------------------------------------------------------- trees */
  // A deodar cedar, the tree of the Dharamshala hills: a narrow spire with drooping tiers.
  // Distant ones are plain spikes with slightly hollow sides.
  function deodar(x, y, h, rand) {
    var w = h * (0.34 + rand() * 0.14), n = h < 15 ? 0 : Math.min(7, Math.round(h / 12));
    var tip = [x + (rand() - 0.5) * h * 0.04, y - h], R = [], L = [];
    if (h < 9) {                       // far away: a plain spike is all the eye can resolve
      R.push([x + w * 0.5, y]);
      L.push([x - w * 0.5, y]);
    } else if (!n) {
      R.push([x + w * 0.13, y - h * 0.5], [x + w * 0.5, y]);
      L.push([x - w * 0.13, y - h * 0.5], [x - w * 0.5, y]);
    } else {
      var span = h * 0.94, dh = span / n;
      for (var i = 1; i <= n; i++) {
        var t = i / n, yb = y - h + span * t, wt = w / 2 * Math.pow(t, 0.8);
        var hr = wt * (0.85 + 0.3 * rand()), hl = wt * (0.85 + 0.3 * rand());
        R.push([x + hr, yb + dh * 0.14]);
        L.push([x - hl, yb + dh * 0.14]);
        if (i < n) { R.push([x + hr * 0.5, yb - dh * 0.06]); L.push([x - hl * 0.5, yb - dh * 0.06]); }
      }
    }
    var rx = R[R.length - 1][0], lx = L[L.length - 1][0];
    return pts2d([tip].concat(R, [[rx, y + 12], [lx, y + 12]], L.reverse())) + 'Z';
  }
  // A line of trees standing on a ridge. Slow noise opens clearings; skip(x) keeps a stretch bare.
  function treeline(pts, o, rand, noise) {
    var d = '', x = o.x0 == null ? -150 : o.x0, x1 = o.x1 == null ? VW + 150 : o.x1;
    while (x < x1) {
      var h = o.h0 + (o.h1 - o.h0) * Math.pow(rand(), o.pow || 1.5);
      var open = noise(x * (o.cf || 0.008) + (o.ph || 0));
      if (open < (o.clear == null ? 0.35 : o.clear) && !(o.skip && o.skip(x))) d += deodar(x, yAt(pts, x) + h * (o.sink || 0.08), h, rand);
      x += h * (o.gap || 0.4) * (0.6 + rand() * 0.8);
    }
    return d;
  }

  /* --------------------------------------------------------------- the layers */
  function snowRange(C, u, rand, noise, noise2, seed0) {
    var P = [
      { x: 1129, y: 407, l: .50, r: .46, face: 165, spanL: 250, spanR: 230, lean: .16, major: 1 },
      { x: 1380, y: 452, l: .44, r: .40, face: 120, spanL: 140, spanR: 170, lean: .10, major: 1 },
      { x: 1572, y: 496, l: .42, r: .32, face: 80, spanL: 110, spanR: 90, lean: .08 },
      { x: 992, y: 466, l: .50, r: .60, face: 70, spanL: 120, spanR: 40, lean: .20 },
      { x: 675, y: 492, l: .47, r: .44, face: 120, spanL: 170, spanR: 175, lean: .14, major: 1 },
      { x: 852, y: 528, l: .55, r: .50, face: 50, spanL: 70, spanR: 50, lean: .12 },
      { x: 412, y: 530, l: .45, r: .42, face: 95, spanL: 150, spanR: 160, lean: .12, major: 1 },
      { x: 210, y: 560, l: .40, r: .42, face: 60, spanL: 110, spanR: 110, lean: .10 },
      { x: 12, y: 578, l: .30, r: .36, face: 40, spanL: 80, spanR: 90, lean: .10 }
    ];
    var sil = ridge({ peaks: P, noise: noise, amp: 11, freq: 0.0105, oct: 6, gain: 0.56, calm: 55 });
    var silD = closedDown(sil), out = [];
    out.push('<defs>' +
      // body: snow along the high crests, pale rock lower down, dissolving into mist
      '<linearGradient id="' + u + 'rg" gradientUnits="userSpaceOnUse" x1="0" y1="400" x2="0" y2="900">' +
      '<stop offset="0" stop-color="' + C.snow + '"/><stop offset=".16" stop-color="' + C.snow + '"/>' +
      '<stop offset=".38" stop-color="' + C.rock + '"/><stop offset=".62" stop-color="' + C.rockLow + '"/>' +
      '<stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      // the mist the range stands in: everything below the crests fades into it
      '<linearGradient id="' + u + 'mi" gradientUnits="userSpaceOnUse" x1="0" y1="520" x2="0" y2="730">' +
      '<stop offset="0" stop-color="' + C.mist + '" stop-opacity="0"/><stop offset=".5" stop-color="' + C.mist + '" stop-opacity=".6"/>' +
      '<stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'hz" gradientUnits="userSpaceOnUse" x1="0" y1="585" x2="0" y2="760">' +
      '<stop offset="0" stop-color="' + C.haze + '"/><stop offset=".55" stop-color="' + C.hazeLow + '"/>' +
      '<stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '<clipPath id="' + u + 'sil"><path d="' + silD + '"/></clipPath>' +
      '</defs>');
    out.push('<path d="' + silD + '" fill="url(#' + u + 'rg)"/>');

    // Light comes from the upper right: every peak gets a softly shaded left face, cut by a jagged spine.
    var shades = '';
    for (var i = 0; i < P.length; i++) {
      var p = P[i], ai = apexIndex(sil, p.x, 18);
      if (ai < 0) continue;
      var A = sil[ai], spine = [[A[0], A[1]]], x = A[0], y = A[1];
      while (y < A[1] + p.face) {
        y += 4;
        x += p.lean * 4 + noise2(y * 0.045 + i * 13) * 3.2 + (rand() - 0.5) * 1.8;
        spine.push([x, y]);
      }
      var left = [], maxY = A[1], j = ai;
      while (j > 0 && sil[j][0] > A[0] - p.spanL) {
        j--;
        if (sil[j][1] > maxY) maxY = sil[j][1];
        if (sil[j][1] < maxY - 7) break;
        left.push(sil[j]);
      }
      if (left.length < 3) continue;
      var E = left[left.length - 1], S = spine[spine.length - 1], bottom = [];
      for (var k = 1; k < 8; k++) {
        var t = k / 8;
        bottom.push([E[0] + (S[0] - E[0]) * t + noise(k * .7 + i) * 6, E[1] + (S[1] - E[1]) * t + 6 + noise2(k + i * 3) * 8]);
      }
      var gid = u + 'sh' + i, depth = Math.max(p.face, E[1] - A[1]) * 1.15;
      out.push('<linearGradient id="' + gid + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + f1(A[1]) + '" x2="0" y2="' + f1(A[1] + depth) + '">' +
        '<stop offset="0" stop-color="' + C.snowShade + '" stop-opacity=".75"/>' +
        '<stop offset=".55" stop-color="' + C.snowShade + '" stop-opacity=".4"/>' +
        '<stop offset="1" stop-color="' + C.snowShade + '" stop-opacity="0"/></linearGradient>');
      shades += '<path d="' + pts2d([A].concat(left, bottom, spine.slice().reverse())) + 'Z" fill="url(#' + gid + ')"/>';
    }

    // Snow the way it really lies: streaks running down from the crests along spurs and gullies.
    // On the bright faces, rock ribs show through near the top; on the shaded faces, lit snow spurs
    // catch the light. Streaks thin out with depth and the mist swallows the rest.
    var sr = rng(seed0 * 31 + 5), snowSt = '', rockSt = '';
    for (var q = 0; q < P.length; q++) {
      var pk = P[q], qi = apexIndex(sil, pk.x, 18);
      if (qi < 0) continue;
      var top = sil[qi], reach = pk.face * 1.25, count = pk.major ? 40 : 14;
      for (var c = 0; c < count; c++) {
        var side = sr() < 0.55 ? 1 : -1, span = side > 0 ? pk.spanR : pk.spanL;
        var x0 = top[0] + side * (4 + Math.pow(sr(), 0.85) * span * 0.85);
        var idx = Math.round((x0 + 160) / 3);
        if (idx < 4 || idx >= sil.length - 4) continue;
        // follow the slope the streak actually sits on, so neighbouring faces never cross-hatch
        var fall = sil[idx + 4][1] - sil[idx - 4][1];
        if (Math.abs(fall) < 3) continue;
        var dir = fall > 0 ? 1 : -1;
        var y0 = sil[idx][1] + 1 + sr() * Math.min(30, reach * 0.3), rel = (y0 - top[1]) / reach;
        if (rel > 1) continue;
        var len = (12 + sr() * 50) * (pk.major ? 1 : 0.6) * (1 - rel * 0.5);
        var lean = dir * (0.55 + sr() * 0.45), w = 1.5 + sr() * (pk.major ? 5 : 3);
        // stop short of the saddle below, where the neighbouring face's streaks come in the other way
        var sd = idx;
        while (sd + dir > 0 && sd + dir < sil.length && sil[sd + dir][1] >= sil[sd][1] - 1) sd += dir;
        len = Math.min(len, 0.6 * Math.abs(sil[sd][0] - x0) / Math.abs(lean));
        if (len < 8) continue;
        if (sr() < (dir > 0 ? 0.7 - rel * 0.5 : 0.2)) rockSt += '<path d="' + facet(x0, y0, len, lean, w, -1, sr, noise) + '"/>';
        else snowSt += '<path d="' + facet(x0, y0, len, lean, w, 1, sr, noise2) + '"/>';
      }
    }
    out.push('<g clip-path="url(#' + u + 'sil)"><g>' + shades + '</g>' +
      '<g fill="' + C.rockStreak + '" opacity=".55">' + rockSt + '</g>' +
      '<g fill="' + C.snowCap + '" opacity=".7">' + snowSt + '</g>' +
      '<rect x="-200" y="520" width="2000" height="520" fill="url(#' + u + 'mi)"/></g>');

    // pale haze ridges in front of the range
    var haze = ridge({
      peaks: [{ x: 70, y: 600, l: .2, r: .28 }, { x: 330, y: 640, l: .3, r: .3 }, { x: 1290, y: 628, l: .35, r: .3 }, { x: 1700, y: 600, l: .3, r: .3 }],
      noise: noise2, amp: 7, freq: .02, oct: 5, gain: .5
    });
    out.push('<path d="' + closedDown(haze) + '" fill="url(#' + u + 'hz)" opacity=".85"/>');
    return out.join('');
  }

  function cloudBank(C, u, name, rand, o) {
    // Puffs whose tops trace a dome; each puff has a lit top and a faintly warm underside.
    var body = '', light = '', x = o.x0;
    while (x < o.x1) {
      var t = (x - o.x0) / (o.x1 - o.x0);
      var env = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), o.shape || 0.75);
      var r = o.h * (0.22 + 0.42 * env) * (0.75 + 0.5 * rand());
      var top = o.base - o.h * env * (0.72 + 0.28 * rand());
      var cy = Math.max(top + r, o.base - r * 0.2);
      if (cy - r > top + o.h * 0.25) cy = top + r;
      body += '<circle cx="' + f1(x) + '" cy="' + f1(cy) + '" r="' + f1(r) + '"/>';
      light += '<circle cx="' + f1(x - r * 0.07) + '" cy="' + f1(cy - r * 0.09) + '" r="' + f1(r * 0.9) + '"/>';
      x += r * (0.55 + rand() * 0.45);
    }
    var fade = o.fade == null ? 70 : o.fade, m = '';
    if (fade) {
      m = '<linearGradient id="' + u + name + 'fg" gradientUnits="userSpaceOnUse" x1="0" y1="' + f1(o.base - o.h * 0.35) + '" x2="0" y2="' + f1(o.base + fade) + '">' +
        '<stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<mask id="' + u + name + 'm" maskUnits="userSpaceOnUse" x="-400" y="-400" width="' + (VW + 800) + '" height="' + (VH + 800) + '">' +
        '<rect x="-400" y="-400" width="' + (VW + 800) + '" height="' + (VH + 800) + '" fill="url(#' + u + name + 'fg)"/></mask>';
    }
    var base = '<ellipse cx="' + f1((o.x0 + o.x1) / 2) + '" cy="' + f1(o.base + o.h * 0.15) + '" rx="' + f1((o.x1 - o.x0) / 2 + 10) + '" ry="' + f1(o.h * 0.42) + '"/>';
    return m + '<g opacity="' + (o.opacity || 1) + '"' + (fade ? ' mask="url(#' + u + name + 'm)"' : '') + ' filter="url(#' + u + 'soft)">' +
      '<g fill="' + (o.shade || C.cloudShade) + '">' + body + base + '</g>' +
      '<g fill="' + (o.light || C.cloudLight) + '">' + light + '</g></g>';
  }
  // A soft band of haze: a few overlapping ellipses, heavily blurred so no edge survives.
  function haze(C, x, y, w, op) {
    var e = function (cx, cy, rx, ry) { return '<ellipse cx="' + f1(cx) + '" cy="' + f1(cy) + '" rx="' + f1(rx) + '" ry="' + ry + '"/>'; };
    return '<g opacity="' + op + '" fill="' + C.wisp + '">' + e(x, y, w * .5, 10) + e(x - w * .2, y + 8, w * .3, 8) + e(x + w * .24, y - 6, w * .24, 7) + '</g>';
  }
  var softFilter = function (u, sd) {
    return '<filter id="' + u + 'soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="' + (sd || 1.1) + '"/></filter>';
  };

  function skyClouds(C, u, rand) {
    return '<defs>' + softFilter(u, 2.4) + '<filter id="' + u + 'wb" x="-20%" y="-300%" width="140%" height="700%"><feGaussianBlur stdDeviation="9"/></filter></defs>' +
      cloudBank(C, u, 'cl', rand, { x0: -90, x1: 290, base: 540, h: 210, opacity: .6, shade: C.cloudSky, fade: 90 }) +
      cloudBank(C, u, 'cr', rand, { x0: 1390, x1: 1720, base: 410, h: 190, opacity: .55, shade: C.cloudSky, fade: 110 }) +
      '<g filter="url(#' + u + 'wb)">' +
      haze(C, 410, 466, 420, .5) + haze(C, 1250, 336, 520, .45) +
      '</g>';
  }

  // Clouds caught on the flanks of the range, the way they sit below the Dhauladhar, over a soft
  // sea of cloud that the foothills rise out of as you descend.
  function peakClouds(C, u, rand) {
    return '<defs>' + softFilter(u, 1.8) + '</defs>' +
      cloudBank(C, u, 'sl', rand, { x0: -160, x1: 600, base: 790, h: 74, opacity: .8, fade: 90, shape: .5 }) +
      cloudBank(C, u, 'sc', rand, { x0: 470, x1: 1180, base: 812, h: 62, opacity: .75, fade: 90, shape: .5 }) +
      cloudBank(C, u, 'sr', rand, { x0: 1060, x1: 1760, base: 780, h: 84, opacity: .8, fade: 90, shape: .5 }) +
      cloudBank(C, u, 'pl', rand, { x0: 150, x1: 650, base: 655, h: 86, opacity: .85, fade: 60 }) +
      cloudBank(C, u, 'pc', rand, { x0: 770, x1: 1010, base: 640, h: 52, opacity: .75, fade: 50 }) +
      cloudBank(C, u, 'pr', rand, { x0: 1160, x1: 1650, base: 628, h: 96, opacity: .85, fade: 70, shape: .6 });
  }

  // The forested foothills: the far ridge carries a fine fringe of cedars along its crest.
  function midRidges(C, u, noise, noise2, seed) {
    var tr = rng(seed * 41 + 3);
    var center = ridge({
      peaks: [{ x: 896, y: 538, l: .46, r: .44, k: 1100 }, { x: 640, y: 655, l: .5, r: .4 }, { x: 1180, y: 640, l: .4, r: .5 }],
      noise: noise, amp: 7, freq: .016, oct: 5, gain: .5, calm: 40
    });
    var left = ridge({
      peaks: [{ x: -30, y: 640, l: .1, r: .3 }, { x: 170, y: 652, l: .2, r: .4, k: 1400 }],
      noise: noise2, amp: 6, freq: .022, oct: 5, gain: .5
    });
    var cTrees = treeline(center, { h0: 5, h1: 10, gap: .42, clear: .3, ph: 3 }, tr, noise2);
    var lTrees = treeline(left, { h0: 5, h1: 10, gap: .45, clear: .2, ph: 9, x1: 620 }, tr, noise);
    return '<defs>' +
      '<linearGradient id="' + u + 'mg" gradientUnits="userSpaceOnUse" x1="0" y1="535" x2="0" y2="780">' +
      '<stop offset="0" stop-color="' + C.ridgeMid + '"/><stop offset=".4" stop-color="' + C.ridgeMid2 + '"/><stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'lg" gradientUnits="userSpaceOnUse" x1="0" y1="640" x2="0" y2="860">' +
      '<stop offset="0" stop-color="' + C.ridgeMidL + '"/><stop offset=".55" stop-color="' + C.ridgeMidL2 + '"/><stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '</defs>' +
      '<path d="' + closedDown(left) + lTrees + '" fill="url(#' + u + 'lg)"/>' +
      '<path d="' + closedDown(center) + cTrees + '" fill="url(#' + u + 'mg)"/>';
  }
  function valleyClouds(C, u, rand) {
    return '<defs>' + softFilter(u, 1.2) + '</defs>' +
      cloudBank(C, u, 'cv', rand, { x0: 540, x1: 1330, base: 790, h: 120, opacity: .95, fade: 80 });
  }

  // Nearer ridges framing the sides, their crests wooded with taller cedars.
  function nearRidges(C, u, noise, noise2, seed) {
    var tr = rng(seed * 47 + 5);
    var left = ridge({
      peaks: [{ x: -60, y: 640, l: .1, r: .42, k: 1600 }, { x: 118, y: 630, l: .15, r: .42, k: 1600 }, { x: 420, y: 742, l: .35, r: .42 }],
      noise: noise, amp: 6, freq: .03, oct: 5, gain: .5
    });
    var right = ridge({
      peaks: [{ x: 1660, y: 548, l: .38, r: .2, k: 1500 }, { x: 1430, y: 650, l: .46, r: .3 }],
      noise: noise2, amp: 7, freq: .026, oct: 5, gain: .5, calm: 30
    });
    var lTrees = treeline(left, { h0: 10, h1: 22, gap: .42, clear: .3, ph: 21, x1: 760 }, tr, noise2);
    var rTrees = treeline(right, { h0: 10, h1: 22, gap: .42, clear: .3, ph: 27, x0: 1080 }, tr, noise);
    return '<defs>' +
      '<linearGradient id="' + u + 'ng" gradientUnits="userSpaceOnUse" x1="0" y1="550" x2="0" y2="830">' +
      '<stop offset="0" stop-color="' + C.ridgeNear + '"/><stop offset=".45" stop-color="' + C.ridgeNear2 + '"/><stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'nl" gradientUnits="userSpaceOnUse" x1="0" y1="650" x2="0" y2="870">' +
      '<stop offset="0" stop-color="' + C.ridgeNearL + '"/><stop offset=".5" stop-color="' + C.ridgeNearL2 + '"/><stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '</defs>' +
      '<path d="' + closedDown(right) + rTrees + '" fill="url(#' + u + 'ng)"/>' +
      '<path d="' + closedDown(left) + lTrees + '" fill="url(#' + u + 'nl)"/>';
  }

  // The forest close by: two rows of deodars, the back row paler, rising from below as you descend.
  function forest(C, u, noise, noise2, seed) {
    var tr = rng(seed * 43 + 9);
    var back = ridge({
      peaks: [{ x: -80, y: 610, l: .1, r: .3, k: 1500 }, { x: 760, y: 735, l: .3, r: .3 }, { x: 1250, y: 705, l: .3, r: .3 }, { x: 1720, y: 620, l: .35, r: .1, k: 1500 }],
      noise: noise2, amp: 9, freq: .011, oct: 4, gain: .5
    });
    var front = ridge({
      peaks: [{ x: -120, y: 660, l: .1, r: .42, k: 1400 }, { x: 450, y: 800, l: .4, r: .3 }, { x: 1060, y: 780, l: .3, r: .3 }, { x: 1720, y: 700, l: .32, r: .1, k: 1400 }],
      noise: noise, amp: 7, freq: .016, oct: 4, gain: .5
    });
    var bTrees = treeline(back, { h0: 16, h1: 38, gap: .45, clear: .25, ph: 31 }, tr, noise);
    var fTrees = treeline(front, { h0: 28, h1: 96, gap: .5, clear: .15, ph: 37, pow: 2.2 }, tr, noise2);
    return '<defs>' +
      '<linearGradient id="' + u + 'fb" gradientUnits="userSpaceOnUse" x1="0" y1="600" x2="0" y2="880">' +
      '<stop offset="0" stop-color="' + C.forestBack + '"/><stop offset=".5" stop-color="' + C.forest2 + '"/><stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'ff" gradientUnits="userSpaceOnUse" x1="0" y1="640" x2="0" y2="960">' +
      '<stop offset="0" stop-color="' + C.forest + '"/><stop offset=".5" stop-color="' + C.forest2 + '"/><stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '</defs>' +
      '<path d="' + closedDown(back) + bTrees + '" fill="url(#' + u + 'fb)"/>' +
      '<path d="' + closedDown(front) + fTrees + '" fill="url(#' + u + 'ff)"/>';
  }

  function foreClouds(C, u, rand) {
    return '<defs>' + softFilter(u, 1.3) + '</defs>' +
      cloudBank(C, u, 'fl', rand, { x0: -160, x1: 640, base: 960, h: 80, opacity: .55, fade: 0, shape: .5 }) +
      cloudBank(C, u, 'fr', rand, { x0: 1120, x1: 1780, base: 950, h: 90, opacity: .55, fade: 0, shape: .5 });
  }

  /* ---------------------------------------- footer crown: near range and ashram */
  // The Saadho ashram, drawn as it stands: a round hall under a wide octagonal slate roof,
  // a band of clerestory windows, and a small octagonal cap with a finial. Seen from a little
  // above, so the front corners of each roof sit lower than the side ones. Three faces of each
  // roof show, lit from the upper right like the rest of the scene. (cx, gy): centre of the eave line.
  function ashram(cx, gy, s, c) {
    var P = function (pts) {
      var o = [];
      for (var i = 0; i < pts.length; i++) o.push([cx + pts[i][0] * s, gy + pts[i][1] * s]);
      return pts2d(o) + 'Z';
    };
    var seg = function (a, b) { return 'M' + f1(cx + a[0] * s) + ',' + f1(gy + a[1] * s) + 'L' + f1(cx + b[0] * s) + ',' + f1(gy + b[1] * s); };
    var path = function (fill, d) { return '<path fill="' + fill + '" d="' + d + '"/>'; };
    return path(c.wall, P([[-62, 2], [62, 2], [62, 21], [38, 25], [0, 27], [-38, 25], [-62, 21]])) +
      path(c.drum, P([[-22, -35], [-9, -33], [9, -33], [22, -35], [22, -48], [9, -46], [-9, -46], [-22, -48]])) +
      path(c.left, P([[-80, 0], [-33, 7], [-9, -33], [-22, -35]])) +
      path(c.front, P([[-33, 7], [33, 7], [9, -33], [-9, -33]])) +
      path(c.right, P([[33, 7], [80, 0], [22, -35], [9, -33]])) +
      path(c.left, P([[-36, -44], [-15, -41], [0, -81]])) +
      path(c.front, P([[-15, -41], [15, -41], [0, -81]])) +
      path(c.right, P([[15, -41], [36, -44], [0, -81]])) +
      path(c.front, P([[-1.5, -80], [0, -92], [1.5, -80]])) +
      '<path fill="none" stroke="' + c.line + '" stroke-width="1.2" stroke-linecap="round" d="' +
      seg([-33, 7], [-9, -33]) + seg([33, 7], [9, -33]) + seg([-15, -41], [0, -81]) + seg([15, -41], [0, -81]) + '"/>';
  }
  // Its light at dusk: the clerestory band and the open door.
  function ashramLamp(cx, gy, s) {
    var P = function (pts) {
      var o = [];
      for (var i = 0; i < pts.length; i++) o.push([cx + pts[i][0] * s, gy + pts[i][1] * s]);
      return pts2d(o) + 'Z';
    };
    return '<path fill="' + LAMP + '" opacity=".6" d="' + P([[-20, -36], [-9, -34], [9, -34], [20, -36], [20, -42], [9, -40], [-9, -40], [-20, -42]]) + '"/>' +
      '<path fill="' + LAMP + '" opacity=".7" d="' + P([[-6, 10], [6, 10], [6, 27], [-6, 27]]) + '"/>';
  }

  // Three ridges in the footer's own colour family sitting on its top edge; the back one carries the
  // ashram among cedars. The back ridges rise into place as the footer arrives, the same parallax the scene uses.
  var CROWN_W = 1600, CROWN_H = 260, ASH_X = 960, ASH_S = .85;
  function crownSvgs(seed, fc, dusk) {
    var n1 = makeNoise(rng(seed * 17 + 3)), n2 = makeNoise(rng(seed * 19 + 11)), n3 = makeNoise(rng(seed * 23 + 7));
    var tr = rng(seed * 29 + 13), ridgeC = hexRGB(dusk.C.ridgeNear), sky = hexRGB(dusk.tone);
    var back = mixA(fc, ridgeC, .5), mid = mixA(fc, ridgeC, .24);
    var svg = function (body) {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + CROWN_W + ' ' + CROWN_H + '" preserveAspectRatio="xMidYMax slice" focusable="false">' + body + '</svg>';
    };

    // back ridge: the ashram stands on a gentle knoll, levelled just where the hall sits
    var bp = ridge({ peaks: [{ x: 120, y: 152, l: .36, r: .42 }, { x: 560, y: 172, l: .4, r: .36 }, { x: ASH_X, y: 146, l: .24, r: .28 }, { x: 1460, y: 160, l: .4, r: .4 }],
      noise: n1, amp: 7, freq: .02, oct: 5, gain: .5, calm: 25 });
    // The levelled top runs a little above the corners of the hall's curved base (at ay - .85),
    // so the hall sits in the ground there instead of the sky showing under it.
    var ay = yAt(bp, ASH_X), flat = ay - 3;
    for (var i = 0; i < bp.length; i++) {
      var dx = Math.abs(bp[i][0] - ASH_X), w = dx < 56 ? 1 : dx < 130 ? 1 - smoothstep((dx - 56) / 74) : 0;
      bp[i][1] += (flat - bp[i][1]) * w;
    }
    var gy = ay - 22 * ASH_S;
    var nearAsh = function (x) { return Math.abs(x - ASH_X) < 105; };
    var bTrees = treeline(bp, { h0: 9, h1: 24, gap: .45, clear: .3, ph: 41, skip: nearAsh }, tr, n2);
    // the cedars that stand around the hall
    var grove = '';
    [[-146, 70], [-114, 98], [-88, 52], [108, 86], [140, 60]].forEach(function (g) {
      grove += deodar(ASH_X + g[0], yAt(bp, ASH_X + g[0]) + 6, g[1], tr);
    });
    var faces = {
      left: css(mixA(back, fc, .3)), front: css(back), right: css(mixA(back, sky, .13)),
      line: css(mixA(back, sky, .28)), wall: css(mixA(back, fc, .45)), drum: css(mixA(back, fc, .15))
    };
    // young cedars against the wall, leaving the door clear
    var shrubs = '';
    [[-70, 30], [-56, 21], [62, 27], [76, 19]].forEach(function (g) { shrubs += deodar(ASH_X + g[0], flat + 2, g[1], tr); });
    var backSvg = svg('<path fill="' + css(back) + '" d="' + closedDown(bp, 400) + bTrees + grove + '"/>' + ashram(ASH_X, gy, ASH_S, faces) +
      '<path fill="' + css(back) + '" d="' + shrubs + '"/>');
    var lampSvg = svg(ashramLamp(ASH_X, gy, ASH_S));

    var mp = ridge({ peaks: [{ x: -20, y: 184, l: .2, r: .26 }, { x: 400, y: 176, l: .3, r: .3 }, { x: 860, y: 200, l: .3, r: .3 }, { x: 1290, y: 172, l: .3, r: .26 }, { x: 1720, y: 186, l: .3, r: .3 }],
      noise: n2, amp: 5, freq: .03, oct: 5, gain: .5 });
    var mTrees = treeline(mp, { h0: 14, h1: 40, gap: .5, clear: -.05, ph: 51, pow: 2, skip: function (x) { return Math.abs(x - ASH_X) < 80; } }, tr, n3);
    var midSvg = svg('<path fill="' + css(mid) + '" d="' + closedDown(mp, 400) + mTrees + '"/>');

    var fp = ridge({ peaks: [{ x: 190, y: 216, l: .15, r: .18 }, { x: 740, y: 222, l: .17, r: .16 }, { x: 1150, y: 208, l: .17, r: .18 }, { x: 1580, y: 218, l: .16, r: .16 }],
      noise: n3, amp: 3.5, freq: .045, oct: 5, gain: .5 });
    var frontSvg = svg('<path fill="' + css(fc) + '" d="' + closedDown(fp, 400) + '"/>');
    return [backSvg, lampSvg, midSvg, frontSvg];
  }
  function parseRGB(c) {
    var m = /rgba?\(([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?/.exec(c || '');
    if (!m || (m[4] != null && +m[4] === 0)) return null;
    return [+m[1], +m[2], +m[3]];
  }
  function hexRGB(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mixA(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function css(a) { return 'rgb(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ')'; }

  /* ------------------------------------------------------------------- layers */
  // Both passes (day, dusk) replay the same random sequence, so they share identical geometry.
  function paintScene(C, v, seed) {
    var rand = rng(seed), noise = makeNoise(rng(seed * 7 + 1)), noise2 = makeNoise(rng(seed * 13 + 5));
    return [
      skyClouds(C, v + 's', rand),
      snowRange(C, v + 'r', rand, noise, noise2, seed),
      peakClouds(C, v + 'p', rand),
      midRidges(C, v + 'm', noise2, noise, seed),
      valleyClouds(C, v + 'v', rand),
      nearRidges(C, v + 'n', noise, noise2, seed),
      forest(C, v + 'w', noise, noise2, seed),
      foreClouds(C, v + 'f', rand)
    ];
  }
  // Where each layer sits (see mount, "The descent", for what the fields mean)
  function layerSpec() {
    var spec = [
      { y0: 150, y1: 700, oy: -118, T: -7, lift: .44, dx: 6, mx: 300 },                // sky clouds
      { y0: 370, y1: 0, oy: -118, T: -5.5, lift: .46, dusk: 1, deep: 1 },              // snow range
      { y0: 470, y1: 900, oy: -118, T: -3.5, lift: .47, dx: -4, dusk: 1, mx: 300 },    // clouds on the flanks, cloud sea
      { y0: 480, y1: 0, oy: 100, T: 13, lift: .49, dusk: 1, deep: 1 },                 // forested foothills
      { y0: 640, y1: 900, oy: 100, T: 18, lift: .5, dx: -5, dusk: 1, mx: 300 },        // valley clouds
      { y0: 480, y1: 0, oy: 150, T: 23, lift: .52, dusk: 1, deep: 1 },                 // near wooded ridges
      { y0: 480, y1: 0, oy: 205, T: 27, lift: .58, dusk: 1, deep: 1 },                 // deodar forest
      { y0: 820, y1: 1060, oy: 150, T: 29, lift: .6, dx: -9, dusk: 1, mx: 300 }        // drifting mist below
    ];
    // 1vh is at most 1600/150 = 10.7 artwork units (the scene is at least 150vh wide)
    spec.forEach(function (L) { if (L.deep) L.y1 = Math.ceil(VH - L.oy + (1.5 * Math.abs(L.T) + 100 * L.lift) * 10.7 + 40); });
    return spec;
  }

  /* ------------------------------------------------- the footer's scene, as one still picture */
  // The page's end state (everything scrolled to the bottom, evening light, the footer's ridge and
  // lamp) flattened into one SVG string, with no DOM and no script needed to show it. Layers sit
  // where the descent leaves them for a 1600x900 screen whose footer starts at FOOT_TOP; only the
  // band from FRAME_TOP down to the footer's top edge is kept. The sky is solid at the bottom and
  // left to the page to dissolve at the top. The grain and the veil of the live scene are left out.
  var FOOT_TOP = 380, FRAME_TOP = 40, MARGIN = 40;
  // Shrinks the paths of a layer for a still picture (they hold only M, L and Z). `box` is the frame in
  // the layer's own coordinates, with a margin: pieces wholly outside it are dropped, points far beyond it
  // pulled in to it (the ridges are filled down to DEEP and run off the sides), straight runs reduced to
  // their ends (within `tol`, below a pixel at the picture's size) and the numbers rounded to `places` decimals (whole units by default).
  function compactPaths(svg, box, tol, places) {
    var k = Math.pow(10, places || 0);
    var rdp = function (p, a, b, out) {
      var dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], len = Math.sqrt(dx * dx + dy * dy), worst = -1, at = 0;
      for (var i = a + 1; i < b; i++) {
        var d = len ? Math.abs(dy * (p[i][0] - p[a][0]) - dx * (p[i][1] - p[a][1])) / len : Math.hypot(p[i][0] - p[a][0], p[i][1] - p[a][1]);
        if (d > worst) { worst = d; at = i; }
      }
      if (worst > tol) { rdp(p, a, at, out); rdp(p, at, b, out); } else out.push(p[b]);
    };
    return svg.replace(/ d="([^"]*)"/g, function (m, d) {
      var out = '';
      d.split('M').slice(1).forEach(function (sub) {
        var closed = sub.indexOf('Z') >= 0;
        var pts = sub.replace('Z', '').split('L').map(function (q) { return q.split(',').map(Number); });
        var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        pts.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
        if (x1 < box[0] || x0 > box[2] || y1 < box[1] || y0 > box[3]) return;
        pts = pts.map(function (q) { return [Math.min(box[2], Math.max(box[0], q[0])), Math.min(box[3], q[1])]; });
        var keep = [pts[0]];
        rdp(pts, 0, pts.length - 1, keep);
        var last = null, str = '';
        keep.forEach(function (q) {
          var x = Math.round(q[0] * k) / k, y = Math.round(q[1] * k) / k;
          if (last && last[0] === x && last[1] === y) return;
          str += (last ? 'L' : 'M') + x + ',' + y;
          last = [x, y];
        });
        out += str + (closed ? 'Z' : '');
      });
      return ' d="' + out + '"';
    });
  }

  function footerSceneSvg(opts) {
    opts = opts || {};
    var seed = opts.seed == null ? 7 : opts.seed;
    var dusk = DUSKS[opts.dusk] || DUSKS.warm;
    var fc = hexRGB(opts.footerColor || FOOTER_FALLBACK);
    var layers = paintScene(dusk.C, 'fs', seed);
    var cover = VH - FOOT_TOP + CROWN_H;           // how much of the screen the footer and its ridge cover
    var body = '';
    layerSpec().forEach(function (L, i) {
      var MX = L.mx || 60, h = L.y1 - L.y0;
      var x = -MX + (L.dx || 0) * VW / 100;        // the sideways drift the descent ends on
      var y = L.y0 + L.oy - L.T * VH / 100 - L.lift * cover;
      // the frame (plus a margin) in the layer's own coordinates
      var box = [-MX - x - MARGIN, L.y0 - y + FRAME_TOP - MARGIN, -MX - x + VW + MARGIN, L.y0 - y + FOOT_TOP + MARGIN];
      body += '<svg x="' + f1(x) + '" y="' + f1(y) + '" width="' + (VW + 2 * MX) + '" height="' + h + '" viewBox="' + (-MX) + ' ' + L.y0 + ' ' + (VW + 2 * MX) + ' ' + h + '">' + compactPaths(layers[i], box, opts.tolerance == null ? .7 : opts.tolerance) + '</svg>';
    });
    var crown = crownSvgs(seed, fc, dusk).map(function (c) {
      return compactPaths(c, [-MARGIN, -MARGIN, CROWN_W + MARGIN, CROWN_H + MARGIN], .3, 1).replace('<svg ', '<svg x="0" y="' + (FOOT_TOP - CROWN_H) + '" width="' + CROWN_W + '" height="' + CROWN_H + '" ').replace(' xmlns="http://www.w3.org/2000/svg"', '');
    }).join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ' + FRAME_TOP + ' ' + VW + ' ' + (FOOT_TOP - FRAME_TOP) + '" preserveAspectRatio="xMidYMax slice" focusable="false">' +
      '<defs><linearGradient id="fs-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' + VH + '">' + dusk.skyStops + '</linearGradient>' +
      '<radialGradient id="fs-sun" gradientUnits="userSpaceOnUse" cx="1120" cy="360" r="1" gradientTransform="translate(1120 360) scale(960 405) translate(-1120 -360)">' +
      '<stop offset="0" stop-color="rgb(255,212,172)" stop-opacity=".8"/><stop offset=".72" stop-color="rgb(255,212,172)" stop-opacity="0"/></radialGradient></defs>' +
      '<rect x="0" y="0" width="' + VW + '" height="' + VH + '" fill="url(#fs-sky)"/><rect x="0" y="0" width="' + VW + '" height="' + VH + '" fill="url(#fs-sun)"/>' +
      body + crown + '</svg>';
  }

  /* ------------------------------------------------------------------- styles */
  var GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .42 0 0 0 0 .34 0 0 0 0 .26 0 0 0 .55 -.18'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

  // Only transform and opacity ever change after mount, and only on elements that have their
  // own compositor layer, so scrolling never repaints the artwork.
  var CSS =
    '.hbg{position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;z-index:-1;overflow:hidden;pointer-events:none;contain:strict;' +
    'background:radial-gradient(60% 45% at 70% 52%,rgba(255,251,243,.85),rgba(255,251,243,0) 70%),' +
    'linear-gradient(180deg,' + SKY.top + ' 0%,' + SKY.mid + ' 45%,' + SKY.low + ' 75%,' + SKY.mist + ' 100%)}' +
    '.hbg__dusksky{position:absolute;inset:0;opacity:0;will-change:opacity}' +
    '.hbg__scene{position:absolute;bottom:0;--w:max(100%,150vh);width:var(--w);aspect-ratio:16/9;' +
    'left:clamp(calc(100% - var(--w)),calc(50% - .66 * var(--w)),0px)}' +
    '.hbg__layer{position:absolute;will-change:transform}' +
    '.hbg__layer>svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden}' +
    '.hbg__layer>svg+svg{opacity:0;will-change:opacity}' +
    '.hbg__veil{position:absolute;inset:0;opacity:0;will-change:opacity;' +
    'background:linear-gradient(180deg,rgba(250,245,236,.35),rgba(250,243,230,.9))}' +
    '.hbg__grain{position:absolute;inset:0;background-image:' + GRAIN + ';opacity:.28}' +
    // the night: a tall shade (dusk, night, dawn) multiplied into everything under it
    '.hbg__night{position:absolute;left:0;top:0;width:100%;mix-blend-mode:multiply;will-change:transform,opacity}' +
    // height follows the width (not aspect-ratio, which would widen the box past the footer once min-height applies)
    '.hbg-crown{position:absolute;left:0;right:0;bottom:calc(100% - 1px);height:max(140px,' + (100 * CROWN_H / CROWN_W) + 'vw);overflow:hidden;pointer-events:none}' +
    '.hbg-crown>svg{position:absolute;left:0;top:0;width:100%;height:100%}' +
    '.hbg-crown>svg:not(:last-child){will-change:transform}' +
    '.hbg-crown>svg:nth-child(2){opacity:0;will-change:transform,opacity}';

  function injectCSS() {
    if (document.getElementById('hbg-style')) return;
    var s = document.createElement('style');
    s.id = 'hbg-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var smoothstep = function (v) { return v * v * (3 - 2 * v); };

  /* -------------------------------------------------------------------- mount */
  function mount(target, opts) {
    opts = opts || {};
    target = target || document.body;
    injectCSS();
    var seed = opts.seed == null ? 7 : opts.seed;
    var dusk = DUSKS[opts.dusk] || DUSKS.alpenglow;
    var u = 'hbg' + (++uidCounter) + '-';

    var paint = function (C, tag) { return paintScene(C, u + tag, seed); };
    var day = paint(DAY, 'a'), eve = paint(dusk.C, 'b');

    // The descent. Each layer is drawn once and only slides:
    //   y0..y1  the band of artwork the layer holds (its own coordinates), so the GPU keeps small textures
    //   oy      where that band sits in the scene at rest (artwork units)
    //   T       how far the layer sits from rest at the top of the page, in vh. It glides through rest
    //           to the mirror offset (-T) by the time the footer arrives: the peaks start high and settle
    //           (negative T), the nearer ranges start low and rise (positive T), the nearer the further.
    //   lift    share of the footer's travel the layer follows once the footer is on screen, so the
    //           whole view rises behind the footer's ridge like far ranges behind a near one
    //   dx      sideways drift over the descent, in vw (clouds only);  mx: side margin for that drift
    //   deep    a solid ridge: its band is extended downwards so it never shows a bottom edge
    var spec = layerSpec();

    var root = document.createElement('div');
    root.className = 'hbg';
    root.setAttribute('aria-hidden', 'true');
    var html = '<div class="hbg__dusksky" style="background:' + dusk.sky + '"></div><div class="hbg__scene">';
    spec.forEach(function (L, i) {
      var MX = L.mx || 60, h = L.y1 - L.y0, open = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (-MX) + ' ' + L.y0 + ' ' + (VW + 2 * MX) + ' ' + h + '" preserveAspectRatio="xMidYMin meet" focusable="false">';
      html += '<div class="hbg__layer" style="left:' + (-MX / VW * 100) + '%;width:' + ((VW + 2 * MX) / VW * 100) + '%;top:' + ((L.y0 + L.oy) / VH * 100) + '%;height:' + (h / VH * 100) + '%">' +
        open + day[i] + '</svg>' + (L.dusk ? open + eve[i] + '</svg>' : '') + '</div>';
    });
    html += '</div><div class="hbg__veil"></div><div class="hbg__grain"></div>';
    root.innerHTML = html;
    target.insertBefore(root, target.firstChild);

    var layerEls = root.querySelectorAll('.hbg__layer');
    var duskEls = [root.querySelector('.hbg__dusksky')].concat([].slice.call(root.querySelectorAll('.hbg__layer>svg+svg')));
    // the daytime copies under the dusk ones; hidden once dusk is complete, so no light edge shows through
    var dayEls = [].slice.call(root.querySelectorAll('.hbg__layer>svg:first-child')).filter(function (el) { return el.nextElementSibling; });
    var dayHidden = false;
    var veilEl = root.querySelector('.hbg__veil');

    /* footer: give it a ridge edge in its own colour, with the ashram, and let dusk build as it arrives */
    var footer = opts.footer === false ? null :
      (typeof opts.footer === 'string' ? document.querySelector(opts.footer) : opts.footer) ||
      document.querySelector('[data-hbg-footer]') || [].slice.call(document.querySelectorAll('footer')).pop() || null;
    var crown = null, crownEls = [], lampEl = null, footerPosSet = false;
    if (footer) {
      var cs = getComputedStyle(footer);
      var fc = parseRGB(opts.footerColor ? '' : cs.backgroundColor) || hexRGB(opts.footerColor || FOOTER_FALLBACK);
      if (cs.position === 'static') { footer.style.position = 'relative'; footerPosSet = true; }
      crown = document.createElement('div');
      crown.className = 'hbg-crown';
      crown.setAttribute('aria-hidden', 'true');
      crown.innerHTML = crownSvgs(seed, fc, dusk).join('');
      footer.insertBefore(crown, footer.firstChild);
      crownEls = [].slice.call(crown.children, 0, 3);   // back ridge, its lamp, middle ridge
      lampEl = crown.children[1];
    }

    /* nights: dark sections that bring night over the scene as they pass. One shade serves them all:
       light multiplied into the scene, so the land darkens into silhouette instead of being covered.
       Its colour takes the evening sky down to the footer's own dark, where the page's dark begins. */
    var nightEls = [].slice.call(document.querySelectorAll('[data-hbg-night]'));
    var nights = [], nightEl = null;
    // The shade's height in screens: its dusk (long, so the night comes on slowly), the night, its dawn
    var DUSK_H = 1.5, DAWN_H = 1, NIGHT_H = DUSK_H + 1 + DAWN_H;
    // Reduced motion, where the shade fades in place: it deepens only from this far into the fall
    // (as the moving shade nears the top of the screen), and is gone this far into the lift (as
    // the moving one clears the foot), so words still on screen are never read through it
    var STILL_FALL = 0.4, STILL_LIFT = 0.6;
    if (nightEls.length) {
      var ground = (footer && fc) || hexRGB(opts.footerColor || FOOTER_FALLBACK), tone = hexRGB(dusk.tone), glow = hexRGB(dusk.glow);
      var night = [0, 1, 2].map(function (c) { return Math.min(255, 255 * ground[c] / tone[c]); });
      // Each edge, from the clear sky in: the afterglow warms the land, then it deepens into night
      // (eased, so neither the dusk nor the dawn shows where it starts)
      var edge = [[glow, 0], [glow, 0.45], [mixA(glow, night, 0.5), 0.75], [night, 0.92], [night, 1]];
      var stops = function (from, h, up) {
        return edge.map(function (e, i) {
          var c = up ? e : edge[4 - i];
          return 'rgba(' + c[0].map(Math.round).join(',') + ',' + c[1] + ') ' + ((from + h * i / 4) / NIGHT_H * 100).toFixed(3) + '%';
        });
      };
      nightEl = document.createElement('div');
      nightEl.className = 'hbg__night';
      nightEl.style.height = NIGHT_H * 100 + '%';
      nightEl.style.background = 'linear-gradient(180deg,' + stops(0, DUSK_H, true).concat(stops(DUSK_H + 1, DAWN_H, false)).join(',') + ')';
      root.appendChild(nightEl);
    }

    /* scroll engine
       Everything below is a function of the scroll position alone. With scroll timelines the browser
       runs it: each piece becomes keyframes along the page's own scroll, played on the compositor.
       Without them a frame loop eases the descent towards the scroll, while the footer's part (the
       lift behind its ridge, the dusk) follows the raw scroll, so scene and footer never drift apart. */
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var smooth = opts.smooth || 0.12;
    var intensity = Math.min(1.5, opts.intensity == null ? 1 : opts.intensity);
    var veil = opts.veil == null ? 0.3 : opts.veil;
    var LEAD = 0.3;                         // dusk starts this many viewports before the footer edge shows
    // A night's evening light (in screens of scroll): it begins this far before the shade climbs, and
    // returns to day this far after the shade starts to lift, each change taking EVE_SPAN
    var EVE_LEAD = 0.4, EVE_LAG = 0.5, EVE_SPAN = 0.8;
    var se = document.scrollingElement || document.documentElement;
    var useTimeline = opts.timeline !== false && typeof window.ScrollTimeline === 'function' && typeof root.animate === 'function';
    var vh = 0, vw = 0, smax = 0, fTop = 0, crownH = 0, qEnd = 0;
    var s = 0, sm = 0, raf = 0, last = 0, anims = [], built = '';

    function measure() {
      vh = window.innerHeight;
      vw = se.clientWidth || window.innerWidth;
      // a scroll timeline spans the scroller's own range
      smax = Math.max(0, se.scrollHeight - (useTimeline ? se.clientHeight : vh));
      qEnd = smax;
      if (footer) {
        fTop = footer.getBoundingClientRect().top + (window.scrollY || se.scrollTop);
        crownH = crown.offsetHeight;
        qEnd = Math.min(smax, fTop - crownH - vh);   // the descent completes as the footer's ridge comes into view
      }
      // each night as two scroll positions: a, where its shade starts to climb the screen; b, where it starts to lift
      var y0 = window.scrollY || se.scrollTop;
      nights = nightEls.map(function (el) {
        var r = el.getBoundingClientRect(), cs = getComputedStyle(el);
        return {
          a: r.top + y0 - vh * (1 - (parseFloat(cs.getPropertyValue('--hbg-night-fall')) || 0)),
          b: r.bottom + y0 - vh * (1 - (parseFloat(cs.getPropertyValue('--hbg-night-lift')) || 0))
        };
      });
    }
    function readScroll() {
      var y = window.scrollY || se.scrollTop;
      return y < 0 ? 0 : y > smax ? smax : y;   // ignore rubber-band overscroll
    }

    var still = function () { return reduce.matches || intensity <= 0; };
    // descent progress; on a page too short for a descent, follow the whole scroll instead
    function descent(pos) { return qEnd > vh * 0.5 ? clamp01(pos / qEnd) : smax > 0 ? clamp01(pos / smax) : 0; }
    // how much of the viewport the footer (with its ridge) covers
    function coverAt(pos) { return footer && !still() ? Math.min(vh, Math.max(0, vh - (fTop - crownH - pos))) : 0; }
    function duskAt(pos) {
      if (!footer) return 0;
      var s1 = Math.min(smax, fTop), s0 = fTop - crownH - vh * (1 + LEAD);
      return smoothstep(clamp01((pos - s0) / Math.max(1, s1 - s0)));
    }
    function layerT(i, pos, raw) {
      var L = spec[i], k = still() ? 0 : intensity, q = descent(pos);
      return 'translate3d(' + ((L.dx || 0) * vw / 100 * q * k).toFixed(2) + 'px,' +
        (L.T * vh / 100 * k * (1 - 2 * q) - L.lift * coverAt(raw)).toFixed(2) + 'px,0)';
    }
    function crownT(c, d) { return 'translate3d(0,' + (still() ? 0 : (1 - d) * crownH * (c < 2 ? 0.3 : 0.14)).toFixed(2) + 'px,0)'; }
    function lampO(d) { return smoothstep(clamp01(d * 1.25 - 0.25)); }   // the lamp comes on as the light fades
    function veilO(pos, d) { return (smax > 0 ? clamp01(pos / smax) : 0) * veil * (1 - d); }

    // The night whose time it is: the last to have begun (its evening light included), else the first
    function nightFor(pos) {
      var w = nights[0];
      for (var i = 1; i < nights.length; i++) if (pos >= nights[i].a - EVE_LEAD * vh) w = nights[i];
      return w;
    }
    // A night's shade at this moment, as keyframe values. It climbs two screens for each screen of
    // scroll, so it reads as light rather than a band: from just below the screen to covering it as
    // the night falls, then on up and away as it lifts. Reduced motion: it covers the screen and fades.
    function shadeOf(w, pos) {
      var f = clamp01((pos - w.a) / ((1 + DUSK_H) * vh / 2)), l = clamp01((pos - w.b) / ((1 + DAWN_H) * vh / 2));
      var y = still() ? -DUSK_H : 1 - f * (1 + DUSK_H) - l * (1 + DAWN_H);   // its top, in screens from the screen's top
      var o = smoothstep(clamp01((f - STILL_FALL) / (1 - STILL_FALL))) * (1 - smoothstep(clamp01(l / STILL_LIFT)));
      return { transform: 'translate3d(0,' + (y / NIGHT_H * 100).toFixed(3) + '%,0)', opacity: still() ? o : 1 };
    }
    function shadeAt(pos) { return shadeOf(nightFor(pos), pos); }
    // The evening light around a night: the scene's dusk colours, before its shade climbs and after it lifts
    function eveAt(pos) {
      var w = nightFor(pos);
      return w ? smoothstep(clamp01((pos - w.a + EVE_LEAD * vh) / (EVE_SPAN * vh))) *
        (1 - smoothstep(clamp01((pos - w.b - EVE_LAG * vh) / (EVE_SPAN * vh)))) : 0;
    }
    // The scene's colours: the footer's dusk or a night's evening, whichever is deeper
    function sceneDusk(pos) { return Math.max(duskAt(pos), eveAt(pos)); }

    // Frame loop: set everything for this moment (pos eased, raw the page's own scroll)
    function apply(pos, raw) {
      var d = duskAt(raw);
      for (var i = 0; i < layerEls.length; i++) layerEls[i].style.transform = layerT(i, pos, raw);
      if (footer) {
        for (var c = 0; c < crownEls.length; c++) crownEls[c].style.transform = crownT(c, d);
        lampEl.style.opacity = lampO(d).toFixed(3);
      }
      var e = sceneDusk(raw), o = e.toFixed(3);
      for (var j = 0; j < duskEls.length; j++) duskEls[j].style.opacity = o;
      if ((e > 0.995) !== dayHidden) {
        dayHidden = !dayHidden;
        for (var h = 0; h < dayEls.length; h++) dayEls[h].style.visibility = dayHidden ? 'hidden' : '';
      }
      veilEl.style.opacity = veilO(raw, d).toFixed(3);
      if (nightEl) {
        var sh = shadeAt(raw);
        nightEl.style.transform = sh.transform;
        nightEl.style.opacity = sh.opacity.toFixed(3);
      }
    }
    function frame(now) {
      var dt = last ? Math.min(50, now - last) : 16.67;
      last = now;
      sm += (s - sm) * (1 - Math.pow(1 - smooth, dt / 16.67));
      if (Math.abs(s - sm) < 0.25) sm = s;
      apply(sm, s);
      if (sm !== s) raf = requestAnimationFrame(frame);
      else { raf = 0; last = 0; }
    }
    function onScroll() {
      s = readScroll();
      if (!raf) raf = requestAnimationFrame(frame);
    }

    // Scroll timeline: the same functions, as keyframes at the scroll positions where they bend
    function build() {
      for (var a = 0; a < anims.length; a++) anims[a].cancel();
      anims = [];
      if (!(smax > 0)) return;
      var tl = new window.ScrollTimeline({ source: se, axis: 'block' });
      // the layers move in straight lines between these…
      var bends = [qEnd > vh * 0.5 ? qEnd : smax];
      if (footer) bends.push(fTop - crownH - vh, fTop - crownH);
      // …and the dusk follows a smooth curve, sampled finely
      var curve = [];
      if (footer) {
        var s1 = Math.min(smax, fTop), s0 = fTop - crownH - vh * (1 + LEAD);
        for (var n = 0; n <= 24; n++) curve.push(s0 + (s1 - s0) * n / 24);
      }
      // …as do the nights' evening light, and their shade (whose fade, under reduced motion, is a curve too)
      var shadePts = [];
      nights.forEach(function (w) {
        for (var n = 0; n <= 12; n++) {
          curve.push(w.a - EVE_LEAD * vh + EVE_SPAN * vh * n / 12, w.b + EVE_LAG * vh + EVE_SPAN * vh * n / 12);
          shadePts.push(w.a + (1 + DUSK_H) * vh / 2 * n / 12, w.b + (1 + DAWN_H) * vh / 2 * n / 12);
        }
      });
      // keyframes from 0 to the end of the scroll, in order, at least half a pixel apart
      function at(list) {
        var v = [0, smax].concat(list).filter(function (x) { return x >= 0 && x <= smax; }).sort(function (x, y) { return x - y; });
        var out = [0];
        for (var i = 1; i < v.length; i++) if (v[i] - out[out.length - 1] > 0.5) out.push(v[i]);
        out[out.length - 1] = smax;
        return out;
      }
      function run(el, list, frameAt) {
        var kf = at(list).map(function (pos) { var f = frameAt(pos); f.offset = pos / smax; return f; });
        anims.push(el.animate(kf, { timeline: tl, fill: 'both' }));
      }
      layerEls.forEach(function (el, i) { run(el, bends, function (pos) { return { transform: layerT(i, pos, pos) }; }); });
      if (footer) crownEls.forEach(function (el, c) {
        run(el, curve, function (pos) {
          var d = duskAt(pos), f = { transform: crownT(c, d) };
          if (el === lampEl) f.opacity = lampO(d);
          return f;
        });
      });
      duskEls.forEach(function (el) { run(el, curve, function (pos) { return { opacity: sceneDusk(pos) }; }); });
      // the daytime copies step out once dusk is complete, so no light edge shows through
      dayEls.forEach(function (el) { run(el, curve, function (pos) { return { opacity: sceneDusk(pos) > 0.995 ? 0 : 1 }; }); });
      run(veilEl, curve, function (pos) { return { opacity: veilO(pos, duskAt(pos)) }; });
      if (nightEl) {
        // between two nights the shade jumps from above the screen back to below it, unseen
        var cuts = nights.slice(1).map(function (w) { return w.a - EVE_LEAD * vh; });
        var kf = [];
        at(shadePts.concat(cuts)).forEach(function (pos) {
          var cut = cuts.findIndex(function (c) { return Math.abs(c - pos) <= 0.5; });
          // at a cut, the night before as it ended, then the next about to begin, at the same moment
          var frames = cut >= 0 ? [shadeOf(nights[cut], pos), shadeAt(pos)] : [shadeAt(pos)];
          frames.forEach(function (f) { f.offset = pos / smax; kf.push(f); });
        });
        anims.push(nightEl.animate(kf, { timeline: tl, fill: 'both' }));
      }
    }

    // Measure, then bring everything to the current scroll (force: rebuild the timeline keyframes regardless)
    function sync(force) {
      measure();
      if (useTimeline) {
        var key = [vh, vw, smax, fTop, crownH, intensity, still()].concat(nights.map(function (w) { return w.a + ':' + w.b; })).join();
        if (force || key !== built) { built = key; build(); }
      } else {
        s = readScroll();
        if (force) { sm = s; apply(sm, s); } else if (!raf) raf = requestAnimationFrame(frame);
      }
    }
    function onResize() { sync(false); }

    sync(true);
    if (!useTimeline) window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    var ro = window.ResizeObserver ? new ResizeObserver(onResize) : null;   // page or footer changed size
    if (ro) { ro.observe(document.documentElement); if (footer) ro.observe(footer); }
    if (reduce.addEventListener) reduce.addEventListener('change', onResize);

    return {
      el: root,
      setIntensity: function (v) { intensity = Math.min(1.5, Math.max(0, v)); sync(true); },
      refresh: function () { sync(true); },   // jump straight to the current scroll
      destroy: function () {
        window.removeEventListener('scroll', onScroll);
        for (var a = 0; a < anims.length; a++) anims[a].cancel();
        window.removeEventListener('resize', onResize);
        if (ro) ro.disconnect();
        if (reduce.removeEventListener) reduce.removeEventListener('change', onResize);
        if (raf) cancelAnimationFrame(raf);
        if (crown) crown.remove();
        if (footerPosSet) footer.style.position = '';
        root.remove();
      }
    };
  }

  var api = { mount: mount, footerSceneSvg: footerSceneSvg };
  if (typeof module === 'object' && module.exports) module.exports = api;   // node: the pure part only
  if (typeof window === 'undefined') return;
  window.HimalayaBg = api;

  var script = document.currentScript;
  if (script && !script.hasAttribute('data-manual')) {
    var go = function () { window.himalayaBg = mount(document.body); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
    else go();
  }
})();
