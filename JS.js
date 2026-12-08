/* Now Playing widget by t1mk1ll3r4ll
   https://github.com/AlexisDguezR/now-playing-widget
   MIT License */

let channelId, splitTitle, showRequester, timeFormat;
let marqueeMode = 'auto';
let marqueeSpeed = 40;
let reqText = 'Requested by';
let nextText = 'Up next:';
let showNext = false;
let labelText = 'NOW PLAYING';
let nextLabelText = 'PLAYING NEXT';
// Visibility: 'always' or 'popup' (shows only at certain moments)
let visMode = 'always';
let popStart = true;
let popMid = true;
let popEnd = true;
let midMinSeconds = 240;
let endLead = 10;
let showSeconds = 15;
let hideTimer = null;
// Pop-ups already shown for the current song
let midDone = false;
let endDone = false;
// Showing the next song before the current one ends
let previewing = false;
let lastNext = null;

// Notices: skipped / added to queue / skip votes / volume
let noticeSkip = true;
let noticeAdded = true;
let noticeVotes = true;
let noticeVolume = true;
// Seconds on screen for each notice
let skipMs = 4000;
let addedMs = 4000;
let volumeMs = 4000;
let votesMs = 4000;
// How long the show animation takes (added to a notice that
// has to pop in first, so it isn't cut short)
let introMs = 400;
// Exit animation: may differ from the entrance
let outMs = 400;
let inClasses = [];
let outClasses = [];
let shown = false;
// What happens when the content changes while it's on screen:
// fade / slide / replay (exit + entrance) / none
let changeAnim = 'fade';
let changeMs = 250;
let swapQueue = [];
let swapping = false;
let skipText = 'SKIPPED';
let addedText = 'ADDED TO QUEUE';
let votesText = 'Skip votes:';
let volumeText = 'VOLUME';
// Each command field takes a comma-separated list (aliases)
let skipCmd = ['!skip'];
let volumeCmd = ['!volume'];
// "!nowplaying" in chat makes the widget pop up
let popCmd = true;
let nowCmd = ['!nowplaying'];
// "!next" in chat shows the next song for a few seconds
let nextCmd = ['!next'];
let lastNextCmd = 0;
let nextTimer = null;
let nowWho = 'all';
let nowCooldown = 30000;
let lastNowCmd = 0;
let broadcaster = '';
let noticeQueue = [];
let noticeActive = false;
let pendingSong = null;
let lastSkipCmd = 0;
let knownQueue = null;
let lastVotes = 0;
// When the current pop-up should end (visibility: popup)
let hideAt = 0;
let previewSong = null;
let layoutName = 'card';
// Cover art: 'youtube' or 'itunes' (album art when found)
let artSource = 'youtube';
// Bumps on every renderInfo, so late image loads don't paint
// over a newer song
let artToken = 0;
const itunesCache = {};
let current = null;
let startedAt = 0;
let pollMs = 5000;
let duration = 0;

// Fonts some layouts load by default (unless customFont is set)
const LAYOUT_FONTS = {
  lcd: 'VT323',
  vhs: 'VT323',
  terminal: 'JetBrains Mono',
  arcade: 'Press Start 2P',
  synthwave: 'Audiowide'
};

const API = 'https://api.streamelements.com/kappa/v2/songrequest/';

const JUNK = new RegExp(
  '\\s*[\\(\\[](official|lyric|lyrics|audio|' +
  'video|music video|hd|4k)[^\\)\\]]*[\\)\\]]',
  'gi'
);

