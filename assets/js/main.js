import { featured, horizontal, vertical } from './works.js';

/* ---------- i18n ---------- */
const I18N = {
  ru: {
    'nav.works': 'работы',
    'nav.contact': 'контакты',
    'aria.lang': 'язык',
    'aria.filter': 'формат работ',
    'aria.copy': 'скопировать',
    'aria.dockDialog': 'контакты',
    'aria.play': 'воспроизвести',
    'aria.pause': 'пауза',
    'aria.mute': 'выключить звук',
    'aria.unmute': 'включить звук',
    'aria.fullscreen': 'во весь экран',
    'aria.seek': 'перемотка',
    'hero.name': 'савитар',
    'hero.lead': 'монтаж и моушн-дизайн — от shorts, reels и tiktok до youtube и больших проектов',
    'hero.cta': 'обсудить проект',
    'hero.secondary': 'смотреть работы',
    'works.title': 'работы',
    'filter.all': 'все',
    'works.motion': 'моушн',
    'works.reels': 'рилсы',
    'contact.title': 'обсудим проект',
    'dock.status': 'открыт к проектам',
    'dock.contact': 'связаться',
    'dock.close': 'закрыть',
    'dock.desc': 'напишите в telegram или на почту — обсудим задачу, сроки и формат',
    'dock.telegram': 'написать в telegram',
    'dock.copy': 'копировать',
    'dock.copied': 'скопировано',
    'meta.desc': 'монтаж и моушн-дизайн — от shorts, reels и tiktok до youtube и больших проектов',
  },
  en: {
    'nav.works': 'work',
    'nav.contact': 'contact',
    'aria.lang': 'language',
    'aria.filter': 'work format',
    'aria.copy': 'copy',
    'aria.dockDialog': 'contact',
    'aria.play': 'play',
    'aria.pause': 'pause',
    'aria.mute': 'mute',
    'aria.unmute': 'unmute',
    'aria.fullscreen': 'fullscreen',
    'aria.seek': 'seek',
    'hero.name': 'savitar',
    'hero.lead': 'editing and motion design — from shorts, reels and tiktok to youtube and long-form projects',
    'hero.cta': 'start a project',
    'hero.secondary': 'view work',
    'works.title': 'work',
    'filter.all': 'all',
    'works.motion': 'motion',
    'works.reels': 'reels',
    'contact.title': "let's talk",
    'dock.status': 'open for projects',
    'dock.contact': 'contact',
    'dock.close': 'close',
    'dock.desc': "message me on telegram or email — we'll talk scope, timing and format",
    'dock.telegram': 'message on telegram',
    'dock.copy': 'copy',
    'dock.copied': 'copied',
    'meta.desc': 'editing and motion design — from shorts, reels and tiktok to youtube and long-form projects',
  },
};

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const saveData = Boolean(navigator.connection && navigator.connection.saveData);

let currentLang = detectInitialLang();

function detectInitialLang() {
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'ru' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return (navigator.language || 'ru').toLowerCase().startsWith('ru') ? 'ru' : 'en';
}

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.ru[key] || key;
}

/* ---------- Icons (lucide inline svg, stroke 1.5) ---------- */
const ICONS = {
  play: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
  pause: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
  volumeOn: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
  volumeOff: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>',
  fullscreen: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>',
  minimize: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>',
};

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/* ---------- Player Manager (smart audio) ---------- */
const players = new Set();

function pauseOthers(activePlayer) {
  for (const p of players) {
    if (p === activePlayer) continue;
    p.yieldToOther();
  }
}

function pauseAllPlayers() {
  for (const p of players) {
    p.pauseForVisibility();
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseAllPlayers();
});

const playerVisibilityObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      const p = entry.target._playerController;
      if (!p) continue;
      p.onVisibilityChange(entry.intersectionRatio);
    }
  },
  { threshold: [0, 0.15, 0.35] }
);

