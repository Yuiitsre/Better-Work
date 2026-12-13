(() => {
  'use strict';

  /* ============================================================================
   * BETTER WORK v2.0 — True OLED Cinema & Anime Extension for DownByIt
   * ============================================================================ */

  const STORAGE_KEYS = {
    MODE: 'bw_media_mode_v2',
    WATCHLIST: 'bw_watchlist_v2',
    HISTORY: 'bw_history_v2',
    RECENTS: 'bw_recent_searches_v2',
    SERVER_STATS: 'bw_server_stats_v2'
  };

  const CINEMA_GENRES = [
    'All', 'Action', 'Sci-Fi', 'Thriller', 'Drama', 'Crime', 'Comedy', 'Horror', 'Fantasy', 'Animation'
  ];

  const ANIME_GENRES = [
    'All', 'Action', 'Fantasy', 'Adventure', 'Sci-Fi', 'Mystery', 'Psychological', 'Comedy', 'Romance', 'Drama'
  ];

  const ICONS = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.14v14l11-7-11-7z"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><path d="M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66l.1-.16L13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15L11 21z"/></svg>',
    server: '<svg viewBox="0 0 24 24"><path d="M4 5h16v4H4V5zm0 5h16v4H4v-4zm0 5h16v4H4v-4zm2-8v1h2V7H6zm0 5v1h2v-1H6zm0 5v1h2v-1H6z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24"><path d="M17.65 6.35A7.96 7.96 0 0 0 12 4a8 8 0 1 0 7.75 10h-2.09A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>',
    film: '<svg viewBox="0 0 24 24"><path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>'
  };

  /* ============================== STATE ==================================== */

  const state = {
    mode: loadJson(STORAGE_KEYS.MODE, 'cinema') === 'anime' ? 'anime' : 'cinema',
    route: window.location.hash || '#/home',
    heroIndex: 0,
    heroTimer: null,
    selectedGenre: 'All',
    genreItems: [],
    genreLoading: false,

    catalogLoaded: { cinema: false, anime: false },
    cinema: {
      hero: [],
      top10: [],
      movies: [],
      series: []
    },
    anime: {
      hero: [],
      top10: [],
      airing: [],
      topRated: [],
      movies: []
    },

    itemCache: new Map(),
    detailCache: new Map(),
    downloads: [],

    watchlist: loadJson(STORAGE_KEYS.WATCHLIST, []),
    history: loadJson(STORAGE_KEYS.HISTORY, []),
    recentSearches: loadJson(STORAGE_KEYS.RECENTS, []),
    serverStats: loadJson(STORAGE_KEYS.SERVER_STATS, {}),

    watchlistTab: 'saved',

    search: {
      query: '',
      scope: 'all',
      results: [],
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
      audio: 'sub',
      expandedDesc: false
    },

    watch: {
      type: null,
      id: null,
      item: null,
      season: 1,
      episode: 1,
      audio: 'sub',
      servers: [],
      probeMap: {},
      activeServerIndex: 0,
      failedIds: new Set(),
      probing: false,
      frameLoaded: false,
      drawerOpen: false,
      episodesOpen: false,
      stallVisible: false,
      stallTimer: null,
      sessionSeq: 0
    }
  };

  /* ============================== UTILITIES ================================ */

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function stripHtml(text) {
    return String(text || '')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cacheKey(type, id) {
    return `${type}:${id}`;
  }

  function registerItem(item) {
    if (!item || !item.id || !item.type) return item;
    const key = cacheKey(item.type, item.id);
    const prev = state.itemCache.get(key) || {};
    const merged = {
      ...prev,
      ...item,
      malId: item.malId || prev.malId || null,
      poster: item.poster || prev.poster || '',
      backdrop: item.backdrop || prev.backdrop || item.poster || prev.poster || '',
      genres: (item.genres && item.genres.length) ? item.genres : (prev.genres || []),
      description: item.description || prev.description || ''
    };
    state.itemCache.set(key, merged);
    return merged;
  }

  function toast(msg) {
    if (window.DownByIt && window.DownByIt.showToast) {
      window.DownByIt.showToast(msg);
    }
  }

  async function apiFetchJson(url, opts = {}) {
    if (window.DownByIt && window.DownByIt.fetch) {
      const res = await window.DownByIt.fetch(url, opts);
      if (!res || !res.ok) throw new Error(`HTTP ${res ? res.status : 0}`);
      return JSON.parse(res.text || '{}');
    }
    const res = await fetch(url, opts);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  function syncDockForMode() {
    document.body.classList.toggle('mode-anime', state.mode === 'anime');
    if (window.DownByIt && window.DownByIt.setNavigation) {
      window.DownByIt.setNavigation([
        {
          id: 'home',
          label: state.mode === 'anime' ? 'Anime' : 'Cinema',
          icon: state.mode === 'anime' ? 'sparkles' : 'movies',
          kind: 'extension_view',
          route: '#/home'
        },
        { id: 'search', label: 'Search', icon: 'search', kind: 'extension_view', route: '#/search' },
        { id: 'watchlist', label: 'My List', icon: 'bookmark', kind: 'extension_view', route: '#/watchlist' },
        { id: 'files', label: 'Library', icon: 'files', kind: 'native_files' },
        { id: 'settings', label: 'Settings', icon: 'settings', kind: 'native_settings' }
      ]);
    }
  }

  function setDockVisibility(visible) {
    if (window.DownByIt && window.DownByIt.setDockVisible) {
      window.DownByIt.setDockVisible(visible);
    }
  }

  /* ===================== FUZZY SEARCH ENGINE (Better Work) ================= */

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function levenshtein(a, b, maxDist = 3) {
    if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
    const lenA = a.length;
    const lenB = b.length;
    let prev = new Array(lenB + 1);
    let curr = new Array(lenB + 1);
    for (let j = 0; j <= lenB; j++) prev[j] = j;
    for (let i = 1; i <= lenA; i++) {
      curr[0] = i;
      let rowMin = i;
      for (let j = 1; j <= lenB; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
        curr[j] = val;
        if (val < rowMin) rowMin = val;
      }
      if (rowMin > maxDist) return maxDist + 1;
      const tmp = prev;
      prev = curr;
      curr = tmp;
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
    if (!qTokens.length) return 0;

    let tokenScore = 0;
    let matchedCount = 0;
    for (const qt of qTokens) {
      let best = 0;
      for (const tt of tTokens) {
        if (tt === qt) { best = Math.max(best, 160); break; }
        if (tt.startsWith(qt)) { best = Math.max(best, 130); }
        else if (qt.length >= 3) {
          const dist = levenshtein(qt, tt, qt.length >= 6 ? 2 : 1);
          if (dist === 1) best = Math.max(best, 95);
          else if (dist === 2) best = Math.max(best, 60);
        }
      }
      if (best === 0 && genres.includes(qt)) best = 45;
      if (best > 0) matchedCount++;
      tokenScore += best;
    }

    if (matchedCount === 0) return 0;
    const coverageBonus = matchedCount === qTokens.length ? 140 : 0;
    const ratingBoost = Math.round((parseFloat(item.rating) || 0) * 4);
    return tokenScore + coverageBonus + ratingBoost;
  }

  /* ===================== VERIFIED STREAMING SERVERS ======================== */

  function buildServersFor(type, id, item, season, episode, audio) {
    const s = Math.max(1, Number(season) || 1);
    const e = Math.max(1, Number(episode) || 1);

    if (type === 'anime') {
      const anilistId = String(id);
      const malId = item && item.malId ? String(item.malId) : null;
      const isDub = audio === 'dub';
      const cat = isDub ? 'dub' : 'sub';
      const list = [];

      if (malId) {
        list.push({
          id: 'anikoto',
          name: 'Anikoto HD',
          tag: 'Primary',
          tier: 1,
          url: `https://gogoanime.me.uk/newplayer.php?mal_id=${encodeURIComponent(malId)}&ep=${e}&category=${cat}`
        });
      }
      list.push(
        {
          id: 'videasy_anime',
          name: 'Videasy Cloud',
          tag: 'Fast HD',
          tier: 1,
          url: `https://player.videasy.net/anime/${encodeURIComponent(anilistId)}/${e}?color=a855f7&dub=${isDub ? 1 : 0}`
        },
        {
          id: 'vidlink_anime',
          name: 'VidLink Pro',
          tag: 'HLS',
          tier: 2,
          url: `https://vidlink.pro/anime/${encodeURIComponent(anilistId)}/${e}/${cat}`
        },
        {
          id: 'vidsrc_anime',
          name: 'VidSrc Anime',
          tag: 'Mirror',
          tier: 2,
          url: `https://vidsrc.cc/v2/embed/anime/ani${encodeURIComponent(anilistId)}/${e}/${cat}`
        }
      );
      if (malId) {
        list.push({
          id: 'gogo_beta',
          name: 'Gogo Beta',
          tag: 'Backup',
          tier: 3,
          url: `https://gogoanime.me.uk/newplayer.php?mal_id=${encodeURIComponent(malId)}&ep=${e}&category=${cat}&mirror=beta`
        });
      }
      return list;
    }

    const imdbId = encodeURIComponent(String(id));
    if (type === 'series') {
      return [
        { id: 'vidy', name: 'Vidy Stream', tag: 'Primary', tier: 1, url: `https://www.vidy.st/tv/${imdbId}/${s}/${e}` },
        { id: 'nontongo', name: 'NontonGo', tag: 'Fast HD', tier: 1, url: `https://www.nontongo.win/embed/tv/${imdbId}/${s}/${e}` },
        { id: 'autoembed', name: 'AutoEmbed Pro', tag: 'Multi', tier: 1, url: `https://player.autoembed.co/embed/tv/${imdbId}/${s}/${e}` },
        { id: 'filmu', name: 'Filmu Multi-Audio', tag: 'Hindi/Eng', tier: 2, url: `https://embed.filmu.in/tv/${imdbId}/${s}/${e}` },
        { id: 'vidsrc_pm', name: 'VidSrc PM', tag: 'Stable', tier: 2, url: `https://vidsrc.pm/embed/tv/${imdbId}/${s}/${e}` },
        { id: 'vidsrc_cc', name: 'VidSrc CC', tag: 'HLS', tier: 2, url: `https://vidsrc.cc/v2/embed/tv/${imdbId}/${s}/${e}` },
        { id: 'multiembed', name: 'MultiEmbed VIP', tag: 'VIP', tier: 3, url: `https://multiembed.mov/?video_id=${imdbId}&s=${s}&e=${e}` },
        { id: 'vidbolt', name: 'VidBolt', tag: 'Backup', tier: 3, url: `https://vidbolt.xyz/embed/tv/${imdbId}/${s}/${e}` }
      ];
    }

    return [
      { id: 'vidy', name: 'Vidy Stream', tag: 'Primary', tier: 1, url: `https://www.vidy.st/movie/${imdbId}` },
      { id: 'nontongo', name: 'NontonGo', tag: 'Fast HD', tier: 1, url: `https://www.nontongo.win/embed/movie/${imdbId}` },
      { id: 'autoembed', name: 'AutoEmbed Pro', tag: 'Multi', tier: 1, url: `https://player.autoembed.co/embed/movie/${imdbId}` },
      { id: 'filmu', name: 'Filmu Multi-Audio', tag: 'Hindi/Eng', tier: 2, url: `https://embed.filmu.in/movie/${imdbId}` },
      { id: 'vidsrc_pm', name: 'VidSrc PM', tag: 'Stable', tier: 2, url: `https://vidsrc.pm/embed/movie/${imdbId}` },
      { id: 'vidsrc_cc', name: 'VidSrc CC', tag: 'HLS', tier: 2, url: `https://vidsrc.cc/v2/embed/movie/${imdbId}` },
      { id: 'multiembed', name: 'MultiEmbed VIP', tag: 'VIP', tier: 3, url: `https://multiembed.mov/?video_id=${imdbId}` },
      { id: 'vidbolt', name: 'VidBolt', tag: 'Backup', tier: 3, url: `https://vidbolt.xyz/embed/movie/${imdbId}` }
    ];
  }

  function scoreServer(server, probe, failedIds) {
    if (failedIds && failedIds.has(server.id)) return -9999;
    let score = server.tier === 1 ? 150 : (server.tier === 2 ? 90 : 40);

    const hist = state.serverStats[server.id];
    if (hist) {
      const total = (hist.ok || 0) + (hist.fail || 0);
      if (total > 0) {
        score += Math.round(((hist.ok || 0) / total) * 160);
      }
    }

    if (probe) {
      if (probe.reachable) {
        score += 500;
        score += Math.max(0, 260 - Math.round((probe.latencyMs || 800) / 5));
      } else {
        score -= 350;
      }
    }
    return score;
  }

  function recordServerOutcome(serverId, ok) {
    if (!serverId) return;
    const prev = state.serverStats[serverId] || { ok: 0, fail: 0 };
    if (ok) prev.ok = Math.min(50, (prev.ok || 0) + 1);
    else prev.fail = Math.min(50, (prev.fail || 0) + 1);
    state.serverStats[serverId] = prev;
    saveJson(STORAGE_KEYS.SERVER_STATS, state.serverStats);
  }

  /* ===================== DATA PROVIDERS (Cinemeta + AniList) =============== */

  function mapCinemeta(meta, type) {
    if (!meta || !meta.id) return null;
    const yr = String(meta.releaseInfo || meta.year || '').slice(0, 4);
    const rating = meta.imdbRating && meta.imdbRating !== 'N/A' ? String(meta.imdbRating) : '';
    return registerItem({
      id: String(meta.id),
      type: type === 'series' ? 'series' : 'movie',
      universe: 'cinema',
      title: meta.name || 'Untitled',
      altTitle: '',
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
    const titleObj = media.title || {};
    const primary = titleObj.english || titleObj.romaji || titleObj.native || 'Untitled Anime';
    const alt = titleObj.romaji && titleObj.romaji !== primary ? titleObj.romaji : '';
    const score = media.averageScore ? (media.averageScore / 10).toFixed(1) : '';
    return registerItem({
      id: String(media.id),
      malId: media.idMal ? String(media.idMal) : null,
      type: 'anime',
      universe: 'anime',
      title: primary,
      altTitle: alt,
      poster: (media.coverImage && (media.coverImage.extraLarge || media.coverImage.large)) || '',
      backdrop: media.bannerImage || (media.coverImage && (media.coverImage.extraLarge || media.coverImage.large)) || '',
      year: media.seasonYear ? String(media.seasonYear) : '',
      rating: score,
      episodes: media.episodes || (media.nextAiringEpisode ? media.nextAiringEpisode.episode - 1 : 0) || 0,
      status: media.status || '',
      format: media.format || 'TV',
      runtime: media.duration ? `${media.duration}m` : '',
      genres: Array.isArray(media.genres) ? media.genres.slice(0, 4) : [],
      description: stripHtml(media.description || '')
    });
  }

  async function queryAniList(query, variables = {}) {
    const data = await apiFetchJson('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ query, variables })
    });
    return data && data.data ? data.data : {};
  }

  const ANILIST_FIELDS = `
    id idMal
    title { english romaji }
    coverImage { extraLarge large }
    bannerImage
    averageScore seasonYear episodes format status duration genres
    nextAiringEpisode { episode }
    description(asHtml: false)
  `;

  async function loadCinemaCatalog() {
    if (state.catalogLoaded.cinema) return;
    try {
      const [moviesRes, seriesRes] = await Promise.all([
        apiFetchJson('https://v3-cinemeta.strem.io/catalog/movie/top.json'),
        apiFetchJson('https://v3-cinemeta.strem.io/catalog/series/top.json')
      ]);
      const movies = (moviesRes.metas || []).slice(0, 36).map(m => mapCinemeta(m, 'movie')).filter(Boolean);
      const series = (seriesRes.metas || []).slice(0, 36).map(m => mapCinemeta(m, 'series')).filter(Boolean);

      const interleaved = [];
      for (let i = 0; i < 12; i++) {
        if (movies[i]) interleaved.push(movies[i]);
        if (series[i]) interleaved.push(series[i]);
      }

      state.cinema.hero = interleaved.filter(x => x.backdrop).slice(0, 5);
      state.cinema.top10 = interleaved.slice(0, 10);
      state.cinema.movies = movies;
      state.cinema.series = series;
      state.catalogLoaded.cinema = true;
    } catch (e) {
      console.error('Cinema catalog error:', e);
    }
  }

  async function loadAnimeCatalog() {
    if (state.catalogLoaded.anime) return;
    try {
      const q = `query {
        trending: Page(page: 1, perPage: 16) {
          media(type: ANIME, sort: TRENDING_DESC, isAdult: false) { ${ANILIST_FIELDS} }
        }
        airing: Page(page: 1, perPage: 16) {
          media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC, isAdult: false) { ${ANILIST_FIELDS} }
        }
        topRated: Page(page: 1, perPage: 18) {
          media(type: ANIME, sort: SCORE_DESC, isAdult: false) { ${ANILIST_FIELDS} }
        }
        movies: Page(page: 1, perPage: 16) {
          media(type: ANIME, format: MOVIE, sort: POPULARITY_DESC, isAdult: false) { ${ANILIST_FIELDS} }
        }
      }`;
      const d = await queryAniList(q);
      const trending = ((d.trending && d.trending.media) || []).map(mapAniList).filter(Boolean);
      const airing = ((d.airing && d.airing.media) || []).map(mapAniList).filter(Boolean);
      const topRated = ((d.topRated && d.topRated.media) || []).map(mapAniList).filter(Boolean);
      const movies = ((d.movies && d.movies.media) || []).map(mapAniList).filter(Boolean);

      state.anime.hero = trending.filter(x => x.backdrop).slice(0, 5);
      state.anime.top10 = trending.slice(0, 10);
      state.anime.airing = airing;
      state.anime.topRated = topRated;
      state.anime.movies = movies;
      state.catalogLoaded.anime = true;
    } catch (e) {
      console.error('Anime catalog error:', e);
    }
  }

  async function loadGenreItems(genre) {
    state.selectedGenre = genre;
    if (genre === 'All') {
      state.genreItems = [];
      state.genreLoading = false;
      render();
      return;
    }
    state.genreLoading = true;
    render();
    try {
      if (state.mode === 'anime') {
        const q = `query($g: String) {
          Page(page: 1, perPage: 24) {
            media(type: ANIME, genre: $g, sort: POPULARITY_DESC, isAdult: false) { ${ANILIST_FIELDS} }
          }
        }`;
        const d = await queryAniList(q, { g: genre });
        state.genreItems = ((d.Page && d.Page.media) || []).map(mapAniList).filter(Boolean);
      } else {
        const gEnc = encodeURIComponent(genre);
        const [mRes, sRes] = await Promise.all([
          apiFetchJson(`https://v3-cinemeta.strem.io/catalog/movie/top/genre=${gEnc}.json`).catch(() => ({ metas: [] })),
          apiFetchJson(`https://v3-cinemeta.strem.io/catalog/series/top/genre=${gEnc}.json`).catch(() => ({ metas: [] }))
        ]);
        const ms = (mRes.metas || []).slice(0, 15).map(m => mapCinemeta(m, 'movie')).filter(Boolean);
        const ss = (sRes.metas || []).slice(0, 15).map(m => mapCinemeta(m, 'series')).filter(Boolean);
        const mixed = [];
        for (let i = 0; i < 15; i++) {
          if (ms[i]) mixed.push(ms[i]);
          if (ss[i]) mixed.push(ss[i]);
        }
        state.genreItems = mixed;
      }
    } catch (_) {
      state.genreItems = [];
    }
    state.genreLoading = false;
    render();
  }

  async function fetchItemDetail(type, id) {
    const key = cacheKey(type, id);
    if (state.detailCache.has(key)) return state.detailCache.get(key);

    if (type === 'anime') {
      const q = `query($id: Int) {
        Media(id: $id, type: ANIME) {
          ${ANILIST_FIELDS}
          recommendations(page: 1, perPage: 10, sort: RATING_DESC) {
            nodes {
              mediaRecommendation { ${ANILIST_FIELDS} }
            }
          }
        }
      }`;
      const d = await queryAniList(q, { id: Number(id) });
      const mapped = mapAniList(d.Media);
      if (mapped) {
        const recs = ((d.Media && d.Media.recommendations && d.Media.recommendations.nodes) || [])
          .map(n => n && n.mediaRecommendation ? mapAniList(n.mediaRecommendation) : null)
          .filter(Boolean);
        mapped.related = recs;
        if (!mapped.episodes || mapped.episodes < 1) mapped.episodes = 24;
        state.detailCache.set(key, mapped);
        return mapped;
      }
      return state.itemCache.get(key) || null;
    }

    const res = await apiFetchJson(`https://v3-cinemeta.strem.io/meta/${type}/${encodeURIComponent(id)}.json`);
    const meta = res.meta || {};
    const mapped = mapCinemeta(meta, type) || state.itemCache.get(key);
    if (mapped) {
      mapped.cast = Array.isArray(meta.cast) ? meta.cast.slice(0, 6) : [];
      mapped.director = Array.isArray(meta.director) ? meta.director.join(', ') : '';
      if (type === 'series' && Array.isArray(meta.videos)) {
        const seasonsMap = {};
        for (const v of meta.videos) {
          const sn = Number(v.season);
          const ep = Number(v.episode);
          if (!sn || sn < 1 || !ep || ep < 1) continue;
          if (!seasonsMap[sn]) seasonsMap[sn] = [];
          seasonsMap[sn].push({
            season: sn,
            episode: ep,
            title: v.name || v.title || `Episode ${ep}`,
            overview: v.overview || '',
            thumb: v.thumbnail || mapped.backdrop || ''
          });
        }
        Object.keys(seasonsMap).forEach(sn => {
          seasonsMap[sn].sort((a, b) => a.episode - b.episode);
        });
        mapped.seasons = seasonsMap;
      }
      state.detailCache.set(key, mapped);
    }
    return mapped;
  }

  /* ===================== WATCHLIST & HISTORY =============================== */

  function isInWatchlist(type, id) {
    return state.watchlist.some(x => x.type === type && String(x.id) === String(id));
  }

  function toggleWatchlist(item) {
    if (!item) return;
    const idx = state.watchlist.findIndex(x => x.type === item.type && String(x.id) === String(item.id));
    if (idx >= 0) {
      state.watchlist.splice(idx, 1);
      toast('Removed from My List');
    } else {
      state.watchlist.unshift({
        id: String(item.id),
        malId: item.malId || null,
        type: item.type,
        universe: item.type === 'anime' ? 'anime' : 'cinema',
        title: item.title,
        poster: item.poster || '',
        backdrop: item.backdrop || item.poster || '',
        year: item.year || '',
        rating: item.rating || '',
        episodes: item.episodes || 0
      });
      toast('Added to My List');
    }
    saveJson(STORAGE_KEYS.WATCHLIST, state.watchlist);
    render();
  }

  function recordHistory(item, season, episode, audio) {
    if (!item) return;
    const entry = {
      id: String(item.id),
      malId: item.malId || null,
      type: item.type,
      universe: item.type === 'anime' ? 'anime' : 'cinema',
      title: item.title,
      poster: item.poster || '',
      backdrop: item.backdrop || item.poster || '',
      year: item.year || '',
      rating: item.rating || '',
      season: Number(season) || 1,
      episode: Number(episode) || 1,
      audio: audio || 'sub',
      updatedAt: Date.now()
    };
    state.history = [
      entry,
      ...state.history.filter(x => !(x.type === entry.type && String(x.id) === entry.id))
    ].slice(0, 40);
    saveJson(STORAGE_KEYS.HISTORY, state.history);
  }

  function getHistoryFor(type, id) {
    return state.history.find(x => x.type === type && String(x.id) === String(id)) || null;
  }

  /* ===================== NAVIGATION & ROUTING ============================== */

  function navigate(hash) {
    if (window.location.hash === hash) {
      handleRouteChange();
    } else {
      window.location.hash = hash;
    }
  }

  window.__downByItNavigate = (route) => {
    const clean = route && route.startsWith('#') ? route : `#${route || '/home'}`;
    navigate(clean);
  };

  window.__downByItDownloadsUpdated = (list) => {
    state.downloads = Array.isArray(list) ? list : [];
    if (state.route.startsWith('#/home') || state.route === '#' || state.route === '#/') {
      render();
    }
  };

  function clearWatchTimers() {
    if (state.watch.stallTimer) {
      clearTimeout(state.watch.stallTimer);
      state.watch.stallTimer = null;
    }
  }

  function clearHeroTimer() {
    if (state.heroTimer) {
      clearInterval(state.heroTimer);
      state.heroTimer = null;
    }
  }

  function startHeroTimer() {
    clearHeroTimer();
    state.heroTimer = setInterval(() => {
      if (!(state.route === '#/home' || state.route === '#/' || state.route === '')) return;
      const list = state.mode === 'anime' ? state.anime.hero : state.cinema.hero;
      if (list.length > 1) {
        state.heroIndex = (state.heroIndex + 1) % list.length;
        updateHeroDomOnly();
      }
    }, 6500);
  }

  async function handleRouteChange() {
    const hash = window.location.hash || '#/home';
    state.route = hash;
    clearWatchTimers();

    const isWatch = hash.startsWith('#/watch/');
    setDockVisibility(!isWatch);

    if (hash.startsWith('#/detail/')) {
      clearHeroTimer();
      const parts = hash.replace('#/detail/', '').split('/');
      const type = decodeURIComponent(parts[0] || 'movie');
      const id = decodeURIComponent(parts[1] || '');
      await openDetail(type, id);
      return;
    }

    if (isWatch) {
      clearHeroTimer();
      const parts = hash.replace('#/watch/', '').split('?');
      const segs = parts[0].split('/');
      const qs = new URLSearchParams(parts[1] || '');
      const type = decodeURIComponent(segs[0] || 'movie');
      const id = decodeURIComponent(segs[1] || '');
      const season = Number(qs.get('s')) || 1;
      const episode = Number(qs.get('e')) || 1;
      const audio = qs.get('a') === 'dub' ? 'dub' : 'sub';
      await openWatch(type, id, season, episode, audio);
      return;
    }

    if (hash.startsWith('#/search')) {
      clearHeroTimer();
      render();
      // Pre-warm both catalogs in background so fuzzy local search is instant
      if (!state.catalogLoaded.cinema) loadCinemaCatalog();
      if (!state.catalogLoaded.anime) loadAnimeCatalog();
      return;
    }

    if (hash.startsWith('#/watchlist')) {
      clearHeroTimer();
      render();
      return;
    }

    // Default: Home
    state.route = '#/home';
    render();
    if (state.mode === 'anime' && !state.catalogLoaded.anime) {
      await loadAnimeCatalog();
      render();
    } else if (state.mode === 'cinema' && !state.catalogLoaded.cinema) {
      await loadCinemaCatalog();
      render();
    }
    startHeroTimer();
  }

  async function openDetail(type, id) {
    const cached = state.itemCache.get(cacheKey(type, id)) || state.watchlist.find(x => x.type === type && String(x.id) === String(id)) || state.history.find(x => x.type === type && String(x.id) === String(id));
    const hist = getHistoryFor(type, id);
    state.detail = {
      type,
      id,
      item: cached || { id, type, title: 'Loading…', poster: '', backdrop: '', genres: [] },
      loading: true,
      season: hist ? hist.season : 1,
      epPage: 0,
      audio: hist ? hist.audio : 'sub',
      expandedDesc: false
    };
    window.scrollTo(0, 0);
    render();

    try {
      const full = await fetchItemDetail(type, id);
      if (state.detail.id === id && state.detail.type === type && full) {
        state.detail.item = full;
        if (full.seasons) {
          const keys = Object.keys(full.seasons).map(Number).sort((a, b) => a - b);
          if (keys.length && !full.seasons[state.detail.season]) {
            state.detail.season = keys[0];
          }
        }
      }
    } catch (_) {}
    if (state.detail.id === id && state.detail.type === type) {
      state.detail.loading = false;
      render();
    }
  }

  async function openWatch(type, id, season, episode, audio) {
    const seq = ++state.watch.sessionSeq;
    let item = state.detailCache.get(cacheKey(type, id)) || state.itemCache.get(cacheKey(type, id));

    state.watch = {
      type,
      id,
      item: item || { id, type, title: 'Loading stream…', poster: '', backdrop: '' },
      season: Math.max(1, season || 1),
      episode: Math.max(1, episode || 1),
      audio: audio === 'dub' ? 'dub' : 'sub',
      servers: [],
      probeMap: {},
      activeServerIndex: 0,
      failedIds: new Set(),
      probing: true,
      frameLoaded: false,
      drawerOpen: false,
      episodesOpen: false,
      stallVisible: false,
      stallTimer: null,
      sessionSeq: seq
    };
    window.scrollTo(0, 0);
    render();

    // Ensure full metadata (especially malId for Anime and seasons for Series)
    if (!item || (type === 'anime' && !item.malId) || (type === 'series' && !item.seasons)) {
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

    await probeAndSelectBestServer(seq);
  }

  async function probeAndSelectBestServer(seq) {
    const w = state.watch;
    const servers = buildServersFor(w.type, w.id, w.item, w.season, w.episode, w.audio);
    w.servers = servers;
    w.probing = true;
    w.frameLoaded = false;
    w.stallVisible = false;
    render();

    // Parallel native latency probing (capped at 2.2s so video starts super fast)
    if (window.DownByIt && window.DownByIt.probeUrls && servers.length > 0) {
      try {
        const probePromise = window.DownByIt.probeUrls(servers.map(s => s.url));
        const timeoutPromise = new Promise(resolve => setTimeout(() => resolve([]), 2200));
        const results = await Promise.race([probePromise, timeoutPromise]);
        if (state.watch.sessionSeq !== seq) return;

        const map = {};
        if (Array.isArray(results)) {
          results.forEach(r => {
            if (r && r.url) map[r.url] = r;
          });
        }
        w.probeMap = map;
      } catch (_) {}
    }

    if (state.watch.sessionSeq !== seq) return;

    // Pick highest-scoring healthy server automatically
    let bestIdx = 0;
    let bestScore = -Infinity;
    servers.forEach((srv, idx) => {
      const sc = scoreServer(srv, w.probeMap[srv.url], w.failedIds);
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = idx;
      }
    });

    w.activeServerIndex = bestIdx;
    w.probing = false;
    render();
    armStallHelper(seq);
  }

  function armStallHelper(seq) {
    clearWatchTimers();
    state.watch.stallTimer = setTimeout(() => {
      if (state.watch.sessionSeq === seq && state.route.startsWith('#/watch/')) {
        state.watch.stallVisible = true;
        const el = document.getElementById('bw-stall-slot');
        if (el) el.innerHTML = renderStallBanner();
      }
    }, 8500);
  }

  function selectWatchServer(index, markPreviousFailed = false) {
    const w = state.watch;
    if (!w.servers[index]) return;
    if (markPreviousFailed && w.servers[w.activeServerIndex]) {
      const prev = w.servers[w.activeServerIndex];
      w.failedIds.add(prev.id);
      recordServerOutcome(prev.id, false);
    }
    w.activeServerIndex = index;
    w.frameLoaded = false;
    w.stallVisible = false;
    w.drawerOpen = false;
    render();
    armStallHelper(w.sessionSeq);
    toast(`Switched to ${w.servers[index].name}`);
  }

  function nextBestServer() {
    const w = state.watch;
    if (w.servers.length <= 1) return;
    const current = w.servers[w.activeServerIndex];
    if (current) {
      w.failedIds.add(current.id);
      recordServerOutcome(current.id, false);
    }
    let bestIdx = -1;
    let bestScore = -Infinity;
    w.servers.forEach((srv, idx) => {
      if (idx === w.activeServerIndex) return;
      const sc = scoreServer(srv, w.probeMap[srv.url], w.failedIds);
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = idx;
      }
    });
    if (bestIdx === -1) {
      // Reset cycle if user tried all servers
      w.failedIds.clear();
      bestIdx = (w.activeServerIndex + 1) % w.servers.length;
    }
    selectWatchServer(bestIdx, false);
  }

  function triggerNativeDownload(item, streamUrl, season, episode) {
    if (!window.DownByIt || !window.DownByIt.download) {
      toast('DownByIt engine unavailable');
      return;
    }
    const label = item.type === 'series'
      ? `${item.title} S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`
      : item.type === 'anime'
        ? `${item.title} Ep ${episode}`
        : item.title;
    let referer = '';
    try {
      referer = new URL(streamUrl).origin + '/';
    } catch (_) {}
    window.DownByIt.download(
      streamUrl,
      label,
      item.poster || item.backdrop || '',
      referer ? { Referer: referer } : {}
    );
  }

  /* ===================== SEARCH EXECUTION ================================== */

  function runFuzzyLocalSearch(q, scope) {
    const out = [];
    for (const item of state.itemCache.values()) {
      if (scope === 'cinema' && item.universe !== 'cinema') continue;
      if (scope === 'anime' && item.universe !== 'anime') continue;
      if (scope === 'movie' && item.type !== 'movie') continue;
      if (scope === 'series' && item.type !== 'series') continue;
      const sc = scoreMatch(item, q);
      if (sc > 0) out.push({ item, score: sc });
    }
    out.sort((a, b) => b.score - a.score);
    return out.map(x => x.item);
  }

  function onSearchInput(val) {
    state.search.query = val;
    const trimmed = val.trim();

    if (state.search.debounceTimer) {
      clearTimeout(state.search.debounceTimer);
      state.search.debounceTimer = null;
    }

    if (!trimmed) {
      state.search.seq++;
      state.search.results = [];
      state.search.loading = false;
      updateSearchResultsDom();
      return;
    }

    // 0ms Instant Fuzzy Local Results
    state.search.results = runFuzzyLocalSearch(trimmed, state.search.scope).slice(0, 30);
    state.search.loading = true;
    updateSearchResultsDom();

    state.search.debounceTimer = setTimeout(() => executeLiveSearch(trimmed), 240);
  }

  async function executeLiveSearch(query) {
    const seq = ++state.search.seq;
    const scope = state.search.scope;
    const encoded = encodeURIComponent(query);

    const tasks = [];
    if (scope === 'all' || scope === 'cinema' || scope === 'movie') {
      tasks.push(
        apiFetchJson(`https://v3-cinemeta.strem.io/catalog/movie/top/search=${encoded}.json`)
          .then(r => (r.metas || []).slice(0, 18).map(m => mapCinemeta(m, 'movie')).filter(Boolean))
          .catch(() => [])
      );
    }
    if (scope === 'all' || scope === 'cinema' || scope === 'series') {
      tasks.push(
        apiFetchJson(`https://v3-cinemeta.strem.io/catalog/series/top/search=${encoded}.json`)
          .then(r => (r.metas || []).slice(0, 18).map(m => mapCinemeta(m, 'series')).filter(Boolean))
          .catch(() => [])
      );
    }
    if (scope === 'all' || scope === 'anime') {
      const q = `query($s: String) {
        Page(page: 1, perPage: 18) {
          media(type: ANIME, search: $s, sort: POPULARITY_DESC, isAdult: false) { ${ANILIST_FIELDS} }
        }
      }`;
      tasks.push(
        queryAniList(q, { s: query })
          .then(d => ((d.Page && d.Page.media) || []).map(mapAniList).filter(Boolean))
          .catch(() => [])
      );
    }

    const batches = await Promise.all(tasks);
    if (state.search.seq !== seq) return;

    const mergedMap = new Map();
    const localHits = runFuzzyLocalSearch(query, scope);
    [...localHits, ...batches.flat()].forEach(it => {
      if (it) mergedMap.set(cacheKey(it.type, it.id), it);
    });

    const ranked = Array.from(mergedMap.values())
      .map(item => ({ item, score: Math.max(scoreMatch(item, query), 120) }))
      .sort((a, b) => b.score - a.score)
      .map(x => x.item)
      .slice(0, 42);

    state.search.results = ranked;
    state.search.loading = false;

    if (query.length >= 2) {
      state.recentSearches = [query, ...state.recentSearches.filter(x => x.toLowerCase() !== query.toLowerCase())].slice(0, 8);
      saveJson(STORAGE_KEYS.RECENTS, state.recentSearches);
    }
    updateSearchResultsDom();
  }

  /* ===================== RENDER HELPERS ==================================== */

  function renderPosterCard(item) {
    const kindLabel = item.type === 'anime' ? 'Anime' : (item.type === 'series' ? 'Series' : 'Movie');
    return `
      <div class="poster-card" data-open-detail="${esc(item.type)}|${esc(item.id)}">
        <div class="poster-frame">
          ${item.poster ? `<img class="poster-img" src="${esc(item.poster)}" loading="lazy" alt="${esc(item.title)}" />` : ''}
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
        <div class="section-header">
          <div class="section-title">Top 10 Trending <span class="section-tag">LIVE</span></div>
        </div>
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
        <div class="section-header">
          <div class="section-title">${esc(title)}${tag ? ` <span class="section-tag">${esc(tag)}</span>` : ''}</div>
        </div>
        <div class="rail">
          ${items.map(renderPosterCard).join('')}
        </div>
      </section>
    `;
  }

  function renderHeroCard() {
    const list = state.mode === 'anime' ? state.anime.hero : state.cinema.hero;
    if (!list.length) {
      return `
        <div class="hero-wrap">
          <div class="hero-card skeleton"></div>
        </div>
      `;
    }
    const idx = state.heroIndex % list.length;
    const item = list[idx];
    const saved = isInWatchlist(item.type, item.id);
    const kindBadge = item.type === 'anime' ? 'Anime' : (item.type === 'series' ? 'TV Series' : 'Movie');

    return `
      <div class="hero-wrap">
        <div class="hero-card" data-hero-open="${esc(item.type)}|${esc(item.id)}">
          <img class="hero-backdrop" src="${esc(item.backdrop || item.poster)}" alt="${esc(item.title)}" />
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
              <button class="btn btn-primary" data-hero-watch="${esc(item.type)}|${esc(item.id)}">
                ${ICONS.play} Watch Now
              </button>
              <button class="btn btn-glass ${saved ? 'saved' : ''}" data-hero-save="${esc(item.type)}|${esc(item.id)}">
                ${saved ? ICONS.check : ICONS.plus} ${saved ? 'Saved' : 'My List'}
              </button>
            </div>
            <div class="hero-dots">
              ${list.map((_, i) => `<button class="hero-dot ${i === idx ? 'active' : ''}" data-hero-dot="${i}" aria-label="Slide ${i + 1}"></button>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function updateHeroDomOnly() {
    const slot = document.getElementById('bw-hero-slot');
    if (slot) slot.innerHTML = renderHeroCard();
  }

  function renderContinueWatching() {
    const items = state.history.filter(h => (state.mode === 'anime' ? h.universe === 'anime' : h.universe !== 'anime')).slice(0, 10);
    if (!items.length) return '';
    return `
      <section class="section">
        <div class="section-header">
          <div class="section-title">Continue Watching</div>
        </div>
        <div class="rail">
          ${items.map(h => {
            const epText = h.type === 'series'
              ? `S${h.season} · E${h.episode}`
              : (h.type === 'anime' ? `Episode ${h.episode} · ${(h.audio || 'sub').toUpperCase()}` : 'Resume Movie');
            return `
              <div class="wide-card" data-resume="${esc(h.type)}|${esc(h.id)}|${h.season || 1}|${h.episode || 1}|${esc(h.audio || 'sub')}">
                <div class="wide-thumb">
                  <img src="${esc(h.backdrop || h.poster)}" loading="lazy" alt="${esc(h.title)}" />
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
    const list = (state.downloads || []).filter(d => d.status === 'COMPLETED' || d.status === 'DOWNLOADING' || d.status === 'PREPARING').slice(0, 8);
    if (!list.length) return '';
    return `
      <section class="section">
        <div class="section-header">
          <div class="section-title">Offline & Downloads</div>
          <button class="section-action" data-open-library="1">Library</button>
        </div>
        <div class="rail">
          ${list.map(d => {
            const done = d.status === 'COMPLETED';
            const pct = Math.max(0, Math.min(100, Number(d.progressPercent) || 0));
            return `
              <div class="wide-card" data-offline-task="${esc(d.id)}" data-offline-done="${done ? '1' : '0'}">
                <div class="wide-thumb">
                  ${d.thumbnailUrl ? `<img src="${esc(d.thumbnailUrl)}" loading="lazy" alt="${esc(d.title)}" />` : ''}
                  <div class="wide-play-chip">${done ? ICONS.play : ICONS.download}</div>
                  ${!done ? `<div class="wide-progress"><div class="wide-progress-fill" style="width:${pct}%"></div></div>` : ''}
                </div>
                <div class="wide-meta">
                  <div class="wide-title">${esc(d.title || d.fileName)}</div>
                  <div class="wide-sub">
                    <span>${done ? 'Ready Offline' : `Downloading ${Math.round(pct)}%`}</span>
                    <span>${esc(d.qualityLabel || '')}</span>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  /* ===================== PAGE RENDERERS ==================================== */

  function renderHome() {
    const isAnime = state.mode === 'anime';
    const genres = isAnime ? ANIME_GENRES : CINEMA_GENRES;
    const loaded = isAnime ? state.catalogLoaded.anime : state.catalogLoaded.cinema;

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
      bodyHtml = `
        <section class="section">
          <div class="section-header"><div class="section-title">Loading ${isAnime ? 'Anime' : 'Cinema'}…</div></div>
          <div class="rail">${Array(5).fill('<div class="poster-card"><div class="poster-frame skeleton"></div></div>').join('')}</div>
        </section>
      `;
    } else if (isAnime) {
      bodyHtml = `
        ${renderContinueWatching()}
        ${renderOfflineDownloads()}
        ${renderTop10Rail(state.anime.top10)}
        ${renderRail('Airing Now', state.anime.airing, 'SEASON')}
        ${renderRail('All-Time Top Rated', state.anime.topRated)}
        ${renderRail('Anime Movies', state.anime.movies)}
      `;
    } else {
      bodyHtml = `
        ${renderContinueWatching()}
        ${renderOfflineDownloads()}
        ${renderTop10Rail(state.cinema.top10)}
        ${renderRail('Popular Movies', state.cinema.movies)}
        ${renderRail('Popular TV Series', state.cinema.series)}
      `;
    }

    return `
      <header class="top-bar">
        <div class="brand-lockup">
          <div class="brand-mark">${ICONS.play}</div>
          <div class="brand-name">Better Work</div>
        </div>
        <div class="mode-switcher" role="tablist" aria-label="Media Mode">
          <button class="mode-btn ${!isAnime ? 'active' : ''}" data-set-mode="cinema">${ICONS.film} Cinema</button>
          <button class="mode-btn ${isAnime ? 'active' : ''}" data-set-mode="anime">${ICONS.spark} Anime</button>
        </div>
      </header>

      <div id="bw-hero-slot">${renderHeroCard()}</div>

      <div class="genre-strip">
        ${genres.map(g => `
          <button class="pill-chip ${state.selectedGenre === g ? 'active' : ''}" data-genre="${esc(g)}">${esc(g)}</button>
        `).join('')}
      </div>

      ${bodyHtml}
    `;
  }

  function renderSearch() {
    const s = state.search;
    const scopes = [
      { id: 'all', label: 'All' },
      { id: 'cinema', label: 'Cinema' },
      { id: 'anime', label: 'Anime' },
      { id: 'movie', label: 'Movies' },
      { id: 'series', label: 'Series' }
    ];

    return `
      <div class="page-header">
        <h1 class="page-title">Search</h1>
      </div>

      <div class="search-box-wrap">
        <div class="search-box">
          ${ICONS.search}
          <input
            id="bw-search-input"
            class="search-input"
            type="search"
            autocomplete="off"
            autocorrect="off"
            placeholder="Movies, TV shows, or Anime…"
            value="${esc(s.query)}"
          />
          ${s.query ? `<button class="search-clear" id="bw-search-clear" aria-label="Clear">×</button>` : ''}
        </div>
      </div>

      <div class="genre-strip" style="padding-top:4px;padding-bottom:8px;">
        ${scopes.map(sc => `
          <button class="pill-chip ${s.scope === sc.id ? 'active' : ''}" data-search-scope="${sc.id}">${sc.label}</button>
        `).join('')}
      </div>

      <div id="bw-search-body">${renderSearchBody()}</div>
    `;
  }

  function renderSearchBody() {
    const s = state.search;
    const trimmed = s.query.trim();

    if (!trimmed) {
      const recentsHtml = state.recentSearches.length ? `
        <section class="section" style="margin-top:8px;">
          <div class="section-header">
            <div class="section-title">Recent</div>
            <button class="section-action" data-clear-recents="1">Clear</button>
          </div>
          <div class="recent-chips">
            ${state.recentSearches.map(r => `<button class="pill-chip" data-quick-search="${esc(r)}">${esc(r)}</button>`).join('')}
          </div>
        </section>
      ` : '';

      const trending = state.mode === 'anime' ? state.anime.top10 : state.cinema.top10;
      const picksHtml = trending.length ? `
        <section class="section">
          <div class="section-header"><div class="section-title">Trending Picks</div></div>
          <div class="poster-grid">${trending.slice(0, 9).map(renderPosterCard).join('')}</div>
        </section>
      ` : '';

      return recentsHtml + picksHtml + (!recentsHtml && !picksHtml ? `
        <div class="empty-state">
          <div class="empty-title">Smart Fuzzy Search</div>
          <div class="empty-sub">Search across Cinema & Anime — typo-tolerant and instant.</div>
        </div>
      ` : '');
    }

    if (s.loading && !s.results.length) {
      return `<div class="poster-grid">${Array(9).fill('<div class="poster-card"><div class="poster-frame skeleton"></div></div>').join('')}</div>`;
    }

    if (!s.results.length) {
      return `
        <div class="empty-state">
          <div class="empty-title">No matches for "${esc(trimmed)}"</div>
          <div class="empty-sub">Try another title or switch the filter above.</div>
        </div>
      `;
    }

    return `
      <div class="section-header" style="padding-top:6px;">
        <div class="section-title">${s.results.length} Results${s.loading ? ' <span class="section-tag">SYNCING</span>' : ''}</div>
      </div>
      <div class="poster-grid">${s.results.map(renderPosterCard).join('')}</div>
    `;
  }

  function updateSearchResultsDom() {
    const body = document.getElementById('bw-search-body');
    const clearBtn = document.getElementById('bw-search-clear');
    const box = document.querySelector('.search-box');
    if (body) body.innerHTML = renderSearchBody();
    if (box) {
      if (state.search.query && !clearBtn) {
        const btn = document.createElement('button');
        btn.className = 'search-clear';
        btn.id = 'bw-search-clear';
        btn.textContent = '×';
        box.appendChild(btn);
      } else if (!state.search.query && clearBtn) {
        clearBtn.remove();
      }
    }
  }

  function renderWatchlist() {
    const tab = state.watchlistTab;
    return `
      <div class="page-header">
        <h1 class="page-title">My List</h1>
        ${tab === 'history' && state.history.length ? `<button class="section-action" data-clear-history="1">Clear</button>` : ''}
      </div>

      <div class="segmented">
        <button class="seg-btn ${tab === 'saved' ? 'active' : ''}" data-wl-tab="saved">Saved (${state.watchlist.length})</button>
        <button class="seg-btn ${tab === 'history' ? 'active' : ''}" data-wl-tab="history">History (${state.history.length})</button>
      </div>

      ${tab === 'saved'
        ? (state.watchlist.length
          ? `<div class="poster-grid">${state.watchlist.map(renderPosterCard).join('')}</div>`
          : `<div class="empty-state"><div class="empty-title">Nothing Saved Yet</div><div class="empty-sub">Tap + My List on any movie, series, or anime to bookmark it here.</div></div>`)
        : (state.history.length
          ? `<div class="ep-list">
              ${state.history.map(h => {
                const sub = h.type === 'series'
                  ? `Season ${h.season} · Episode ${h.episode}`
                  : (h.type === 'anime' ? `Episode ${h.episode} · ${(h.audio || 'sub').toUpperCase()}` : 'Movie');
                return `
                  <div class="ep-row" data-resume="${esc(h.type)}|${esc(h.id)}|${h.season || 1}|${h.episode || 1}|${esc(h.audio || 'sub')}">
                    <img class="ep-row-thumb" src="${esc(h.backdrop || h.poster)}" loading="lazy" alt="${esc(h.title)}" />
                    <div class="ep-row-info">
                      <div class="ep-row-num">${esc(h.type.toUpperCase())}</div>
                      <div class="ep-row-title">${esc(h.title)}</div>
                      <div class="ep-row-desc">${esc(sub)}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>`
          : `<div class="empty-state"><div class="empty-title">No Watch History</div><div class="empty-sub">Shows and movies you watch appear here for instant resume.</div></div>`)
      }
    `;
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

    let episodesHtml = '';
    if (d.type === 'anime') {
      const totalEps = Math.max(1, Number(item.episodes) || 24);
      const pageSize = 50;
      const pages = Math.ceil(totalEps / pageSize);
      const start = d.epPage * pageSize + 1;
      const end = Math.min(totalEps, start + pageSize - 1);
      const nums = [];
      for (let i = start; i <= end; i++) nums.push(i);

      episodesHtml = `
        <section class="section">
          <div class="section-header">
            <div class="section-title">Episodes (${totalEps})</div>
            <div class="mode-switcher">
              <button class="mode-btn ${d.audio === 'sub' ? 'active' : ''}" data-detail-audio="sub" style="padding:5px 11px;font-size:12px;">SUB</button>
              <button class="mode-btn ${d.audio === 'dub' ? 'active' : ''}" data-detail-audio="dub" style="padding:5px 11px;font-size:12px;">DUB</button>
            </div>
          </div>
          ${pages > 1 ? `
            <div class="genre-strip" style="padding-top:0;padding-bottom:8px;">
              ${Array.from({ length: pages }, (_, p) => {
                const a = p * pageSize + 1;
                const b = Math.min(totalEps, a + pageSize - 1);
                return `<button class="pill-chip ${d.epPage === p ? 'active' : ''}" data-ep-page="${p}">${a}–${b}</button>`;
              }).join('')}
            </div>
          ` : ''}
          <div class="ep-grid">
            ${nums.map(n => `
              <button class="ep-num-btn ${hist && hist.episode === n ? 'active' : ''}" data-play-ep="1|${n}">${n}</button>
            `).join('')}
          </div>
        </section>
      `;
    } else if (d.type === 'series' && item.seasons) {
      const seasonNums = Object.keys(item.seasons).map(Number).sort((a, b) => a - b);
      const eps = item.seasons[d.season] || [];
      episodesHtml = `
        <section class="section">
          <div class="section-header">
            <div class="section-title">Episodes</div>
          </div>
          <div class="genre-strip" style="padding-top:0;padding-bottom:10px;">
            ${seasonNums.map(sn => `
              <button class="pill-chip ${d.season === sn ? 'active' : ''}" data-detail-season="${sn}">Season ${sn}</button>
            `).join('')}
          </div>
          <div class="ep-list">
            ${eps.map(ep => `
              <div class="ep-row ${hist && hist.season === ep.season && hist.episode === ep.episode ? 'active' : ''}" data-play-ep="${ep.season}|${ep.episode}">
                <img class="ep-row-thumb" src="${esc(ep.thumb || item.backdrop || item.poster)}" loading="lazy" alt="" />
                <div class="ep-row-info">
                  <div class="ep-row-num">Episode ${ep.episode}</div>
                  <div class="ep-row-title">${esc(ep.title)}</div>
                  ${ep.overview ? `<div class="ep-row-desc">${esc(ep.overview)}</div>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }

    const relatedHtml = (item.related && item.related.length)
      ? renderRail('More Like This', item.related)
      : '';

    return `
      <div class="detail-hero">
        ${item.backdrop || item.poster ? `<img class="detail-backdrop" src="${esc(item.backdrop || item.poster)}" alt="" />` : ''}
        <div class="detail-vignette"></div>
        <div class="detail-top-nav">
          <button class="btn btn-glass btn-icon" data-go-back="1" aria-label="Back">${ICONS.back}</button>
          <button class="btn btn-glass btn-icon ${saved ? 'saved' : ''}" data-detail-save="1" aria-label="Save">${saved ? ICONS.check : ICONS.plus}</button>
        </div>
        <div class="detail-body-top">
          ${item.poster ? `<img class="detail-poster" src="${esc(item.poster)}" alt="${esc(item.title)}" />` : '<div class="detail-poster skeleton"></div>'}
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

      ${item.genres && item.genres.length ? `
        <div class="genre-tags">${item.genres.map(g => `<span class="genre-tag">${esc(g)}</span>`).join('')}</div>
      ` : ''}

      ${item.description ? `<p class="detail-synopsis">${esc(item.description)}</p>` : ''}

      ${d.loading && d.type === 'series' && !item.seasons ? `<div class="empty-state" style="padding:24px;"><div class="spinner"></div></div>` : ''}
      ${episodesHtml}
      ${relatedHtml}
    `;
  }

  function renderStallBanner() {
    const w = state.watch;
    if (!w.stallVisible || w.servers.length <= 1) return '';
    return `
      <div class="stall-banner">
        <span>Stream slow or not loading?</span>
        <button class="btn btn-accent btn-sm" data-next-server="1">${ICONS.bolt} Switch Server</button>
      </div>
    `;
  }

  function renderWatch() {
    const w = state.watch;
    const item = w.item || {};
    const activeSrv = w.servers[w.activeServerIndex] || null;
    const probe = activeSrv ? w.probeMap[activeSrv.url] : null;
    const saved = isInWatchlist(w.type, w.id);

    const subTitle = w.type === 'series'
      ? `Season ${w.season} · Episode ${w.episode}`
      : (w.type === 'anime' ? `Episode ${w.episode} · ${w.audio.toUpperCase()}` : (item.year || 'Movie'));

    let dotClass = 'green';
    let latencyText = '';
    if (w.probing) {
      dotClass = 'probing';
      latencyText = 'Finding fastest server…';
    } else if (probe) {
      if (!probe.reachable) {
        dotClass = 'red';
        latencyText = 'Fallback';
      } else if (probe.latencyMs > 900) {
        dotClass = 'amber';
        latencyText = `${probe.latencyMs}ms`;
      } else {
        dotClass = 'green';
        latencyText = `${probe.latencyMs}ms`;
      }
    }

    const canPrevNext = w.type === 'anime' || w.type === 'series';

    let epPickerHtml = '';
    if (w.episodesOpen && w.type === 'anime') {
      const total = Math.max(w.episode + 4, Number(item.episodes) || 24);
      const start = Math.max(1, Math.floor((w.episode - 1) / 40) * 40 + 1);
      const end = Math.min(total, start + 39);
      const nums = [];
      for (let i = start; i <= end; i++) nums.push(i);
      epPickerHtml = `
        <div class="server-drawer">
          <div class="server-drawer-head"><span>Episodes (${start}–${end})</span><span>Total ${total}</span></div>
          <div class="ep-grid" style="padding:0;">
            ${nums.map(n => `<button class="ep-num-btn ${w.episode === n ? 'active' : ''}" data-watch-ep="${w.season}|${n}">${n}</button>`).join('')}
          </div>
        </div>
      `;
    } else if (w.episodesOpen && w.type === 'series' && item.seasons) {
      const seasonNums = Object.keys(item.seasons).map(Number).sort((a, b) => a - b);
      const eps = item.seasons[w.season] || [];
      epPickerHtml = `
        <div class="server-drawer">
          <div class="genre-strip" style="padding:0 0 10px;">
            ${seasonNums.map(sn => `<button class="pill-chip ${w.season === sn ? 'active' : ''}" data-watch-season="${sn}">S${sn}</button>`).join('')}
          </div>
          <div class="ep-grid" style="padding:0;">
            ${eps.map(ep => `<button class="ep-num-btn ${w.episode === ep.episode ? 'active' : ''}" data-watch-ep="${ep.season}|${ep.episode}">${ep.episode}</button>`).join('')}
          </div>
        </div>
      `;
    }

    return `
      <header class="watch-header">
        <button class="btn btn-glass btn-icon" data-go-back="1" aria-label="Back">${ICONS.back}</button>
        <div class="watch-title-wrap">
          <div class="watch-title">${esc(item.title || 'Watch Theater')}</div>
          <div class="watch-subtitle">${esc(subTitle)}</div>
        </div>
        <button class="btn btn-glass btn-icon ${saved ? 'saved' : ''}" data-watch-save="1" aria-label="Save">${saved ? ICONS.check : ICONS.plus}</button>
      </header>

      <div class="player-stage">
        ${activeSrv && !w.probing ? `
          <iframe
            id="bw-player-frame"
            class="player-iframe"
            src="${esc(activeSrv.url)}"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture; accelerometer; gyroscope"
            allowfullscreen
            webkitallowfullscreen
            mozallowfullscreen
            referrerpolicy="origin"
          ></iframe>
        ` : ''}
        <div id="bw-player-loader" class="player-loading ${(!w.probing && w.frameLoaded) ? 'hidden' : ''}">
          <div class="spinner"></div>
          <div style="font-size:13px;color:var(--text-2);font-weight:600;">
            ${w.probing ? 'Benchmarking best servers…' : `Connecting to ${esc(activeSrv ? activeSrv.name : 'server')}…`}
          </div>
        </div>
      </div>

      <div class="watch-status-bar">
        <div class="server-status-pill">
          <span class="status-dot ${dotClass}"></span>
          <span>${esc(activeSrv ? activeSrv.name : 'Selecting server')}</span>
          ${latencyText ? `<span class="latency-txt">· ${esc(latencyText)}</span>` : ''}
        </div>
        <button class="btn btn-accent btn-sm" data-next-server="1">${ICONS.bolt} Next Best</button>
      </div>

      <div class="watch-controls">
        <button class="btn btn-glass btn-sm ${w.drawerOpen ? 'saved' : ''}" data-toggle-servers="1">
          ${ICONS.server} Servers (${w.servers.length})
        </button>
        <button class="btn btn-glass btn-sm" data-reload-player="1">${ICONS.refresh} Reload</button>
        <button class="btn btn-glass btn-sm" data-watch-download="1">${ICONS.download} Download</button>
        ${w.type === 'anime' ? `
          <button class="btn btn-glass btn-sm" data-watch-audio="${w.audio === 'sub' ? 'dub' : 'sub'}">
            ${w.audio === 'sub' ? 'Switch to DUB' : 'Switch to SUB'}
          </button>
        ` : ''}
        ${canPrevNext ? `
          <button class="btn btn-glass btn-sm" data-toggle-eps="1">Episodes</button>
          ${w.episode > 1 ? `<button class="btn btn-glass btn-sm" data-step-ep="-1">${ICONS.prev} Prev</button>` : ''}
          <button class="btn btn-glass btn-sm" data-step-ep="1">Next ${ICONS.next}</button>
        ` : ''}
      </div>

      <div id="bw-stall-slot">${renderStallBanner()}</div>

      ${w.drawerOpen ? `
        <div class="server-drawer">
          <div class="server-drawer-head">
            <span>All Streaming Servers</span>
            <span>Tap to switch</span>
          </div>
          <div class="server-list">
            ${w.servers.map((srv, idx) => {
              const p = w.probeMap[srv.url];
              const isAct = idx === w.activeServerIndex;
              let dc = 'green';
              let ping = srv.tag;
              if (p) {
                dc = !p.reachable ? 'red' : (p.latencyMs > 900 ? 'amber' : 'green');
                ping = p.reachable ? `${p.latencyMs}ms` : 'Offline';
              }
              return `
                <button class="server-card ${isAct ? 'active' : ''}" data-pick-server="${idx}">
                  <div class="server-card-top">
                    <span class="server-name">${esc(srv.name)}</span>
                    <span class="status-dot ${dc}"></span>
                  </div>
                  <div class="server-meta">
                    <span>${esc(srv.tag)}</span>
                    <span>${esc(ping)}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      ${epPickerHtml}

      ${item.description ? `
        <section class="section" style="margin-top:8px;">
          <div class="section-header"><div class="section-title" style="font-size:16px;">About</div></div>
          <p class="detail-synopsis">${esc(item.description)}</p>
        </section>
      ` : ''}
    `;
  }

  /* ===================== MAIN RENDER & EVENTS ============================== */

  function render() {
    const root = document.getElementById('app');
    if (!root) return;

    const isWatch = state.route.startsWith('#/watch/');
    root.classList.toggle('watch-mode', isWatch);

    if (state.route.startsWith('#/detail/')) {
      root.innerHTML = renderDetail();
    } else if (isWatch) {
      root.innerHTML = renderWatch();
      const frame = document.getElementById('bw-player-frame');
      if (frame) {
        frame.addEventListener('load', () => {
          state.watch.frameLoaded = true;
          const loader = document.getElementById('bw-player-loader');
          if (loader) loader.classList.add('hidden');
          const cur = state.watch.servers[state.watch.activeServerIndex];
          if (cur) recordServerOutcome(cur.id, true);
        });
      }
    } else if (state.route.startsWith('#/search')) {
      root.innerHTML = renderSearch();
      const input = document.getElementById('bw-search-input');
      if (input) {
        input.addEventListener('input', (e) => onSearchInput(e.target.value));
      }
    } else if (state.route.startsWith('#/watchlist')) {
      root.innerHTML = renderWatchlist();
    } else {
      root.innerHTML = renderHome();
    }
  }

  document.addEventListener('click', async (e) => {
    const t = e.target.closest('[data-set-mode],[data-genre],[data-open-detail],[data-hero-watch],[data-hero-save],[data-hero-dot],[data-hero-open],[data-resume],[data-offline-task],[data-open-library],[data-search-scope],[data-clear-recents],[data-quick-search],[data-wl-tab],[data-clear-history],[data-go-back],[data-detail-save],[data-detail-audio],[data-ep-page],[data-detail-season],[data-play-ep],[data-detail-download],[data-next-server],[data-toggle-servers],[data-pick-server],[data-reload-player],[data-watch-download],[data-watch-audio],[data-toggle-eps],[data-step-ep],[data-watch-ep],[data-watch-season],[data-watch-save],#bw-search-clear');
    if (!t) return;

    if (t.id === 'bw-search-clear') {
      const input = document.getElementById('bw-search-input');
      if (input) {
        input.value = '';
        input.focus();
      }
      onSearchInput('');
      return;
    }

    if (t.dataset.setMode) {
      const nextMode = t.dataset.setMode === 'anime' ? 'anime' : 'cinema';
      if (state.mode !== nextMode) {
        state.mode = nextMode;
        state.heroIndex = 0;
        state.selectedGenre = 'All';
        state.genreItems = [];
        saveJson(STORAGE_KEYS.MODE, nextMode);
        syncDockForMode();
        render();
        if (nextMode === 'anime' && !state.catalogLoaded.anime) {
          await loadAnimeCatalog();
          render();
        } else if (nextMode === 'cinema' && !state.catalogLoaded.cinema) {
          await loadCinemaCatalog();
          render();
        }
        startHeroTimer();
      }
      return;
    }

    if (t.dataset.genre) {
      loadGenreItems(t.dataset.genre);
      return;
    }

    if (t.dataset.heroDot != null) {
      state.heroIndex = Number(t.dataset.heroDot) || 0;
      updateHeroDomOnly();
      startHeroTimer();
      return;
    }

    if (t.dataset.heroWatch) {
      const [type, id] = t.dataset.heroWatch.split('|');
      const hist = getHistoryFor(type, id);
      const qs = hist ? `?s=${hist.season}&e=${hist.episode}&a=${hist.audio || 'sub'}` : '';
      navigate(`#/watch/${encodeURIComponent(type)}/${encodeURIComponent(id)}${qs}`);
      return;
    }

    if (t.dataset.heroSave) {
      const [type, id] = t.dataset.heroSave.split('|');
      const item = state.itemCache.get(cacheKey(type, id));
      if (item) toggleWatchlist(item);
      return;
    }

    if (t.dataset.heroOpen) {
      const [type, id] = t.dataset.heroOpen.split('|');
      navigate(`#/detail/${encodeURIComponent(type)}/${encodeURIComponent(id)}`);
      return;
    }

    if (t.dataset.openDetail) {
      const [type, id] = t.dataset.openDetail.split('|');
      navigate(`#/detail/${encodeURIComponent(type)}/${encodeURIComponent(id)}`);
      return;
    }

    if (t.dataset.resume) {
      const [type, id, s, ep, audio] = t.dataset.resume.split('|');
      navigate(`#/watch/${encodeURIComponent(type)}/${encodeURIComponent(id)}?s=${s}&e=${ep}&a=${audio || 'sub'}`);
      return;
    }

    if (t.dataset.offlineTask) {
      if (t.dataset.offlineDone === '1' && window.DownByIt && window.DownByIt.openFile) {
        window.DownByIt.openFile(t.dataset.offlineTask);
      } else if (window.DownByIt && window.DownByIt.openNativeTab) {
        window.DownByIt.openNativeTab('files');
      }
      return;
    }

    if (t.dataset.openLibrary) {
      if (window.DownByIt && window.DownByIt.openNativeTab) window.DownByIt.openNativeTab('files');
      return;
    }

    if (t.dataset.searchScope) {
      state.search.scope = t.dataset.searchScope;
      render();
      if (state.search.query.trim()) onSearchInput(state.search.query);
      return;
    }

    if (t.dataset.clearRecents) {
      state.recentSearches = [];
      saveJson(STORAGE_KEYS.RECENTS, []);
      updateSearchResultsDom();
      return;
    }

    if (t.dataset.quickSearch) {
      state.search.query = t.dataset.quickSearch;
      render();
      onSearchInput(t.dataset.quickSearch);
      return;
    }

    if (t.dataset.wlTab) {
      state.watchlistTab = t.dataset.wlTab;
      render();
      return;
    }

    if (t.dataset.clearHistory) {
      state.history = [];
      saveJson(STORAGE_KEYS.HISTORY, []);
      toast('History cleared');
      render();
      return;
    }

    if (t.dataset.goBack) {
      if (window.history.length > 1) window.history.back();
      else navigate('#/home');
      return;
    }

    if (t.dataset.detailSave) {
      toggleWatchlist(state.detail.item);
      return;
    }

    if (t.dataset.detailAudio) {
      state.detail.audio = t.dataset.detailAudio;
      render();
      return;
    }

    if (t.dataset.epPage != null) {
      state.detail.epPage = Number(t.dataset.epPage) || 0;
      render();
      return;
    }

    if (t.dataset.detailSeason != null) {
      state.detail.season = Number(t.dataset.detailSeason) || 1;
      render();
      return;
    }

    if (t.dataset.playEp) {
      const [s, ep] = t.dataset.playEp.split('|').map(Number);
      navigate(`#/watch/${encodeURIComponent(state.detail.type)}/${encodeURIComponent(state.detail.id)}?s=${s || 1}&e=${ep || 1}&a=${state.detail.audio}`);
      return;
    }

    if (t.dataset.detailDownload) {
      const [s, ep] = t.dataset.detailDownload.split('|').map(Number);
      const servers = buildServersFor(state.detail.type, state.detail.id, state.detail.item, s || 1, ep || 1, state.detail.audio);
      if (servers[0]) triggerNativeDownload(state.detail.item, servers[0].url, s || 1, ep || 1);
      return;
    }

    if (t.dataset.nextServer) {
      nextBestServer();
      return;
    }

    if (t.dataset.toggleServers) {
      state.watch.drawerOpen = !state.watch.drawerOpen;
      state.watch.episodesOpen = false;
      render();
      return;
    }

    if (t.dataset.pickServer != null) {
      selectWatchServer(Number(t.dataset.pickServer), false);
      return;
    }

    if (t.dataset.reloadPlayer) {
      const idx = state.watch.activeServerIndex;
      state.watch.frameLoaded = false;
      state.watch.stallVisible = false;
      render();
      armStallHelper(state.watch.sessionSeq);
      toast(`Reloaded ${state.watch.servers[idx] ? state.watch.servers[idx].name : 'player'}`);
      return;
    }

    if (t.dataset.watchDownload) {
      const srv = state.watch.servers[state.watch.activeServerIndex];
      if (srv) triggerNativeDownload(state.watch.item, srv.url, state.watch.season, state.watch.episode);
      return;
    }

    if (t.dataset.watchAudio) {
      const nextAudio = t.dataset.watchAudio === 'dub' ? 'dub' : 'sub';
      navigate(`#/watch/${encodeURIComponent(state.watch.type)}/${encodeURIComponent(state.watch.id)}?s=${state.watch.season}&e=${state.watch.episode}&a=${nextAudio}`);
      return;
    }

    if (t.dataset.toggleEps) {
      state.watch.episodesOpen = !state.watch.episodesOpen;
      state.watch.drawerOpen = false;
      render();
      return;
    }

    if (t.dataset.stepEp) {
      const delta = Number(t.dataset.stepEp) || 0;
      const nextEp = Math.max(1, state.watch.episode + delta);
      navigate(`#/watch/${encodeURIComponent(state.watch.type)}/${encodeURIComponent(state.watch.id)}?s=${state.watch.season}&e=${nextEp}&a=${state.watch.audio}`);
      return;
    }

    if (t.dataset.watchEp) {
      const [s, ep] = t.dataset.watchEp.split('|').map(Number);
      navigate(`#/watch/${encodeURIComponent(state.watch.type)}/${encodeURIComponent(state.watch.id)}?s=${s || 1}&e=${ep || 1}&a=${state.watch.audio}`);
      return;
    }

    if (t.dataset.watchSeason) {
      state.watch.season = Number(t.dataset.watchSeason) || 1;
      render();
      return;
    }

    if (t.dataset.watchSave) {
      toggleWatchlist(state.watch.item);
      return;
    }
  });

  /* ===================== BOOTSTRAP ========================================= */

  function boot() {
    if (window.DownByIt && window.DownByIt.getDownloads) {
      state.downloads = window.DownByIt.getDownloads();
    }
    syncDockForMode();
    handleRouteChange();
  }

  window.addEventListener('hashchange', handleRouteChange);
  window.addEventListener('downbyit-ready', () => {
    if (window.DownByIt && window.DownByIt.getDownloads) {
      state.downloads = window.DownByIt.getDownloads();
    }
    syncDockForMode();
    setDockVisibility(!state.route.startsWith('#/watch/'));
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
