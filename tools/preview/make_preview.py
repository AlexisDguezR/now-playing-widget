"""Builds preview.png: a collage of every layout with a different song.

Usage (from anywhere):  python3 tools/preview/make_preview.py

It downloads the album covers from the public iTunes search into
tools/preview/cache/ (not part of the widget), builds collage.html with
the real HTML/CSS/JS/FIELDS of the widget, and takes a screenshot with
headless Google Chrome. Edit SONGS and ITEMS below to change it.
"""
import json, re, os, subprocess, urllib.request, urllib.parse
import html as H

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.abspath(os.path.join(HERE, '..', '..'))
CACHE = os.path.join(HERE, 'cache')
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
os.makedirs(CACHE, exist_ok=True)

# (artist, title) as they're searched on iTunes
SONGS = [
    ('Kings Of Leon', 'Sex on Fire'), ('Radiohead', 'No Surprises'),
    ('Coldplay', 'Adventure of a Lifetime'), ('Taylor Swift', 'Blank Space'),
    ('Bad Bunny', 'Pitorro de Coco'),
    ('Mi Banda El Mexicano', 'Ramito de Violetas'),
    ('Radiohead', 'Let Down'), ('Radiohead', 'Fake Plastic Trees'),
    ('Radiohead', 'How to Disappear Completely'), ('Radiohead', 'Daydreaming'),
    ('The Killers', 'Mr. Brightside'), ('Adele', 'When We Were Young'),
    ('Alan Walker', 'Faded'), ('Billie Eilish', 'bad guy'),
    ('Ramones', 'Blitzkrieg Bop'),
]

def fetch_songs():
    path = os.path.join(CACHE, 'songs.json')
    if os.path.exists(path):
        cached = json.load(open(path))
        if [(s['artist'], s['title']) for s in cached] == SONGS:
            return cached
    out = []
    for i, (a, t) in enumerate(SONGS):
        url = 'https://itunes.apple.com/search?' + urllib.parse.urlencode(
            {'term': a + ' ' + t, 'entity': 'song', 'limit': 5})
        res = json.load(urllib.request.urlopen(url, timeout=20))['results']
        hit = next((x for x in res
                    if t.lower().split()[0] in x['trackName'].lower()
                    and a.lower().split()[0] in x['artistName'].lower()), None)
        if not hit:
            raise SystemExit('Not found on iTunes: %s - %s' % (a, t))
        art = hit['artworkUrl100'].replace('100x100bb', '600x600bb')
        urllib.request.urlretrieve(art, os.path.join(CACHE, 'art%d.jpg' % i))
        out.append({'artist': a, 'title': t, 'hit': hit})
    json.dump(out, open(path, 'w'))
    return out

fields = json.load(open(SRC + '/FIELDS.json'))
base = {k: f.get('value') for k, f in fields.items()}
css = open(SRC + '/CSS.css').read()
body = open(SRC + '/HTML.html').read()
js = open(SRC + '/JS.js').read()
songs = fetch_songs()

def song(title):
    return songs[[s['title'] for s in songs].index(title)]

# layout, song title, requester, elapsed seconds, extra settings, up next
ITEMS = [
    ('neonhang', 'Sex on Fire', 't1mk1ll3r4ll', 71,
     dict(showNext=True, artShape='circle', customFont='Outfit'),
     'Mr. Brightside'),
    ('neon', 'Pitorro de Coco', 'conejo_fan', 95,
     dict(customFont='Tilt Neon', showNext=True), 'Blank Space'),
    ('vertical', 'Blank Space', 'swiftie_13', 120, {}, None),
    ('card', 'Adventure of a Lifetime', 'skyfullofstars', 150, {}, None),
    ('lcd', 'No Surprises', 't1mk1ll3r4ll', 64, {}, None),
    ('cassette', 'Ramito de Violetas', 'la_cumbia_rifa', 88, {}, None),
    ('vinyl', 'Daydreaming', 'moonshaped', 200, {}, None),
    ('sleeve', 'Fake Plastic Trees', 'thebends95', 110, {}, None),
    ('terminal', 'How to Disappear Completely', 'kid_a', 140,
     dict(showNext=True), 'Let Down'),
    ('synthwave', 'Mr. Brightside', 'brightside04', 60, {}, None),
    ('arcade', 'Faded', 'alanwalker_fan', 160, {}, None),
    ('glass', 'When We Were Young', 'hello_its_me', 100,
     dict(artShape='rounded'), None),
    ('vhs', 'Blitzkrieg Bop', 'heyhoo', 40, {}, None),
    ('compact', 'Let Down', 'okcomputer97', 130, {}, None),
    ('ticker', 'bad guy', 'duh', 90, {}, None),
]