function createWorkCard(item, variant = 'h') {
  const isFeatured = variant === 'featured';
  const isVertical = variant === 'v';

  const article = document.createElement('article');
  article.className = `work work--${variant}`;
  if (!isFeatured) {
    article.setAttribute('data-reveal', '');
  }

  const player = document.createElement('div');
  player.className = 'player is-idle';
  player.setAttribute('tabindex', '0');
  player.setAttribute('data-cursor', 'play');
  player.setAttribute('aria-label', item.title);

  const video = document.createElement('video');
  video.className = 'player__video';
  video.setAttribute('playsinline', '');
  video.setAttribute('preload', isFeatured ? 'metadata' : 'none');
  video.src = item.src;

  const poster = document.createElement('img');
  poster.className = 'player__poster';
  poster.src = item.poster;
  poster.alt = '';
  if (isFeatured) {
    poster.setAttribute('fetchpriority', 'high');
  } else {
    poster.loading = 'lazy';
  }

  const bigPlay = document.createElement('button');
  bigPlay.type = 'button';
  bigPlay.className = 'player__bigplay';
  bigPlay.setAttribute('aria-label', t('aria.play'));
  bigPlay.innerHTML = ICONS.play;

  const spinner = document.createElement('div');
  spinner.className = 'player__spinner';
  spinner.hidden = true;

  const controls = document.createElement('div');
  controls.className = 'player__controls';

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'ctrl-btn ctrl-play';
  playBtn.setAttribute('aria-label', t('aria.play'));
  playBtn.innerHTML = ICONS.play;

  const timeEl = document.createElement('span');
  timeEl.className = 'player__time';
  timeEl.textContent = '0:00 / 0:00';

  const progress = document.createElement('div');
  progress.className = 'player__progress';
  progress.setAttribute('role', 'slider');
  progress.setAttribute('aria-label', t('aria.seek'));
  progress.setAttribute('aria-valuemin', '0');
  progress.setAttribute('aria-valuemax', '100');
  progress.setAttribute('aria-valuenow', '0');
  progress.innerHTML =
    '<div class="player__track"><div class="player__buffer"></div><div class="player__fill"></div><div class="player__thumb"></div></div>';

  const bufferEl = progress.querySelector('.player__buffer');
  const fillEl = progress.querySelector('.player__fill');
  const thumbEl = progress.querySelector('.player__thumb');

  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.className = 'ctrl-btn ctrl-mute';
  muteBtn.setAttribute('aria-label', t('aria.mute'));
  muteBtn.innerHTML = ICONS.volumeOn;

  const fsBtn = document.createElement('button');
  fsBtn.type = 'button';
  fsBtn.className = 'ctrl-btn ctrl-fs';
  fsBtn.setAttribute('aria-label', t('aria.fullscreen'));
  fsBtn.innerHTML = ICONS.fullscreen;

  controls.append(playBtn, timeEl, progress, muteBtn, fsBtn);
  player.append(video, poster, bigPlay, spinner, controls);
  article.append(player);

  // State machine
  let state = 'idle'; // idle | preview | playing | paused
  let hoverTimer = null;
  let hideControlsTimer = null;
  let isVisible = false;
  let featuredAutoplayBlocked = false;
  let isScrubbing = false;

  function setState(next) {
    state = next;
    player.classList.remove('is-idle', 'is-preview', 'is-playing', 'is-paused');
    player.classList.add(`is-${next}`);
    updatePlayIcon();
    updateCursorHint();
  }

  function updatePlayIcon() {
    const isPlayingSound = state === 'playing';
    playBtn.innerHTML = isPlayingSound ? ICONS.pause : ICONS.play;
    playBtn.setAttribute('aria-label', isPlayingSound ? t('aria.pause') : t('aria.play'));
    bigPlay.setAttribute('aria-label', t('aria.play'));
  }

  function updateMuteIcon() {
    const muted = video.muted;
    muteBtn.innerHTML = muted ? ICONS.volumeOff : ICONS.volumeOn;
    muteBtn.setAttribute('aria-label', muted ? t('aria.unmute') : t('aria.mute'));
  }

  function updateCursorHint() {
    if (state === 'playing') {
      player.setAttribute('data-cursor', 'pause');
    } else {
      player.setAttribute('data-cursor', 'play');
    }
    if (cursorElState.hoverPlayer === player) {
      refreshCursorMode();
    }
  }

  function updateProgress() {
    const dur = video.duration || 0;
    const cur = video.currentTime || 0;
    const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
    fillEl.style.width = `${pct}%`;
    thumbEl.style.left = `${pct}%`;
    progress.setAttribute('aria-valuenow', String(Math.round(pct)));
    if (!isVertical) {
      timeEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
    }
  }

  function updateBuffer() {
    const dur = video.duration || 0;
    if (!dur || !video.buffered.length) {
      bufferEl.style.width = '0%';
      return;
    }
    const end = video.buffered.end(video.buffered.length - 1);
    bufferEl.style.width = `${Math.min(100, (end / dur) * 100)}%`;
  }

  function revealControlsTemporarily() {
    player.classList.add('show-controls');
    clearTimeout(hideControlsTimer);
    if (state === 'playing' && !isScrubbing) {
      hideControlsTimer = setTimeout(() => {
        player.classList.remove('show-controls');
      }, 2000);
    }
  }

  function safePlay() {
    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Autoplay or abort ignored gracefully
      });
    }
  }

  function startSoundPlayback(fromStart = false) {
    clearTimeout(hoverTimer);
    featuredAutoplayBlocked = true;
    pauseOthers(controller);
    if (fromStart) {
      try {
        video.currentTime = 0;
      } catch {
        // ignore if metadata not yet loaded
      }
    }
    video.muted = false;
    video.loop = false;
    updateMuteIcon();
    setState('playing');
    revealControlsTemporarily();
    safePlay();
  }

  function pauseSoundPlayback() {
    video.pause();
    clearTimeout(hideControlsTimer);
    player.classList.add('show-controls');
    setState('paused');
  }

  function stopToIdle() {
    clearTimeout(hoverTimer);
    clearTimeout(hideControlsTimer);
    video.pause();
    video.loop = false;
    try {
      video.currentTime = 0;
    } catch {
      // ignore
    }
    player.classList.remove('show-controls');
    spinner.hidden = true;
    setState('idle');
    updateProgress();
  }

  function startPreview() {
    if (reduceMotion || saveData) return;
    if (state !== 'idle') return;
    video.muted = true;
    video.loop = true;
    try {
      video.currentTime = 0;
    } catch {
      // ignore
    }
    updateMuteIcon();
    setState('preview');
    safePlay();
  }

  function togglePlay() {
    if (state === 'idle' || state === 'preview') {
      startSoundPlayback(true);
    } else if (state === 'playing') {
      pauseSoundPlayback();
    } else if (state === 'paused') {
      startSoundPlayback(false);
    }
  }

  function toggleMute() {
    video.muted = !video.muted;
    updateMuteIcon();
    revealControlsTemporarily();
  }

  function toggleFullscreen() {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl === player) {
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      return;
    }
    if (player.requestFullscreen) {
      player.requestFullscreen().catch(() => {
        if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      });
    } else if (video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    }
  }

  const controller = {
    yieldToOther() {
      if (state === 'playing') {
        pauseSoundPlayback();
      } else if (state === 'preview') {
        stopToIdle();
      }
    },
    pauseForVisibility() {
      if (state === 'playing') {
        pauseSoundPlayback();
      } else if (state === 'preview') {
        stopToIdle();
      }
    },
    onVisibilityChange(ratio) {
      const nowVisible = ratio >= 0.15;
      isVisible = nowVisible;

      if (!nowVisible) {
        if (state === 'playing') pauseSoundPlayback();
        else if (state === 'preview') stopToIdle();
        return;
      }

      if (isFeatured && !featuredAutoplayBlocked && state === 'idle' && !reduceMotion && !saveData) {
        startPreview();
      }
    },
    refreshLabels() {
      updatePlayIcon();
      updateMuteIcon();
      fsBtn.setAttribute('aria-label', t('aria.fullscreen'));
      progress.setAttribute('aria-label', t('aria.seek'));
    },
  };

  players.add(controller);
  player._playerController = controller;
  playerVisibilityObserver.observe(player);

  // Events
  video.addEventListener('loadedmetadata', updateProgress);
  video.addEventListener('timeupdate', () => {
    if (!isScrubbing) updateProgress();
  });
  video.addEventListener('progress', updateBuffer);
  video.addEventListener('waiting', () => {
    if (state === 'playing') spinner.hidden = false;
  });
  video.addEventListener('playing', () => {
    spinner.hidden = true;
  });
  video.addEventListener('canplay', () => {
    spinner.hidden = true;
  });
  video.addEventListener('ended', () => {
    if (state === 'playing') {
      featuredAutoplayBlocked = true;
      stopToIdle();
    }
  });

  // Hover preview + spotlight
  if (finePointer) {
    article.addEventListener('pointermove', (e) => {
      const rect = article.getBoundingClientRect();
      article.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      article.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });

    player.addEventListener('pointerenter', () => {
      if (state === 'idle' && !reduceMotion && !saveData) {
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(() => {
          if (state === 'idle' && isVisible) startPreview();
        }, 120);
      } else if (state === 'playing') {
        revealControlsTemporarily();
      }
    });

    player.addEventListener('pointermove', () => {
      if (state === 'playing') revealControlsTemporarily();
    });

    player.addEventListener('pointerleave', () => {
      clearTimeout(hoverTimer);
      if (state === 'preview' && !isFeatured) {
        stopToIdle();
      } else if (state === 'playing') {
        clearTimeout(hideControlsTimer);
        player.classList.remove('show-controls');
      }
    });
  }

  // Click / tap
  player.addEventListener('click', (e) => {
    if (e.target.closest('.player__controls')) return;
    togglePlay();
  });

  bigPlay.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePlay();
  });

  playBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePlay();
  });

  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMute();
  });

  fsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFullscreen();
  });

  // Scrubbing
  function seekByClientX(clientX) {
    const rect = progress.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const dur = video.duration || 0;
    if (dur > 0) {
      video.currentTime = ratio * dur;
      updateProgress();
    }
  }

  progress.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    isScrubbing = true;
    progress.classList.add('is-scrubbing');
    progress.setPointerCapture(e.pointerId);
    seekByClientX(e.clientX);
    revealControlsTemporarily();
  });

  progress.addEventListener('pointermove', (e) => {
    if (!isScrubbing) return;
    e.stopPropagation();
    seekByClientX(e.clientX);
  });

  function endScrub(e) {
    if (!isScrubbing) return;
    e.stopPropagation();
    isScrubbing = false;
    progress.classList.remove('is-scrubbing');
    if (progress.hasPointerCapture(e.pointerId)) {
      progress.releasePointerCapture(e.pointerId);
    }
    revealControlsTemporarily();
  }

  progress.addEventListener('pointerup', endScrub);
  progress.addEventListener('pointercancel', endScrub);

  // Keyboard shortcuts
  player.addEventListener('keydown', (e) => {
    if (e.target.closest('button') && (e.key === 'Enter' || e.key === ' ')) return;
    const key = e.key.toLowerCase();
    if (e.key === ' ' || e.key === 'Enter' || key === 'k') {
      e.preventDefault();
      togglePlay();
    } else if (key === 'm') {
      e.preventDefault();
      toggleMute();
    } else if (key === 'f') {
      e.preventDefault();
      toggleFullscreen();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      video.currentTime = Math.max(0, (video.currentTime || 0) - 5);
      updateProgress();
      revealControlsTemporarily();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const dur = video.duration || 0;
      video.currentTime = Math.min(dur || (video.currentTime || 0) + 5, (video.currentTime || 0) + 5);
      updateProgress();
      revealControlsTemporarily();
    }
  });

  return article;
}