window.addEventListener('onWidgetLoad', (obj) => {
  const f = obj.detail.fieldData;
  const layout = f.layout || 'card';
  layoutName = layout;
  channelId = obj.detail.channel.id;
  broadcaster = (obj.detail.channel.username || '').toLowerCase();
  splitTitle = f.splitTitle;
  showRequester = f.showRequester;
  timeFormat = f.timeFormat || 'remaining';
  marqueeMode = f.marquee || 'auto';
  marqueeSpeed = Number(f.marqueeSpeed) || 40;
  reqText = textField(f.reqText, 'Requested by');
  nextText = textField(f.nextText, 'Up next:');
  showNext = !!f.showNext;
  artSource = f.artSource || 'youtube';
  labelText = textField(f.labelText, 'NOW PLAYING');
  nextLabelText = textField(f.nextLabelText, 'PLAYING NEXT');
  visMode = f.visibility || 'always';
  popStart = f.popStart !== false;
  popMid = f.popMid !== false;
  popEnd = f.popEnd !== false;
  midMinSeconds = (Number(f.popMidMinutes) || 4) * 60;
  endLead = Number(f.popEndSeconds) || 10;
  showSeconds = Number(f.showSeconds) || 15;
  noticeSkip = f.noticeSkip !== false;
  noticeAdded = f.noticeAdded !== false;
  noticeVotes = f.noticeVotes !== false;
  noticeVolume = f.noticeVolume !== false;
  // Older FIELDS had one shared "noticeSeconds"
  const baseSec = Number(f.noticeSeconds) || 4;
  const secs = (v) => (Number(v) || baseSec) * 1000;
  skipMs = secs(f.skipSeconds);
  addedMs = secs(f.addedSeconds);
  volumeMs = secs(f.volumeSeconds);
  votesMs = secs(f.votesSeconds);
  skipText = textField(f.skipText, 'SKIPPED');
  addedText = textField(f.addedText, 'ADDED TO QUEUE');
  votesText = textField(f.votesText, 'Skip votes:');
  volumeText = textField(f.volumeText, 'VOLUME');
  skipCmd = cmdList(f.skipCmd, '!skip');
  volumeCmd = cmdList(f.volumeCmd, '!volume, !vol');
  popCmd = f.popCmd !== false;
  nowCmd = cmdList(f.nowCmd, '!nowplaying, !np');
  // Older FIELDS have no nextCmd: "!next" still works
  nextCmd = cmdList(f.nextCmd, '!next');
  nowWho = f.nowWho || 'all';
  nowCooldown = (Number(f.nowCooldown) || 0) * 1000;

  const np = el('np');
  if (np) {
    np.classList.add('layout-' + layout);
    np.classList.add('shape-' + (f.artShape || 'rounded'));
    if (f.shadow) np.classList.add('shadow');
    if (!f.showArt) np.classList.add('no-art');
    if (!f.showArtist) np.classList.add('no-artist');
    if (!f.showRequester) np.classList.add('no-req');
    if (!f.showBar) np.classList.add('no-bar');
    if (!f.showTime) np.classList.add('no-time');
    if (!f.showLabel) np.classList.add('no-label');
    if (!f.showEq) np.classList.add('no-eq');
    if (!showNext) np.classList.add('no-next');
    if (f.neonFlicker) np.classList.add('flicker');
    if (f.showBolt === false) np.classList.add('no-bolt');
    if (f.hangPalette === 'custom') np.classList.add('hang-custom');
    if (f.glassMode === 'clear') np.classList.add('glass-clear');
    let anim = f.animType || 'slide';
    // The hanging sign drops in unless another animation is chosen
    if (layout === 'neonhang' && anim === 'slide') anim = 'drop';
    const from = f.animFrom || 'bottom';
    let out = f.outType || 'same';
    if (out === 'same') out = anim;
    let outTo = f.outTo || 'same';
    if (outTo === 'same') outTo = from;
    inClasses = ['anim-' + anim, 'from-' + from];
    outClasses = ['anim-' + out, 'from-' + outTo];
    inClasses.forEach((c) => np.classList.add(c));

    const speed = (Number(f.animSpeed) || 0.4) * 1000;
    if (anim === 'drop') introMs = speed * 3.5;
    else if (anim === 'none') introMs = 0;
    else introMs = speed;
    outMs = out === 'none' ? 0 : speed;

    changeAnim = f.changeAnim || 'fade';
    changeMs = (Number(f.changeSpeed) || 0.25) * 1000;
    np.classList.add('change-' + changeAnim);
  }

  setText('label', labelText);

  const custom = (f.customFont || '').trim();
  if (custom) {
    loadFont(custom);
  } else if (LAYOUT_FONTS[layout]) {
    loadFont(LAYOUT_FONTS[layout]);
  }

  poll();
  pollMs = (f.pollSeconds || 5) * 1000;
  setInterval(poll, pollMs);
  setInterval(tick, 250);
});