frames = []
for n, (layout, title, req, elapsed, extra, nxt) in enumerate(ITEMS):
    s = song(title)
    idx = songs.index(s)
    v = dict(base)
    v.update(layout=layout, artSource='itunes', animType='fade',
             changeAnim='none', timeFormat='elapsed')
    v.update(extra)
    c = re.sub(r'\{\{(\w+)\}\}', lambda m: str(v.get(m.group(1), '')), css)
    sd = {"user": {"username": req}, "videoId": "x%d" % n,
          "title": s['title'], "duration": round(s['hit']['trackTimeMillis'] / 1000),
          "channel": s['artist'] + ' - Topic', "_id": "id%d" % n, "voteskips": []}
    queue = [sd]
    if nxt:
        q = song(nxt)
        queue.append({"videoId": "q%d" % n, "title": q['title'],
                      "channel": q['artist'] + ' - Topic', "_id": "q%d" % n})
    hit = dict(s['hit'])
    hit['artworkUrl100'] = os.path.join(CACHE, 'art%d.jpg' % idx)  # no 100x100bb: kept as is
    mock = """<script>
const SONG=%s, QUEUE=%s, HIT=%s;
window.fetch = async (u) => { let b;
  if (u.includes('itunes')) b = {results:[HIT]};
  else if (u.includes('history')) b = {history:[]};
  else if (u.includes('queue')) b = QUEUE; else b = SONG;
  return {ok:true, text: async () => JSON.stringify(b), json: async () => b}; };
</script>""" % (json.dumps(sd), json.dumps(queue), json.dumps(hit))
    fire = """<script>
setTimeout(()=>{window.dispatchEvent(new CustomEvent('onWidgetLoad',
 {detail:{channel:{id:'c',username:'t1mk1ll3r4ll'},fieldData:%s}}));
 setTimeout(()=>{startedAt = Date.now() - %d*1000;}, 400);},50);
</script>""" % (json.dumps(v), elapsed)
    fix = ("#np,#np *,#fill,.reel::before{transition:none !important}"
           "html,body{overflow:visible !important}"
           "body{padding:34px 30px;display:inline-block}"
           "#np.layout-sleeve{background:rgba(15,15,20,.92);"
           "padding:14px 22px 14px 14px;border-radius:14px}")
    doc = ("<!DOCTYPE html><html><head><meta charset='utf-8'><style>%s %s</style>"
           "</head><body>%s%s<script>%s</script>%s</body></html>"
           % (c, fix, body, mock, js, fire))
    frames.append((layout, H.escape(doc, quote=True)))

TWITCH = ('<svg viewBox="0 0 24 24" width="34" height="34"><path fill="#fff" '
          'd="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 '
          '4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 '
          '3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/></svg>')

