(() => {
  'use strict';

  /* ============================================================================
   * BETTER WORK v5.0.0 — Apple TV+ OLED Cinema & Dedicated Anime Extension
   * ============================================================================ */

  const KEYS = {
    MODE: 'bw_mode_v5',
    PREF_ANIME_AUDIO: 'bw_pref_anime_audio_v5',
    PREF_CINEMA_AUDIO: 'bw_pref_cinema_audio_v5',
    PREF_CAPTIONS: 'bw_pref_captions_v5',
    WL_CINEMA: 'bw_wl_cinema_v5',
    WL_ANIME: 'bw_wl_anime_v5',
    HIST_CINEMA: 'bw_hist_cinema_v5',
    HIST_ANIME: 'bw_hist_anime_v5',
    WATCHED_EPS: 'bw_watched_eps_v5',
    RECENTS_CINEMA: 'bw_rec_cinema_v5',
    RECENTS_ANIME: 'bw_rec_anime_v5',
    TASTE_CINEMA: 'bw_taste_cinema_v5',
    TASTE_ANIME: 'bw_taste_anime_v5',
    SERVER_STATS: 'bw_srv_stats_v5'
  };

  const ANILIST_TO_MAL = {
    154587: 52991, 16498: 16498, 113415: 40748, 101922: 38000, 142838: 52299,
    151807: 52299, 21: 21, 11061: 11061, 1535: 1535, 21459: 31964, 21087: 30276,
    153288: 52588, 178768: 58992, 171018: 57334, 185660: 60528, 145064: 51009,
    131573: 48561, 163270: 56389, 166610: 54857, 20583: 20583, 20954: 28851,
    21519: 32281, 9253: 9253, 124080: 44511, 114446: 41467, 1735: 1735,
    11757: 11757, 5114: 5114, 1575: 1575, 101348: 37521, 20605: 22319,
    21507: 32182, 140960: 50265, 150672: 52034, 98659: 35507, 97940: 34572,
    151801: 52211, 137822: 49596, 101280: 37430, 108511: 39551, 156822: 53580,
    20: 20, 269: 269, 19: 19, 235: 235, 813: 813
  };

  const CINEMA_GENRES = ['All', 'Action', 'Sci-Fi', 'Thriller', 'Crime', 'Drama', 'Comedy', 'Horror', 'Mystery', 'Fantasy', 'Animation'];
  const ANIME_GENRES = ['All', 'Action', 'Fantasy', 'Adventure', 'Sci-Fi', 'Mystery', 'Psychological', 'Comedy', 'Romance', 'Drama', 'Supernatural'];

  const FALLBACK_POSTER =
    'data:image/svg+xml,' +
    encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450"><rect width="300" height="450" fill="#121218"/></svg>');

  const ICONS = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.14v14l11-7-11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><path d="M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66l.1-.16L13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15L11 21z"/></svg>',
    server: '<svg viewBox="0 0 24 24"><path d="M4 5h16v4H4V5zm0 5h16v4H4v-4zm0 5h16v4H4v-4z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24"><path d="M17.65 6.35A7.96 7.96 0 0 0 12 4a8 8 0 1 0 7.75 10h-2.09A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
    fullscreen: '<svg viewBox="0 0 24 24"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>'
  };

  /* ============================== STATE ==================================== */

  const state = {
    mode: loadJson(KEYS.MODE, 'cinema') === 'anime' ? 'anime' : 'cinema',
    prefAnimeAudio: loadJson(KEYS.PREF_ANIME_AUDIO, 'sub') === 'dub' ? 'dub' : 'sub',
    prefCinemaAudio: loadJson(KEYS.PREF_CINEMA_AUDIO, 'English') || 'English',
    prefCaptions: loadJson(KEYS.PREF_CAPTIONS, true) !== false,
    route: window.location.hash || '#/home',
    lastOriginTabRoute: '#/home',
    heroIndex: 0,
    heroTimer: null,
    selectedGenre: 'All',
    genreItems: [],
    genreLoading: false,

    catalogLoaded: { cinema: false, anime: false },
    cinema: { hero: [], top10: [], latest: [], classics: [], movies: [], series: [], action: [], scifi: [], thriller: [] },
    anime: { hero: [], top10: [], airing: [], popular: [], classics: [], movies: [], action: [], fantasy: [], romance: [] },

    itemCache: new Map(),
    detailCache: new Map(),
    downloads: [],
    downloadsSig: '',

    watchlistCinema: loadJson(KEYS.WL_CINEMA, []),
    watchlistAnime: loadJson(KEYS.WL_ANIME, []),
    historyCinema: loadJson(KEYS.HIST_CINEMA, []),
    historyAnime: loadJson(KEYS.HIST_ANIME, []),
    watchedEps: loadJson(KEYS.WATCHED_EPS, {}),
    recentsCinema: loadJson(KEYS.RECENTS_CINEMA, []),
    recentsAnime: loadJson(KEYS.RECENTS_ANIME, []),
    tasteCinema: loadJson(KEYS.TASTE_CINEMA, {}),
    tasteAnime: loadJson(KEYS.TASTE_ANIME, {}),
    serverStats: loadJson(KEYS.SERVER_STATS, {}),

    watchlistTab: 'saved',

    search: {
      query: '',
      cinemaScope: 'all',
      animeScope: 'all',
      cinemaGenre: 'All',
      animeGenre: 'All',
      results: [],
      genreBrowseResults: [],
      loading: false,
      debounceTimer: null,
      seq: 0
    },

    detail: {
      type: null,
      id: null,
      item: null,
      loading: false,
      season: 1,
      epPage: 0,
      audio: 'sub'
    },

    watch: {
      type: null,
      id: null,
      item: null,
      season: 1,
      episode: 1,
      epPage: 0,
      audio: 'sub',
      servers: [],
      probeMap: {},
      activeServerIndex: 0,
      failedIds: new Set(),
      probing: false,
      frameLoaded: false,
      drawerOpen: false,
      hlsInstance: null,
      hlsLevels: [],
      activeLevel: -1,
      subtitles: [],
      activeSubIdx: -1,
      playbackSpeed: 1,
      hudTimer: null,
      hudVisible: true,
      sessionSeq: 0
    },

    downloadModal: {
      open: false,
      resolving: false,
      item: null,
      season: 1,
      episode: 1,
      audio: 'sub',
      cinemaTracks: [],
      animeResolved: null
    }
  };

  /* ============================== STORAGE & UTILS ========================== */

  function loadJson(key, fallback) {
    try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; } catch (_) { return fallback; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function stripHtml(text) {
    return String(text || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
  }

  function cacheKey(type, id) { return `${type}:${id}`; }

  function registerItem(item) {
    if (!item || !item.id || !item.type) return item;
    const key = cacheKey(item.type, item.id);
    const prev = state.itemCache.get(key) || {};
    const merged = {
      ...prev,
      ...item,
      malId: item.malId || prev.malId || (item.type === 'anime' ? (ANILIST_TO_MAL[Number(item.id)] || null) : null),
      poster: item.poster || prev.poster || '',
      backdrop: item.backdrop || prev.backdrop || item.poster || prev.poster || '',
      genres: (item.genres && item.genres.length) ? item.genres : (prev.genres || []),
      description: item.description || prev.description || '',
      streamingEpisodes: (item.streamingEpisodes && item.streamingEpisodes.length) ? item.streamingEpisodes : (prev.streamingEpisodes || [])
    };
    state.itemCache.set(key, merged);
    return merged;
  }

  function toast(msg) {
    if (window.DownByIt && window.DownByIt.showToast) window.DownByIt.showToast(msg);
  }

  async function apiFetchText(url, opts = {}) {
    if (window.DownByIt && window.DownByIt.fetch) {
      const res = await window.DownByIt.fetch(url, opts);
      if (!res || !res.ok) throw new Error(`HTTP ${res ? res.status : 0}`);
      return { text: res.text || '', finalUrl: res.finalUrl || url };
    }
    const r = await fetch(url, opts);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return { text: await r.text(), finalUrl: r.url || url };
  }

  async function apiFetchJson(url, opts = {}) {
    const { text } = await apiFetchText(url, opts);
    return JSON.parse(text || '{}');
  }

  function proxyUrl(targetUrl, referer) {
    return (window.DownByIt && window.DownByIt.proxyUrl) ? window.DownByIt.proxyUrl(targetUrl, referer || '') : targetUrl;
  }

  /* ===================== WATCHED EPISODES & TASTE ENGINE =================== */

  function epWatchedKey(type, id, season, ep) {
    return type === 'series' ? `series:${id}:${season}:${ep}` : `${type}:${id}:${ep}`;
  }
  function markEpisodeWatched(type, id, season, ep) {
    if (!id) return;
    state.watchedEps[epWatchedKey(type, id, season, ep)] = Date.now();
    saveJson(KEYS.WATCHED_EPS, state.watchedEps);
  }
  function isEpisodeWatched(type, id, season, ep) {
    return Boolean(state.watchedEps[epWatchedKey(type, id, season, ep)]);
  }

  function activeWatchlist() { return state.mode === 'anime' ? state.watchlistAnime : state.watchlistCinema; }
  function activeHistory() { return state.mode === 'anime' ? state.historyAnime : state.historyCinema; }
  function activeRecents() { return state.mode === 'anime' ? state.recentsAnime : state.recentsCinema; }

  function recordTaste(item, weight = 1) {
    if (!item) return;
    const isAni = item.type === 'anime';
    const bag = isAni ? state.tasteAnime : state.tasteCinema;
    (item.genres || []).forEach(g => {
      const k = g.toLowerCase();
      bag[k] = (bag[k] || 0) + weight;
    });
    saveJson(isAni ? KEYS.TASTE_ANIME : KEYS.TASTE_CINEMA, bag);
  }

  function getForYouRecommendations(pool, excludeList = []) {
    const bag = state.mode === 'anime' ? state.tasteAnime : state.tasteCinema;
    const hist = activeHistory();
    const wl = activeWatchlist();
    const excludeIds = new Set([...excludeList.map(x => String(x.id)), ...hist.slice(0, 3).map(x => String(x.id))]);

    const seen = new Set();
    const scored = [];
    for (const it of pool) {
      if (!it || excludeIds.has(String(it.id)) || seen.has(String(it.id))) continue;
      seen.add(String(it.id));
      let sc = (parseFloat(it.rating) || 7.0) * 6;
      for (const g of it.genres || []) sc += (bag[g.toLowerCase()] || 0) * 5;
      if (wl.some(w => String(w.id) === String(it.id))) sc += 5;
      scored.push({ it, sc });
    }
    scored.sort((a, b) => b.sc - a.sc);
    return scored.slice(0, 18).map(x => x.it);
  }

  function getBecauseYouWatched(pool) {
    const hist = activeHistory();
    if (!hist.length) return null;
    const anchor = hist[0];
    const anchorItem = state.itemCache.get(cacheKey(anchor.type, anchor.id)) || anchor;
    const genres = new Set((anchorItem.genres || []).map(g => g.toLowerCase()));
    if (!genres.size) return null;

    const seen = new Set([String(anchor.id)]);
    const picks = [];
    for (const it of pool) {
      if (!it || seen.has(String(it.id))) continue;
      const overlap = (it.genres || []).filter(g => genres.has(g.toLowerCase())).length;
      if (overlap > 0) {
        seen.add(String(it.id));
        picks.push({ it, sc: overlap * 10 + (parseFloat(it.rating) || 6) });
      }
    }
    picks.sort((a, b) => b.sc - a.sc);
    return picks.length >= 3 ? { title: anchor.title, items: picks.slice(0, 16).map(x => x.it) } : null;
  }

  function isAnimeDownload(task) {
    const t = `${task.title || ''} ${task.fileName || ''}`.toLowerCase();
    return t.includes('[anime]') || /\bep\s*\d+\b/i.test(t) || /\((?:sub|dub)\)/i.test(t);
  }

  function getModeDownloads() {
    return (state.downloads || []).filter(d =>
      (state.mode === 'anime' ? isAnimeDownload(d) : !isAnimeDownload(d)) &&
      (d.status === 'COMPLETED' || d.status === 'DOWNLOADING' || d.status === 'PREPARING' || d.status === 'QUEUED')
    );
  }

  function syncDockAndNavState() {
    document.body.classList.toggle('mode-anime', state.mode === 'anime');
    if (window.DownByIt && window.DownByIt.setNavigation) {
      window.DownByIt.setNavigation([
        { id: 'home', label: state.mode === 'anime' ? 'Anime' : 'Cinema', icon: state.mode === 'anime' ? 'sparkles' : 'movies', kind: 'extension_view', route: '#/home' },
        { id: 'search', label: 'Search', icon: 'search', kind: 'extension_view', route: '#/search' },
        { id: 'watchlist', label: 'My List', icon: 'bookmark', kind: 'extension_view', route: '#/watchlist' },
        { id: 'files', label: 'Library', icon: 'files', kind: 'native_files' },
        { id: 'settings', label: 'Settings', icon: 'settings', kind: 'native_settings' }
      ]);
    }
    const isImmersive = state.route.startsWith('#/watch/') || state.route.startsWith('#/detail/');
    if (window.DownByIt && window.DownByIt.setDockVisible) {
      window.DownByIt.setDockVisible(!isImmersive && !state.downloadModal.open);
    }
    const canBack = Boolean(
      state.downloadModal.open ||
      state.watch.drawerOpen ||
      state.route.startsWith('#/watch/') ||
      state.route.startsWith('#/detail/') ||
      (state.route.startsWith('#/search') && (state.search.query.length > 0 || (state.mode === 'anime' ? state.search.animeGenre : state.search.cinemaGenre) !== 'All'))
    );
    if (window.DownByIt && window.DownByIt.updateNavState) {
      window.DownByIt.updateNavState(state.route, canBack);
    }
  }

  /* ===================== FUZZY SEARCH ====================================== */

  function normalizeText(str) {
    return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function levenshtein(a, b, maxDist = 2) {
    if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
    const lenA = a.length; const lenB = b.length;
    let prev = new Array(lenB + 1); let curr = new Array(lenB + 1);
    for (let j = 0; j <= lenB; j++) prev[j] = j;
    for (let i = 1; i <= lenA; i++) {
      curr[0] = i; let rowMin = i;
      for (let j = 1; j <= lenB; j++) {
        const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        curr[j] = val; if (val < rowMin) rowMin = val;
      }
      if (rowMin > maxDist) return maxDist + 1;
      const tmp = prev; prev = curr; curr = tmp;
    }
    return prev[lenB];
  }

  function scoreMatch(item, rawQuery) {
    const q = normalizeText(rawQuery);
    if (!q) return 0;
    const title = normalizeText(item.title);
    const alt = normalizeText(item.altTitle || '');
    const genres = normalizeText((item.genres || []).join(' '));
    if (title === q || alt === q) return 1000;
    if (title.startsWith(q)) return 860 - Math.min(100, title.length - q.length);
    if (alt && alt.startsWith(q)) return 800;
    if (title.includes(q)) return 680;
    if (alt && alt.includes(q)) return 620;

    const qTokens = q.split(' ').filter(Boolean);
    const tTokens = `${title} ${alt}`.trim().split(' ').filter(Boolean);
    let tokenScore = 0; let matched = 0;
    for (const qt of qTokens) {
      let best = 0;
      for (const tt of tTokens) {
        if (tt === qt) { best = Math.max(best, 160); break; }
        if (tt.startsWith(qt)) best = Math.max(best, 130);
        else if (qt.length >= 3) {
          const d = levenshtein(qt, tt, qt.length >= 6 ? 2 : 1);
          if (d === 1) best = Math.max(best, 95); else if (d === 2) best = Math.max(best, 60);
        }
      }
      if (best === 0 && genres.includes(qt)) best = 45;
      if (best > 0) matched++;
      tokenScore += best;
    }
    if (matched === 0) return 0;
    return tokenScore + (matched === qTokens.length ? 140 : 0) + Math.round((parseFloat(item.rating) || 0) * 4);
  }

  /* ===================== SEPARATED STREAMING RESOLVERS ===================== */

  async function decryptMegaplayEnc(encStr) {
    const keyBytes = new Uint8Array(32);
    const rawKey = new TextEncoder().encode('i?LMTAx0Q6,:}50U');
    keyBytes.set(rawKey.subarray(0, Math.min(32, rawKey.length)));
    const ivBytes = new TextEncoder().encode("W0;27ToaUpl_P%'c");
    let b64 = String(encStr || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4 !== 0) b64 += '=';
    const bin = atob(b64);
    const encBytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) encBytes[i] = bin.charCodeAt(i);
    const cryptoKey = await window.crypto.subtle.importKey('raw', keyBytes, { name: 'AES-CBC' }, false, ['decrypt']);
    const plainBuf = await window.crypto.subtle.decrypt({ name: 'AES-CBC', iv: ivBytes }, cryptoKey, encBytes);
    return JSON.parse(new TextDecoder().decode(plainBuf));
  }

  // Strictly CINEMA direct HLS + multi-audio extractor (vidsrc.buzz)
  async function resolveDirectCinemaStreams(imdbId, type, season, episode) {
    const pageUrl = type === 'series'
      ? `https://vidsrc.buzz/embed/tv/${encodeURIComponent(imdbId)}/${season}/${episode}`
      : `https://vidsrc.buzz/embed/movie/${encodeURIComponent(imdbId)}`;
    try {
      const { text: html } = await apiFetchText(pageUrl, { headers: { Referer: 'https://www.2embed.cc/' } });
      const srvMatch = html.match(/"servers":(\[\{[\s\S]*?\}\])/);
      if (!srvMatch) return [];
      const servers = JSON.parse(srvMatch[1]);
      if (!Array.isArray(servers) || !servers.length) return [];
      const baseMatch = html.match(/<base[^>]+href=["']([^"']+)["']/i);
      const baseHref = baseMatch ? new URL(baseMatch[1], pageUrl).href : pageUrl;
      const apiBase = new URL('api.php', baseHref).href;

      const resolved = await Promise.all(servers.slice(0, 6).map(async (srv, idx) => {
        try {
          const pj = await apiFetchJson(`${apiBase}?a=play&ref=${encodeURIComponent(srv.ref)}`, {
            headers: { Referer: pageUrl, 'X-Requested-With': 'XMLHttpRequest' }
          });
          if (!pj || !pj.url) return null;
          const m3u8Url = new URL(pj.url, 'https://vidsrc.buzz/').href;
          const langName = (srv.lang && srv.lang.trim()) ? srv.lang.trim() : 'Original';
          return {
            id: `cinema_hls_${idx}_${srv.k || langName}`,
            name: `Direct HLS (${langName})`,
            tag: `${langName} · Direct`,
            tier: 1,
            kind: 'hls',
            lang: langName,
            referer: 'https://vidsrc.buzz/',
            url: m3u8Url
          };
        } catch (_) { return null; }
      }));

      const prefLang = (state.prefCinemaAudio || 'English').toLowerCase();
      return resolved.filter(Boolean).sort((a, b) => {
        const aP = a.lang.toLowerCase().includes(prefLang) ? 2 : (/eng|orig/i.test(a.lang) ? 1 : 0);
        const bP = b.lang.toLowerCase().includes(prefLang) ? 2 : (/eng|orig/i.test(b.lang) ? 1 : 0);
        return bP - aP;
      });
    } catch (_) { return []; }
  }

  // Strictly ANIME direct stream + SUB/DUB VTT caption resolver (megaplay.buzz / anikoto)
  async function resolveAnimeDirectAndCaptions(anilistId, explicitMalId, episode, audio) {
    const malId = explicitMalId || ANILIST_TO_MAL[Number(anilistId)] || anilistId;
    const cat = audio === 'dub' ? 'dub' : 'sub';

    // Helper to fetch VTT tracks from megaplay for a given category ('sub' or 'dub')
    const queryMegaplay = async (targetCat) => {
      try {
        const mpUrl = `https://megaplay.buzz/stream/mal/${encodeURIComponent(malId)}/${episode}/${targetCat}?autostart=true`;
        const { text: mpHtml } = await apiFetchText(mpUrl, { headers: { Referer: 'https://gogoanime.me.uk/' } });
        const didMatch = mpHtml.match(/data-id="([^"]+)"/);
        if (!didMatch) return { file: null, tracks: [] };
        const sources = await apiFetchJson(`https://megaplay.buzz/stream/getSources?id=${encodeURIComponent(didMatch[1])}`, {
          headers: { Referer: 'https://megaplay.buzz/', 'X-Requested-With': 'XMLHttpRequest' }
        });
        let dec = null;
        if (sources && sources.enc) dec = await decryptMegaplayEnc(sources.enc).catch(() => null);
        const tracks = Array.isArray(sources && sources.tracks)
          ? sources.tracks.filter(t => t && t.file && t.kind !== 'thumbnails').map(t => ({
              label: t.label || 'English',
              lang: String(t.label || 'en').toLowerCase().slice(0, 2),
              url: t.file,
              default: !!t.default || /english/i.test(t.label || '')
            }))
          : [];
        return { file: dec && dec.file ? dec.file : null, tracks };
      } catch (_) { return { file: null, tracks: [] }; }
    };

    const mainRes = await queryMegaplay(cat);
    let tracks = mainRes.tracks || [];
    // If DUB has no embedded caption tracks, automatically pull English captions from SUB track so Captions work for BOTH Sub and Dub!
    if (cat === 'dub' && tracks.length === 0) {
      const subFallback = await queryMegaplay('sub');
      tracks = subFallback.tracks || [];
    }

    const directStreams = mainRes.file ? [{
      id: `anikoto_direct_hls_${cat}`,
      name: `Anikoto Direct (${cat.toUpperCase()})`,
      tag: tracks.length ? `1080p · CC` : `1080p Direct`,
      tier: 1,
      kind: 'hls',
      lang: cat.toUpperCase(),
      referer: 'https://megaplay.buzz/',
      url: mainRes.file
    }] : [];

    return { streams: directStreams, subtitles: tracks };
  }

  async function fetchCinemaSubtitles(imdbId, type, season, episode) {
    if (!imdbId || !String(imdbId).startsWith('tt')) return [];
    try {
      const epUrl = type === 'series'
        ? `https://opensubtitles-v3.strem.io/subtitles/series/${encodeURIComponent(imdbId)}:${season}:${episode}.json`
        : `https://opensubtitles-v3.strem.io/subtitles/movie/${encodeURIComponent(imdbId)}.json`;
      const data = await apiFetchJson(epUrl);
      return (Array.isArray(data.subtitles) ? data.subtitles : [])
        .filter(s => s && s.url && /eng/i.test(s.lang || ''))
        .slice(0, 2)
        .map((s, i) => ({ label: `English${i > 0 ? ` ${i + 1}` : ''}`, lang: 'en', url: s.url, default: i === 0 }));
    } catch (_) { return []; }
  }

  // Strictly separated server lists: Anime uses ONLY dedicated anime servers; Cinema uses ONLY cinema servers!
  function buildDedicatedAnimeServers(anilistId, malId, episode, audio) {
    const resolvedMal = malId || ANILIST_TO_MAL[Number(anilistId)] || String(anilistId);
    const cat = audio === 'dub' ? 'dub' : 'sub';
    return [
      { id: 'anikoto_hd', name: 'Anikoto HD', tag: `Primary · ${cat.toUpperCase()}`, tier: 0, kind: 'iframe', url: `https://gogoanime.me.uk/newplayer.php?mal_id=${encodeURIComponent(resolvedMal)}&ep=${episode}&category=${cat}` },
      { id: 'hd2_gogo', name: 'HD 2 (Gogo)', tag: 'Fast CDN', tier: 1, kind: 'iframe', url: `https://gogoanime.me.uk/newplayer.php?mal_id=${encodeURIComponent(resolvedMal)}&ep=${episode}&category=${cat}&mirror=beta` },
      { id: 'megaplay_hd', name: 'Megaplay HD', tag: 'Anime Player', tier: 1, kind: 'iframe', url: `https://megaplay.buzz/stream/mal/${encodeURIComponent(resolvedMal)}/${episode}/${cat}?autostart=true` },
      { id: 'vidlink_anime', name: 'VidLink Anime', tag: 'Cloud', tier: 2, kind: 'iframe', url: `https://vidlink.pro/anime/${encodeURIComponent(anilistId)}/${episode}/${cat}` }
    ];
  }

  function buildDedicatedCinemaServers(imdbId, type, season, episode) {
    const idEnc = encodeURIComponent(String(imdbId));
    if (type === 'series') {
      return [
        { id: 'nontongo', name: 'NontonGo', tag: 'Direct HD', tier: 1, kind: 'iframe', url: `https://www.nontongo.win/embed/tv/${idEnc}/${season}/${episode}` },
        { id: 'vidy', name: 'Vidy Stream', tag: 'Primary', tier: 1, kind: 'iframe', url: `https://www.vidy.st/tv/${idEnc}/${season}/${episode}` },
        { id: 'autoembed', name: 'AutoEmbed Pro', tag: 'Multi', tier: 1, kind: 'iframe', url: `https://player.autoembed.co/embed/tv/${idEnc}/${season}/${episode}` },
        { id: 'filmu', name: 'Filmu Multi-Audio', tag: 'Hindi/Eng', tier: 2, kind: 'iframe', url: `https://embed.filmu.in/tv/${idEnc}/${season}/${episode}` },
        { id: 'vidsrc_pm', name: 'VidSrc PM', tag: 'Backup', tier: 2, kind: 'iframe', url: `https://vidsrc.pm/embed/tv/${idEnc}/${season}/${episode}` }
      ];
    }
    return [
      { id: 'nontongo', name: 'NontonGo', tag: 'Direct HD', tier: 1, kind: 'iframe', url: `https://www.nontongo.win/embed/movie/${idEnc}` },
      { id: 'vidy', name: 'Vidy Stream', tag: 'Primary', tier: 1, kind: 'iframe', url: `https://www.vidy.st/movie/${idEnc}` },
      { id: 'autoembed', name: 'AutoEmbed Pro', tag: 'Multi', tier: 1, kind: 'iframe', url: `https://player.autoembed.co/embed/movie/${idEnc}` },
      { id: 'filmu', name: 'Filmu Multi-Audio', tag: 'Hindi/Eng', tier: 2, kind: 'iframe', url: `https://embed.filmu.in/movie/${idEnc}` },
      { id: 'vidsrc_pm', name: 'VidSrc PM', tag: 'Backup', tier: 2, kind: 'iframe', url: `https://vidsrc.pm/embed/movie/${idEnc}` }
    ];
  }

  function scoreServer(server, probe, failedIds, isAnime, hasDubCaptionsNeed) {
    if (failedIds && failedIds.has(server.id)) return -9999;

    if (isAnime) {
      // On DUB when user wants captions, prefer Anikoto Direct (HLS + CC) if available; otherwise Anikoto HD is #1 Primary!
      if (hasDubCaptionsNeed && server.kind === 'hls') return 1800;
      if (server.id === 'anikoto_hd') return (probe && probe.reachable === false) ? 200 : 1700;
      if (server.kind === 'hls') return 1550;
      let sc = server.tier === 1 ? 500 : 300;
      if (probe && probe.reachable) sc += 300 + Math.max(0, 150 - Math.round((probe.latencyMs || 600) / 5));
      return sc;
    }

    // Cinema: prefer Direct HLS with Apple TV+ Skin (zero overlay ads!), followed by fast probed Cinema servers
    if (server.kind === 'hls') {
      const pref = (state.prefCinemaAudio || 'English').toLowerCase();
      return 1650 + (server.lang && server.lang.toLowerCase().includes(pref) ? 140 : (/eng|orig/i.test(server.lang || '') ? 80 : 0));
    }
    let sc = server.tier === 1 ? 180 : 90;
    const hist = state.serverStats[server.id];
    if (hist && ((hist.ok || 0) + (hist.fail || 0)) > 0) {
      sc += Math.round(((hist.ok || 0) / ((hist.ok || 0) + (hist.fail || 0))) * 120);
    }
    if (probe) {
      if (probe.reachable) sc += 440 + Math.max(0, 200 - Math.round((probe.latencyMs || 800) / 5));
      else sc -= 350;
    }
    return sc;
  }

  function recordServerOutcome(id, ok) {
    if (!id) return;
    const prev = state.serverStats[id] || { ok: 0, fail: 0 };
    if (ok) prev.ok = Math.min(50, (prev.ok || 0) + 1); else prev.fail = Math.min(50, (prev.fail || 0) + 1);
    state.serverStats[id] = prev;
    saveJson(KEYS.SERVER_STATS, state.serverStats);
  }

  /* ===================== CATALOG & DETAIL FETCHERS ========================= */

  function mapCinemeta(meta, type) {
    if (!meta || !meta.id) return null;
    const yr = String(meta.releaseInfo || meta.year || '').slice(0, 4);
    const rating = meta.imdbRating && meta.imdbRating !== 'N/A' ? String(meta.imdbRating) : '';
    return registerItem({
      id: String(meta.id),
      type: type === 'series' ? 'series' : 'movie',
      universe: 'cinema',
      title: meta.name || 'Untitled',
      poster: meta.poster || '',
      backdrop: meta.background || meta.poster || '',
      year: yr,
      rating,
      runtime: meta.runtime || '',
      genres: Array.isArray(meta.genres) ? meta.genres.slice(0, 4) : [],
      description: meta.description || ''
    });
  }

  function mapAniList(media) {
    if (!media || !media.id) return null;
    const t = media.title || {};
    const primary = t.english || t.romaji || t.native || 'Untitled Anime';
    const alt = t.romaji && t.romaji !== primary ? t.romaji : '';
    const score = media.averageScore ? (media.averageScore / 10).toFixed(1) : '';
    return registerItem({
      id: String(media.id),
      malId: media.idMal ? String(media.idMal) : (ANILIST_TO_MAL[Number(media.id)] ? String(ANILIST_TO_MAL[Number(media.id)]) : null),
      type: 'anime',
      universe: 'anime',
      title: primary,
      altTitle: alt,
      poster: (media.coverImage && (media.coverImage.extraLarge || media.coverImage.large)) || '',
      backdrop: media.bannerImage || (media.coverImage && (media.coverImage.extraLarge || media.coverImage.large)) || '',
      year: media.seasonYear ? String(media.seasonYear) : '',
      rating: score,
      episodes: media.episodes || (media.nextAiringEpisode ? media.nextAiringEpisode.episode - 1 : 0) || 24,
      format: media.format || 'TV',
      runtime: media.duration ? `${media.duration}m` : '',
      genres: Array.isArray(media.genres) ? media.genres.slice(0, 4) : [],
      description: stripHtml(media.description || ''),
      streamingEpisodes: Array.isArray(media.streamingEpisodes) ? media.streamingEpisodes : []
    });
  }

  const ANILIST_LIST_FIELDS = `
    id idMal
    title { english romaji }
    coverImage { extraLarge large }
    bannerImage
    averageScore seasonYear episodes format status duration genres
    nextAiringEpisode { episode }
    description(asHtml: false)
  `;

  async function queryAniList(query, variables = {}) {
    const data = await apiFetchJson('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query, variables })
    });
    return data && data.data ? data.data : {};
  }

  async function fetchGenreBatch(universe, genre) {
    if (universe === 'anime') {
      const q = `query($g: String) { Page(page: 1, perPage: 24) { media(type: ANIME, genre: $g, sort: POPULARITY_DESC, isAdult: false) { ${ANILIST_LIST_FIELDS} } } }`;
      const d = await queryAniList(q, { g: genre });
      return ((d.Page && d.Page.media) || []).map(mapAniList).filter(Boolean);
    }
    const gEnc = encodeURIComponent(genre);
    const [mRes, sRes] = await Promise.all([
      apiFetchJson(`https://v3-cinemeta.strem.io/catalog/movie/top/genre=${gEnc}.json`).catch(() => ({ metas: [] })),
      apiFetchJson(`https://v3-cinemeta.strem.io/catalog/series/top/genre=${gEnc}.json`).catch(() => ({ metas: [] }))
    ]);
    const ms = (mRes.metas || []).slice(0, 15).map(m => mapCinemeta(m, 'movie')).filter(Boolean);
    const ss = (sRes.metas || []).slice(0, 15).map(s => mapCinemeta(s, 'series')).filter(Boolean);
    const mixed = [];
    for (let i = 0; i < 15; i++) { if (ms[i]) mixed.push(ms[i]); if (ss[i]) mixed.push(ss[i]); }
    return mixed;
  }

  async function loadCinemaCatalog() {
    if (state.catalogLoaded.cinema) return;
    try {
      const [mTop, sTop, mClassic, sClassic, action, scifi, thriller] = await Promise.all([
        apiFetchJson('https://v3-cinemeta.strem.io/catalog/movie/top.json'),
        apiFetchJson('https://v3-cinemeta.strem.io/catalog/series/top.json'),
        apiFetchJson('https://v3-cinemeta.strem.io/catalog/movie/imdbRating.json').catch(() => ({ metas: [] })),
        apiFetchJson('https://v3-cinemeta.strem.io/catalog/series/imdbRating.json').catch(() => ({ metas: [] })),
        fetchGenreBatch('cinema', 'Action').catch(() => []),
        fetchGenreBatch('cinema', 'Sci-Fi').catch(() => []),
        fetchGenreBatch('cinema', 'Thriller').catch(() => [])
      ]);
      const movies = (mTop.metas || []).slice(0, 48).map(m => mapCinemeta(m, 'movie')).filter(Boolean);
      const series = (sTop.metas || []).slice(0, 48).map(s => mapCinemeta(s, 'series')).filter(Boolean);
      const classicM = (mClassic.metas || []).slice(0, 22).map(m => mapCinemeta(m, 'movie')).filter(Boolean);
      const classicS = (sClassic.metas || []).slice(0, 22).map(s => mapCinemeta(s, 'series')).filter(Boolean);

      const interleaved = [];
      const classicsMix = [];
      for (let i = 0; i < 14; i++) {
        if (movies[i]) interleaved.push(movies[i]);
        if (series[i]) interleaved.push(series[i]);
        if (classicM[i]) classicsMix.push(classicM[i]);
        if (classicS[i]) classicsMix.push(classicS[i]);
      }

      const latest = [...movies, ...series]
        .filter(x => Number(x.year) >= 2024)
        .sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0) || (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0))
        .slice(0, 20);

      state.cinema = {
        hero: interleaved.filter(x => x.backdrop).slice(0, 6),
        top10: interleaved.slice(0, 10),
        latest,
        classics: classicsMix.slice(0, 20),
        movies,
        series,
        action: action.slice(0, 18),
        scifi: scifi.slice(0, 18),
        thriller: thriller.slice(0, 18)
      };
      state.catalogLoaded.cinema = true;
    } catch (_) {}
  }

  async function loadAnimeCatalog() {
    if (state.catalogLoaded.anime) return;
    try {
      const q = `query {
        trending: Page(page: 1, perPage: 16) { media(type: ANIME, sort: TRENDING_DESC, isAdult: false) { ${ANILIST_LIST_FIELDS} } }
        airing: Page(page: 1, perPage: 18) { media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC, isAdult: false) { ${ANILIST_LIST_FIELDS} } }
        popular: Page(page: 1, perPage: 18) { media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) { ${ANILIST_LIST_FIELDS} } }
        classics: Page(page: 1, perPage: 18) { media(type: ANIME, sort: FAVOURITES_DESC, isAdult: false) { ${ANILIST_LIST_FIELDS} } }
        movies: Page(page: 1, perPage: 16) { media(type: ANIME, format: MOVIE, sort: SCORE_DESC, isAdult: false) { ${ANILIST_LIST_FIELDS} } }
        action: Page(page: 1, perPage: 16) { media(type: ANIME, genre: "Action", sort: POPULARITY_DESC, isAdult: false) { ${ANILIST_LIST_FIELDS} } }
        fantasy: Page(page: 1, perPage: 16) { media(type: ANIME, genre: "Fantasy", sort: POPULARITY_DESC, isAdult: false) { ${ANILIST_LIST_FIELDS} } }
        romance: Page(page: 1, perPage: 16) { media(type: ANIME, genre: "Romance", sort: SCORE_DESC, isAdult: false) { ${ANILIST_LIST_FIELDS} } }
      }`;
      const d = await queryAniList(q);
      const trending = ((d.trending && d.trending.media) || []).map(mapAniList).filter(Boolean);
      state.anime = {
        hero: trending.filter(x => x.backdrop).slice(0, 6),
        top10: trending.slice(0, 10),
        airing: ((d.airing && d.airing.media) || []).map(mapAniList).filter(Boolean),
        popular: ((d.popular && d.popular.media) || []).map(mapAniList).filter(Boolean),
        classics: ((d.classics && d.classics.media) || []).map(mapAniList).filter(Boolean),
        movies: ((d.movies && d.movies.media) || []).map(mapAniList).filter(Boolean),
        action: ((d.action && d.action.media) || []).map(mapAniList).filter(Boolean),
        fantasy: ((d.fantasy && d.fantasy.media) || []).map(mapAniList).filter(Boolean),
        romance: ((d.romance && d.romance.media) || []).map(mapAniList).filter(Boolean)
      };
      state.catalogLoaded.anime = true;
    } catch (_) {}
  }

  async function loadGenreItems(genre) {
    state.selectedGenre = genre;
    if (genre === 'All') { state.genreItems = []; state.genreLoading = false; render(); return; }
    state.genreLoading = true;
    render();
    state.genreItems = await fetchGenreBatch(state.mode, genre).catch(() => []);
    state.genreLoading = false;
    render();
  }

  async function fetchItemDetail(type, id) {
    const key = cacheKey(type, id);
    if (state.detailCache.has(key)) return state.detailCache.get(key);

    if (type === 'anime') {
      const q = `query($id: Int) {
        Media(id: $id, type: ANIME) {
          ${ANILIST_LIST_FIELDS}
          streamingEpisodes { title thumbnail }
          recommendations(page: 1, perPage: 14, sort: RATING_DESC) {
            nodes { mediaRecommendation { ${ANILIST_LIST_FIELDS} } }
          }
        }
      }`;
      const d = await queryAniList(q, { id: Number(id) });
      const mapped = mapAniList(d.Media);
      if (mapped) {
        mapped.related = ((d.Media && d.Media.recommendations && d.Media.recommendations.nodes) || [])
          .map(n => n && n.mediaRecommendation ? mapAniList(n.mediaRecommendation) : null)
          .filter(Boolean);
        state.detailCache.set(key, mapped);
        return mapped;
      }
      return state.itemCache.get(key) || null;
    }

    const res = await apiFetchJson(`https://v3-cinemeta.strem.io/meta/${type}/${encodeURIComponent(id)}.json`);
    const meta = res.meta || {};
    const mapped = mapCinemeta(meta, type) || state.itemCache.get(key);
    if (mapped) {
      if (type === 'series' && Array.isArray(meta.videos)) {
        const seasonsMap = {};
        for (const v of meta.videos) {
          const sn = Number(v.season); const ep = Number(v.episode);
          if (!sn || sn < 1 || !ep || ep < 1) continue;
          if (!seasonsMap[sn]) seasonsMap[sn] = [];
          seasonsMap[sn].push({
            season: sn, episode: ep,
            title: v.name || v.title || `Episode ${ep}`,
            overview: v.overview || '',
            thumb: v.thumbnail || mapped.backdrop || ''
          });
        }
        Object.keys(seasonsMap).forEach(sn => seasonsMap[sn].sort((a, b) => a.episode - b.episode));
        mapped.seasons = seasonsMap;
      }
      const myGenres = new Set((mapped.genres || []).map(g => g.toLowerCase()));
      const cinemaPool = [...state.cinema.movies, ...state.cinema.series, ...state.cinema.classics];
      const seenRel = new Set([String(mapped.id)]);
      mapped.related = cinemaPool
        .filter(x => { if (seenRel.has(String(x.id))) return false; seenRel.add(String(x.id)); return true; })
        .map(x => ({ x, sc: (x.genres || []).filter(g => myGenres.has(g.toLowerCase())).length * 10 + (parseFloat(x.rating) || 6) }))
        .sort((a, b) => b.sc - a.sc).slice(0, 14).map(r => r.x);

      state.detailCache.set(key, mapped);
    }
    return mapped;
  }

  /* ===================== WATCHLIST & HISTORY =============================== */

  function isInWatchlist(type, id) {
    return (type === 'anime' ? state.watchlistAnime : state.watchlistCinema).some(x => String(x.id) === String(id));
  }

  function toggleWatchlist(item) {
    if (!item || !item.id) return;
    const isAni = item.type === 'anime';
    const list = isAni ? state.watchlistAnime : state.watchlistCinema;
    const key = isAni ? KEYS.WL_ANIME : KEYS.WL_CINEMA;
    const idx = list.findIndex(x => String(x.id) === String(item.id));
    if (idx >= 0) { list.splice(idx, 1); toast('Removed from My List'); }
    else {
      list.unshift({
        id: String(item.id), malId: item.malId || null, type: item.type, title: item.title,
        poster: item.poster || '', backdrop: item.backdrop || item.poster || '',
        year: item.year || '', rating: item.rating || '', episodes: item.episodes || 0, genres: item.genres || []
      });
      recordTaste(item, 3);
      toast('Added to My List');
    }
    saveJson(key, list);
    render();
  }

  function recordHistory(item, season, episode, audio) {
    if (!item || !item.id) return;
    const isAni = item.type === 'anime';
    const key = isAni ? KEYS.HIST_ANIME : KEYS.HIST_CINEMA;
    const entry = {
      id: String(item.id), malId: item.malId || null, type: item.type, title: item.title,
      poster: item.poster || '', backdrop: item.backdrop || item.poster || '',
      year: item.year || '', rating: item.rating || '',
      season: Number(season) || 1, episode: Number(episode) || 1,
      audio: audio || (isAni ? state.prefAnimeAudio : state.prefCinemaAudio),
      updatedAt: Date.now()
    };
    const next = [entry, ...(isAni ? state.historyAnime : state.historyCinema).filter(x => String(x.id) !== entry.id)].slice(0, 40);
    if (isAni) state.historyAnime = next; else state.historyCinema = next;
    saveJson(key, next);
    markEpisodeWatched(item.type, item.id, season || 1, episode || 1);
    recordTaste(item, 4);
  }

  function removeHistoryEntry(type, id) {
    if (type === 'anime') {
      state.historyAnime = state.historyAnime.filter(x => String(x.id) !== String(id));
      saveJson(KEYS.HIST_ANIME, state.historyAnime);
    } else {
      state.historyCinema = state.historyCinema.filter(x => String(x.id) !== String(id));
      saveJson(KEYS.HIST_CINEMA, state.historyCinema);
    }
    toast('Removed from History');
    render();
  }

  function getHistoryFor(type, id) {
    return (type === 'anime' ? state.historyAnime : state.historyCinema).find(x => String(x.id) === String(id)) || null;
  }

  /* ===================== NATIVE NAVIGATION & INSTANT BACK ================== */

  function navigate(hash) {
    window.history.replaceState(null, '', hash);
    handleRouteChange();
  }

  window.__downByItNavigate = (route) => {
    const clean = route && route.startsWith('#') ? route : `#${route || '/home'}`;
    if (state.route === clean) return;
    state.lastOriginTabRoute = clean;
    navigate(clean);
  };

  window.__downByItReselect = (route) => {
    if (state.route.startsWith('#/detail/') || state.route.startsWith('#/watch/') || state.route !== route) {
      navigate(route);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.__downByItBack = () => {
    if (state.downloadModal.open) {
      state.downloadModal.open = false;
      renderModalOnly();
      syncDockAndNavState();
      return;
    }
    // 1-Tap Back out of Watch Theater directly to Home (never cycles servers/iframes!)
    if (state.route.startsWith('#/watch/')) {
      cleanupPlayer();
      state.lastOriginTabRoute = '#/home';
      navigate('#/home');
      if (window.DownByIt && window.DownByIt.openNativeTab) window.DownByIt.openNativeTab('home');
      return;
    }
    if (state.route.startsWith('#/detail/')) {
      navigate(state.lastOriginTabRoute || '#/home');
      return;
    }
    if (state.route.startsWith('#/search')) {
      const hasGenre = (state.mode === 'anime' ? state.search.animeGenre : state.search.cinemaGenre) !== 'All';
      if (state.search.query.length > 0 || hasGenre) {
        state.search.animeGenre = 'All'; state.search.cinemaGenre = 'All'; state.search.genreBrowseResults = [];
        const inp = document.getElementById('bw-search-input'); if (inp) inp.value = '';
        onSearchInput('');
        render();
        return;
      }
    }
    navigate('#/home');
    if (window.DownByIt && window.DownByIt.openNativeTab) window.DownByIt.openNativeTab('home');
  };

  window.__downByItDownloadsUpdated = (list) => {
    const arr = Array.isArray(list) ? list : [];
    const sig = arr.map(d => `${d.id}:${d.status}:${Math.round((d.progressPercent || 0) / 5)}`).join('|');
    if (sig === state.downloadsSig) return;
    state.downloads = arr;
    state.downloadsSig = sig;
    const slot = document.getElementById('bw-offline-slot');
    if (slot && state.route === '#/home') slot.innerHTML = renderOfflineDownloads();
  };

  function cleanupPlayer() {
    if (state.watch.hudTimer) { clearTimeout(state.watch.hudTimer); state.watch.hudTimer = null; }
    if (state.watch.hlsInstance) { try { state.watch.hlsInstance.destroy(); } catch (_) {} state.watch.hlsInstance = null; }
    const vid = document.getElementById('bw-hls-video');
    if (vid) { try { vid.pause(); vid.removeAttribute('src'); vid.load(); } catch (_) {} }
    const stage = document.getElementById('bw-player-stage');
    if (stage) stage.innerHTML = '';
  }

  function startHeroTimer() {
    if (state.heroTimer) clearInterval(state.heroTimer);
    state.heroTimer = setInterval(() => {
      if (state.route !== '#/home') return;
      const list = state.mode === 'anime' ? state.anime.hero : state.cinema.hero;
      if (list.length > 1) {
        state.heroIndex = (state.heroIndex + 1) % list.length;
        const slot = document.getElementById('bw-hero-slot');
        if (slot) slot.innerHTML = renderHeroCard();
      }
    }, 7000);
  }

  async function handleRouteChange() {
    const hash = window.location.hash || '#/home';
    state.route = hash;
    cleanupPlayer();
    if (state.heroTimer) { clearInterval(state.heroTimer); state.heroTimer = null; }

    if (hash === '#/home' || hash === '#/search' || hash === '#/watchlist') {
      state.lastOriginTabRoute = hash;
    }

    syncDockAndNavState();

    if (hash.startsWith('#/detail/')) {
      const parts = hash.replace('#/detail/', '').split('/');
      const type = decodeURIComponent(parts[0] || 'movie');
      const id = decodeURIComponent(parts[1] || '');
      const desired = type === 'anime' ? 'anime' : 'cinema';
      if (state.mode !== desired) { state.mode = desired; saveJson(KEYS.MODE, desired); syncDockAndNavState(); }
      await openDetail(type, id);
      return;
    }

    if (hash.startsWith('#/watch/')) {
      const parts = hash.replace('#/watch/', '').split('?');
      const segs = parts[0].split('/');
      const qs = new URLSearchParams(parts[1] || '');
      const type = decodeURIComponent(segs[0] || 'movie');
      const id = decodeURIComponent(segs[1] || '');
      const desired = type === 'anime' ? 'anime' : 'cinema';
      if (state.mode !== desired) { state.mode = desired; saveJson(KEYS.MODE, desired); syncDockAndNavState(); }
      const hist = getHistoryFor(type, id);
      const season = Number(qs.get('s')) || (hist ? hist.season : 1);
      const ep = Number(qs.get('e')) || (hist ? hist.episode : 1);
      const aParam = qs.get('a');
      const audio = (aParam === 'dub' || aParam === 'sub') ? aParam : (type === 'anime' ? ((hist && hist.audio) || state.prefAnimeAudio) : 'sub');
      await openWatch(type, id, season, ep, audio);
      return;
    }

    if (hash.startsWith('#/search')) {
      render();
      if (state.mode === 'anime' && !state.catalogLoaded.anime) loadAnimeCatalog();
      else if (state.mode === 'cinema' && !state.catalogLoaded.cinema) loadCinemaCatalog();
      return;
    }

    if (hash.startsWith('#/watchlist')) { render(); return; }

    state.route = '#/home';
    render();
    if (state.mode === 'anime' && !state.catalogLoaded.anime) {
      await loadAnimeCatalog();
      if (state.route === '#/home') render();
    } else if (state.mode === 'cinema' && !state.catalogLoaded.cinema) {
      await loadCinemaCatalog();
      if (state.route === '#/home') render();
    }
    startHeroTimer();
  }

  async function openDetail(type, id) {
    const cached = state.itemCache.get(cacheKey(type, id)) ||
      state.watchlistCinema.find(x => String(x.id) === String(id)) ||
      state.watchlistAnime.find(x => String(x.id) === String(id));
    const hist = getHistoryFor(type, id);
    state.detail = {
      type, id,
      item: cached || { id, type, title: 'Loading…', poster: '', backdrop: '', genres: [] },
      loading: true,
      season: hist ? hist.season : 1,
      epPage: hist && hist.episode ? Math.floor((hist.episode - 1) / 24) : 0,
      audio: type === 'anime' ? ((hist && hist.audio) || state.prefAnimeAudio) : 'sub'
    };
    window.scrollTo(0, 0);
    render();

    try {
      const full = await fetchItemDetail(type, id);
      if (state.detail.id === id && state.detail.type === type && full) {
        state.detail.item = full;
        if (full.seasons) {
          const keys = Object.keys(full.seasons).map(Number).sort((a, b) => a - b);
          if (keys.length && !full.seasons[state.detail.season]) state.detail.season = keys[0];
        }
        recordTaste(full, 1);
      }
    } catch (_) {}
    if (state.detail.id === id && state.detail.type === type) { state.detail.loading = false; render(); }
  }

  async function openWatch(type, id, season, episode, audio) {
    const seq = ++state.watch.sessionSeq;
    let item = state.detailCache.get(cacheKey(type, id)) || state.itemCache.get(cacheKey(type, id));

    state.watch = {
      type, id,
      item: item || { id, type, title: 'Loading…', poster: '', backdrop: '' },
      season: Math.max(1, season || 1),
      episode: Math.max(1, episode || 1),
      epPage: Math.floor((Math.max(1, episode || 1) - 1) / 24),
      audio: audio === 'dub' ? 'dub' : 'sub',
      servers: [],
      probeMap: {},
      activeServerIndex: 0,
      failedIds: new Set(),
      probing: true,
      frameLoaded: false,
      drawerOpen: false,
      hlsInstance: null,
      hlsLevels: [],
      activeLevel: -1,
      subtitles: [],
      activeSubIdx: -1,
      playbackSpeed: 1,
      hudTimer: null,
      hudVisible: true,
      sessionSeq: seq
    };
    window.scrollTo(0, 0);
    syncDockAndNavState();
    render();

    if (!item || (type === 'anime' && (!item.malId || !item.streamingEpisodes)) || (type === 'series' && !item.seasons)) {
      try {
        const fetched = await fetchItemDetail(type, id);
        if (fetched) item = fetched;
      } catch (_) {}
    }
    if (state.watch.sessionSeq !== seq) return;
    if (item) {
      state.watch.item = item;
      recordHistory(item, state.watch.season, state.watch.episode, state.watch.audio);
    }

    const isAni = type === 'anime';
    const embeds = isAni
      ? buildDedicatedAnimeServers(id, item ? item.malId : null, state.watch.episode, state.watch.audio)
      : buildDedicatedCinemaServers(id, type, state.watch.season, state.watch.episode);

    const directPromise = isAni
      ? resolveAnimeDirectAndCaptions(id, item ? item.malId : null, state.watch.episode, state.watch.audio)
      : resolveDirectCinemaStreams(id, type, state.watch.season, state.watch.episode)
          .then(async streams => ({
            streams,
            subtitles: streams.length ? await fetchCinemaSubtitles(id, type, state.watch.season, state.watch.episode) : []
          }));

    const probePromise = (window.DownByIt && window.DownByIt.probeUrls && embeds.length)
      ? Promise.race([
          window.DownByIt.probeUrls(embeds.map(s => s.url)),
          new Promise(r => setTimeout(() => r([]), 2200))
        ]).catch(() => [])
      : Promise.resolve([]);

    const [directRes, probeList] = await Promise.all([directPromise, probePromise]);
    if (state.watch.sessionSeq !== seq) return;

    const directStreams = (directRes && directRes.streams) || [];
    state.watch.subtitles = (directRes && directRes.subtitles) || [];
    state.watch.activeSubIdx = (state.prefCaptions && state.watch.subtitles.length > 0) ? 0 : -1;

    const pMap = {};
    if (Array.isArray(probeList)) probeList.forEach(p => { if (p && p.url) pMap[p.url] = p; });
    state.watch.probeMap = pMap;

    // Anime prioritizes dedicated Anikoto HD + Anikoto Direct + Gogo/Megaplay; Cinema prioritizes Direct HLS + Cinema servers
    state.watch.servers = isAni
      ? [embeds[0], ...directStreams, ...embeds.slice(1)]
      : [...directStreams, ...embeds];

    const needDubCaptions = isAni && state.watch.audio === 'dub' && state.prefCaptions && state.watch.subtitles.length > 0;
    let bestIdx = 0; let bestSc = -Infinity;
    state.watch.servers.forEach((srv, idx) => {
      const sc = scoreServer(srv, pMap[srv.url], state.watch.failedIds, isAni, needDubCaptions);
      if (sc > bestSc) { bestSc = sc; bestIdx = idx; }
    });

    state.watch.activeServerIndex = bestIdx;
    state.watch.probing = false;
    render();
    mountActivePlayer();
  }

  function scheduleHudHide() {
    if (state.watch.hudTimer) clearTimeout(state.watch.hudTimer);
    state.watch.hudTimer = setTimeout(() => {
      const vid = document.getElementById('bw-hls-video');
      const hud = document.getElementById('bw-apple-hud');
      if (vid && !vid.paused && hud) {
        state.watch.hudVisible = false;
        hud.classList.add('idle');
      }
    }, 3200);
  }

  function showHudBriefly() {
    const hud = document.getElementById('bw-apple-hud');
    if (hud) {
      state.watch.hudVisible = true;
      hud.classList.remove('idle');
    }
    scheduleHudHide();
  }

  function mountActivePlayer() {
    const w = state.watch;
    const srv = w.servers[w.activeServerIndex];
    const stage = document.getElementById('bw-player-stage');
    if (!stage || !srv) return;

    // Cleanly replace player node without mutating iframe.src (zero Chromium session history leaks!)
    if (w.hlsInstance) { try { w.hlsInstance.destroy(); } catch (_) {} w.hlsInstance = null; }
    if (w.hudTimer) { clearTimeout(w.hudTimer); w.hudTimer = null; }

    const item = w.item || {};
    if (srv.kind === 'hls') {
      const proxied = proxyUrl(srv.url, srv.referer);
      stage.innerHTML = `
        <video id="bw-hls-video" class="player-video" playsinline autoplay crossorigin="anonymous" poster="${esc(item.backdrop || item.poster || '')}">
          ${w.subtitles.map((sub, i) => `
            <track kind="subtitles" label="${esc(sub.label)}" srclang="${esc(sub.lang)}" src="${esc(proxyUrl(sub.url, srv.referer || ''))}" ${i === w.activeSubIdx ? 'default' : ''} />
          `).join('')}
        </video>
        <div id="bw-apple-hud" class="apple-hud">
          <div class="hud-top">
            <span class="hud-pill" id="bw-hud-quality">Auto HD</span>
            <div class="hud-top-right">
              ${w.subtitles.length ? `<button class="hud-pill ${w.activeSubIdx >= 0 ? 'active' : ''}" id="bw-hud-cc">CC</button>` : ''}
              <button class="hud-pill" id="bw-hud-speed">${w.playbackSpeed}×</button>
              <button class="hud-pill" data-req-fullscreen="1" aria-label="Fullscreen">${ICONS.fullscreen}</button>
            </div>
          </div>
          <div class="hud-center">
            <button class="hud-transport" id="bw-hud-rw">-10s</button>
            <button class="hud-play" id="bw-hud-play" aria-label="Play/Pause">${ICONS.pause}</button>
            <button class="hud-transport" id="bw-hud-ff">+10s</button>
          </div>
          <div class="hud-bottom">
            <input id="bw-hud-scrub" class="apple-scrubber" type="range" min="0" max="1000" value="0" />
            <div class="hud-time-row">
              <span id="bw-hud-cur">0:00</span>
              <span id="bw-hud-dur">0:00</span>
            </div>
          </div>
        </div>
        <div id="bw-player-loader" class="player-loading"><div class="spinner"></div><div style="font-size:13px;color:var(--text-2);font-weight:600;">Loading ${esc(srv.name)}…</div></div>
      `;

      const vid = document.getElementById('bw-hls-video');
      const loader = document.getElementById('bw-player-loader');
      const playBtn = document.getElementById('bw-hud-play');
      const scrub = document.getElementById('bw-hud-scrub');
      const curEl = document.getElementById('bw-hud-cur');
      const durEl = document.getElementById('bw-hud-dur');
      const qualEl = document.getElementById('bw-hud-quality');
      const ccBtn = document.getElementById('bw-hud-cc');
      const speedBtn = document.getElementById('bw-hud-speed');

      const finish = () => {
        w.frameLoaded = true;
        if (loader) loader.classList.add('hidden');
        recordServerOutcome(srv.id, true);
        scheduleHudHide();
      };
      const fail = () => {
        recordServerOutcome(srv.id, false);
        toast(`${srv.name} unavailable, switching…`);
        nextBestServer();
      };

      if (window.Hls && window.Hls.isSupported()) {
        const hls = new window.Hls({ enableWorker: false, maxBufferLength: 30, manifestLoadingTimeOut: 12000, fragLoadingTimeOut: 15000 });
        w.hlsInstance = hls;
        hls.loadSource(proxied);
        hls.attachMedia(vid);
        hls.on(window.Hls.Events.MANIFEST_PARSED, (_, data) => {
          w.hlsLevels = (data && data.levels) || [];
          if (qualEl && w.hlsLevels.length) {
            const topH = Math.max(...w.hlsLevels.map(l => l.height || 0));
            qualEl.textContent = topH > 0 ? `${topH}p` : 'Auto HD';
          }
          finish();
          vid.play().catch(() => {});
        });
        hls.on(window.Hls.Events.ERROR, (_, data) => {
          if (data && data.fatal) {
            hls.destroy();
            if (vid.canPlayType('application/vnd.apple.mpegurl')) { vid.src = proxied; vid.play().catch(() => {}); }
            else fail();
          }
        });
      } else {
        vid.src = proxied;
        vid.addEventListener('loadedmetadata', () => { finish(); vid.play().catch(() => {}); }, { once: true });
        vid.addEventListener('error', fail, { once: true });
      }

      if (vid.textTracks) {
        for (let i = 0; i < vid.textTracks.length; i++) vid.textTracks[i].mode = (i === w.activeSubIdx) ? 'showing' : 'hidden';
      }
      vid.playbackRate = w.playbackSpeed || 1;

      vid.addEventListener('play', () => { if (playBtn) playBtn.innerHTML = ICONS.pause; scheduleHudHide(); });
      vid.addEventListener('pause', () => { if (playBtn) playBtn.innerHTML = ICONS.play; showHudBriefly(); });
      vid.addEventListener('timeupdate', () => {
        if (!vid.duration || !isFinite(vid.duration)) return;
        if (curEl) curEl.textContent = fmtTime(vid.currentTime);
        if (durEl) durEl.textContent = fmtTime(vid.duration);
        if (scrub && !scrub.dataset.dragging) scrub.value = String(Math.round((vid.currentTime / vid.duration) * 1000));
      });
      stage.addEventListener('click', (ev) => {
        if (ev.target.closest('button,input')) return;
        if (w.hudVisible && !vid.paused) {
          w.hudVisible = false;
          document.getElementById('bw-apple-hud')?.classList.add('idle');
        } else {
          showHudBriefly();
        }
      });

      playBtn?.addEventListener('click', () => { if (vid.paused) vid.play().catch(() => {}); else vid.pause(); showHudBriefly(); });
      document.getElementById('bw-hud-rw')?.addEventListener('click', () => { vid.currentTime = Math.max(0, vid.currentTime - 10); showHudBriefly(); });
      document.getElementById('bw-hud-ff')?.addEventListener('click', () => { vid.currentTime = Math.min(vid.duration || 99999, vid.currentTime + 10); showHudBriefly(); });
      scrub?.addEventListener('input', () => { scrub.dataset.dragging = '1'; if (vid.duration) vid.currentTime = (Number(scrub.value) / 1000) * vid.duration; });
      scrub?.addEventListener('change', () => { delete scrub.dataset.dragging; showHudBriefly(); });

      qualEl?.addEventListener('click', () => {
        if (!w.hlsInstance || !w.hlsLevels.length) return;
        const nextLvl = w.activeLevel + 1 >= w.hlsLevels.length ? -1 : w.activeLevel + 1;
        w.activeLevel = nextLvl;
        w.hlsInstance.currentLevel = nextLvl;
        qualEl.textContent = nextLvl === -1 ? 'Auto HD' : `${w.hlsLevels[nextLvl].height || 'HD'}p`;
        showHudBriefly();
      });
      ccBtn?.addEventListener('click', () => {
        w.activeSubIdx = w.activeSubIdx >= 0 ? -1 : 0;
        state.prefCaptions = w.activeSubIdx >= 0;
        saveJson(KEYS.PREF_CAPTIONS, state.prefCaptions);
        if (vid.textTracks) for (let i = 0; i < vid.textTracks.length; i++) vid.textTracks[i].mode = (i === w.activeSubIdx) ? 'showing' : 'hidden';
        ccBtn.classList.toggle('active', w.activeSubIdx >= 0);
        showHudBriefly();
      });
      speedBtn?.addEventListener('click', () => {
        const speeds = [1, 1.25, 1.5, 2, 0.75];
        w.playbackSpeed = speeds[(speeds.indexOf(w.playbackSpeed) + 1) % speeds.length];
        vid.playbackRate = w.playbackSpeed;
        speedBtn.textContent = `${w.playbackSpeed}×`;
        showHudBriefly();
      });
    } else {
      stage.innerHTML = `
        <iframe
          id="bw-player-frame"
          class="player-iframe"
          src="${esc(srv.url)}"
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          allowfullscreen
          webkitallowfullscreen
          mozallowfullscreen
          referrerpolicy="origin"
        ></iframe>
        <div id="bw-player-loader" class="player-loading"><div class="spinner"></div><div style="font-size:13px;color:var(--text-2);font-weight:600;">Connecting ${esc(srv.name)}…</div></div>
      `;
      const frame = document.getElementById('bw-player-frame');
      const loader = document.getElementById('bw-player-loader');
      if (frame) {
        frame.addEventListener('load', () => {
          w.frameLoaded = true;
          if (loader) loader.classList.add('hidden');
          recordServerOutcome(srv.id, true);
        }, { once: true });
      }
    }
  }

  function selectWatchServer(idx) {
    const w = state.watch;
    if (!w.servers[idx]) return;
    const srv = w.servers[idx];
    if (w.type !== 'anime' && srv.kind === 'hls' && srv.lang) {
      state.prefCinemaAudio = srv.lang;
      saveJson(KEYS.PREF_CINEMA_AUDIO, srv.lang);
    }
    w.activeServerIndex = idx;
    w.frameLoaded = false;
    w.drawerOpen = false;
    updateWatchStatusAndControlsInPlace();
    mountActivePlayer();
    toast(`Switched to ${srv.name}`);
  }

  function nextBestServer() {
    const w = state.watch;
    if (w.servers.length <= 1) return;
    const cur = w.servers[w.activeServerIndex];
    if (cur) { w.failedIds.add(cur.id); recordServerOutcome(cur.id, false); }
    const isAni = w.type === 'anime';
    const needDubCC = isAni && w.audio === 'dub' && state.prefCaptions && w.subtitles.length > 0;
    let bestIdx = -1; let bestSc = -Infinity;
    w.servers.forEach((s, i) => {
      if (i === w.activeServerIndex) return;
      const sc = scoreServer(s, w.probeMap[s.url], w.failedIds, isAni, needDubCC);
      if (sc > bestSc) { bestSc = sc; bestIdx = i; }
    });
    if (bestIdx === -1) { w.failedIds.clear(); bestIdx = (w.activeServerIndex + 1) % w.servers.length; }
    selectWatchServer(bestIdx);
  }

  function requestPlayerFullscreen() {
    const stage = document.getElementById('bw-player-stage');
    if (!stage) return;
    if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
    else if (stage.webkitRequestFullscreen) stage.webkitRequestFullscreen();
  }

  /* ===================== BETTER WORK DOWNLOADS =========================== */

  async function openBetterWorkDownloadSheet(item, season, episode, audio) {
    if (!item) return;
    state.downloadModal = {
      open: true, resolving: true, item, season: season || 1, episode: episode || 1,
      audio: audio || state.prefAnimeAudio, cinemaTracks: [], animeResolved: null
    };
    syncDockAndNavState();
    renderModalOnly();
    try {
      if (item.type === 'anime') state.downloadModal.animeResolved = await resolveAnimeDirectAndCaptions(item.id, item.malId, state.downloadModal.episode, state.downloadModal.audio);
      else state.downloadModal.cinemaTracks = await resolveDirectCinemaStreams(item.id, item.type, state.downloadModal.season, state.downloadModal.episode);
    } catch (_) {}
    state.downloadModal.resolving = false;
    renderModalOnly();
  }

  function formatDownloadFilename(item, season, episode, audioOrLang) {
    if (item.type === 'anime') return `[Anime] ${item.title} - Ep ${String(episode).padStart(2, '0')} (${String(audioOrLang || 'sub').toUpperCase()})`;
    if (item.type === 'series') return `${item.title} S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`;
    return item.year ? `${item.title} (${item.year})` : item.title;
  }

  function dispatchDownloadToDownByIt(url, title, thumb, referer, quick = false) {
    if (!window.DownByIt) { toast('DownByIt engine unavailable'); return; }
    const headers = referer ? { Referer: referer } : {};
    if (quick && window.DownByIt.quickDownload) window.DownByIt.quickDownload(url, title, thumb || '', headers);
    else if (window.DownByIt.download) window.DownByIt.download(url, title, thumb || '', headers);
  }

  async function queueNextAnimeEpisodes(count = 3) {
    const m = state.downloadModal; const item = m.item; if (!item) return;
    const endEp = Math.min(Math.max(m.episode + count - 1, Number(item.episodes) || 999), m.episode + count - 1);
    state.downloadModal.open = false; syncDockAndNavState(); renderModalOnly();
    toast(`Queueing Episodes ${m.episode}–${endEp}…`);
    for (let ep = m.episode; ep <= endEp; ep++) {
      const res = await resolveAnimeDirectAndCaptions(item.id, item.malId, ep, m.audio);
      const url = (res && res.streams && res.streams[0] && res.streams[0].url)
        || `https://megaplay.buzz/stream/mal/${encodeURIComponent(item.malId || item.id)}/${ep}/${m.audio}`;
      dispatchDownloadToDownByIt(url, formatDownloadFilename(item, 1, ep, m.audio), item.poster || item.backdrop, 'https://megaplay.buzz/', true);
    }
  }

  /* ===================== SEARCH EXECUTION ================================== */

  function currentSearchScope() { return state.mode === 'anime' ? state.search.animeScope : state.search.cinemaScope; }
  function currentSearchGenre() { return state.mode === 'anime' ? state.search.animeGenre : state.search.cinemaGenre; }

  function runFuzzyLocalSearch(q) {
    const scope = currentSearchScope();
    const genre = currentSearchGenre();
    const wantUniverse = state.mode === 'anime' ? 'anime' : 'cinema';
    const out = [];
    for (const item of state.itemCache.values()) {
      if (item.universe !== wantUniverse) continue;
      if (state.mode === 'cinema' && scope === 'movie' && item.type !== 'movie') continue;
      if (state.mode === 'cinema' && scope === 'series' && item.type !== 'series') continue;
      if (state.mode === 'anime' && scope === 'tv' && item.format === 'MOVIE') continue;
      if (state.mode === 'anime' && scope === 'movie' && item.format !== 'MOVIE') continue;
      if (genre !== 'All' && !(item.genres || []).some(g => g.toLowerCase() === genre.toLowerCase())) continue;
      const sc = scoreMatch(item, q);
      if (sc > 0) out.push({ item, score: sc });
    }
    out.sort((a, b) => b.score - a.score);
    return out.map(x => x.item);
  }

  function onSearchInput(val) {
    state.search.query = val; syncDockAndNavState();
    const trimmed = val.trim();
    if (state.search.debounceTimer) { clearTimeout(state.search.debounceTimer); state.search.debounceTimer = null; }
    if (!trimmed) { state.search.seq++; state.search.results = []; state.search.loading = false; updateSearchResultsDom(); return; }
    state.search.results = runFuzzyLocalSearch(trimmed).slice(0, 30);
    state.search.loading = true;
    updateSearchResultsDom();
    state.search.debounceTimer = setTimeout(() => executeLiveSearch(trimmed), 220);
  }

  async function selectSearchGenre(genre) {
    if (state.mode === 'anime') state.search.animeGenre = genre; else state.search.cinemaGenre = genre;
    syncDockAndNavState(); render();
    if (!state.search.query.trim() && genre !== 'All') {
      state.search.loading = true; updateSearchResultsDom();
      state.search.genreBrowseResults = await fetchGenreBatch(state.mode, genre).catch(() => []);
      state.search.loading = false; updateSearchResultsDom();
    }
  }

  async function executeLiveSearch(query) {
    const seq = ++state.search.seq;
    const isAni = state.mode === 'anime';
    const scope = currentSearchScope();
    const genre = currentSearchGenre();
    const encoded = encodeURIComponent(query);

    let fetched = [];
    if (isAni) {
      const q = `query($s: String) { Page(page: 1, perPage: 24) { media(type: ANIME, search: $s, sort: POPULARITY_DESC, isAdult: false) { ${ANILIST_LIST_FIELDS} } } }`;
      const d = await queryAniList(q, { s: query }).catch(() => ({}));
      fetched = ((d.Page && d.Page.media) || []).map(mapAniList).filter(Boolean);
    } else {
      const jobs = [];
      if (scope === 'all' || scope === 'movie') {
        jobs.push(apiFetchJson(`https://v3-cinemeta.strem.io/catalog/movie/top/search=${encoded}.json`).then(r => (r.metas || []).slice(0, 18).map(m => mapCinemeta(m, 'movie')).filter(Boolean)).catch(() => []));
      }
      if (scope === 'all' || scope === 'series') {
        jobs.push(apiFetchJson(`https://v3-cinemeta.strem.io/catalog/series/top/search=${encoded}.json`).then(r => (r.metas || []).slice(0, 18).map(s => mapCinemeta(s, 'series')).filter(Boolean)).catch(() => []));
      }
      fetched = (await Promise.all(jobs)).flat();
    }

    if (state.search.seq !== seq) return;
    const mergedMap = new Map();
    [...runFuzzyLocalSearch(query), ...fetched].forEach(it => {
      if (!it || it.universe !== (isAni ? 'anime' : 'cinema')) return;
      if (isAni && scope === 'tv' && it.format === 'MOVIE') return;
      if (isAni && scope === 'movie' && it.format !== 'MOVIE') return;
      if (!isAni && scope === 'movie' && it.type !== 'movie') return;
      if (!isAni && scope === 'series' && it.type !== 'series') return;
      if (genre !== 'All' && !(it.genres || []).some(g => g.toLowerCase() === genre.toLowerCase())) return;
      mergedMap.set(cacheKey(it.type, it.id), it);
    });

    state.search.results = Array.from(mergedMap.values()).map(item => ({ item, score: Math.max(scoreMatch(item, query), 100) })).sort((a, b) => b.score - a.score).map(x => x.item).slice(0, 42);
    state.search.loading = false;

    if (query.length >= 2) {
      if (isAni) { state.recentsAnime = [query, ...state.recentsAnime.filter(x => x.toLowerCase() !== query.toLowerCase())].slice(0, 8); saveJson(KEYS.RECENTS_ANIME, state.recentsAnime); }
      else { state.recentsCinema = [query, ...state.recentsCinema.filter(x => x.toLowerCase() !== query.toLowerCase())].slice(0, 8); saveJson(KEYS.RECENTS_CINEMA, state.recentsCinema); }
    }
    updateSearchResultsDom();
  }

  /* ===================== UI RENDERERS ====================================== */

  function renderTopBar() {
    const isAnime = state.mode === 'anime';
    return `
      <header class="top-bar">
        <div class="brand-lockup">
          <div class="brand-mark"><img src="icon.png" alt="BW" onerror="this.style.display='none'" /></div>
          <div class="brand-name">Better Work</div>
        </div>
        <div class="slide-switch" role="tablist" aria-label="Cinema or Anime">
          <div class="slide-switch-thumb"></div>
          <button class="slide-switch-btn ${!isAnime ? 'active' : ''}" data-set-mode="cinema">Cinema</button>
          <button class="slide-switch-btn ${isAnime ? 'active' : ''}" data-set-mode="anime">Anime</button>
        </div>
      </header>
    `;
  }

  function renderPosterCard(item) {
    const kindLabel = item.type === 'anime' ? (item.format === 'MOVIE' ? 'Anime Film' : 'Anime') : (item.type === 'series' ? 'Series' : 'Movie');
    return `
      <div class="poster-card" data-open-detail="${esc(item.type)}|${esc(item.id)}">
        <div class="poster-frame">
          <img class="poster-img" src="${esc(item.poster || FALLBACK_POSTER)}" loading="lazy" alt="${esc(item.title)}" onerror="this.onerror=null;this.src='${FALLBACK_POSTER}'" />
          ${item.rating ? `<span class="poster-score">★ ${esc(item.rating)}</span>` : ''}
          <span class="poster-kind">${kindLabel}</span>
        </div>
        <div class="poster-title">${esc(item.title)}</div>
        <div class="poster-sub">${esc(item.year || (item.episodes ? `${item.episodes} eps` : kindLabel))}</div>
      </div>
    `;
  }

  function renderTop10Rail(items) {
    if (!items || !items.length) return '';
    return `
      <section class="section">
        <div class="section-header"><div class="section-title">Top 10 Trending <span class="section-tag">LIVE</span></div></div>
        <div class="rail">
          ${items.slice(0, 10).map((it, idx) => `
            <div class="top10-card" data-open-detail="${esc(it.type)}|${esc(it.id)}">
              <div class="top10-num">${idx + 1}</div>
              ${renderPosterCard(it)}
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderRail(title, items, tag = '') {
    if (!items || !items.length) return '';
    return `
      <section class="section">
        <div class="section-header"><div class="section-title">${esc(title)}${tag ? ` <span class="section-tag">${esc(tag)}</span>` : ''}</div></div>
        <div class="rail">${items.map(renderPosterCard).join('')}</div>
      </section>
    `;
  }

  function renderHeroCard() {
    const list = state.mode === 'anime' ? state.anime.hero : state.cinema.hero;
    if (!list.length) return `<div class="hero-wrap"><div class="hero-card skeleton"></div></div>`;
    const idx = state.heroIndex % list.length;
    const item = list[idx];
    const saved = isInWatchlist(item.type, item.id);
    const kindBadge = item.type === 'anime' ? 'Anime' : (item.type === 'series' ? 'TV Series' : 'Movie');

    return `
      <div class="hero-wrap">
        <div class="hero-card" data-hero-open="${esc(item.type)}|${esc(item.id)}">
          <img class="hero-backdrop" src="${esc(item.backdrop || item.poster || FALLBACK_POSTER)}" alt="${esc(item.title)}" onerror="this.onerror=null;this.src='${FALLBACK_POSTER}'" />
          <div class="hero-vignette"></div>
          <div class="hero-content">
            <div class="hero-eyebrow">
              <span class="badge accent">${kindBadge}</span>
              ${item.rating ? `<span class="badge score">★ ${esc(item.rating)}</span>` : ''}
              ${item.year ? `<span class="badge">${esc(item.year)}</span>` : ''}
              ${item.genres && item.genres[0] ? `<span class="badge">${esc(item.genres[0])}</span>` : ''}
            </div>
            <div class="hero-title">${esc(item.title)}</div>
            ${item.description ? `<div class="hero-desc">${esc(item.description)}</div>` : ''}
            <div class="hero-actions">
              <button class="btn btn-primary" data-hero-watch="${esc(item.type)}|${esc(item.id)}">${ICONS.play} Watch</button>
              <button class="btn btn-glass ${saved ? 'saved' : ''}" data-hero-save="${esc(item.type)}|${esc(item.id)}">${saved ? ICONS.check : ICONS.plus} My List</button>
            </div>
            <div class="hero-dots">
              ${list.map((_, i) => `<button class="hero-dot ${i === idx ? 'active' : ''}" data-hero-dot="${i}" aria-label="Slide ${i + 1}"></button>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderContinueWatching() {
    const items = activeHistory().slice(0, 10);
    if (!items.length) return '';
    return `
      <section class="section">
        <div class="section-header"><div class="section-title">Continue Watching</div></div>
        <div class="rail">
          ${items.map(h => {
            const epText = h.type === 'series' ? `S${h.season} · E${h.episode}` : (h.type === 'anime' ? `Ep ${h.episode} · ${(h.audio || 'sub').toUpperCase()}` : 'Resume');
            return `
              <div class="wide-card" data-resume="${esc(h.type)}|${esc(h.id)}|${h.season || 1}|${h.episode || 1}|${esc(h.audio || 'sub')}">
                <div class="wide-thumb">
                  <img src="${esc(h.backdrop || h.poster || FALLBACK_POSTER)}" loading="lazy" alt="${esc(h.title)}" onerror="this.onerror=null;this.src='${FALLBACK_POSTER}'" />
                  <button class="wide-remove" data-remove-hist="${esc(h.type)}|${esc(h.id)}" aria-label="Remove">×</button>
                  <div class="wide-play-chip">${ICONS.play}</div>
                  <div class="wide-progress"><div class="wide-progress-fill" style="width:45%"></div></div>
                </div>
                <div class="wide-meta">
                  <div class="wide-title">${esc(h.title)}</div>
                  <div class="wide-sub"><span>${esc(epText)}</span><span>${esc(h.year || '')}</span></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  function renderOfflineDownloads() {
    const list = getModeDownloads().slice(0, 8);
    if (!list.length) return '';
    return `
      <section class="section">
        <div class="section-header">
          <div class="section-title">${state.mode === 'anime' ? 'Anime Downloads' : 'Cinema Downloads'}</div>
          <button class="section-action" data-open-library="1">Library</button>
        </div>
        <div class="rail">
          ${list.map(d => {
            const done = d.status === 'COMPLETED';
            const pct = Math.max(0, Math.min(100, Number(d.progressPercent) || 0));
            return `
              <div class="wide-card" data-offline-task="${esc(d.id)}" data-offline-done="${done ? '1' : '0'}">
                <div class="wide-thumb">
                  <img src="${esc(d.thumbnailUrl || FALLBACK_POSTER)}" loading="lazy" alt="${esc(d.title)}" onerror="this.onerror=null;this.src='${FALLBACK_POSTER}'" />
                  <div class="wide-play-chip">${done ? ICONS.play : ICONS.download}</div>
                  ${!done ? `<div class="wide-progress"><div class="wide-progress-fill" style="width:${pct}%"></div></div>` : ''}
                </div>
                <div class="wide-meta">
                  <div class="wide-title">${esc(d.title || d.fileName)}</div>
                  <div class="wide-sub"><span>${done ? 'Ready Offline' : (d.status === 'QUEUED' ? 'Queued' : `${Math.round(pct)}%`)}</span><span>${esc(d.qualityLabel || '')}</span></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  function renderHome() {
    const isAnime = state.mode === 'anime';
    const genres = isAnime ? ANIME_GENRES : CINEMA_GENRES;
    const loaded = isAnime ? state.catalogLoaded.anime : state.catalogLoaded.cinema;
    const pool = isAnime
      ? [...state.anime.top10, ...state.anime.airing, ...state.anime.popular, ...state.anime.classics, ...state.anime.action, ...state.anime.fantasy, ...state.anime.romance]
      : [...state.cinema.top10, ...state.cinema.latest, ...state.cinema.classics, ...state.cinema.movies, ...state.cinema.series, ...state.cinema.action, ...state.cinema.scifi, ...state.cinema.thriller];
    const picked = loaded ? getForYouRecommendations(pool, isAnime ? state.anime.top10.slice(0, 4) : state.cinema.top10.slice(0, 4)) : [];
    const byw = loaded ? getBecauseYouWatched(pool) : null;

    let bodyHtml = '';
    if (state.selectedGenre !== 'All') {
      bodyHtml = `
        <section class="section">
          <div class="section-header">
            <div class="section-title">${esc(state.selectedGenre)} ${isAnime ? 'Anime' : 'Cinema'}</div>
            <button class="section-action" data-genre="All">Clear</button>
          </div>
          ${state.genreLoading
            ? `<div class="poster-grid">${Array(9).fill('<div class="poster-card"><div class="poster-frame skeleton"></div></div>').join('')}</div>`
            : state.genreItems.length
              ? `<div class="poster-grid">${state.genreItems.map(renderPosterCard).join('')}</div>`
              : `<div class="empty-state"><div class="empty-title">No titles found</div></div>`
          }
        </section>
      `;
    } else if (!loaded) {
      bodyHtml = `<section class="section"><div class="section-header"><div class="section-title">Loading ${isAnime ? 'Anime' : 'Cinema'}…</div></div><div class="rail">${Array(5).fill('<div class="poster-card"><div class="poster-frame skeleton"></div></div>').join('')}</div></section>`;
    } else if (isAnime) {
      bodyHtml = `
        ${renderContinueWatching()}
        <div id="bw-offline-slot">${renderOfflineDownloads()}</div>
        ${renderTop10Rail(state.anime.top10)}
        ${byw ? renderRail(`Because You Watched ${byw.title}`, byw.items) : ''}
        ${picked.length ? renderRail('Recommended For You', picked, 'FOR YOU') : ''}
        ${renderRail('Airing Now · New Episodes', state.anime.airing, 'NEW')}
        ${renderRail('Action & Shonen', state.anime.action)}
        ${renderRail('All-Time Favorites & Classics', state.anime.classics, 'CLASSIC')}
        ${renderRail('Fantasy & Isekai', state.anime.fantasy)}
        ${renderRail('Most Popular Anime', state.anime.popular)}
        ${renderRail('Romance & Drama', state.anime.romance)}
        ${renderRail('Anime Films', state.anime.movies)}
      `;
    } else {
      bodyHtml = `
        ${renderContinueWatching()}
        <div id="bw-offline-slot">${renderOfflineDownloads()}</div>
        ${renderTop10Rail(state.cinema.top10)}
        ${byw ? renderRail(`Because You Watched ${byw.title}`, byw.items) : ''}
        ${picked.length ? renderRail('Recommended For You', picked, 'FOR YOU') : ''}
        ${renderRail('Latest Releases', state.cinema.latest, 'NEW')}
        ${renderRail('Popular Movies', state.cinema.movies)}
        ${renderRail('Popular TV Series', state.cinema.series)}
        ${renderRail('All-Time Favorites & Classics', state.cinema.classics, 'TOP RATED')}
        ${renderRail('Action & Blockbusters', state.cinema.action)}
        ${renderRail('Sci-Fi & Mind-Benders', state.cinema.scifi)}
        ${renderRail('Crime & Thrillers', state.cinema.thriller)}
      `;
    }

    return `
      ${renderTopBar()}
      <div id="bw-hero-slot">${renderHeroCard()}</div>
      <div class="genre-strip">${genres.map(g => `<button class="pill-chip ${state.selectedGenre === g ? 'active' : ''}" data-genre="${esc(g)}">${esc(g)}</button>`).join('')}</div>
      ${bodyHtml}
    `;
  }

  function renderSearch() {
    const isAni = state.mode === 'anime';
    const scope = currentSearchScope();
    const selGenre = currentSearchGenre();
    const genres = isAni ? ANIME_GENRES : CINEMA_GENRES;
    const scopes = isAni
      ? [{ id: 'all', label: 'All Anime' }, { id: 'tv', label: 'TV Series' }, { id: 'movie', label: 'Anime Films' }]
      : [{ id: 'all', label: 'All Cinema' }, { id: 'movie', label: 'Movies' }, { id: 'series', label: 'TV Series' }];

    return `
      ${renderTopBar()}
      <div class="search-box-wrap">
        <div class="search-box">
          ${ICONS.search}
          <input id="bw-search-input" class="search-input" type="search" autocomplete="off" autocorrect="off"
            placeholder="${isAni ? 'Search Anime titles…' : 'Search Movies & TV series…'}"
            value="${esc(state.search.query)}" />
          ${state.search.query ? `<button class="search-clear" id="bw-search-clear" aria-label="Clear">×</button>` : ''}
        </div>
      </div>
      <div class="genre-strip" style="padding-top:4px;padding-bottom:4px;">
        ${scopes.map(sc => `<button class="pill-chip ${scope === sc.id ? 'active' : ''}" data-search-scope="${sc.id}">${sc.label}</button>`).join('')}
      </div>
      <div class="genre-strip" style="padding-top:6px;padding-bottom:8px;">
        ${genres.map(g => `<button class="pill-chip ${selGenre === g ? 'active' : ''}" data-search-genre="${esc(g)}">${esc(g)}</button>`).join('')}
      </div>
      <div id="bw-search-body">${renderSearchBody()}</div>
    `;
  }

  function renderSearchBody() {
    const isAni = state.mode === 'anime';
    const recents = activeRecents();
    const trimmed = state.search.query.trim();
    const selGenre = currentSearchGenre();

    if (!trimmed) {
      if (selGenre !== 'All') {
        if (state.search.loading) return `<div class="poster-grid">${Array(9).fill('<div class="poster-card"><div class="poster-frame skeleton"></div></div>').join('')}</div>`;
        return state.search.genreBrowseResults.length
          ? `<div class="section-header" style="padding-top:6px;"><div class="section-title">${esc(selGenre)} ${isAni ? 'Anime' : 'Cinema'}</div></div><div class="poster-grid">${state.search.genreBrowseResults.map(renderPosterCard).join('')}</div>`
          : `<div class="empty-state"><div class="empty-title">No ${esc(selGenre)} titles found</div></div>`;
      }
      const recentsHtml = recents.length ? `
        <section class="section" style="margin-top:8px;">
          <div class="section-header"><div class="section-title">Recent Searches</div><button class="section-action" data-clear-recents="1">Clear History</button></div>
          <div class="recent-chips">${recents.map(r => `<button class="pill-chip" data-quick-search="${esc(r)}">${esc(r)}</button>`).join('')}</div>
        </section>` : '';
      const trending = isAni ? state.anime.top10 : state.cinema.top10;
      const picksHtml = trending.length ? `<section class="section"><div class="section-header"><div class="section-title">Trending ${isAni ? 'Anime' : 'Cinema'}</div></div><div class="poster-grid">${trending.slice(0, 9).map(renderPosterCard).join('')}</div></section>` : '';
      return recentsHtml + picksHtml;
    }

    if (state.search.loading && !state.search.results.length) return `<div class="poster-grid">${Array(9).fill('<div class="poster-card"><div class="poster-frame skeleton"></div></div>').join('')}</div>`;
    if (!state.search.results.length) return `<div class="empty-state"><div class="empty-title">No matches for "${esc(trimmed)}"</div></div>`;

    return `<div class="section-header" style="padding-top:6px;"><div class="section-title">${state.search.results.length} Results</div></div><div class="poster-grid">${state.search.results.map(renderPosterCard).join('')}</div>`;
  }

  function updateSearchResultsDom() {
    const body = document.getElementById('bw-search-body');
    const clearBtn = document.getElementById('bw-search-clear');
    const box = document.querySelector('.search-box');
    if (body) body.innerHTML = renderSearchBody();
    if (box) {
      if (state.search.query && !clearBtn) { const btn = document.createElement('button'); btn.className = 'search-clear'; btn.id = 'bw-search-clear'; btn.textContent = '×'; box.appendChild(btn); }
      else if (!state.search.query && clearBtn) clearBtn.remove();
    }
  }

  function renderWatchlist() {
    const isAni = state.mode === 'anime';
    const saved = activeWatchlist();
    const hist = activeHistory();
    const tab = state.watchlistTab;
    return `
      ${renderTopBar()}
      <div class="page-header">
        <h1 class="page-title">${isAni ? 'Anime' : 'Cinema'} Library</h1>
        ${tab === 'history' && hist.length ? `<button class="section-action" data-clear-history="1">Clear All</button>` : ''}
      </div>
      <div class="segmented">
        <button class="seg-btn ${tab === 'saved' ? 'active' : ''}" data-wl-tab="saved">Wishlist (${saved.length})</button>
        <button class="seg-btn ${tab === 'history' ? 'active' : ''}" data-wl-tab="history">History (${hist.length})</button>
      </div>
      ${tab === 'saved'
        ? (saved.length ? `<div class="poster-grid">${saved.map(renderPosterCard).join('')}</div>` : `<div class="empty-state"><div class="empty-title">Empty Wishlist</div><div class="empty-sub">Tap + My List on any title to save it here.</div></div>`)
        : (hist.length
          ? `<div class="ep-list">${hist.map(h => `
              <div class="ep-row" data-resume="${esc(h.type)}|${esc(h.id)}|${h.season || 1}|${h.episode || 1}|${esc(h.audio || 'sub')}">
                <div class="ep-row-thumb-wrap"><img class="ep-row-thumb" src="${esc(h.backdrop || h.poster || FALLBACK_POSTER)}" loading="lazy" alt="" onerror="this.onerror=null;this.src='${FALLBACK_POSTER}'" /></div>
                <div class="ep-row-info">
                  <div class="ep-row-num">${esc(h.type.toUpperCase())}</div>
                  <div class="ep-row-title">${esc(h.title)}</div>
                  <div class="ep-row-desc">${h.type === 'series' ? `Season ${h.season} · Ep ${h.episode}` : (h.type === 'anime' ? `Episode ${h.episode} · ${(h.audio || 'sub').toUpperCase()}` : 'Movie')}</div>
                </div>
                <button class="hist-del-btn" data-remove-hist="${esc(h.type)}|${esc(h.id)}" aria-label="Remove item">${ICONS.trash}</button>
              </div>
            `).join('')}</div>`
          : `<div class="empty-state"><div class="empty-title">No Watch History</div></div>`)
      }
    `;
  }

  /* ---- Shared Smart Adaptive Episodes Renderer (24-Episode Threshold + Previews!) ---- */
  function renderAdaptiveEpisodes({ type, id, item, currentSeason, currentEpisode, activeEpPage, isWatchView, seasonsData }) {
    const clickAttr = isWatchView ? 'data-watch-ep' : 'data-play-ep';

    if (type === 'anime') {
      const totalEps = Math.max(isWatchView ? (currentEpisode + 2) : 1, Number(item.episodes) || 24);
      const streamEps = Array.isArray(item.streamingEpisodes) ? item.streamingEpisodes : [];

      // If total <= 24: show proper rich Apple/YouTube-style Episode Cards with Previews!
      if (totalEps <= 24) {
        const cards = [];
        for (let n = 1; n <= totalEps; n++) {
          const se = streamEps[n - 1] || null;
          const watched = isEpisodeWatched('anime', id, 1, n);
          const isCur = isWatchView && currentEpisode === n;
          const rawTitle = se && se.title ? se.title.replace(/^Episode\s+\d+\s*[-:]\s*/i, '') : `Episode ${n}`;
          const thumb = (se && se.thumbnail) || item.backdrop || item.poster || FALLBACK_POSTER;
          cards.push(`
            <div class="ep-row ${isCur ? 'active' : (watched ? 'watched' : '')}" ${clickAttr}="1|${n}">
              <div class="ep-row-thumb-wrap">
                <img class="ep-row-thumb" src="${esc(thumb)}" loading="lazy" alt="" onerror="this.onerror=null;this.src='${FALLBACK_POSTER}'" />
                <span class="ep-row-badge">EP ${n}</span>
              </div>
              <div class="ep-row-info">
                <div class="ep-row-num">${isCur ? 'NOW PLAYING' : `EPISODE ${n}`}${watched && !isCur ? '<span class="ep-watched-dot">✓ Watched</span>' : ''}</div>
                <div class="ep-row-title">${esc(rawTitle)}</div>
                <div class="ep-row-desc">${esc(item.title)} · ${item.runtime || '24m'}</div>
              </div>
            </div>
          `);
        }
        return `
          <section class="section" style="${isWatchView ? 'margin-top:8px;' : ''}">
            <div class="section-header"><div class="section-title">Episodes (${totalEps})</div></div>
            <div class="ep-list">${cards.join('')}</div>
          </section>
        `;
      }

      // If total > 24 (hundreds of episodes!): clean 24-episode chunk selector + numbered grid!
      const pageSize = 24;
      const pages = Math.ceil(totalEps / pageSize);
      const curPage = Math.max(0, Math.min(pages - 1, activeEpPage || 0));
      const start = curPage * pageSize + 1;
      const end = Math.min(totalEps, start + pageSize - 1);
      const pageAttr = isWatchView ? 'data-watch-ep-page' : 'data-ep-page';
      const nums = [];
      for (let n = start; n <= end; n++) nums.push(n);

      return `
        <section class="section" style="${isWatchView ? 'margin-top:8px;' : ''}">
          <div class="section-header">
            <div class="section-title">Episodes (${totalEps})</div>
            ${isWatchView ? `<span class="section-tag">Ep ${currentEpisode}</span>` : ''}
          </div>
          <div class="genre-strip" style="padding-top:0;padding-bottom:8px;">
            ${Array.from({ length: pages }, (_, p) => {
              const a = p * pageSize + 1;
              const b = Math.min(totalEps, a + pageSize - 1);
              return `<button class="pill-chip ${curPage === p ? 'active' : ''}" ${pageAttr}="${p}">${a}–${b}</button>`;
            }).join('')}
          </div>
          <div class="ep-grid">
            ${nums.map(n => {
              const watched = isEpisodeWatched('anime', id, 1, n);
              const isCur = isWatchView && currentEpisode === n;
              return `<button class="ep-num-btn ${isCur ? 'active' : (watched ? 'watched' : '')}" ${clickAttr}="1|${n}">${n}${watched && !isCur ? ' ✓' : ''}</button>`;
            }).join('')}
          </div>
        </section>
      `;
    }

    if (type === 'series' && seasonsData) {
      const seasonNums = Object.keys(seasonsData).map(Number).sort((a, b) => a - b);
      const eps = seasonsData[currentSeason] || [];
      const seasonAttr = isWatchView ? 'data-watch-season' : 'data-detail-season';

      const pageSize = 24;
      const showPagedGrid = eps.length > 24;
      const pages = showPagedGrid ? Math.ceil(eps.length / pageSize) : 1;
      const curPage = showPagedGrid ? Math.max(0, Math.min(pages - 1, activeEpPage || 0)) : 0;
      const pageAttr = isWatchView ? 'data-watch-ep-page' : 'data-ep-page';
      const slice = showPagedGrid ? eps.slice(curPage * pageSize, (curPage + 1) * pageSize) : eps;

      return `
        <section class="section" style="${isWatchView ? 'margin-top:8px;' : ''}">
          <div class="section-header">
            <div class="section-title">Episodes</div>
            ${isWatchView ? `<span class="section-tag">S${currentSeason} · E${currentEpisode}</span>` : ''}
          </div>
          <div class="genre-strip" style="padding-top:0;padding-bottom:8px;">
            ${seasonNums.map(sn => `<button class="pill-chip ${currentSeason === sn ? 'active' : ''}" ${seasonAttr}="${sn}">Season ${sn}</button>`).join('')}
          </div>
          ${showPagedGrid ? `
            <div class="genre-strip" style="padding-top:0;padding-bottom:8px;">
              ${Array.from({ length: pages }, (_, p) => {
                const a = eps[p * pageSize].episode;
                const b = eps[Math.min(eps.length - 1, (p + 1) * pageSize - 1)].episode;
                return `<button class="pill-chip ${curPage === p ? 'active' : ''}" ${pageAttr}="${p}">${a}–${b}</button>`;
              }).join('')}
            </div>
            <div class="ep-grid">
              ${slice.map(ep => {
                const watched = isEpisodeWatched('series', id, ep.season, ep.episode);
                const isCur = isWatchView && currentSeason === ep.season && currentEpisode === ep.episode;
                return `<button class="ep-num-btn ${isCur ? 'active' : (watched ? 'watched' : '')}" ${clickAttr}="${ep.season}|${ep.episode}">${ep.episode}${watched && !isCur ? ' ✓' : ''}</button>`;
              }).join('')}
            </div>
          ` : `
            <div class="ep-list">
              ${slice.map(ep => {
                const watched = isEpisodeWatched('series', id, ep.season, ep.episode);
                const isCur = isWatchView && currentSeason === ep.season && currentEpisode === ep.episode;
                return `
                  <div class="ep-row ${isCur ? 'active' : (watched ? 'watched' : '')}" ${clickAttr}="${ep.season}|${ep.episode}">
                    <div class="ep-row-thumb-wrap">
                      <img class="ep-row-thumb" src="${esc(ep.thumb || item.backdrop || item.poster || FALLBACK_POSTER)}" loading="lazy" alt="" onerror="this.onerror=null;this.src='${FALLBACK_POSTER}'" />
                      <span class="ep-row-badge">S${ep.season}·E${ep.episode}</span>
                    </div>
                    <div class="ep-row-info">
                      <div class="ep-row-num">${isCur ? 'NOW PLAYING' : `EPISODE ${ep.episode}`}${watched && !isCur ? '<span class="ep-watched-dot">✓ Watched</span>' : ''}</div>
                      <div class="ep-row-title">${esc(ep.title)}</div>
                      ${ep.overview ? `<div class="ep-row-desc">${esc(ep.overview)}</div>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </section>
      `;
    }
    return '';
  }

  function renderDetail() {
    const d = state.detail;
    const item = d.item || {};
    const saved = isInWatchlist(d.type, d.id);
    const hist = getHistoryFor(d.type, d.id);
    const playLabel = hist
      ? (d.type === 'series' ? `Resume S${hist.season} · E${hist.episode}` : d.type === 'anime' ? `Resume Ep ${hist.episode}` : 'Watch Now')
      : 'Watch Now';
    const playSeason = hist ? hist.season : d.season;
    const playEp = hist ? hist.episode : 1;

    return `
      <div class="detail-hero">
        ${item.backdrop || item.poster ? `<img class="detail-backdrop" src="${esc(item.backdrop || item.poster)}" alt="" />` : ''}
        <div class="detail-vignette"></div>
        <div class="detail-top-nav">
          <button class="btn btn-glass btn-icon" data-go-back="1" aria-label="Back">${ICONS.back}</button>
          <button class="btn btn-glass btn-icon ${saved ? 'saved' : ''}" data-detail-save="1" aria-label="Save">${saved ? ICONS.check : ICONS.plus}</button>
        </div>
        <div class="detail-body-top">
          <img class="detail-poster" src="${esc(item.poster || FALLBACK_POSTER)}" alt="${esc(item.title)}" onerror="this.onerror=null;this.src='${FALLBACK_POSTER}'" />
          <div class="detail-info">
            <h1 class="detail-title">${esc(item.title || 'Loading…')}</h1>
            <div class="detail-meta-row">
              ${item.rating ? `<span class="badge score">★ ${esc(item.rating)}</span>` : ''}
              ${item.year ? `<span class="badge">${esc(item.year)}</span>` : ''}
              ${item.runtime ? `<span class="badge">${esc(item.runtime)}</span>` : ''}
              <span class="badge accent">${d.type === 'anime' ? 'Anime' : (d.type === 'series' ? 'Series' : 'Movie')}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="detail-actions">
        <button class="btn btn-primary" data-play-ep="${playSeason}|${playEp}">${ICONS.play} ${playLabel}</button>
        <button class="btn btn-glass" data-detail-download="${playSeason}|${playEp}">${ICONS.download} Download</button>
      </div>

      ${d.type === 'anime' ? `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:0 var(--pad-x) 10px;">
          <span style="font-size:12.5px;font-weight:700;color:var(--text-2);">Audio Track</span>
          <div class="slide-switch" style="width:118px;">
            <div class="slide-switch-thumb" style="${d.audio === 'dub' ? 'transform:translateX(100%)' : ''}"></div>
            <button class="slide-switch-btn ${d.audio === 'sub' ? 'active' : ''}" data-detail-audio="sub" style="padding:4px 6px;font-size:11.5px;">SUB</button>
            <button class="slide-switch-btn ${d.audio === 'dub' ? 'active' : ''}" data-detail-audio="dub" style="padding:4px 6px;font-size:11.5px;">DUB</button>
          </div>
        </div>
      ` : ''}

      ${item.genres && item.genres.length ? `<div class="genre-tags">${item.genres.map(g => `<span class="genre-tag">${esc(g)}</span>`).join('')}</div>` : ''}
      ${item.description ? `<p class="detail-synopsis">${esc(item.description)}</p>` : ''}
      ${d.loading && d.type === 'series' && !item.seasons ? `<div class="empty-state" style="padding:24px;"><div class="spinner"></div></div>` : ''}

      ${renderAdaptiveEpisodes({ type: d.type, id: d.id, item, currentSeason: d.season, currentEpisode: hist ? hist.episode : 1, activeEpPage: d.epPage, isWatchView: false, seasonsData: item.seasons })}
      ${item.related && item.related.length ? renderRail('More Like This', item.related) : ''}
    `;
  }

  function renderWatchStatusAndControlsHtml(w, item) {
    const activeSrv = w.servers[w.activeServerIndex] || null;
    const probe = activeSrv ? w.probeMap[activeSrv.url] : null;
    const hasEpisodes = w.type === 'anime' || w.type === 'series';

    let dotClass = 'green';
    let latencyText = '';
    if (w.probing) { dotClass = 'probing'; latencyText = 'Selecting…'; }
    else if (activeSrv && activeSrv.kind === 'hls') { dotClass = 'green'; latencyText = 'Direct'; }
    else if (probe) { dotClass = !probe.reachable ? 'red' : (probe.latencyMs > 900 ? 'amber' : 'green'); latencyText = probe.reachable ? `${probe.latencyMs}ms` : ''; }

    const audioBtn = w.type === 'anime'
      ? `<button class="btn btn-glass btn-sm" data-watch-audio="${w.audio === 'sub' ? 'dub' : 'sub'}">${w.audio === 'sub' ? 'Switch DUB' : 'Switch SUB'}</button>`
      : '';

    const capBtn = (w.type === 'anime' && w.subtitles.length > 0 && activeSrv && activeSrv.kind !== 'hls')
      ? `<button class="btn btn-glass btn-sm ${w.activeSubIdx >= 0 ? 'saved' : ''}" data-open-cc-server="1">CC Captions</button>`
      : '';

    const episodesBelow = hasEpisodes
      ? renderAdaptiveEpisodes({ type: w.type, id: w.id, item, currentSeason: w.season, currentEpisode: w.episode, activeEpPage: w.epPage, isWatchView: true, seasonsData: item.seasons })
      : renderRail('Recommended Movies', (item.related && item.related.length) ? item.related : state.cinema.movies.filter(m => String(m.id) !== String(w.id)).slice(0, 14));

    return `
      <div class="watch-status-bar">
        <div class="server-status-pill">
          <span class="status-dot ${dotClass}"></span>
          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(activeSrv ? activeSrv.name : 'Connecting')}</span>
          ${latencyText ? `<span class="latency-txt">· ${esc(latencyText)}</span>` : ''}
        </div>
        ${hasEpisodes ? `
          <div class="watch-ep-nav">
            ${w.episode > 1 ? `<button class="btn btn-glass btn-sm" data-step-ep="-1">${ICONS.prev} Prev</button>` : ''}
            <button class="btn btn-accent btn-sm" data-step-ep="1">Next ${ICONS.next}</button>
          </div>
        ` : `<span class="latency-txt">${esc(item.runtime || 'Movie')}</span>`}
      </div>

      <div class="watch-controls">
        <div class="watch-controls-main">
          <button class="btn btn-glass btn-sm ${w.drawerOpen ? 'saved' : ''}" data-toggle-servers="1">
            ${ICONS.server} Servers (${w.servers.length})
          </button>
          <button class="btn btn-accent btn-sm" data-next-server="1">${ICONS.bolt} Next Best</button>
          ${audioBtn}
          ${capBtn}
        </div>
        <div class="watch-controls-icons">
          <button class="btn btn-glass btn-icon" data-reload-player="1" aria-label="Reload">${ICONS.refresh}</button>
          <button class="btn btn-glass btn-icon" data-watch-download="1" aria-label="Download">${ICONS.download}</button>
        </div>
      </div>

      ${w.drawerOpen ? `
        <div class="server-drawer">
          <div class="server-drawer-head"><span>${w.type === 'anime' ? 'Dedicated Anime Servers' : 'Cinema Servers'}</span><span>Tap to switch</span></div>
          <div class="server-list">
            ${w.servers.map((srv, idx) => {
              const p = w.probeMap[srv.url];
              const isAct = idx === w.activeServerIndex;
              let dc = 'green'; let ping = srv.tag;
              if (srv.kind === 'hls') { dc = 'green'; ping = 'Direct HLS'; }
              else if (p) { dc = !p.reachable ? 'red' : (p.latencyMs > 900 ? 'amber' : 'green'); ping = p.reachable ? `${p.latencyMs}ms` : 'Mirror'; }
              return `
                <button class="server-card ${isAct ? 'active' : ''}" data-pick-server="${idx}">
                  <div class="server-card-top"><span class="server-name">${esc(srv.name)}</span><span class="status-dot ${dc}"></span></div>
                  <div class="server-meta"><span>${esc(srv.tag)}</span><span>${esc(ping)}</span></div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      ${episodesBelow}
    `;
  }

  function updateWatchStatusAndControlsInPlace() {
    const slot = document.getElementById('bw-watch-controls-slot');
    if (slot) slot.innerHTML = renderWatchStatusAndControlsHtml(state.watch, state.watch.item || {});
    syncDockAndNavState();
  }

  function renderWatch() {
    const w = state.watch;
    const item = w.item || {};
    const saved = isInWatchlist(w.type, w.id);
    const subTitle = w.type === 'series' ? `Season ${w.season} · Episode ${w.episode}` : (w.type === 'anime' ? `Episode ${w.episode} · ${w.audio.toUpperCase()}` : (item.year || 'Movie'));

    return `
      <header class="watch-header">
        <button class="btn btn-glass btn-icon" data-go-back="1" aria-label="Home">${ICONS.back}</button>
        <div class="watch-title-wrap">
          <div class="watch-title">${esc(item.title || 'Watch Theater')}</div>
          <div class="watch-subtitle">${esc(subTitle)}</div>
        </div>
        <button id="bw-watch-save-btn" class="btn btn-glass btn-icon ${saved ? 'saved' : ''}" data-watch-save="1" aria-label="Save">${saved ? ICONS.check : ICONS.plus}</button>
      </header>

      <div id="bw-player-stage" class="player-stage">
        <div class="player-loading"><div class="spinner"></div><div style="font-size:13px;color:var(--text-2);font-weight:600;">Selecting best server…</div></div>
      </div>

      <div id="bw-watch-controls-slot">${renderWatchStatusAndControlsHtml(w, item)}</div>
    `;
  }

  function renderDownloadModalHtml() {
    const m = state.downloadModal;
    if (!m.open || !m.item) return '';
    const it = m.item; const isAni = it.type === 'anime';
    let body = '';
    if (m.resolving) {
      body = `<div style="display:flex;align-items:center;gap:12px;padding:18px 0;"><div class="spinner"></div><span style="color:var(--text-2);font-size:13.5px;">Resolving direct ${isAni ? 'Anime' : 'Cinema'} streams…</span></div>`;
    } else if (isAni) {
      const hls = m.animeResolved && m.animeResolved.streams && m.animeResolved.streams[0];
      const dlUrl = hls ? hls.url : `https://megaplay.buzz/stream/mal/${encodeURIComponent(it.malId || it.id)}/${m.episode}/${m.audio}`;
      const dlName = formatDownloadFilename(it, 1, m.episode, m.audio);
      body = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <span style="font-size:13px;font-weight:700;color:var(--text-2);">Audio Track</span>
          <div class="slide-switch" style="width:128px;">
            <div class="slide-switch-thumb" style="${m.audio === 'dub' ? 'transform:translateX(100%)' : ''}"></div>
            <button class="slide-switch-btn ${m.audio === 'sub' ? 'active' : ''}" data-dl-audio="sub">SUB</button>
            <button class="slide-switch-btn ${m.audio === 'dub' ? 'active' : ''}" data-dl-audio="dub">DUB</button>
          </div>
        </div>
        <div class="badge ${hls ? 'accent' : ''}" style="align-self:flex-start;">${hls ? '1080p Direct HLS Stream Ready' : 'Standard Embed Extractor'}</div>
        <button class="btn btn-primary" data-dl-dispatch="${esc(dlUrl)}|${esc(dlName)}|https://megaplay.buzz/|0">${ICONS.download} Download Ep ${m.episode} (${m.audio.toUpperCase()})</button>
        <button class="btn btn-glass" data-dl-batch="3">${ICONS.bolt} Queue Next 3 Episodes</button>
      `;
    } else {
      const tracks = m.cinemaTracks || [];
      if (tracks.length > 0) {
        body = `
          <div style="font-size:12.5px;font-weight:700;color:var(--text-2);">Select Audio Track (Direct HLS)</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${tracks.map(t => `<button class="btn btn-glass" style="justify-content:space-between;" data-dl-dispatch="${esc(t.url)}|${esc(`${formatDownloadFilename(it, m.season, m.episode, t.lang)} [${t.lang}]`)}|https://vidsrc.buzz/|0"><span>${esc(t.lang)}</span><span style="color:var(--accent);font-size:12px;">HLS HD →</span></button>`).join('')}
          </div>
        `;
      } else {
        const fbUrl = it.type === 'series' ? `https://www.vidy.st/tv/${encodeURIComponent(it.id)}/${m.season}/${m.episode}` : `https://www.vidy.st/movie/${encodeURIComponent(it.id)}`;
        body = `<button class="btn btn-primary" data-dl-dispatch="${esc(fbUrl)}|${esc(formatDownloadFilename(it, m.season, m.episode, 'English'))}|https://www.vidy.st/|0">${ICONS.download} Download with DownByIt</button>`;
      }
    }
    return `
      <div class="modal-backdrop" id="bw-dl-backdrop">
        <div class="modal-sheet">
          <div class="modal-head">
            <div style="min-width:0;"><div class="modal-title">${esc(it.title)}</div><div class="modal-sub">${isAni ? `Anime · Episode ${m.episode}` : (it.type === 'series' ? `Cinema Series · S${m.season} E${m.episode}` : `Cinema Feature Film`)}</div></div>
            <button class="btn btn-glass btn-icon" id="bw-dl-close" aria-label="Close">${ICONS.close}</button>
          </div>
          ${body}
        </div>
      </div>
    `;
  }

  function renderModalOnly() {
    let slot = document.getElementById('bw-modal-slot');
    if (!slot) { slot = document.createElement('div'); slot.id = 'bw-modal-slot'; document.body.appendChild(slot); }
    slot.innerHTML = renderDownloadModalHtml();
  }

  function render() {
    const root = document.getElementById('app');
    if (!root) return;
    const isImmersive = state.route.startsWith('#/watch/') || state.route.startsWith('#/detail/');
    root.classList.toggle('immersive-page', isImmersive);

    if (state.route.startsWith('#/detail/')) root.innerHTML = renderDetail();
    else if (state.route.startsWith('#/watch/')) root.innerHTML = renderWatch();
    else if (state.route.startsWith('#/search')) {
      root.innerHTML = renderSearch();
      document.getElementById('bw-search-input')?.addEventListener('input', e => onSearchInput(e.target.value));
    } else if (state.route.startsWith('#/watchlist')) root.innerHTML = renderWatchlist();
    else root.innerHTML = renderHome();

    renderModalOnly();
    syncDockAndNavState();
  }

  /* ===================== EVENTS ============================================ */

  document.addEventListener('click', async (e) => {
    const t = e.target.closest('[data-set-mode],[data-genre],[data-open-detail],[data-hero-watch],[data-hero-save],[data-hero-dot],[data-hero-open],[data-resume],[data-remove-hist],[data-offline-task],[data-open-library],[data-search-scope],[data-search-genre],[data-clear-recents],[data-quick-search],[data-wl-tab],[data-clear-history],[data-go-back],[data-detail-save],[data-detail-audio],[data-ep-page],[data-detail-season],[data-play-ep],[data-detail-download],[data-next-server],[data-toggle-servers],[data-pick-server],[data-reload-player],[data-watch-download],[data-watch-audio],[data-step-ep],[data-watch-ep],[data-watch-ep-page],[data-watch-season],[data-watch-save],[data-open-cc-server],[data-req-fullscreen],[data-dl-audio],[data-dl-dispatch],[data-dl-batch],#bw-search-clear,#bw-dl-close,#bw-dl-backdrop');
    if (!t) return;

    if (t.id === 'bw-dl-close' || (t.id === 'bw-dl-backdrop' && e.target === t)) { state.downloadModal.open = false; renderModalOnly(); syncDockAndNavState(); return; }
    if (t.id === 'bw-search-clear') { const inp = document.getElementById('bw-search-input'); if (inp) { inp.value = ''; inp.focus(); } onSearchInput(''); return; }
    if (t.dataset.removeHist) { e.stopPropagation(); const [type, id] = t.dataset.removeHist.split('|'); removeHistoryEntry(type, id); return; }

    if (t.dataset.setMode) {
      const next = t.dataset.setMode === 'anime' ? 'anime' : 'cinema';
      if (state.mode !== next) {
        state.mode = next; state.heroIndex = 0; state.selectedGenre = 'All'; state.genreItems = [];
        saveJson(KEYS.MODE, next); syncDockAndNavState(); render();
        if (state.route.startsWith('#/search') && state.search.query.trim()) onSearchInput(state.search.query);
        if (next === 'anime' && !state.catalogLoaded.anime) { await loadAnimeCatalog(); if (state.route === '#/home' || state.route.startsWith('#/search')) render(); }
        else if (next === 'cinema' && !state.catalogLoaded.cinema) { await loadCinemaCatalog(); if (state.route === '#/home' || state.route.startsWith('#/search')) render(); }
        startHeroTimer();
      }
      return;
    }

    if (t.dataset.genre) { loadGenreItems(t.dataset.genre); return; }
    if (t.dataset.heroDot != null) { e.stopPropagation(); state.heroIndex = Number(t.dataset.heroDot) || 0; const s = document.getElementById('bw-hero-slot'); if (s) s.innerHTML = renderHeroCard(); startHeroTimer(); return; }

    if (t.dataset.heroWatch) {
      e.stopPropagation(); const [type, id] = t.dataset.heroWatch.split('|'); const h = getHistoryFor(type, id);
      const a = type === 'anime' ? ((h && h.audio) || state.prefAnimeAudio) : 'sub';
      navigate(`#/watch/${encodeURIComponent(type)}/${encodeURIComponent(id)}${h ? `?s=${h.season}&e=${h.episode}&a=${a}` : `?a=${a}`}`);
      return;
    }
    if (t.dataset.heroSave) { e.stopPropagation(); const [type, id] = t.dataset.heroSave.split('|'); const it = state.itemCache.get(cacheKey(type, id)); if (it) toggleWatchlist(it); return; }
    if (t.dataset.heroOpen) { const [type, id] = t.dataset.heroOpen.split('|'); navigate(`#/detail/${encodeURIComponent(type)}/${encodeURIComponent(id)}`); return; }
    if (t.dataset.openDetail) { const [type, id] = t.dataset.openDetail.split('|'); navigate(`#/detail/${encodeURIComponent(type)}/${encodeURIComponent(id)}`); return; }
    if (t.dataset.resume) { const [type, id, s, ep, audio] = t.dataset.resume.split('|'); navigate(`#/watch/${encodeURIComponent(type)}/${encodeURIComponent(id)}?s=${s}&e=${ep}&a=${audio || state.prefAnimeAudio}`); return; }
    if (t.dataset.offlineTask) { if (t.dataset.offlineDone === '1' && window.DownByIt?.openFile) window.DownByIt.openFile(t.dataset.offlineTask); else window.DownByIt?.openNativeTab?.('files'); return; }
    if (t.dataset.openLibrary) { window.DownByIt?.openNativeTab?.('files'); return; }

    if (t.dataset.searchScope) { if (state.mode === 'anime') state.search.animeScope = t.dataset.searchScope; else state.search.cinemaScope = t.dataset.searchScope; render(); if (state.search.query.trim()) onSearchInput(state.search.query); return; }
    if (t.dataset.searchGenre) { selectSearchGenre(t.dataset.searchGenre); return; }
    if (t.dataset.clearRecents) { if (state.mode === 'anime') { state.recentsAnime = []; saveJson(KEYS.RECENTS_ANIME, []); } else { state.recentsCinema = []; saveJson(KEYS.RECENTS_CINEMA, []); } updateSearchResultsDom(); toast('Search history cleared'); return; }
    if (t.dataset.quickSearch) { state.search.query = t.dataset.quickSearch; render(); onSearchInput(t.dataset.quickSearch); return; }
    if (t.dataset.wlTab) { state.watchlistTab = t.dataset.wlTab; render(); return; }
    if (t.dataset.clearHistory) { if (state.mode === 'anime') { state.historyAnime = []; saveJson(KEYS.HIST_ANIME, []); } else { state.historyCinema = []; saveJson(KEYS.HIST_CINEMA, []); } toast('Watch history cleared'); render(); return; }

    if (t.dataset.goBack) { window.__downByItBack(); return; }
    if (t.dataset.detailSave) { toggleWatchlist(state.detail.item); return; }
    if (t.dataset.detailAudio) { state.detail.audio = t.dataset.detailAudio === 'dub' ? 'dub' : 'sub'; state.prefAnimeAudio = state.detail.audio; saveJson(KEYS.PREF_ANIME_AUDIO, state.prefAnimeAudio); render(); return; }
    if (t.dataset.epPage != null) { state.detail.epPage = Number(t.dataset.epPage) || 0; render(); return; }
    if (t.dataset.detailSeason != null) { state.detail.season = Number(t.dataset.detailSeason) || 1; state.detail.epPage = 0; render(); return; }
    if (t.dataset.playEp) { const [s, ep] = t.dataset.playEp.split('|').map(Number); navigate(`#/watch/${encodeURIComponent(state.detail.type)}/${encodeURIComponent(state.detail.id)}?s=${s || 1}&e=${ep || 1}&a=${state.detail.audio}`); return; }
    if (t.dataset.detailDownload) { const [s, ep] = t.dataset.detailDownload.split('|').map(Number); openBetterWorkDownloadSheet(state.detail.item, s || 1, ep || 1, state.detail.audio); return; }

    if (t.dataset.nextServer) { nextBestServer(); return; }
    if (t.dataset.reqFullscreen) { requestPlayerFullscreen(); return; }
    if (t.dataset.toggleServers) { state.watch.drawerOpen = !state.watch.drawerOpen; updateWatchStatusAndControlsInPlace(); return; }
    if (t.dataset.pickServer != null) { selectWatchServer(Number(t.dataset.pickServer)); return; }
    if (t.dataset.reloadPlayer) { state.watch.frameLoaded = false; mountActivePlayer(); toast('Reloading stream…'); return; }
    if (t.dataset.watchDownload) { openBetterWorkDownloadSheet(state.watch.item, state.watch.season, state.watch.episode, state.watch.audio); return; }

    if (t.dataset.openCcServer) {
      const hlsIdx = state.watch.servers.findIndex(s => s.kind === 'hls');
      if (hlsIdx >= 0) {
        state.prefCaptions = true; saveJson(KEYS.PREF_CAPTIONS, true);
        state.watch.activeSubIdx = 0;
        selectWatchServer(hlsIdx);
        toast('Captions enabled');
      } else { toast('No captions track for this episode'); }
      return;
    }

    if (t.dataset.dlAudio) { const n = t.dataset.dlAudio === 'dub' ? 'dub' : 'sub'; state.prefAnimeAudio = n; saveJson(KEYS.PREF_ANIME_AUDIO, n); openBetterWorkDownloadSheet(state.downloadModal.item, state.downloadModal.season, state.downloadModal.episode, n); return; }
    if (t.dataset.dlDispatch) { const [url, title, ref, q] = t.dataset.dlDispatch.split('|'); const item = state.downloadModal.item; state.downloadModal.open = false; syncDockAndNavState(); renderModalOnly(); dispatchDownloadToDownByIt(url, title, item ? (item.poster || item.backdrop) : '', ref, q === '1'); return; }
    if (t.dataset.dlBatch) { queueNextAnimeEpisodes(Number(t.dataset.dlBatch) || 3); return; }

    if (t.dataset.watchAudio) {
      const nextAudio = t.dataset.watchAudio === 'dub' ? 'dub' : 'sub';
      state.prefAnimeAudio = nextAudio; saveJson(KEYS.PREF_ANIME_AUDIO, nextAudio);
      navigate(`#/watch/${encodeURIComponent(state.watch.type)}/${encodeURIComponent(state.watch.id)}?s=${state.watch.season}&e=${state.watch.episode}&a=${nextAudio}`);
      return;
    }
    if (t.dataset.watchEpPage != null) { state.watch.epPage = Number(t.dataset.watchEpPage) || 0; updateWatchStatusAndControlsInPlace(); return; }
    if (t.dataset.stepEp) { const nextEp = Math.max(1, state.watch.episode + (Number(t.dataset.stepEp) || 0)); navigate(`#/watch/${encodeURIComponent(state.watch.type)}/${encodeURIComponent(state.watch.id)}?s=${state.watch.season}&e=${nextEp}&a=${state.watch.audio}`); return; }
    if (t.dataset.watchEp) { const [s, ep] = t.dataset.watchEp.split('|').map(Number); navigate(`#/watch/${encodeURIComponent(state.watch.type)}/${encodeURIComponent(state.watch.id)}?s=${s || 1}&e=${ep || 1}&a=${state.watch.audio}`); return; }
    if (t.dataset.watchSeason) { state.watch.season = Number(t.dataset.watchSeason) || 1; state.watch.epPage = 0; updateWatchStatusAndControlsInPlace(); return; }
    if (t.dataset.watchSave) {
      const curItem = state.watch.item;
      if (curItem) {
        const isAni = curItem.type === 'anime';
        const list = isAni ? state.watchlistAnime : state.watchlistCinema;
        const idx = list.findIndex(x => String(x.id) === String(curItem.id));
        if (idx >= 0) { list.splice(idx, 1); toast('Removed from My List'); }
        else { list.unshift({ ...curItem }); toast('Added to My List'); }
        saveJson(isAni ? KEYS.WL_ANIME : KEYS.WL_CINEMA, list);
        const btn = document.getElementById('bw-watch-save-btn');
        if (btn) { const savedNow = isInWatchlist(curItem.type, curItem.id); btn.classList.toggle('saved', savedNow); btn.innerHTML = savedNow ? ICONS.check : ICONS.plus; }
      }
      return;
    }
  });

  function boot() {
    if (window.DownByIt && window.DownByIt.getDownloads) state.downloads = window.DownByIt.getDownloads();
    syncDockAndNavState();
    handleRouteChange();
  }

  window.addEventListener('hashchange', handleRouteChange);
  window.addEventListener('downbyit-ready', () => {
    if (window.DownByIt && window.DownByIt.getDownloads) state.downloads = window.DownByIt.getDownloads();
    syncDockAndNavState();
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