function textField(value, fallback) {
  return typeof value === 'string' ? value : fallback;
}

// "!nowplaying, !np , !Ahora" -> ['!nowplaying', '!np', '!ahora']
function cmdList(value, fallback) {
  return textField(value, fallback)
    .split(',')
    .map((c) => c.trim().toLowerCase())
    .filter((c) => c);
}

// Load any Google Font by name, for fonts missing from SE's list
function loadFont(name) {
  const family = encodeURIComponent(name).replace(/%20/g, '+');
  const link = document.createElement('link');
  link.setAttribute('rel', 'stylesheet');
  link.setAttribute('href',
    'https://fonts.googleapis.com/css2?family=' + family +
    '&display=swap');
  // Text width changes with the font: measure the marquee again
  link.onload = scheduleMarquee;
  document.head.appendChild(link);
  document.body.style.fontFamily = "'" + name + "', sans-serif";
}

function el(id) {
  return document.getElementById(id);
}

function setText(id, value) {
  const e = el(id);
  if (!e) return;
  const txt = e.querySelector('.txt');
  (txt || e).textContent = value;
}

function setCover(id, url) {
  const e = el(id);
  if (e) e.style.backgroundImage = 'url("' + url + '")';
}

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

async function poll() {
  try {
    // Public endpoint: no token needed
    const song = await getJSON(API + channelId + '/playing');

    if (!song || !song.videoId) {
      // Skipped the last song in the queue: say so, then hide
      if (current && wasSkipped()) {
        if (!pendingSong) {
          pendingSong = { _id: 'none' };
          pushNotice({ kind: 'skip', label: skipText, song: current,
            ms: skipMs, then: () => { pendingSong = null; hide(); } });
        }
      } else if (!pendingSong) {
        hide();
      }
      return;
    }

    if (pendingSong && pendingSong._id === song._id) return;

    if (!current || current._id !== song._id) {
      if (current && wasSkipped()) {
        // Show the skipped song for a moment, then the new one
        pendingSong = song;
        pushNotice({ kind: 'skip', label: skipText, song: current,
          ms: skipMs, then: () => acceptSong(song, false) });
      } else {
        // First song since the widget (re)loaded: it may be halfway
        acceptSong(song, !current);
      }
    }

    updateVotes(song);

    if (showNext || noticeAdded) {
      const queue = await getJSON(API + channelId + '/queue/public');
      if (showNext) updateNext(queue);
      if (noticeAdded) checkAdded(queue);
    }
  } catch (e) {
    console.log('[NowPlaying]', e);
  }
}

function acceptSong(song, firstLoad) {
  pendingSong = null;
  startedAt = Date.now();
  duration = song.duration || 0;
  render(song);
  current = song;
  lastVotes = 0;
  syncStart(song, firstLoad, true);
}

// The song changed before its end (or a mod just typed !skip)
function wasSkipped() {
  if (!noticeSkip || !current) return false;
  if (Date.now() - lastSkipCmd < 20000) return true;
  if (!duration) return false;
  const elapsed = (Date.now() - startedAt) / 1000;
  return elapsed < duration - 15;
}

/* ---------- Real start time from the history ---------- */

// SE adds a song to the public history when it ends, so the
// newest history entry's time is when the current song started.
// This keeps the clock right after a reload mid-song. Pauses and
// gaps between songs can still throw it off.
async function syncStart(song, firstLoad, retry) {
  try {
    const data = await getJSON(API + channelId + '/history?limit=1');
    const last = data && data.history && data.history[0];
    if (!last || !current || current._id !== song._id) return;

    const start = Date.parse(last.createdAt);
    const ago = (Date.now() - start) / 1000;
    if (!(ago >= 0)) return;

    // On first load the song can be anywhere inside its length.
    // On a song change it just started: only trust a recent entry
    // (the history may not be updated yet, so try once more).
    const limit = firstLoad ? (duration || 900) : pollMs / 1000 + 10;
    if (ago <= limit) {
      startedAt = start;
    } else if (retry && !firstLoad) {
      setTimeout(() => syncStart(song, firstLoad, false), 4000);
    }
  } catch (e) {
    console.log('[NowPlaying] history', e);
  }
}