/* ---------- Custom Jelly Cursor ---------- */
const cursorElState = {
  hoverPlayer: null,
  hoverLink: false,
  inControls: false,
};

const cursorDot = document.getElementById('cursor-dot');
const cursorRing = document.getElementById('cursor-ring');
const cursorLabel = document.getElementById('cursor-label');

const CURSOR_PLAY =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>';
const CURSOR_PAUSE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="3.6" height="14" rx="1.2"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.2"/></svg>';

function refreshCursorMode() {
  const html = document.documentElement;
  html.classList.remove('cursor-mode-link', 'cursor-mode-play', 'cursor-mode-pause');

  if (cursorElState.hoverPlayer && !cursorElState.inControls) {
    const mode = cursorElState.hoverPlayer.getAttribute('data-cursor') || 'play';
    const icon = mode === 'pause' ? 'pause' : 'play';
    html.classList.add(icon === 'pause' ? 'cursor-mode-pause' : 'cursor-mode-play');
    if (cursorLabel.dataset.icon !== icon) {
      cursorLabel.innerHTML = icon === 'pause' ? CURSOR_PAUSE : CURSOR_PLAY;
      cursorLabel.dataset.icon = icon;
    }
  } else if (cursorElState.hoverLink || cursorElState.inControls) {
    html.classList.add('cursor-mode-link');
  }
}

