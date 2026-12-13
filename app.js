/* Better Work — DownByIt Cinema Extension (Movies · Series · Anime)
 * Uses DownByIt's native CORS-free HTTP bridge & native 32-thread / yt-dlp / FFmpeg download engine.
 */
(function () {
  'use strict';

  const ANILIST_ENDPOINT = 'https://graphql.anilist.co';
  const CINEMETA_BASE = 'https://v3-cinemeta.strem.io';

  const FALLBACK_SPOTLIGHT = [
    {
      id: 'tt15239678',
      mediaType: 'movie',
      title: 'Dune: Part Two',
      year: '2024',
      score: '8.6',
      genres: ['Sci-Fi', 'Adventure'],
      poster: 'https://images.metahub.space/poster/large/tt15239678/img',
      backdrop: 'https://images.metahub.space/background/large/tt15239678/img',
      overview: 'Paul Atreides unites with the Fremen while on a warpath of revenge against the conspirators who destroyed his family.'
    },
    {
      id: '151807',
      mediaType: 'anime',
      title: 'Solo Leveling',
      year: '2024',
      score: '8.8',
      episodes: 12,
      genres: ['Action', 'Fantasy'],
      poster: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx151807-it355ZgzquUd.png',
      backdrop: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/151807-37yfQA3ym8PA.jpg',
      overview: 'Sung Jinwoo awakens a mysterious leveling system that lets him grow beyond all human limits.'
    },
    {
      id: 'tt0903747',
      mediaType: 'series',
      title: 'Breaking Bad',
      year: '2008',
      score: '9.5',
      genres: ['Crime', 'Drama'],
      poster: 'https://images.metahub.space/poster/large/tt0903747/img',
      backdrop: 'https://images.metahub.space/background/large/tt0903747/img',
      overview: 'A chemistry teacher turns to manufacturing methamphetamine to secure his family future.'
    },
    {
      id: '154587',
      mediaType: 'anime',
      title: "Frieren: Beyond Journey's End",
      year: '2023',
      score: '9.3',
      episodes: 28,
      genres: ['Adventure', 'Fantasy'],
      poster: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx154587-qQTzQnEJJ3oB.jpg',
      backdrop: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/154587-ivXNJ23SM1xB.jpg',
      overview: 'After a ten-year quest to defeat the Demon King, elven mage Frieren begins a new journey to understand humanity.'
    }
  ];

  const state = {
    route: '#/home',
    homeFilter: 'all', // all | movie | series | anime
    heroIndex: 0,
    heroTimer: null,
    catalogs: {
      movies: [],
      series: [],
      animeTrending: [],
      animeTop: [],
      loaded: false
    },
    search: {
      query: '',
      filter: 'all',
      loading: false,
      results: [],
      recents: loadRecents()
    },
    selectedItem: null,
    detailMeta: null,
    watch: {
      season: 1,
      episode: 1,
      audioMode: 'sub',
      serverIndex: 0,
      adShield: true
    },
    downloads: []
  };

  const itemCache = new Map();

  function loadRecents() {
    try {
      return JSON.parse(localStorage.getItem('bw_ext_recents') || '[]');
    } catch {
      return [];
    }
  }

  function saveRecents(list) {
    try {
      localStorage.setItem('bw_ext_recents', JSON.stringify(list.slice(0, 6)));
    } catch {}
  }

  async function bridgeFetchJson(url, opts = {}) {
    if (window.DownByIt && typeof window.DownByIt.fetch === 'function') {
      const res = await window.DownByIt.fetch(url, opts);
      if (!res || !res.ok || !res.text) throw new Error(res?.error || 'Request failed');
      return JSON.parse(res.text);
    }
    const r = await fetch(url, opts);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }

  function stripHtml(str) {
    return String(str || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cacheItem(item) {
    if (!item || !item.id) return item;
    itemCache.set(`${item.mediaType}:${item.id}`, item);
    return item;
  }

  async function fetchAniListCatalog(sort, perPage = 16) {
    const query = `query {
      Page(page: 1, perPage: ${perPage}) {
        media(type: ANIME, sort: ${sort}, isAdult: false) {
          id idMal episodes averageScore seasonYear genres description(asHtml: false)
          title { english romaji }
          coverImage { extraLarge large }
          bannerImage
        }
      }
    }`;
    const data = await bridgeFetchJson(ANILIST_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    const list = data?.data?.Page?.media || [];
    return list.map((m) =>
      cacheItem({
        id: String(m.id),
        malId: m.idMal || m.id,
        mediaType: 'anime',
        title: m.title?.english || m.title?.romaji || 'Untitled',
        year: m.seasonYear ? String(m.seasonYear) : '',
        score: m.averageScore ? (m.averageScore / 10).toFixed(1) : '',
        episodes: m.episodes || 12,
        genres: (m.genres || []).slice(0, 3),
        poster: m.coverImage?.extraLarge || m.coverImage?.large || '',
        backdrop: m.bannerImage || m.coverImage?.extraLarge || '',
        overview: stripHtml(m.description)
      })
    );
  }

  async function fetchCinemetaCatalog(type) {
    const data = await bridgeFetchJson(`${CINEMETA_BASE}/catalog/${type}/top.json`);
    const metas = (data?.metas || []).slice(0, 20);
    return metas.map((m) =>
      cacheItem({
        id: String(m.imdb_id || m.id),
        mediaType: type === 'movie' ? 'movie' : 'series',
        title: m.name || 'Untitled',
        year: String(m.releaseInfo || m.year || '').slice(0, 4),
        score: m.imdbRating ? String(m.imdbRating) : '',
        genres: (m.genres || []).slice(0, 3),
        poster: m.poster || `https://images.metahub.space/poster/large/${m.id}/img`,
        backdrop: m.background || `https://images.metahub.space/background/large/${m.id}/img`,
        overview: stripHtml(m.description)
      })
    );
  }

  async function loadHomeCatalogs() {
    if (state.catalogs.loaded) return;
    state.catalogs.loaded = true;
    const [movies, series, animeTrending, animeTop] = await Promise.allSettled([
      fetchCinemetaCatalog('movie'),
      fetchCinemetaCatalog('series'),
      fetchAniListCatalog('TRENDING_DESC', 16),
      fetchAniListCatalog('SCORE_DESC', 14)
    ]);
    if (movies.status === 'fulfilled') state.catalogs.movies = movies.value;
    if (series.status === 'fulfilled') state.catalogs.series = series.value;
    if (animeTrending.status === 'fulfilled') state.catalogs.animeTrending = animeTrending.value;
    if (animeTop.status === 'fulfilled') state.catalogs.animeTop = animeTop.value;
    if (state.route === '#/home') render();
  }

  async function performUnifiedSearch(rawQuery) {
    const q = String(rawQuery || '').trim();
    if (!q) return;
    state.search.query = q;
    state.search.loading = true;
    state.search.recents = [q, ...state.search.recents.filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, 6);
    saveRecents(state.search.recents);
    render();

    const encoded = encodeURIComponent(q);
    const aniQuery = `query ($search: String) {
      Page(page: 1, perPage: 12) {
        media(type: ANIME, search: $search, isAdult: false) {
          id idMal episodes averageScore seasonYear genres description(asHtml: false)
          title { english romaji }
          coverImage { extraLarge large }
          bannerImage
        }
      }
    }`;

    const [movRes, serRes, aniRes] = await Promise.allSettled([
      bridgeFetchJson(`${CINEMETA_BASE}/catalog/movie/top/search=${encoded}.json`),
      bridgeFetchJson(`${CINEMETA_BASE}/catalog/series/top/search=${encoded}.json`),
      bridgeFetchJson(ANILIST_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: aniQuery, variables: { search: q } })
      })
    ]);

    const combined = [];
    if (movRes.status === 'fulfilled') {
      (movRes.value?.metas || []).slice(0, 12).forEach((m) =>
        combined.push(
          cacheItem({
            id: String(m.imdb_id || m.id),
            mediaType: 'movie',
            title: m.name || 'Untitled',
            year: String(m.releaseInfo || m.year || '').slice(0, 4),
            score: m.imdbRating ? String(m.imdbRating) : '',
            genres: (m.genres || []).slice(0, 3),
            poster: m.poster || `https://images.metahub.space/poster/large/${m.id}/img`,
            backdrop: m.background || `https://images.metahub.space/background/large/${m.id}/img`,
            overview: stripHtml(m.description)
          })
        )
      );
    }
    if (serRes.status === 'fulfilled') {
      (serRes.value?.metas || []).slice(0, 12).forEach((m) =>
        combined.push(
          cacheItem({
            id: String(m.imdb_id || m.id),
            mediaType: 'series',
            title: m.name || 'Untitled',
            year: String(m.releaseInfo || m.year || '').slice(0, 4),
            score: m.imdbRating ? String(m.imdbRating) : '',
            genres: (m.genres || []).slice(0, 3),
            poster: m.poster || `https://images.metahub.space/poster/large/${m.id}/img`,
            backdrop: m.background || `https://images.metahub.space/background/large/${m.id}/img`,
            overview: stripHtml(m.description)
          })
        )
      );
    }
    if (aniRes.status === 'fulfilled') {
      (aniRes.value?.data?.Page?.media || []).forEach((m) =>
        combined.push(
          cacheItem({
            id: String(m.id),
            malId: m.idMal || m.id,
            mediaType: 'anime',
            title: m.title?.english || m.title?.romaji || 'Untitled',
            year: m.seasonYear ? String(m.seasonYear) : '',
            score: m.averageScore ? (m.averageScore / 10).toFixed(1) : '',
            episodes: m.episodes || 12,
            genres: (m.genres || []).slice(0, 3),
            poster: m.coverImage?.extraLarge || m.coverImage?.large || '',
            backdrop: m.bannerImage || m.coverImage?.extraLarge || '',
            overview: stripHtml(m.description)
          })
        )
      );
    }

    state.search.results = combined;
    state.search.loading = false;
    if (state.route === '#/search') render();
  }

  async function loadItemDetails(item) {
    state.detailMeta = null;
    if (item.mediaType === 'series' || item.mediaType === 'movie') {
      try {
        const res = await bridgeFetchJson(`${CINEMETA_BASE}/meta/${item.mediaType}/${encodeURIComponent(item.id)}.json`);
        const meta = res?.meta;
        if (meta) {
          const videos = Array.isArray(meta.videos) ? meta.videos : [];
          const seasonsMap = new Map();
          videos.forEach((v) => {
            const s = Number(v.season) || 1;
            if (s <= 0) return;
            if (!seasonsMap.has(s)) seasonsMap.set(s, []);
            seasonsMap.get(s).push({
              episode: Number(v.episode) || 1,
              title: v.title || v.name || `Episode ${v.episode}`
            });
          });
          state.detailMeta = {
            overview: stripHtml(meta.description || item.overview),
            runtime: meta.runtime || '',
            seasons: seasonsMap
          };
          render();
        }
      } catch {}
    }
  }

  function buildServers(item, season, episode, audioMode) {
    const id = encodeURIComponent(item.id);
    if (item.mediaType === 'anime') {
      const subDub = audioMode === 'dub' ? 'dub' : 'sub';
      return [
        { name: 'VidLink Anime', url: `https://vidlink.pro/anime/${id}/${episode}/${subDub}` },
        { name: 'AutoEmbed', url: `https://player.autoembed.cc/embed/anime/${id}/${episode}?lang=${subDub}` },
        { name: 'VidSrc Anime', url: `https://vidsrc.cc/v2/embed/anime/ani${id}/${episode}/${subDub}` },
        { name: 'NontonGo', url: `https://www.nontongo.win/embed/anime/${id}/${episode}` }
      ];
    }
    if (item.mediaType === 'series') {
      return [
        { name: 'VidLink Pro', url: `https://vidlink.pro/tv/${id}/${season}/${episode}` },
        { name: 'VidSrc CC', url: `https://vidsrc.cc/v2/embed/tv/${id}/${season}/${episode}` },
        { name: 'AutoEmbed', url: `https://player.autoembed.cc/embed/tv/${id}/${season}/${episode}` },
        { name: 'NontonGo', url: `https://www.nontongo.win/embed/tv/${id}/${season}/${episode}` }
      ];
    }
    return [
      { name: 'VidLink Pro', url: `https://vidlink.pro/movie/${id}` },
      { name: 'VidSrc CC', url: `https://vidsrc.cc/v2/embed/movie/${id}` },
      { name: 'AutoEmbed', url: `https://player.autoembed.cc/embed/movie/${id}` },
      { name: 'NontonGo', url: `https://www.nontongo.win/embed/movie/${id}` }
    ];
  }

  function triggerNativeDownload(item, season, episode, audioMode) {
    const servers = buildServers(item, season, episode, audioMode);
    const active = servers[state.watch.serverIndex] || servers[0];
    const epTag = item.mediaType === 'movie' ? '' : item.mediaType === 'anime' ? ` Ep ${episode}` : ` S${season}E${episode}`;
    const fullTitle = `${item.title}${epTag}`;
    if (window.DownByIt && typeof window.DownByIt.download === 'function') {
      window.DownByIt.download(active.url, fullTitle, item.poster || item.backdrop || '', {
        Referer: active.url
      });
    }
  }

  function getSpotlightItems() {
    const pool = [];
    if (state.homeFilter === 'all' || state.homeFilter === 'movie') pool.push(...state.catalogs.movies.slice(0, 2));
    if (state.homeFilter === 'all' || state.homeFilter === 'anime') pool.push(...state.catalogs.animeTrending.slice(0, 2));
    if (state.homeFilter === 'all' || state.homeFilter === 'series') pool.push(...state.catalogs.series.slice(0, 2));
    return pool.length > 0 ? pool : FALLBACK_SPOTLIGHT;
  }

  function renderPosterCard(item, isGrid = false) {
    const tag = item.mediaType === 'anime' ? 'ANIME' : item.mediaType === 'series' ? 'SERIES' : 'MOVIE';
    return `
      <div class="${isGrid ? 'grid-card' : 'poster-card'}" data-open-type="${esc(item.mediaType)}" data-open-id="${esc(item.id)}">
        <div class="poster-img-wrap">
          <img class="poster-img" src="${esc(item.poster)}" alt="${esc(item.title)}" loading="lazy" />
          <span class="poster-badge-top">${tag}</span>
          ${item.score ? `<span class="poster-score">★ ${esc(item.score)}</span>` : ''}
        </div>
        <p class="poster-title">${esc(item.title)}</p>
        <p class="poster-sub">${esc([item.year, item.genres?.[0]].filter(Boolean).join(' · ') || tag)}</p>
      </div>
    `;
  }

  function renderHome() {
    const spotlight = getSpotlightItems();
    const activeHero = spotlight[state.heroIndex % spotlight.length];
    const offlineItems = state.downloads.filter((d) => d.status === 'COMPLETED' || d.status === 'DOWNLOADING').slice(0, 10);

    const showMovies = state.homeFilter === 'all' || state.homeFilter === 'movie';
    const showSeries = state.homeFilter === 'all' || state.homeFilter === 'series';
    const showAnime = state.homeFilter === 'all' || state.homeFilter === 'anime';

    return `
      <div class="view-enter">
        <div class="top-bar">
          <span class="brand">Better Work</span>
          <div class="pill-group">
            ${[
              ['all', 'All'],
              ['movie', 'Movies'],
              ['series', 'Series'],
              ['anime', 'Anime']
            ]
              .map(
                ([k, label]) =>
                  `<button class="pill ${state.homeFilter === k ? 'active' : ''}" data-home-filter="${k}">${label}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="hero-wrap">
          <div class="hero-card">
            <img class="hero-bg" src="${esc(activeHero.backdrop || activeHero.poster)}" alt="${esc(activeHero.title)}" />
            <div class="hero-vignette"></div>
            <div class="hero-content">
              <div class="hero-badges">
                <span class="badge accent">${activeHero.mediaType.toUpperCase()}</span>
                ${activeHero.score ? `<span class="badge">★ ${esc(activeHero.score)}</span>` : ''}
                ${activeHero.year ? `<span class="badge">${esc(activeHero.year)}</span>` : ''}
              </div>
              <h1 class="hero-title">${esc(activeHero.title)}</h1>
              ${activeHero.overview ? `<p class="hero-desc">${esc(activeHero.overview)}</p>` : ''}
              <div class="hero-actions">
                <button class="btn-primary" data-hero-watch="${esc(activeHero.mediaType)}:${esc(activeHero.id)}">▶ Watch</button>
                <button class="btn-glass" data-hero-download="${esc(activeHero.mediaType)}:${esc(activeHero.id)}">↓ Download</button>
              </div>
            </div>
          </div>
          <div class="hero-dots">
            ${spotlight
              .map((_, i) => `<span class="hero-dot ${i === state.heroIndex % spotlight.length ? 'active' : ''}" data-hero-dot="${i}"></span>`)
              .join('')}
          </div>
        </div>

        ${
          offlineItems.length > 0
            ? `
          <div class="section">
            <div class="section-header">
              <h2 class="section-title">Downloads & Offline</h2>
              <span class="section-meta" style="color:var(--accent);cursor:pointer" data-open-native="files">Open Library</span>
            </div>
            <div class="rail">
              ${offlineItems
                .map(
                  (d) => `
                <div class="offline-card" data-play-local="${esc(d.id)}" data-local-status="${esc(d.status)}">
                  ${d.thumbnailUrl ? `<img class="offline-thumb" src="${esc(d.thumbnailUrl)}" />` : `<div class="offline-thumb"></div>`}
                  <div style="min-width:0;flex:1">
                    <p class="poster-title" style="margin:0 0 3px">${esc(d.title)}</p>
                    <p class="poster-sub" style="color:${d.status === 'COMPLETED' ? 'var(--mint)' : 'var(--accent)'}">
                      ${d.status === 'COMPLETED' ? '▶ Play Offline' : `Downloading ${d.progressPercent}%`}
                    </p>
                  </div>
                </div>`
                )
                .join('')}
            </div>
          </div>`
            : ''
        }

        ${showAnime ? renderRail('Trending Anime', state.catalogs.animeTrending) : ''}
        ${showMovies ? renderRail('Popular Movies', state.catalogs.movies) : ''}
        ${showSeries ? renderRail('Top Series', state.catalogs.series) : ''}
        ${showAnime ? renderRail('Top Rated Anime', state.catalogs.animeTop) : ''}
      </div>
    `;
  }

  function renderRail(title, items) {
    const content =
      items && items.length > 0
        ? items.map((it) => renderPosterCard(it, false)).join('')
        : Array.from({ length: 5 })
            .map(() => `<div class="poster-card"><div class="poster-img-wrap skeleton"></div></div>`)
            .join('');
    return `
      <div class="section">
        <div class="section-header">
          <h2 class="section-title">${esc(title)}</h2>
        </div>
        <div class="rail">${content}</div>
      </div>
    `;
  }

  function renderSearch() {
    const filtered = state.search.results.filter(
      (it) => state.search.filter === 'all' || it.mediaType === state.search.filter
    );
    return `
      <div class="search-page view-enter">
        <h1 class="page-title">Search</h1>
        <div class="search-bar-row">
          <div class="search-input-wrap">
            <input id="bw-search-input" class="search-input" type="search" value="${esc(state.search.query)}" placeholder="Movies, series, anime…" autocomplete="off" />
            ${
              state.search.query || state.search.results.length
                ? `<button id="bw-search-clear" class="clear-btn" aria-label="Clear">×</button>`
                : ''
            }
          </div>
          <button id="bw-search-go" class="go-btn">Go</button>
        </div>

        <div class="pill-group">
          ${[
            ['all', 'All'],
            ['movie', 'Movies'],
            ['series', 'Series'],
            ['anime', 'Anime']
          ]
            .map(
              ([k, label]) =>
                `<button class="pill ${state.search.filter === k ? 'active' : ''}" data-search-filter="${k}">${label}</button>`
            )
            .join('')}
        </div>

        ${
          !state.search.loading && state.search.results.length === 0 && state.search.recents.length > 0
            ? `
          <div style="margin-top:16px">
            <div class="pill-group">
              ${state.search.recents
                .map((r) => `<button class="pill" data-recent-query="${esc(r)}">${esc(r)}</button>`)
                .join('')}
            </div>
          </div>`
            : ''
        }

        ${
          state.search.loading
            ? `<div class="poster-grid">${Array.from({ length: 6 })
                .map(() => `<div class="poster-img-wrap skeleton"></div>`)
                .join('')}</div>`
            : filtered.length > 0
            ? `<div class="poster-grid">${filtered.map((it) => renderPosterCard(it, true)).join('')}</div>`
            : `<div class="empty-box">${state.search.query ? 'No titles found' : 'Search movies, series, or anime'}</div>`
        }
      </div>
    `;
  }

  function renderDetail() {
    const item = state.selectedItem;
    if (!item) return renderHome();
    const overview = state.detailMeta?.overview || item.overview || '';
    const isSeries = item.mediaType === 'series';
    const isAnime = item.mediaType === 'anime';
    const seasons = state.detailMeta?.seasons ? Array.from(state.detailMeta.seasons.keys()).sort((a, b) => a - b) : [1];
    const currentSeason = seasons.includes(state.watch.season) ? state.watch.season : seasons[0];
    const epCount = isSeries
      ? state.detailMeta?.seasons?.get(currentSeason)?.length || 10
      : isAnime
      ? Math.min(item.episodes || 12, 100)
      : 1;

    return `
      <div class="view-enter">
        <div class="detail-hero">
          <button class="back-fab" id="bw-back-btn">‹ Back</button>
          <img class="detail-backdrop" src="${esc(item.backdrop || item.poster)}" alt="${esc(item.title)}" />
          <div class="hero-vignette"></div>
        </div>
        <div class="detail-body">
          <div class="hero-badges" style="margin-bottom:8px">
            <span class="badge accent">${item.mediaType.toUpperCase()}</span>
            ${item.score ? `<span class="badge">★ ${esc(item.score)}</span>` : ''}
            ${item.year ? `<span class="badge">${esc(item.year)}</span>` : ''}
            ${state.detailMeta?.runtime ? `<span class="badge">${esc(state.detailMeta.runtime)}</span>` : ''}
          </div>
          <h1 class="detail-title">${esc(item.title)}</h1>
          <div class="hero-actions">
            <button class="btn-primary" id="bw-watch-now">▶ Watch Now</button>
            <button class="btn-glass" id="bw-download-now">↓ Download</button>
          </div>
          ${overview ? `<p class="detail-synopsis">${esc(overview)}</p>` : ''}

          ${
            isAnime
              ? `
            <div class="pill-group" style="margin-bottom:14px">
              <button class="pill ${state.watch.audioMode === 'sub' ? 'active' : ''}" data-audio-mode="sub">SUB</button>
              <button class="pill ${state.watch.audioMode === 'dub' ? 'active' : ''}" data-audio-mode="dub">DUB</button>
            </div>`
              : ''
          }

          ${
            isSeries && seasons.length > 1
              ? `
            <div class="pill-group" style="margin-bottom:14px">
              ${seasons
                .map((s) => `<button class="pill ${s === currentSeason ? 'active' : ''}" data-season="${s}">Season ${s}</button>`)
                .join('')}
            </div>`
              : ''
          }

          ${
            isSeries || isAnime
              ? `
            <h3 style="margin:6px 0 10px;font-size:15px;color:var(--text-2)">Episodes</h3>
            <div class="ep-grid">
              ${Array.from({ length: epCount }, (_, i) => i + 1)
                .map(
                  (ep) =>
                    `<button class="ep-btn ${ep === state.watch.episode ? 'active' : ''}" data-pick-ep="${ep}">${ep}</button>`
                )
                .join('')}
            </div>`
              : ''
          }
        </div>
      </div>
    `;
  }

  function renderWatch() {
    const item = state.selectedItem;
    if (!item) return renderHome();
    const servers = buildServers(item, state.watch.season, state.watch.episode, state.watch.audioMode);
    const activeServer = servers[state.watch.serverIndex % servers.length];
    const sandboxAttr = state.watch.adShield
      ? 'sandbox="allow-scripts allow-same-origin allow-forms allow-presentation allow-fullscreen"'
      : '';

    return `
      <div class="view-enter">
        <div class="player-shell">
          <button class="back-fab" id="bw-back-btn">‹ Back</button>
          <iframe
            class="player-iframe"
            src="${esc(activeServer.url)}"
            allowfullscreen
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            referrerpolicy="no-referrer"
            ${sandboxAttr}
          ></iframe>
        </div>

        <div class="control-panel">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <div style="min-width:0">
              <p style="margin:0;font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(item.title)}</p>
              <p style="margin:3px 0 0;font-size:12px;color:var(--text-2)">
                ${item.mediaType === 'movie' ? activeServer.name : `S${state.watch.season} · Ep ${state.watch.episode} · ${activeServer.name}`}
              </p>
            </div>
            <button class="btn-primary" style="padding:9px 16px;font-size:13px" id="bw-watch-download">↓ Download</button>
          </div>

          <div class="pill-group">
            ${servers
              .map(
                (srv, idx) =>
                  `<button class="pill ${idx === state.watch.serverIndex % servers.length ? 'active' : ''}" data-server-idx="${idx}">${esc(srv.name)}</button>`
              )
              .join('')}
            <button class="pill ${state.watch.adShield ? 'active' : ''}" id="bw-toggle-shield">
              ${state.watch.adShield ? 'Shield ON' : 'Shield OFF'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const root = document.getElementById('app');
    if (!root) return;

    if (state.route.startsWith('#/watch')) {
      root.innerHTML = renderWatch();
    } else if (state.route.startsWith('#/detail')) {
      root.innerHTML = renderDetail();
    } else if (state.route.startsWith('#/search')) {
      root.innerHTML = renderSearch();
    } else {
      root.innerHTML = renderHome();
    }
    bindEvents();
  }

  function openItem(type, id, goWatch = false) {
    const key = `${type}:${id}`;
    const item =
      itemCache.get(key) ||
      FALLBACK_SPOTLIGHT.find((f) => f.mediaType === type && f.id === id);
    if (!item) return;
    state.selectedItem = item;
    state.watch.season = 1;
    state.watch.episode = 1;
    state.watch.serverIndex = 0;
    loadItemDetails(item);
    navigate(goWatch ? `#/watch/${type}/${id}` : `#/detail/${type}/${id}`);
  }

  function navigate(route) {
    state.route = route;
    if (window.location.hash !== route) {
      window.location.hash = route;
    }
    window.scrollTo(0, 0);
    render();
  }

  function bindEvents() {
    document.querySelectorAll('[data-home-filter]').forEach((btn) => {
      btn.onclick = () => {
        state.homeFilter = btn.getAttribute('data-home-filter');
        state.heroIndex = 0;
        render();
      };
    });

    document.querySelectorAll('[data-hero-dot]').forEach((dot) => {
      dot.onclick = () => {
        state.heroIndex = Number(dot.getAttribute('data-hero-dot')) || 0;
        render();
      };
    });

    document.querySelectorAll('[data-hero-watch]').forEach((btn) => {
      btn.onclick = () => {
        const [type, id] = btn.getAttribute('data-hero-watch').split(':');
        openItem(type, id, true);
      };
    });

    document.querySelectorAll('[data-hero-download]').forEach((btn) => {
      btn.onclick = () => {
        const [type, id] = btn.getAttribute('data-hero-download').split(':');
        const item = itemCache.get(`${type}:${id}`) || FALLBACK_SPOTLIGHT.find((f) => f.id === id);
        if (item) triggerNativeDownload(item, 1, 1, 'sub');
      };
    });

    document.querySelectorAll('[data-open-id]').forEach((card) => {
      card.onclick = () => {
        openItem(card.getAttribute('data-open-type'), card.getAttribute('data-open-id'), false);
      };
    });

    document.querySelectorAll('[data-open-native]').forEach((el) => {
      el.onclick = () => window.DownByIt?.openNativeTab(el.getAttribute('data-open-native'));
    });

    document.querySelectorAll('[data-play-local]').forEach((el) => {
      el.onclick = () => {
        const st = el.getAttribute('data-local-status');
        if (st === 'COMPLETED') {
          window.DownByIt?.openFile(el.getAttribute('data-play-local'));
        } else {
          window.DownByIt?.openNativeTab('files');
        }
      };
    });

    const searchInput = document.getElementById('bw-search-input');
    if (searchInput) {
      searchInput.onkeydown = (e) => {
        if (e.key === 'Enter') performUnifiedSearch(searchInput.value);
      };
      searchInput.oninput = () => {
        state.search.query = searchInput.value;
        if (!searchInput.value) {
          state.search.results = [];
          render();
        }
      };
    }

    const searchGo = document.getElementById('bw-search-go');
    if (searchGo && searchInput) {
      searchGo.onclick = () => performUnifiedSearch(searchInput.value);
    }

    const searchClear = document.getElementById('bw-search-clear');
    if (searchClear) {
      searchClear.onclick = () => {
        state.search.query = '';
        state.search.results = [];
        state.search.loading = false;
        render();
      };
    }

    document.querySelectorAll('[data-search-filter]').forEach((btn) => {
      btn.onclick = () => {
        state.search.filter = btn.getAttribute('data-search-filter');
        render();
      };
    });

    document.querySelectorAll('[data-recent-query]').forEach((btn) => {
      btn.onclick = () => performUnifiedSearch(btn.getAttribute('data-recent-query'));
    });

    const backBtn = document.getElementById('bw-back-btn');
    if (backBtn) {
      backBtn.onclick = () => {
        if (state.route.startsWith('#/watch') && state.selectedItem) {
          navigate(`#/detail/${state.selectedItem.mediaType}/${state.selectedItem.id}`);
        } else {
          navigate('#/home');
        }
      };
    }

    const watchNow = document.getElementById('bw-watch-now');
    if (watchNow && state.selectedItem) {
      watchNow.onclick = () => navigate(`#/watch/${state.selectedItem.mediaType}/${state.selectedItem.id}`);
    }

    const downloadNow = document.getElementById('bw-download-now');
    if (downloadNow && state.selectedItem) {
      downloadNow.onclick = () =>
        triggerNativeDownload(state.selectedItem, state.watch.season, state.watch.episode, state.watch.audioMode);
    }

    const watchDownload = document.getElementById('bw-watch-download');
    if (watchDownload && state.selectedItem) {
      watchDownload.onclick = () =>
        triggerNativeDownload(state.selectedItem, state.watch.season, state.watch.episode, state.watch.audioMode);
    }

    document.querySelectorAll('[data-audio-mode]').forEach((btn) => {
      btn.onclick = () => {
        state.watch.audioMode = btn.getAttribute('data-audio-mode');
        render();
      };
    });

    document.querySelectorAll('[data-season]').forEach((btn) => {
      btn.onclick = () => {
        state.watch.season = Number(btn.getAttribute('data-season')) || 1;
        state.watch.episode = 1;
        render();
      };
    });

    document.querySelectorAll('[data-pick-ep]').forEach((btn) => {
      btn.onclick = () => {
        state.watch.episode = Number(btn.getAttribute('data-pick-ep')) || 1;
        if (state.selectedItem) {
          navigate(`#/watch/${state.selectedItem.mediaType}/${state.selectedItem.id}`);
        }
      };
    });

    document.querySelectorAll('[data-server-idx]').forEach((btn) => {
      btn.onclick = () => {
        state.watch.serverIndex = Number(btn.getAttribute('data-server-idx')) || 0;
        render();
      };
    });

    const shieldBtn = document.getElementById('bw-toggle-shield');
    if (shieldBtn) {
      shieldBtn.onclick = () => {
        state.watch.adShield = !state.watch.adShield;
        render();
      };
    }
  }

  // Host integration hooks
  window.__downByItNavigate = function (route) {
    if (!route) return;
    state.route = route;
    window.scrollTo(0, 0);
    render();
  };

  window.__downByItDownloadsUpdated = function (list) {
    if (Array.isArray(list)) {
      state.downloads = list;
      if (state.route === '#/home') render();
    }
  };

  window.addEventListener('hashchange', () => {
    const h = window.location.hash || '#/home';
    if (h !== state.route) {
      state.route = h;
      render();
    }
  });

  window.addEventListener('downbyit-ready', () => {
    if (window.DownByIt) {
      state.downloads = window.DownByIt.getDownloads() || [];
    }
    loadHomeCatalogs();
  });

  // Boot immediately
  state.route = window.location.hash || '#/home';
  render();
  setTimeout(() => {
    if (window.DownByIt) {
      state.downloads = window.DownByIt.getDownloads() || [];
    }
    loadHomeCatalogs();
  }, 120);

  state.heroTimer = setInterval(() => {
    if (state.route === '#/home') {
      state.heroIndex = (state.heroIndex + 1) % getSpotlightItems().length;
      render();
    }
  }, 8500);
})();