/* ---------- Notices ---------- */

// New songs in the public queue = requests that really got added
function checkAdded(queue) {
  if (!Array.isArray(queue)) return;
  const ids = queue.map((item) => item._id);
  if (knownQueue === null) {
    // First look: just remember what was already there
    knownQueue = new Set(ids);
    return;
  }
  const added = queue.filter((item) => !knownQueue.has(item._id));
  knownQueue = new Set(ids);
  added.slice(0, 3).forEach((item) => {
    pushNotice({ kind: 'added', label: addedText, song: item,
      ms: addedMs });
  });
}

function updateVotes(song) {
  const count = Array.isArray(song.voteskips) ? song.voteskips.length : 0;
  const votesEl = el('votes');
  if (votesEl) {
    votesEl.textContent =
      noticeVotes && count > 0 ? votesText + ' ' + count : '';
  }
  // A new vote: make sure people see it (pop-up mode)
  if (noticeVotes && count > lastVotes && visMode === 'popup') {
    stayVisible(votesMs / 1000);
  }
  lastVotes = count;
}

// Chat commands (SE sends every chat message to custom widgets)
window.addEventListener('onEventReceived', (obj) => {
  const detail = obj && obj.detail;
  if (!detail || detail.listener !== 'message') return;
  const data = detail.event && detail.event.data;
  if (!data || typeof data.text !== 'string') return;

  const parts = data.text.trim().toLowerCase().split(/\s+/);
  const isMod = isModOrBroadcaster(data);

  // Anyone (or only mods) can ask the widget to show itself
  if (popCmd && nowCmd.includes(parts[0]) &&
      (nowWho === 'all' || isMod)) {
    showNowPlaying(isMod);
    return;
  }

  // Anyone (or only mods) can ask what plays next
  if (nextCmd.includes(parts[0]) && (nowWho === 'all' || isMod)) {
    showNextSong(isMod);
    return;
  }

  if (!isMod) return;
  if (skipCmd.includes(parts[0])) {
    lastSkipCmd = Date.now();
  } else if (noticeVolume && volumeCmd.includes(parts[0])) {
    const level = parseInt(parts[1], 10);
    if (level >= 0 && level <= 100) {
      pushNotice({ kind: 'volume', label: volumeText, level: level,
        ms: volumeMs });
    }
  }
});

// Pop up on request. Mods skip the cooldown.
function showNowPlaying(isMod) {
  if (!current) return;
  if (!isMod && Date.now() - lastNowCmd < nowCooldown) return;
  lastNowCmd = Date.now();
  // Showing the next song ("!next" or the end-of-song preview):
  // go back to the one playing now
  if (previewing && !noticeActive) {
    clearTimeout(nextTimer);
    swap(() => endPreview(true));
  }
  stayVisible(showSeconds);
}

// Pop up for some seconds. If a notice is on screen, stay up
// that long after it ends instead of cutting it short.
function stayVisible(seconds) {
  if (visMode !== 'popup') {
    if (!noticeActive) replayIntro();
    return;
  }
  if (noticeActive) {
    hideAt = Math.max(hideAt, Date.now() + seconds * 1000);
    return;
  }
  replayIntro();
  showFor(seconds);
}

function isModOrBroadcaster(data) {
  const nick = (data.nick || data.displayName || '').toLowerCase();
  if (broadcaster && nick === broadcaster) return true;
  const tags = data.tags || {};
  if (tags.mod === '1' || tags.mod === 1) return true;
  const badges = Array.isArray(data.badges) ? data.badges : [];
  return badges.some((b) =>
    b && (b.type === 'broadcaster' || b.type === 'moderator'));
}

function pushNotice(notice) {
  noticeQueue.push(notice);
  if (!noticeActive) nextNotice();
}