function initCursor() {
  if (!finePointer || reduceMotion) return;
  const html = document.documentElement;
  html.classList.add('has-cursor');

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;
  let stretch = 1;
  let angle = 0;
  let lastTs = performance.now();
  let active = false;

  function show() {
    if (!active) {
      active = true;
      rx = mx;
      ry = my;
      html.classList.add('cursor-active');
    }
  }

  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    mx = e.clientX;
    my = e.clientY;
    cursorDot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    show();
  }, { passive: true });

  document.addEventListener('pointerover', (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;
    cursorElState.inControls = Boolean(target.closest('.player__controls'));
    cursorElState.hoverPlayer = target.closest('.player');
    cursorElState.hoverLink = Boolean(target.closest('a, button, [data-cursor="link"]'));
    refreshCursorMode();
  }, { passive: true });

  document.addEventListener('pointerdown', () => html.classList.add('cursor-down'), { passive: true });
  document.addEventListener('pointerup', () => html.classList.remove('cursor-down'), { passive: true });

  document.addEventListener('mouseleave', () => {
    active = false;
    html.classList.remove('cursor-active');
  });

  window.addEventListener('blur', () => {
    active = false;
    html.classList.remove('cursor-active', 'cursor-down');
  });

  function tick(ts) {
    const dt = Math.min(64, Math.max(1, ts - lastTs));
    lastTs = ts;

    const k = 1 - Math.pow(1 - 0.18, dt / 16.67);
    const dx = mx - rx;
    const dy = my - ry;
    rx += dx * k;
    ry += dy * k;

    const speed = Math.hypot(dx, dy);
    const targetStretch = Math.min(1 + speed * 0.004, 1.25);
    stretch += (targetStretch - stretch) * Math.min(1, k * 1.4);

    if (speed > 0.3) {
      angle = Math.atan2(dy, dx);
    }

    const invStretch = 1 / stretch;
    cursorRing.style.transform = `translate3d(${rx}px, ${ry}px, 0) rotate(${angle}rad) scale(${stretch}, ${invStretch})`;
    cursorLabel.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

/* ---------- Segmented Controls (sliding glass pill) ---------- */
function movePill(group) {
  const pill = group.querySelector('.segmented__pill');
  const activeBtn = group.querySelector('.segmented__btn.is-active');
  if (!pill || !activeBtn) return;
  pill.style.width = `${activeBtn.offsetWidth}px`;
  pill.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
  pill.classList.add('is-ready');
}

function initSegmentedControls() {
  const groups = document.querySelectorAll('.segmented');
  groups.forEach((g) => {
    movePill(g);
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => movePill(g));
      ro.observe(g);
      g.querySelectorAll('.segmented__btn').forEach((btn) => ro.observe(btn));
    }
  });
  window.addEventListener('resize', () => {
    groups.forEach((g) => movePill(g));
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => groups.forEach((g) => movePill(g)));
  }
}

