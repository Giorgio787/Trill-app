const NOTABLE_US_ALBUMS = [
  { artist: "Drake", album: "Take Care" },
  { artist: "Kanye West", album: "Graduation" },
  { artist: "YoungBoy Never Broke Again", album: "AI YoungBoy 2" },
  { artist: "Don Toliver", album: "Heaven Or Hell" },
  { artist: "Future", album: "DS2" },
  { artist: "Kendrick Lamar", album: "good kid, m.A.A.d city" },
  { artist: "Travis Scott", album: "ASTROWORLD" },
  { artist: "J. Cole", album: "2014 Forest Hills Drive" },
  { artist: "Lil Baby", album: "My Turn" },
  { artist: "Juice WRLD", album: "Goodbye & Good Riddance" }
];

let cacheToken = { token: null, expireAt: 0 };

async function getSpotifyToken() {
  if (cacheToken.token && Date.now() < cacheToken.expireAt) {
    return cacheToken.token;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Clés Spotify manquantes sur Vercel");
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: "grant_type=client_credentials"
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Erreur auth Spotify (${res.status}): ${txt}`);
  }

  const data = await res.json();
  cacheToken = {
    token: data.access_token,
    expireAt: Date.now() + (data.expires_in - 60) * 1000
  };
  return cacheToken.token;
}

async function chercherSpotify(token, q, limit = 10, offset = 0) {
  const safeLimit = Math.min(10, Math.max(1, Number(limit) || 10));
  const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=album&market=FR&limit=${safeLimit}&offset=${offset}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Erreur recherche Spotify (${res.status}): ${txt}`);
  }
  const data = await res.json();
  const items = data?.albums?.items || [];

  return items.map((item) => ({
    title: item.name || "",
    artist: item.artists?.map((a) => a.name).join(", ") || "",
    year: item.release_date ? String(item.release_date).slice(0, 4) : "",
    cover: item.images?.[0]?.url || item.images?.[1]?.url || "",
    link: item.external_urls?.spotify || "",
    genre: ""
  }));
}

export default async function handler(req, res) {
  try {
    const token = await getSpotifyToken();
    const q = String(req.query?.q || "").trim();

    let albums = [];
    if (q) {
      const [page1, page2] = await Promise.all([
        chercherSpotify(token, q, 10, 0),
        chercherSpotify(token, q, 10, 10)
      ]);
      albums = [...page1, ...page2];
    } else {
      const results = await Promise.all(
        NOTABLE_US_ALBUMS.map(({ artist, album }) =>
          chercherSpotify(token, `album:${album} artist:${artist}`, 1, 0)
        )
      );
      albums = results.flat();
    }

    const vues = new Set();
    const dedupliques = [];
    for (const a of albums) {
      if (!a.title || !a.artist) continue;
      const cle = `${a.artist.toLowerCase()}::${a.title.toLowerCase()}`;
      if (vues.has(cle)) continue;
      vues.add(cle);
      dedupliques.push(a);
    }

    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return res.status(200).json(dedupliques);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Erreur Spotify" });
  }
}