function nextNotice() {
  const notice = noticeQueue.shift();
  if (!notice) {
    noticeActive = false;
    endNotice();
    return;
  }
  noticeActive = true;
  // If the widget was hidden, count the time from when it
  // finished coming in, not from when it started
  const ms = notice.ms + (shown ? swapDelay() : introMs);
  showNotice(notice);
  setTimeout(() => {
    if (notice.then) notice.then();
    nextNotice();
  }, ms);
}

function showNotice(notice) {
  const np = el('np');
  if (!np) return;
  swap(() => {
    np.classList.remove('notice-skip', 'notice-added', 'notice-volume');
    np.classList.add('notice', 'notice-' + notice.kind);
    setText('label', notice.label);
    if (notice.kind === 'volume') {
      setText('title', notice.level + '%');
      const fill = el('volFill');
      if (fill) fill.style.width = notice.level + '%';
      // "35%" always fits: drop the long title's marquee
      scheduleMarquee();
    } else if (notice.song) {
      renderInfo(notice.song);
    }
    replayIntro();
  });
  // Stay up while notices run; endNotice decides what's next
  clearTimeout(hideTimer);
  show();
}

// Back to what was on screen before the notices
function endNotice() {
  swap(() => {
    const np = el('np');
    if (np) {
      np.classList.remove('notice', 'notice-skip', 'notice-added',
        'notice-volume');
      if (!previewing) np.classList.remove('previewing');
    }
    setText('label', previewing ? nextLabelText : labelText);
    if (previewing && previewSong) {
      renderInfo(previewSong);
    } else if (current) {
      renderInfo(current);
    }
    replayIntro();
  });

  if (visMode !== 'popup') {
    if (current) show();
    return;
  }
  const left = hideAt - Date.now();
  if (left > 500) {
    showFor(left / 1000);
  } else {
    hideBox();
  }
}

/* ---------- Next song in the queue ---------- */

function updateNext(queue) {
  let next = null;
  if (Array.isArray(queue)) {
    // Skip the first item if it's the song that's playing now
    next = queue.find((item, i) =>
      !(i === 0 && current && item.videoId === current.videoId));
  }

  let line = '';
  if (next) {
    const parts = splitSong(next);
    line = nextText + ' ' + parts.title;
    if (parts.artist) line += ' - ' + parts.artist;
  }
  if (line === lastNext) return;
  lastNext = line;

  setText('next', line);
  const nextEl = el('next');
  if (nextEl) nextEl.classList.toggle('is-empty', !line);
  fitLine('next');
}

function cleanArtist(name) {
  return (name || '')
    .replace(/\s*-\s*Topic$/i, '')
    .replace(/VEVO$/i, '')
    .replace(/\s*Official$/i, '')
    .trim();
}

function splitSong(song) {
  let title = (song.title || '').replace(JUNK, '').trim();
  let artist = cleanArtist(song.channel);

  if (splitTitle && title.includes(' - ')) {
    const parts = title.split(' - ');
    artist = parts.shift().trim();
    title = parts.join(' - ').trim();
  }
  return { title: title, artist: artist };
}

// Fill in title, artist, requester and covers (no show/hide here)
function renderInfo(song) {
  const parts = splitSong(song);
  const requester = song.user && song.user.username;
  // mqdefault is 16:9 with no letterbox bars (hqdefault has them).
  // Shown right away; loadArt() swaps in something sharper.
  setAllCovers(ytThumb(song.videoId, 'mqdefault'));
  artToken++;
  loadArt(song, parts, artToken);

  setText('title', parts.title);
  setText('artist', parts.artist);
  const artistEl = el('artist');
  if (artistEl) artistEl.classList.toggle('is-empty', !parts.artist);
  setText('req',
    showRequester && requester ? reqText + ' ' + requester : '');
  scheduleMarquee();
}

/* ---------- Cover art ---------- */

function ytThumb(videoId, size) {
  return 'https://i.ytimg.com/vi/' + videoId + '/' + size + '.jpg';
}

function setAllCovers(url) {
  setCover('art', url);
  setCover('discArt', url);
  setCover('bgArt', url);
}

