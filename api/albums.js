const HIPHOP_SEEDS = [
  "Kendrick Lamar",
  "Laylow",
  "Alpha Wann",
  "Freeze Corleone",
  "Tyler, The Creator",
  "MF DOOM",
  "J Dilla",
  "Little Simz",
  "Damso",
  "Ninho",
  "Denzel Curry",
  "Freddie Gibbs"
];

function normaliserCle(titre, artiste) {
  return `${(artiste || "").toLowerCase().trim()}::${(titre || "").toLowerCase().trim()}`;
}

async function fetchJson(url, headers = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "TrillApp/1.0 (https://trill-app-six.vercel.app)",
        ...headers
      }
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function chercherItunes(q, limit = 30) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=album&limit=${limit}`;
  const data = await fetchJson(url);
  if (!Array.isArray(data?.results)) return [];
  return data.results.map((item) => ({
    title: item.collectionName || "",
    artist: item.artistName || "",
    year: item.releaseDate ? String(item.releaseDate).slice(0, 4) : "",
    cover: item.artworkUrl100 ? item.artworkUrl100.replace("100x100bb", "600x600bb") : "",
    link: item.collectionViewUrl || "",
    genre: item.primaryGenreName || ""
  }));
}

async function chercherDeezer(q, limit = 25) {
  const url = `https://api.deezer.com/search/album?q=${encodeURIComponent(q)}&limit=${limit}`;
  const data = await fetchJson(url);
  if (!Array.isArray(data?.data)) return [];
  return data.data.map((item) => ({
    title: item.title || "",
    artist: item.artist?.name || "",
    year: item.release_date ? String(item.release_date).slice(0, 4) : "",
    cover: item.cover_xl || item.cover_big || item.cover_medium || "",
    link: item.link || "",
    genre: ""
  }));
}

async function chercherMusicBrainz(q, limit = 15) {
  const url = `https://musicbrainz.org/ws/2/release-group?query=${encodeURIComponent(q)}&fmt=json&limit=${limit}`;
  const data = await fetchJson(url, { Accept: "application/json" });
  const groups = data?.["release-groups"];
  if (!Array.isArray(groups)) return [];
  return groups.map((rg) => {
    const artist = rg["artist-credit"]?.[0]?.name || "";
    const year = rg["first-release-date"] ? String(rg["first-release-date"]).slice(0, 4) : "";
    const mbid = rg.id || "";
    return {
      title: rg.title || "",
      artist,
      year,
      cover: mbid ? `https://coverartarchive.org/release-group/${mbid}/front-500` : "",
      link: mbid ? `https://musicbrainz.org/release-group/${mbid}` : "",
      genre: ""
    };
  });
}

export default async function handler(req, res) {
  const q = String(req.query?.q || "").trim();

  let items = [];
  if (q) {
    const [itunes, deezer, mb] = await Promise.all([
      chercherItunes(q, 35),
      chercherDeezer(q, 25),
      chercherMusicBrainz(q, 15)
    ]);
    items = [...itunes, ...deezer, ...mb];
  } else {
    const picks = HIPHOP_SEEDS.sort(() => Math.random() - 0.5).slice(0, 4);
    const results = await Promise.all(
      picks.map((seed) => chercherItunes(seed, 8))
    );
    items = results.flat();
  }

  const vues = new Set();
  const dedupliques = [];
  for (const item of items) {
    if (!item.title || !item.artist) continue;
    const cle = normaliserCle(item.title, item.artist);
    if (vues.has(cle)) continue;
    vues.add(cle);
    dedupliques.push(item);
    if (dedupliques.length >= 60) break;
  }

  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
  return res.status(200).json(dedupliques);
}