grid_page = """<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;800&family=Tilt+Neon&display=swap" rel="stylesheet">
<style>
* { margin:0; padding:0; box-sizing:border-box; }
body { width:2200px; font-family:'Outfit',sans-serif; color:#fff;
  background:
    radial-gradient(ellipse at 15%% 0%%, rgba(255,61,242,.22), transparent 45%%),
    radial-gradient(ellipse at 85%% 10%%, rgba(61,245,224,.18), transparent 45%%),
    radial-gradient(ellipse at 50%% 100%%, rgba(145,70,255,.25), transparent 55%%),
    #0b0a12;
  padding:64px 70px 70px; }
header { display:flex; align-items:flex-end; justify-content:space-between;
  margin-bottom:40px; }
h1 { font-family:'Tilt Neon',sans-serif; font-weight:400; font-size:96px;
  line-height:1; letter-spacing:.02em;
  text-shadow:0 0 4px #fff, 0 0 18px #3DF5E0, 0 0 42px #3DF5E0; }
h1 span { color:#FF3DF2; text-shadow:0 0 4px #FF3DF2, 0 0 22px #FF3DF2; }
.sub { margin-top:18px; font-size:28px; color:rgba(255,255,255,.75); }
.sub b { color:#fff; font-weight:600; }
.feats { margin-top:16px; display:flex; gap:10px; flex-wrap:wrap; }
.feats i { font-style:normal; font-size:18px; padding:6px 14px; border-radius:99px;
  border:1px solid rgba(255,255,255,.22); background:rgba(255,255,255,.06); }
.by { display:flex; align-items:center; gap:14px; padding:14px 26px 14px 18px;
  border-radius:16px; background:#9146FF; font-size:30px; font-weight:600;
  box-shadow:0 10px 40px rgba(145,70,255,.5); white-space:nowrap; }
.by small { display:block; font-size:16px; font-weight:400; opacity:.85; }
.grid { column-count:4; column-gap:28px; }
.item { break-inside:avoid; margin-bottom:22px; border-radius:18px;
  background:rgba(255,255,255,.035); border:1px solid rgba(255,255,255,.07);
  display:flex; flex-direction:column; align-items:center; padding:6px 0 14px; }
.item:nth-child(3n+1) { background:rgba(255,255,255,.055); }
iframe { border:0; display:block; background:transparent; width:520px; height:200px; }
.tag { font-size:15px; letter-spacing:.14em; text-transform:uppercase;
  color:rgba(255,255,255,.55); }
</style></head><body>
<header>
  <div>
    <h1>NOW <span>PLAYING</span></h1>
    <div class="sub">A now-playing widget for <b>StreamElements Media Request</b> &middot; <b>15 styles</b></div>
    <div class="feats"><i>HD cover art</i><i>Up next</i><i>Pop-up mode</i>
      <i>Skip / queue / volume notices</i><i>!nowplaying</i>
      <i>Custom animations</i><i>No tokens needed</i></div>
  </div>
  <div class="by">%s<div><small>made by</small>t1mk1ll3r4ll</div></div>
</header>
<div class="grid">%s</div>
<script>
// Size each frame to its widget
function fit() {
  document.querySelectorAll('iframe').forEach((f) => {
    const d = f.contentDocument; if (!d || !d.body) return;
    f.style.width = Math.min(520, d.body.scrollWidth) + 'px';
    f.style.height = d.body.scrollHeight + 'px';
  });
}
setTimeout(fit, 2500); setTimeout(fit, 5000);
</script>
</body></html>""" % (TWITCH, ''.join(
    '<div class="item"><iframe scrolling="no" srcdoc="%s"></iframe>'
    '<div class="tag">%s</div></div>' % (doc, fields['layout']['options'][lay])
    for lay, doc in frames))

# ---------- Sticker collage ----------
# layout: (center x, center y, rotation deg, scale, tape)
STICKERS = {
    'neonhang':  (330, 235, -6, 1.0, False),
    'card':      (860, 170, 4, 1.0, True),
    'vhs':       (1390, 190, -3, 1.0, False),
    'glass':     (1900, 230, 5, 1.0, True),
    'vertical':  (190, 700, -5, 1.0, True),
    'lcd':       (640, 540, 3, 1.0, False),
    'terminal':  (1600, 560, -4, 1.0, False),
    'cassette':  (1960, 720, 6, 0.9, True),
    'neon':      (560, 905, -3, 1.0, False),
    'vinyl':     (1640, 900, 4, 1.0, True),
    'synthwave': (360, 1215, 5, 1.0, False),
    'arcade':    (860, 1225, -4, 1.0, True),
    'sleeve':    (1370, 1205, 3, 1.0, False),
    'compact':   (1920, 1135, -6, 1.0, False),
    'ticker':    (1860, 1330, 2, 1.0, True),
}
# Back to front: the note and badge always go on top
ORDER = ['vertical', 'cassette', 'lcd', 'terminal', 'card', 'glass',
         'neonhang', 'vhs', 'synthwave', 'sleeve', 'compact', 'neon',
         'vinyl', 'arcade', 'ticker']