/* ---------- Apply Language ---------- */
function applyLanguage(lang, animate = false) {
  currentLang = lang === 'en' ? 'en' : 'ru';
  try {
    localStorage.setItem('lang', currentLang);
  } catch {
    // ignore
  }

  const updateDom = () => {
    document.documentElement.lang = currentLang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key === 'dock.contact' && dockIsOpen) {
        el.textContent = t('dock.close');
      } else if (key === 'dock.copy' && copyResetTimer) {
        el.textContent = t('dock.copied');
      } else {
        el.textContent = t(key);
      }
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t('meta.desc'));

    document.querySelectorAll('.lang-switch .segmented__btn').forEach((btn) => {
      const isActive = btn.getAttribute('data-lang') === currentLang;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    for (const p of players) p.refreshLabels();
    refreshCursorMode();

    document.querySelectorAll('.segmented').forEach((g) => movePill(g));
  };

  if (!animate || reduceMotion) {
    updateDom();
    return;
  }

  document.documentElement.classList.add('is-switching-lang');
  setTimeout(() => {
    updateDom();
    requestAnimationFrame(() => {
      document.documentElement.classList.remove('is-switching-lang');
    });
  }, 160);
}

/* ---------- Render Works ---------- */
const featuredSlot = document.getElementById('featured-slot');
const horizontalGrid = document.getElementById('horizontal-grid');
const verticalGrid = document.getElementById('vertical-grid');