// Resolves with the image if it loads and is a real picture.
// YouTube answers a missing maxresdefault with a 120px placeholder.
function probeImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 120 ? url : null);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function loadArt(song, parts, token) {
  // iTunes is asked when the user wants its art, and always when
  // SE sends no duration (backup playlist songs come with 0)
  let found = null;
  if (artSource === 'itunes' || !song.duration) {
    found = await itunesLookup(parts);
  }

  // Missing duration: use the album one, so the bar and time show
  if (found && found.seconds && !duration && current &&
      current.videoId === song.videoId) {
    duration = found.seconds;
  }

  if (artSource === 'itunes' && found) {
    const art = await probeImage(found.art);
    if (art && token === artToken) {
      setAllCovers(art);
      return;
    }
  }
  // 1280x720: the cropped square is about 720px instead of 180px
  const big = await probeImage(ytThumb(song.videoId, 'maxresdefault'));
  if (big && token === artToken) setAllCovers(big);
}

// Letters and numbers only, for loose name matching
function norm(text) {
  return (text || '')
    .toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function looseMatch(a, b) {
  a = norm(a);
  b = norm(b);
  return !!a && !!b && (a.includes(b) || b.includes(a));
}

// Public iTunes search: no key, allows browser requests.
// Only trusted when both the artist and the title match.
async function itunesLookup(parts) {
  if (!parts.title || !parts.artist) return null;
  const key = parts.artist + ' ' + parts.title;
  if (key in itunesCache) return itunesCache[key];

  let found = null;
  try {
    const url = 'https://itunes.apple.com/search?entity=song&limit=5' +
      '&term=' + encodeURIComponent(key);
    const data = await getJSON(url);
    const results = (data && data.results) || [];
    const hit = results.find((r) =>
      looseMatch(r.artistName, parts.artist) &&
      looseMatch(r.trackName, parts.title));
    if (hit && hit.artworkUrl100) {
      found = {
        art: hit.artworkUrl100.replace('100x100bb', '600x600bb'),
        seconds: Math.round((hit.trackTimeMillis || 0) / 1000)
      };
    }
  } catch (e) {
    console.log('[NowPlaying] iTunes', e);
  }
  itunesCache[key] = found;
  return found;
}

// Restart the "song changed" animations (Neon, VHS, Terminal)
function replayIntro() {
  const np = el('np');
  if (!np) return;
  np.classList.remove('changed');
  void np.offsetWidth;
  np.classList.add('changed');
}

// A new song started
function render(song) {
  midDone = false;
  endDone = false;
  // During a notice, endNotice() puts the new song on screen
  if (noticeActive) {
    endPreview(false);
  } else {
    swap(() => {
      endPreview(false);
      renderInfo(song);
      replayIntro();
    });
  }

  if (visMode !== 'popup') {
    clearTimeout(hideTimer);
    show();
  } else if (popStart) {
    showFor(showSeconds);
  } else if (!noticeActive) {
    hideBox();
  }
}

function show() {
  shown = true;
  if (!swapping) setHidden(false);
}

function hideBox() {
  clearTimeout(hideTimer);
  shown = false;
  if (!swapping) setHidden(true);
}

// Hiding uses the exit animation, showing the entrance one.
// The hidden state says where the widget goes, so before showing
// it jumps (no transition) to where the entrance starts.
function setHidden(hidden) {
  const np = el('np');
  if (!np || hidden === np.classList.contains('hidden')) return;
  if (hidden) {
    // The Drop entrance is a CSS animation that holds the
    // position; removing it while hiding makes the sign jump
    // instead of animating out. Pin where it is, stop the
    // animation, then let the exit transition start from there.
    const at = getComputedStyle(np).transform;
    np.classList.add('landed');
    np.style.transform = at === 'none' ? '' : at;
    void np.offsetWidth;
    np.style.transform = '';
    inClasses.forEach((c) => np.classList.remove(c));
    outClasses.forEach((c) => np.classList.add(c));
    np.classList.add('hidden');
  } else {
    np.classList.add('no-trans');
    np.classList.remove('landed');
    outClasses.forEach((c) => np.classList.remove(c));
    inClasses.forEach((c) => np.classList.add(c));
    void np.offsetWidth;
    np.classList.remove('no-trans');
    np.classList.remove('hidden');
  }
}

// Change what's on screen with the chosen change animation.
// apply() does the actual change, halfway through.
function swap(apply) {
  const np = el('np');
  if (!np || !shown || changeAnim === 'none') {
    apply();
    return;
  }
  swapQueue.push(apply);
  // A change is already running: this one joins it
  if (swapQueue.length > 1) return;

  if (changeAnim === 'replay') {
    swapping = true;
    setHidden(true);
    setTimeout(() => {
      runSwaps();
      swapping = false;
      if (shown) setHidden(false);
    }, outMs + 50);
    return;
  }
  // 1. content fades out, 2. the card grows or shrinks to the
  // new size, 3. the new content comes in
  np.classList.add('swap-out');
  setTimeout(() => {
    const from = np.offsetHeight;
    np.style.height = from + 'px';
    runSwaps();
    np.style.height = '';
    const to = np.offsetHeight;
    np.style.height = from + 'px';
    void np.offsetWidth;
    const grows = Math.abs(to - from) > 1;
    if (grows) {
      np.classList.add('resizing');
      np.style.height = to + 'px';
    }
    setTimeout(() => {
      np.classList.remove('resizing');
      np.style.height = '';
      // Jump to the start of the way in, then animate back
      np.classList.add('swap-in');
      np.classList.remove('swap-out');
      void np.offsetWidth;
      np.classList.remove('swap-in');
    }, grows ? changeMs : 0);
  }, changeMs);
}

function runSwaps() {
  const list = swapQueue;
  swapQueue = [];
  list.forEach((apply) => apply());
}

// Extra time a change takes, so notices don't get cut short
function swapDelay() {
  if (changeAnim === 'replay') return outMs + introMs;
  if (changeAnim === 'none') return 0;
  return changeMs * 3;
}

// Show now, hide after some seconds
function showFor(seconds) {
  show();
  clearTimeout(hideTimer);
  hideAt = Date.now() + seconds * 1000;
  hideTimer = setTimeout(() => {
    if (noticeActive) return;
    hideBox();
    // If the preview never turned into the real song, clean it up
    if (previewing) setTimeout(() => endPreview(true), 500);
  }, seconds * 1000);
}

// No song playing at all
function hide() {
  current = null;
  endPreview(false);
  hideBox();
}

/* ---------- Pop-ups (visibility: popup) ---------- */

function checkPopups(elapsed, left) {
  if (visMode !== 'popup' || previewing) return;

  // Halfway through a long song: remind what's playing
  if (popMid && !midDone && duration >= midMinSeconds &&
      elapsed >= duration / 2) {
    midDone = true;
    showFor(showSeconds);
  }

  // A few seconds before the end: show the next song
  if (popEnd && !endDone && left > 0 && left <= endLead) {
    endDone = true;
    startPreview();
  }
}

// First song in the public queue that isn't the one playing
async function fetchNext() {
  try {
    const queue = await getJSON(API + channelId + '/queue/public');
    if (Array.isArray(queue)) {
      return queue.find((item, i) =>
        !(i === 0 && current && item.videoId === current.videoId));
    }
  } catch (e) {
    console.log('[NowPlaying]', e);
  }
  return null;
}

// "!next" in chat: show the next song for showSeconds, then go
// back. Mods skip the cooldown.
async function showNextSong(isMod) {
  if (!current || previewing || noticeActive) return;
  if (!isMod && Date.now() - lastNextCmd < nowCooldown) return;
  lastNextCmd = Date.now();

  const next = await fetchNext();
  if (!next || !current || previewing || noticeActive) return;
  setPreview(next);

  if (visMode === 'popup') {
    // showFor hides it and puts the current song back
    showFor(showSeconds);
    return;
  }
  clearTimeout(nextTimer);
  nextTimer = setTimeout(() => {
    if (previewing && previewSong === next) {
      swap(() => endPreview(true));
    }
  }, showSeconds * 1000);
}

async function startPreview() {
  const next = await fetchNext();
  // Nothing queued: nothing to announce
  if (!next || !current || noticeActive) return;
  setPreview(next);
  // Stays up until the song changes (render takes over); this is
  // only a safety net in case the song never changes
  showFor(endLead + showSeconds);
}

// Put "PLAYING NEXT" and the next song on screen
function setPreview(next) {
  clearTimeout(nextTimer);
  previewing = true;
  previewSong = next;
  swap(() => {
    const np = el('np');
    if (np) np.classList.add('previewing');
    setText('label', nextLabelText);
    renderInfo(next);
    replayIntro();
  });
}

// Go back to the normal "now playing" state.
// restore = true puts the current song's info back.
function endPreview(restore) {
  if (!previewing) return;
  previewing = false;
  previewSong = null;
  const np = el('np');
  if (np) np.classList.remove('previewing');
  setText('label', labelText);
  if (restore && current) renderInfo(current);
}

/* ---------- Marquee for text that doesn't fit ---------- */

function scheduleMarquee() {
  setTimeout(updateMarquee, 60);
  if (document.fonts) document.fonts.ready.then(updateMarquee);
}

function updateMarquee() {
  fitLine('title');
  fitLine('artist');
  fitLine('next');
}

function fitLine(id) {
  const box = el(id);
  if (!box) return;
  box.classList.remove('scroll');
  if (marqueeMode === 'off') return;

  const overflow = box.scrollWidth - box.clientWidth;
  if (overflow <= 1) return;

  // Travel a bit past the end so the last letters clear the fade
  const dist = overflow + 16;
  const moveSeconds = dist / marqueeSpeed;
  box.style.setProperty('--dist', '-' + dist + 'px');
  // Movement is 70% of the cycle; the rest is the pause at each end
  box.style.setProperty('--dur', (moveSeconds / 0.7).toFixed(2) + 's');
  void box.offsetWidth; // restart the animation
  box.classList.add('scroll');
}

/* ---------- Progress ---------- */

function tick() {
  const progress = document.querySelector('.progress');
  const time = el('time');
  const fill = el('fill');
  const np = el('np');
  if (!progress || !time || !fill || !np) return;

  // Unknown duration: hide the bar and time, show everything else
  if (!current || !duration) {
    progress.setAttribute('style', 'display:none');
    time.textContent = '';
    return;
  }
  progress.removeAttribute('style');

  const now = (Date.now() - startedAt) / 1000;
  const elapsed = Math.min(now, duration);
  const left = Math.max(duration - elapsed, 0);
  const ratio = elapsed / duration;
  fill.style.width = ratio * 100 + '%';
  // Cassette reels: tape moves from the left reel to the right one
  np.style.setProperty('--p', ratio.toFixed(3));
  // Arcade: the "HP" bar changes color as the song runs out
  np.classList.toggle('mid', ratio > 0.5);
  np.classList.toggle('low', ratio > 0.8);

  const remaining = '-' + fmt(left);
  const progressText = fmt(elapsed) + ' / ' + fmt(duration);
  let text;
  if (timeFormat === 'elapsed') {
    text = progressText;
  } else if (timeFormat === 'both') {
    text = progressText + '   ' + remaining;
  } else {
    text = remaining;
  }

  checkPopups(elapsed, left);

  if (layoutName === 'vhs') {
    // Tape counter, like a VCR
    text = 'SP ' + fmtLong(elapsed);
  } else if (layoutName === 'terminal' &&
             !np.classList.contains('no-bar')) {
    text = asciiBar(ratio) + '  ' + text;
  }
  time.textContent = text;
}

// [########............] 40%
function asciiBar(ratio) {
  const size = 20;
  const full = Math.round(ratio * size);
  const pct = String(Math.round(ratio * 100)).padStart(3, ' ');
  return '[' + '#'.repeat(full) + '.'.repeat(size - full) + ']' +
    pct + '%';
}

// 0:01:40
function fmtLong(s) {
  s = Math.floor(s);
  const h = Math.floor(s / 3600);
  const m = String(Math.floor(s / 60) % 60).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return h + ':' + m + ':' + sec;
}

function fmt(s) {
  s = Math.floor(s);
  const m = Math.floor(s / 60);
  const sec = String(s % 60).padStart(2, '0');
  return m + ':' + sec;
}