def sticker(lay, doc, z):
    x, y, r, sc, tape = STICKERS[lay]
    t = ('<i class="tape" style="transform:translateX(-50%%) rotate(%ddeg)"></i>'
         % (-r * 2 + (6 if z % 2 else -6))) if tape else ''
    return ('<div class="st" style="left:%dpx;top:%dpx;z-index:%d;'
            'transform:translate(-50%%,-50%%) rotate(%ddeg) scale(%s)">'
            '<div class="cut"><iframe scrolling="no" srcdoc="%s"></iframe></div>%s</div>'
            % (x, y, z, r, sc, doc, t))

docs = dict(frames)
TW_PURPLE = TWITCH.replace('fill="#fff"', 'fill="#9146FF"').replace(
    'width="34" height="34"', 'width="40" height="40"')
NOISE = ("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' "
         "width='300' height='300'><filter id='n'><feTurbulence "
         "type='fractalNoise' baseFrequency='.9' numOctaves='3'/></filter>"
         "<rect width='100%25' height='100%25' filter='url(%23n)' "
         "opacity='.35'/></svg>")

sticker_page = """<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Gloria+Hallelujah&family=Outfit:wght@600;800&display=swap" rel="stylesheet">
<style>
* { margin:0; padding:0; box-sizing:border-box; }
body { width:2200px; height:1460px; position:relative; overflow:hidden;
  background:
    url("%s"),
    radial-gradient(ellipse at 30%% 20%%, #efe6d6, transparent 60%%),
    radial-gradient(ellipse at 80%% 80%%, #d9ccb6, transparent 60%%),
    #e6dccb; }
.st { position:absolute; }
/* Die-cut sticker: white outline around whatever the widget draws */
.cut { -webkit-filter:
    drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff)
    drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff)
    drop-shadow(0 12px 14px rgba(60,40,20,.35));
  filter:
    drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff)
    drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff)
    drop-shadow(0 12px 14px rgba(60,40,20,.35)); }
iframe { border:0; display:block; background:transparent; width:520px; height:200px; }
.tape { position:absolute; top:-6px; left:50%%; width:130px; height:36px;
  background:rgba(250,246,225,.62); box-shadow:0 1px 3px rgba(0,0,0,.12);
  -webkit-clip-path:polygon(0 8%%,4%% 0,96%% 6%%,100%% 0,98%% 92%%,100%% 100%%,3%% 96%%,0 100%%);
  clip-path:polygon(0 8%%,4%% 0,96%% 6%%,100%% 0,98%% 92%%,100%% 100%%,3%% 96%%,0 100%%); }

/* Notebook page in the middle */
.note { position:absolute; left:1100px; top:735px; z-index:50; width:720px;
  padding:38px 40px 34px 84px; transform:translate(-50%%,-50%%) rotate(-2.5deg);
  font-family:'Gloria Hallelujah',cursive; color:#2b2b44;
  background:
    linear-gradient(90deg, transparent 62px, rgba(230,80,80,.55) 62px 64px, transparent 64px),
    repeating-linear-gradient(transparent 0 37px, rgba(80,120,200,.28) 37px 39px),
    #fdfcf7;
  box-shadow:0 14px 30px rgba(60,40,20,.3); }
.note::before { content:''; position:absolute; left:18px; top:20px; bottom:20px; width:22px;
  background:radial-gradient(circle, #e6dccb 0 8px, transparent 9px) 0 0 / 22px 56px repeat-y; }
.note h1 { font-weight:400; font-size:72px; line-height:1.05; }
.note h1 span { color:#d62fc8; }
.note h1 small { font-size:52px; }
.note p { font-size:26px; line-height:39px; }
.note h1 + p { margin-top:10px; }
.note .by { display:flex; align-items:center; gap:12px; margin-top:14px; font-size:32px; }
.note .by b { font-family:'Outfit',sans-serif; font-weight:800; color:#9146FF; font-size:34px; }
.note .tape { top:-18px; width:170px; }

/* Twitch badge sticker */
.badge { position:absolute; left:1300px; top:1015px; z-index:51;
  transform:translate(-50%%,-50%%) rotate(7deg);
  display:flex; align-items:center; gap:12px; padding:14px 24px 14px 16px;
  border-radius:18px; background:#9146FF; color:#fff;
  font-family:'Outfit',sans-serif; font-weight:800; font-size:34px;
  border:6px solid #fff; box-shadow:0 12px 16px rgba(60,40,20,.35); }
.badge small { display:block; font-size:16px; font-weight:600; opacity:.85; }
/* Little round sticker */
.dot { position:absolute; left:860px; top:470px; z-index:52; width:150px; height:150px;
  border-radius:50%%; transform:translate(-50%%,-50%%) rotate(-12deg);
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  background:#3DF5E0; color:#16112a; border:6px solid #fff;
  font-family:'Outfit',sans-serif; font-weight:800; font-size:52px; line-height:1;
  box-shadow:0 12px 16px rgba(60,40,20,.35); }
.dot small { font-size:19px; letter-spacing:.06em; }
</style></head><body>
%s
<div class="note"><i class="tape" style="transform:translateX(-50%%) rotate(3deg)"></i>
  <h1>now <span>playing</span> <small>&#9835;</small></h1>
  <p>a widget for StreamElements Media Request</p>
  <p>covers &middot; up next &middot; pop-ups &middot; !nowplaying</p>
  <div class="by">by %s <b>t1mk1ll3r4ll</b></div>
</div>
<div class="badge">%s<div><small>twitch.tv/</small>t1mk1ll3r4ll</div></div>
<div class="dot">15<small>STYLES</small></div>
<script>
function fit() {
  document.querySelectorAll('iframe').forEach((f) => {
    const d = f.contentDocument; if (!d || !d.body) return;
    f.style.width = Math.min(520, d.body.scrollWidth) + 'px';
    f.style.height = d.body.scrollHeight + 'px';
  });
}
setTimeout(fit, 2500); setTimeout(fit, 5000);
</script>
</body></html>""" % (NOISE, ''.join(sticker(l, docs[l], i + 1)
                                     for i, l in enumerate(ORDER)),
                     TW_PURPLE, TWITCH)