featuredSlot.append(createWorkCard(featured, 'featured'));
horizontal.forEach((item) => horizontalGrid.append(createWorkCard(item, 'h')));
vertical.forEach((item) => verticalGrid.append(createWorkCard(item, 'v')));

/* ---------- Header scroll state ---------- */
const header = document.getElementById('site-header');
function onScrollHeader() {
  header.classList.toggle('is-scrolled', window.scrollY > 8);
}
window.addEventListener('scroll', onScrollHeader, { passive: true });
onScrollHeader();

/* ---------- Reveal animations ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    let idx = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      const delay = Math.min(idx * 70, 420);
      el.style.setProperty('--d', `${delay}ms`);
      el.classList.add('is-in');
      revealObserver.unobserve(el);
      idx += 1;
    }
  },
  { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
);

function observeReveals(scope = document) {
  scope.querySelectorAll('[data-reveal]').forEach((el) => {
    if (reduceMotion) {
      el.classList.add('is-in');
    } else if (!el.classList.contains('is-in')) {
      revealObserver.observe(el);
    }
  });
}

function playHeroEntrance() {
  const steps = Array.from(document.querySelectorAll('[data-hero-step]'));
  if (reduceMotion) {
    steps.forEach((el) => el.classList.add('is-in'));
    return;
  }
  steps.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('is-in');
    }, 60 + i * 60);
  });
}

/* ---------- Filter ---------- */
let currentFilter = 'all';
const groupH = document.querySelector('[data-group="h"]');
const groupV = document.querySelector('[data-group="v"]');

function setFilter(next) {
  if (next === currentFilter) return;
  currentFilter = next;

  document.querySelectorAll('.filter-switch .segmented__btn').forEach((btn) => {
    const isActive = btn.getAttribute('data-filter') === next;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
  movePill(document.querySelector('.filter-switch'));

  const pairs = [
    { el: groupH, show: next === 'all' || next === 'h' },
    { el: groupV, show: next === 'all' || next === 'v' },
  ];

  // Leave phase
  const toHide = pairs.filter((p) => !p.show && !p.el.hidden);
  toHide.forEach(({ el }) => el.classList.add('is-leaving'));

  const finish = () => {
    toHide.forEach(({ el }) => {
      el.hidden = true;
      el.classList.remove('is-leaving');
    });

    groupV.classList.toggle('is-first-visible', next === 'v');

    pairs.filter((p) => p.show).forEach(({ el }) => {
      if (el.hidden) {
        el.hidden = false;
        el.querySelectorAll('[data-reveal]').forEach((item) => {
          item.classList.remove('is-in');
        });
        requestAnimationFrame(() => {
          observeReveals(el);
        });
      }
    });
  };

  if (toHide.length && !reduceMotion) {
    setTimeout(finish, 220);
  } else {
    finish();
  }
}

document.querySelectorAll('.filter-switch .segmented__btn').forEach((btn) => {
  btn.addEventListener('click', () => setFilter(btn.getAttribute('data-filter')));
});

document.querySelectorAll('.lang-switch .segmented__btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const lang = btn.getAttribute('data-lang');
    if (lang !== currentLang) applyLanguage(lang, true);
  });
});

