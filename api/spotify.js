<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Trill — Recherche &amp; avis d’albums</title>
  <style>
    :root {
      --bg: #121212;
      --bg-elevated: #181818;
      --surface: #1f1f1f;
      --surface-hover: #282828;
      --border: #2a2a2a;
      --text: #ffffff;
      --muted: #b3b3b3;
      --accent: #1db954;
      --accent-hover: #1ed760;
      --gold: #f5c518;
      --tag-bg: rgba(29, 185, 84, 0.14);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: linear-gradient(180deg, #1b241f 0%, var(--bg) 280px);
      color: var(--text);
      min-height: 100vh;
      padding: 2rem 1rem 4rem;
    }

    .container { max-width: 1060px; margin: 0 auto; }

    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1.5rem;
      padding-bottom: 1.15rem;
      border-bottom: 1px solid var(--border);
    }

    .brand h1 { font-size: 2rem; font-weight: 800; letter-spacing: -0.04em; }
    .brand p { color: var(--muted); font-size: 0.9rem; margin-top: 0.2rem; }

    .account-box {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      padding: 0.4rem 0.65rem;
      border-radius: 999px;
    }

    .account-box input, .account-box select {
      background: transparent;
      border: none;
      color: var(--text);
      font-size: 0.86rem;
      outline: none;
    }

    .account-box input { width: 130px; }
    .account-box select option { background: var(--bg-elevated); color: var(--text); }

    .search-bar {
      display: flex;
      gap: 0.65rem;
      margin-bottom: 1.25rem;
    }

    .search-input {
      flex: 1;
      padding: 0.85rem 1.15rem;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      font-size: 0.95rem;
      outline: none;
    }

    .search-input:focus { border-color: var(--accent); }

    .home-tabs {
      display: flex;
      gap: 1.5rem;
      flex-wrap: wrap;
      border-bottom: 1px solid var(--border);
      margin-bottom: 1.25rem;
    }

    .home-tab {
      position: relative;
      padding: 0.7rem 0.2rem;
      background: transparent;
      border: none;
      color: var(--muted);
      font-size: 0.96rem;
      font-weight: 700;
      cursor: pointer;
    }

    .home-tab.active { color: var(--text); }
    .home-tab.active::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      bottom: -1px;
      height: 3px;
      border-radius: 999px;
      background: var(--accent);
    }

    .btn {
      padding: 0.55rem 1rem;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-elevated);
      color: var(--text);
      font-size: 0.84rem;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }

    .btn:hover { background: var(--surface-hover); border-color: #3a3a3a; }
    .btn.primary { background: var(--accent); border-color: var(--accent); color: #000; }
    .btn.primary:hover { background: var(--accent-hover); }
    .btn.following { background: var(--tag-bg); border-color: var(--accent); color: var(--accent-hover); }

    .status { color: var(--muted); text-align: center; padding: 2rem 0; }
    .status.error { color: #f87171; }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(205px, 1fr));
      gap: 1.15rem;
    }

    .card {
      display: flex;
      flex-direction: column;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 0.85rem;
      cursor: pointer;
      transition: transform 0.16s ease, background 0.16s ease;
    }

    .card:hover { transform: translateY(-3px); background: var(--surface-hover); }

    .cover-wrap {
      width: 100%;
      aspect-ratio: 1 / 1;
      border-radius: 8px;
      overflow: hidden;
      background: var(--surface);
      margin-bottom: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--muted);
      font-size: 0.8rem;
    }

    .cover { width: 100%; height: 100%; object-fit: cover; display: block; }
    .title { font-weight: 700; font-size: 0.96rem; line-height: 1.3; margin-bottom: 0.22rem; }
    .artist { color: var(--muted); font-size: 0.84rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .card-footer {
      margin-top: auto;
      padding-top: 0.75rem;
      display: flex;
      justify-content: space-between;
      font-size: 0.8rem;
    }

    .score { color: var(--gold); font-weight: 700; }
    .reviews-count { color: var(--muted); }

    .panel {
      display: none;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.25rem;
    }

    .panel.active { display: block; }

    .hashtag-pill {
      display: inline-flex;
      background: var(--tag-bg);
      border: 1px solid rgba(29, 185, 84, 0.35);
      color: var(--accent-hover);
      padding: 0.28rem 0.65rem;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 600;
      width: fit-content;
    }

    .reviews-list { display: flex; flex-direction: column; gap: 0.7rem; }
    .review-item { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 0.8rem; }
    .review-top { display: flex; justify-content: space-between; gap: 0.5rem; font-size: 0.83rem; margin-bottom: 0.3rem; }
    .review-author { font-weight: 700; color: var(--accent-hover); }

    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.78);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      z-index: 50;
    }

    .modal-backdrop.open { display: flex; }

    .modal {
      width: 100%;
      max-width: 560px;
      max-height: 90vh;
      overflow-y: auto;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 1.35rem;
    }

    .modal-head { display: flex; gap: 1rem; align-items: center; margin-bottom: 1rem; }
    .modal-head img { width: 80px; height: 80px; border-radius: 8px; object-fit: cover; background: var(--surface); }
    .stars { display: flex; gap: 0.35rem; margin: 0.45rem 0 0.85rem; }
    .star-btn { font-size: 1.5rem; background: transparent; border: none; cursor: pointer; color: #3a3a3a; }
    .star-btn.active { color: var(--gold); }

    textarea {
      width: 100%;
      min-height: 82px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      padding: 0.72rem;
      font-family: inherit;
      margin-bottom: 0.8rem;
      outline: none;
    }

    .modal-actions { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 0.6rem; margin-bottom: 1rem; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="brand">
        <h1>Trill</h1>
        <p>Recherche d’albums Spotify, notes et avis</p>
      </div>
      <div class="account-box">
        <input type="text" id="username-input" placeholder="Ton pseudo..." maxlength="24" />
        <select id="country-select">
          <option value="FR">🇫🇷 FR</option>
          <option value="US">🇺🇸 US</option>
          <option value="GB">🇬🇧 GB</option>
        </select>
        <button type="button" class="btn primary" id="save-user-btn">OK</button>
      </div>
    </header>

    <form class="search-bar" id="search-form">
      <input type="text" class="search-input" id="search-input" placeholder="Rechercher un album ou un artiste…" />
      <button type="submit" class="btn primary">Rechercher</button>
    </form>

    <nav class="home-tabs">
      <button type="button" class="home-tab active" data-view="explore">Albums</button>
      <button type="button" class="home-tab" data-view="following" id="following-tab-btn">Abonnements</button>
      <button type="button" class="home-tab" data-view="profile" id="profile-tab-btn">Mon profil (0)</button>
    </nav>

    <section id="explore-view">
      <div id="status" class="status">Chargement des albums…</div>
      <div id="results" class="grid"></div>
    </section>

    <section class="panel" id="following-view">
      <div class="reviews-list" id="following-feed"></div>
    </section>

    <section class="panel" id="profile-view">
      <h2 id="profile-heading" style="margin-bottom:0.8rem;">Mon profil</h2>
      <div class="reviews-list" id="profile-reviews-list"></div>
    </section>
  </div>

  <div class="modal-backdrop" id="modal-backdrop" aria-hidden="true">
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-head">
        <img id="modal-cover" src="" alt="" />
        <div>
          <h2 id="modal-title"></h2>
          <p id="modal-artist" style="color:var(--muted); font-size:0.88rem;"></p>
          <span class="hashtag-pill" id="modal-hashtag" style="margin-top:0.4rem;"></span>
        </div>
      </div>

      <div class="stars" id="modal-stars">
        <button type="button" class="star-btn" data-value="1">★</button>
        <button type="button" class="star-btn" data-value="2">★</button>
        <button type="button" class="star-btn" data-value="3">★</button>
        <button type="button" class="star-btn" data-value="4">★</button>
        <button type="button" class="star-btn" data-value="5">★</button>
      </div>

      <textarea id="modal-review-input" placeholder="Ton avis sur cet album…"></textarea>

      <div class="modal-actions">
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <select class="btn" id="modal-scope-select">
            <option value="both">Profil + Album</option>
            <option value="album">Album uniquement</option>
            <option value="profile">Profil uniquement</option>
          </select>
          <button type="button" class="btn primary" id="modal-submit-btn">Publier</button>
          <a class="btn" id="modal-spotify-link" href="#" target="_blank" rel="noopener noreferrer">Spotify ↗</a>
        </div>
        <button type="button" class="btn" id="close-modal-btn">Fermer</button>
      </div>

      <div class="reviews-list" id="modal-reviews-list"></div>
    </div>
  </div>

  <script>
    const REVIEWS_KEY = 'trill_reviews_v3';
    const USER_KEY = 'trill_username_v2';
    const COUNTRY_KEY = 'trill_country_v2';
    const FOLLOWING_KEY = 'trill_following_v1';

    const resultsEl = document.getElementById('results');
    const statusEl = document.getElementById('status');
    const exploreView = document.getElementById('explore-view');
    const followingView = document.getElementById('following-view');
    const profileView = document.getElementById('profile-view');
    const followingFeedEl = document.getElementById('following-feed');
    const profileReviewsList = document.getElementById('profile-reviews-list');
    const profileHeading = document.getElementById('profile-heading');
    const profileTabBtn = document.getElementById('profile-tab-btn');
    const followingTabBtn = document.getElementById('following-tab-btn');

    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');
    const usernameInput = document.getElementById('username-input');
    const countrySelect = document.getElementById('country-select');
    const saveUserBtn = document.getElementById('save-user-btn');

    const backdrop = document.getElementById('modal-backdrop');
    const modalCover = document.getElementById('modal-cover');
    const modalTitle = document.getElementById('modal-title');
    const modalArtist = document.getElementById('modal-artist');
    const modalHashtag = document.getElementById('modal-hashtag');
    const modalSpotifyLink = document.getElementById('modal-spotify-link');
    const modalReviewInput = document.getElementById('modal-review-input');
    const modalScopeSelect = document.getElementById('modal-scope-select');
    const modalSubmitBtn = document.getElementById('modal-submit-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const modalReviewsList = document.getElementById('modal-reviews-list');

    let albums = [];
    let selectedAlbum = null;
    let modalRating = 0;

    function loadJSON(key, fallback) {
      try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
      catch { return fallback; }
    }

    function getProfile() {
      return {
        username: (localStorage.getItem(USER_KEY) || '').trim() || 'Auditeur',
        country: localStorage.getItem(COUNTRY_KEY) || 'FR'
      };
    }

    function slugTag(text) {
      return (text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toUpperCase().slice(0, 24);
    }

    function getAlbumHashtag(album) {
      return `#Trill_${slugTag(album.artists?.[0]?.name || 'ARTIST')}_${slugTag(album.name || 'ALBUM')}`;
    }

    function isShownOnProfile(r) { return r.scope === 'profile' || r.scope === 'both' || !r.scope; }
    function isShownOnAlbum(r) { return r.scope === 'album' || r.scope === 'both' || !r.scope; }

    function getAllReviews() {
      const all = loadJSON(REVIEWS_KEY, {});
      const rows = [];
      Object.entries(all).forEach(([albumId, list]) => (list || []).forEach(r => rows.push({ ...r, albumId })));
      return rows.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    }

    function updateBadges() {
      const p = getProfile();
      const following = loadJSON(FOLLOWING_KEY, []);
      const mine = getAllReviews().filter(r => r.author === p.username && isShownOnProfile(r)).length;
      profileTabBtn.textContent = `Mon profil (${mine})`;
      followingTabBtn.textContent = following.length ? `Abonnements (${following.length})` : 'Abonnements';
    }

    function toggleFollow(author) {
      const p = getProfile();
      if (author === p.username) return;
      const list = loadJSON(FOLLOWING_KEY, []);
      const next = list.includes(author) ? list.filter(u => u !== author) : [...list, author];
      localStorage.setItem(FOLLOWING_KEY, JSON.stringify(next));
      updateBadges();
      renderFollowing();
      if (selectedAlbum) renderModalReviews(selectedAlbum);
    }

    function getCover(album) {
      return album.cover_url || album.images?.[0]?.url || album.images?.[1]?.url || '';
    }

    function renderGrid() {
      const all = loadJSON(REVIEWS_KEY, {});
      resultsEl.innerHTML = albums.map(album => {
        const list = (all[album.id] || []).filter(isShownOnAlbum);
        const avg = list.length ? (list.reduce((s, r) => s + r.rating, 0) / list.length).toFixed(1) : null;
        const cover = getCover(album);
        const artists = (album.artists || []).map(a => a.name).join(', ');
        return `
          <article class="card" data-id="${album.id}">
            <div class="cover-wrap">
              ${cover ? `<img class="cover" src="${cover}" alt="${String(album.name || '').replace(/"/g, '&quot;')}" loading="lazy" />` : 'Pochette indisponible'}
            </div>
            <div class="title">${album.name || 'Album'}</div>
            <div class="artist">${artists}</div>
            <div class="card-footer">
              <span class="score">${avg ? `★ ${avg}/5` : 'Noter'}</span>
              <span class="reviews-count">${list.length} avis</span>
            </div>
          </article>
        `;
      }).join('');

      resultsEl.querySelectorAll('.card').forEach(card => {
        card.addEventListener('click', () => {
          const album = albums.find(a => a.id === card.dataset.id);
          if (album) openModal(album);
        });
      });
    }

    function paintStars(v) {
      modalRating = v;
      document.querySelectorAll('#modal-stars .star-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.value) <= v));
    }

    document.querySelectorAll('#modal-stars .star-btn').forEach(b => {
      b.addEventListener('click', () => paintStars(Number(b.dataset.value)));
    });

    function renderReviewItem(r, canFollow) {
      const p = getProfile();
      const following = loadJSON(FOLLOWING_KEY, []);
      const isFollowed = following.includes(r.author);
      return `
        <div class="review-item">
          <div class="review-top">
            <div style="display:flex; gap:0.45rem; align-items:center;">
              <span class="review-author">@${r.author} · ${r.country || 'FR'}</span>
              ${canFollow && r.author !== p.username ? `<button type="button" class="btn ${isFollowed ? 'following' : ''}" data-follow="${r.author}" style="padding:0.18rem 0.6rem; font-size:0.74rem;">${isFollowed ? 'Abonné' : 'Suivre'}</button>` : ''}
            </div>
            <span class="score">${'★'.repeat(r.rating)} (${r.rating}/5)</span>
          </div>
          ${r.albumName ? `<div style="color:var(--muted); font-size:0.8rem; margin-bottom:0.25rem;">${r.albumName}</div>` : ''}
          <p style="font-size:0.9rem;">${String(r.comment || '').replace(/</g, '&lt;')}</p>
          <span class="hashtag-pill" style="margin-top:0.45rem;">${r.hashtag || '#TrillAlbum'}</span>
        </div>
      `;
    }

    function bindFollow(container) {
      container.querySelectorAll('[data-follow]').forEach(btn => btn.addEventListener('click', () => toggleFollow(btn.dataset.follow)));
    }

    function renderModalReviews(album) {
      const all = loadJSON(REVIEWS_KEY, {});
      const list = (all[album.id] || []).filter(isShownOnAlbum);
      modalReviewsList.innerHTML = list.length
        ? list.map(r => renderReviewItem(r, true)).join('')
        : '<p style="color:var(--muted); font-size:0.86rem;">Aucun avis sur cet album.</p>';
      bindFollow(modalReviewsList);
    }

    function openModal(album) {
      selectedAlbum = album;
      const p = getProfile();
      const cover = getCover(album);
      modalCover.src = cover;
      modalCover.style.display = cover ? 'block' : 'none';
      modalTitle.textContent = album.name || 'Album';
      modalArtist.textContent = (album.artists || []).map(a => a.name).join(', ');
      modalHashtag.textContent = getAlbumHashtag(album);
      modalSpotifyLink.href = album.external_urls?.spotify || '#';

      const existing = (loadJSON(REVIEWS_KEY, {})[album.id] || []).find(r => r.author === p.username);
      paintStars(existing ? existing.rating : 0);
      modalReviewInput.value = existing ? existing.comment : '';
      modalScopeSelect.value = existing?.scope || 'both';
      renderModalReviews(album);
      backdrop.classList.add('open');
    }

    modalSubmitBtn.addEventListener('click', () => {
      if (!selectedAlbum || !modalRating) return;
      const p = getProfile();
      const all = loadJSON(REVIEWS_KEY, {});
      const list = (all[selectedAlbum.id] || []).filter(r => r.author !== p.username);
      list.unshift({
        author: p.username,
        country: p.country,
        rating: modalRating,
        scope: modalScopeSelect.value,
        hashtag: getAlbumHashtag(selectedAlbum),
        albumName: selectedAlbum.name,
        comment: modalReviewInput.value.trim() || 'Note sans commentaire.',
        date: new Date().toISOString()
      });
      all[selectedAlbum.id] = list;
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(all));
      updateBadges();
      renderModalReviews(selectedAlbum);
      renderGrid();
      renderProfile();
      renderFollowing();
    });

    closeModalBtn.addEventListener('click', () => backdrop.classList.remove('open'));
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.classList.remove('open'); });

    function renderFollowing() {
      const following = loadJSON(FOLLOWING_KEY, []);
      const rows = getAllReviews().filter(r => following.includes(r.author) && isShownOnProfile(r));
      followingFeedEl.innerHTML = rows.length
        ? rows.map(r => renderReviewItem(r, true)).join('')
        : '<p style="color:var(--muted); text-align:center; padding:1.5rem;">Aucun avis des comptes suivis.</p>';
      bindFollow(followingFeedEl);
    }

    function renderProfile() {
      const p = getProfile();
      profileHeading.textContent = `Profil @${p.username} (${p.country})`;
      const rows = getAllReviews().filter(r => r.author === p.username && isShownOnProfile(r));
      profileReviewsList.innerHTML = rows.length
        ? rows.map(r => renderReviewItem(r, false)).join('')
        : '<p style="color:var(--muted);">Aucun avis sur ton profil.</p>';
    }

    document.querySelectorAll('.home-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const v = tab.dataset.view;
        document.querySelectorAll('.home-tab').forEach(t => t.classList.toggle('active', t === tab));
        exploreView.style.display = v === 'explore' ? 'block' : 'none';
        followingView.classList.toggle('active', v === 'following');
        profileView.classList.toggle('active', v === 'profile');
        if (v === 'following') renderFollowing();
        if (v === 'profile') renderProfile();
      });
    });

    saveUserBtn.addEventListener('click', () => {
      localStorage.setItem(USER_KEY, usernameInput.value.trim() || 'Auditeur');
      localStorage.setItem(COUNTRY_KEY, countrySelect.value);
      updateBadges();
      renderProfile();
    });

    async function searchAlbums(q = '2026', isFallback = false) {
      statusEl.className = 'status';
      statusEl.textContent = 'Recherche en cours…';
      resultsEl.innerHTML = '';
      try {
        const country = getProfile().country;
        const query = q || '2026';
        const res = await fetch(`/api/spotify?q=${encodeURIComponent(query)}&limit=18&market=${encodeURIComponent(country)}`);
        const data = await res.json();
        if (!res.ok) {
          statusEl.className = 'status error';
          statusEl.textContent = `Erreur : ${data.error || 'impossible de charger les albums'}`;
          return;
        }
        albums = Array.isArray(data.albums) ? data.albums : [];
        if (!albums.length && !isFallback) {
          return searchAlbums('ninho', true);
        }
        statusEl.textContent = albums.length ? '' : 'Aucun album trouvé.';
        renderGrid();
      } catch (err) {
        statusEl.className = 'status error';
        statusEl.textContent = `Erreur réseau : ${err.message}`;
      }
    }

    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      searchAlbums(searchInput.value.trim() || '2026');
    });

    const initP = getProfile();
    usernameInput.value = localStorage.getItem(USER_KEY) || '';
    countrySelect.value = initP.country;
    updateBadges();
    searchAlbums('2026');
  </script>
</body>
</html>