import sys
mode = sys.argv[1] if len(sys.argv) > 1 else 'stickers'


def chrome(args):
    return subprocess.run([CHROME, '--headless=new', '--disable-gpu',
                           '--hide-scrollbars', '--allow-file-access-from-files',
                           '--virtual-time-budget=9000'] + args,
                          check=True, capture_output=True, text=True).stdout


# ---------- One image per style (images/styles/{layout}.png) ----------
PAD = 24
STYLE_PAGE = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
* { margin:0; padding:0; }
html, body { background:#15131c; }
body { padding:%dpx; display:inline-block; }
iframe { border:0; display:block; background:transparent; width:%s; height:%s; }
</style></head><body><iframe scrolling="no" srcdoc="%s"></iframe>%s</body></html>"""
MEASURE = """<script>setTimeout(() => {
  const f = document.querySelector('iframe'), d = f.contentDocument;
  document.body.setAttribute('data-size',
    Math.min(520, d.body.scrollWidth) + 'x' + d.body.scrollHeight);
}, 5000);</script>"""

if mode == 'styles':
    outdir = os.path.join(SRC, 'images', 'styles')
    os.makedirs(outdir, exist_ok=True)
    for lay, doc in frames:
        path = os.path.join(CACHE, 'style-%s.html' % lay)
        # Pass 1: let the widget render and read its size
        open(path, 'w').write(STYLE_PAGE % (PAD, '520px', '600px', doc, MEASURE))
        dom = chrome(['--dump-dom', 'file://' + path])
        w, h = map(int, re.search(r'data-size="(\d+)x(\d+)"', dom).groups())
        # Pass 2: screenshot with the window cut to that size
        open(path, 'w').write(STYLE_PAGE % (PAD, '%dpx' % w, '%dpx' % h, doc, ''))
        png = os.path.join(outdir, lay + '.png')
        chrome(['--window-size=%d,%d' % (w + PAD * 2, h + PAD * 2),
                '--screenshot=' + png, 'file://' + path])
        print('Saved', png, '%dx%d' % (w + PAD * 2, h + PAD * 2))
    raise SystemExit
page, size, name = ((grid_page, '2200,1560', 'preview-grid.png')
                    if mode == 'grid' else
                    (sticker_page, '2200,1460', 'preview.png'))
html_path = os.path.join(CACHE, 'collage-%s.html' % mode)
open(html_path, 'w').write(page)
png = os.path.join(SRC, name)
subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars',
                '--allow-file-access-from-files', '--window-size=' + size,
                '--virtual-time-budget=9000', '--screenshot=' + png,
                'file://' + html_path], check=True,
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print('Saved', png)