/* ---------- Sticky Contact Dock ---------- */
const dock = document.getElementById('contact-dock');
const dockPanel = document.getElementById('dock-panel');
const dockToggle = document.getElementById('dock-toggle');
const dockToggleLabel = dockToggle.querySelector('.dock__toggle-label');
const dockTgBtn = document.getElementById('dock-tg-btn');
const dockCopyBtn = document.getElementById('dock-copy-btn');
const dockCopyLabel = dockCopyBtn.querySelector('.dock__copy-label');
const headerContactBtn = document.getElementById('header-contact-btn');
const contactSection = document.getElementById('contact');

let dockIsOpen = false;
let copyResetTimer = null;
let hideForContactSection = false;
let hideForFullscreen = false;

function updateDockVisibility() {
  dock.classList.toggle('is-hidden', hideForContactSection || hideForFullscreen);
}

function setDockOpen(open, moveFocus = true) {
  dockIsOpen = open;
  dock.classList.toggle('is-open', open);
  dockToggle.setAttribute('aria-expanded', String(open));
  dockPanel.setAttribute('aria-hidden', String(!open));
  dockToggleLabel.textContent = open ? t('dock.close') : t('dock.contact');

  if (moveFocus) {
    if (open) {
      setTimeout(() => dockTgBtn.focus(), 80);
    } else {
      dockToggle.focus();
    }
  }
}

dockToggle.addEventListener('click', () => setDockOpen(!dockIsOpen));

headerContactBtn.addEventListener('click', () => {
  hideForContactSection = false;
  updateDockVisibility();
  setDockOpen(true);
});

document.addEventListener('click', (e) => {
  if (!dockIsOpen) return;
  if (e.target.closest('#contact-dock') || e.target.closest('#header-contact-btn')) return;
  setDockOpen(false, false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && dockIsOpen) {
    setDockOpen(false);
  }
});

// Copy email
function copyEmail() {
  const email = 'contact@saintsavitar.ru';
  const onSuccess = () => {
    dockCopyBtn.classList.add('is-copied');
    dockCopyLabel.textContent = t('dock.copied');
    clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => {
      dockCopyBtn.classList.remove('is-copied');
      dockCopyLabel.textContent = t('dock.copy');
      copyResetTimer = null;
    }, 1600);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(email).then(onSuccess).catch(() => fallbackCopy(email, onSuccess));
  } else {
    fallbackCopy(email, onSuccess);
  }
}

function fallbackCopy(text, onSuccess) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    onSuccess();
  } catch {
    // ignore
  }
  document.body.removeChild(ta);
}

dockCopyBtn.addEventListener('click', copyEmail);

// Hide dock when final contact section is visible
if (contactSection) {
  const contactObserver = new IntersectionObserver(
    (entries) => {
      hideForContactSection = entries.some((e) => e.isIntersecting);
      if (hideForContactSection && dockIsOpen) {
        setDockOpen(false, false);
      }
      updateDockVisibility();
    },
    { threshold: 0.15 }
  );
  contactObserver.observe(contactSection);
}

// Hide dock during fullscreen video
function onFullscreenChange() {
  hideForFullscreen = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  updateDockVisibility();

  const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
  document.querySelectorAll('.ctrl-fs').forEach((btn) => {
    const inside = fsEl && btn.closest('.player') === fsEl;
    btn.innerHTML = inside ? ICONS.minimize : ICONS.fullscreen;
  });
}

document.addEventListener('fullscreenchange', onFullscreenChange);
document.addEventListener('webkitfullscreenchange', onFullscreenChange);

/* ---------- Init ---------- */
applyLanguage(currentLang, false);
initSegmentedControls();
initCursor();
observeReveals();
playHeroEntrance();

setTimeout(() => {
  dock.classList.add('is-visible');
}, reduceMotion ? 0 : 600);
