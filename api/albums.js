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

const CURATED_CATALOG = {
  hiphop: {
    "2000": [
      { artist: "Deltron 3030", album: "Deltron 3030" },
      { artist: "Ghostface Killah", album: "Supreme Clientele" },
      { artist: "Quasimoto", album: "The Unseen" },
      { artist: "Slum Village", album: "Fantastic Vol 2" }
    ],
    "2001": [
      { artist: "Missy Elliott", album: "Miss E…So Addictive" },
      { artist: "Jay-Z", album: "Blueprint" },
      { artist: "Nas", album: "Stillmatic" },
      { artist: "J. Dilla", album: "Welcome 2 Detroit" },
      { artist: "DMX", album: "The Great Depression" },
      { artist: "Wu-Tang Clan", album: "Iron Flag" }
    ],
    "2026": [
      { artist: "Rapsody", album: "God Gotta Afro & Gold Hoops" },
      { artist: "Armand Hammer", album: "Snakes & Ladders" },
      { artist: "Tierra Whack", album: "WHACK'S MUSEUM" },
      { artist: "Isaiah Rashad", album: "IT'S BEEN AWFUL" },
      { artist: "Open Mike Eagle & Kenny Segal", album: "DOOMED!" },
      { artist: "MIKE", album: "hang in there, it gets worse" }
    ]
  },
  soul: {
    "2011": [{ artist: "The Weeknd", album: "House of Balloons" }],
    "2012": [{ artist: "Frank Ocean", album: "Channel Orange" }],
    "2014": [{ artist: "D'Angelo and The Vanguard", album: "Black Messiah" }],
    "2015": [{ artist: "Jazmine Sullivan", album: "Reality Show" }],
    "2016": [
      { artist: "Solange", album: "A Seat at the Table" },
      { artist: "Anderson .Paak", album: "Malibu" }
    ],
    "2017": [
      { artist: "SZA", album: "Ctrl" },
      { artist: "Daniel Caesar", album: "Freudian" }
    ],
    "2019": [{ artist: "SiR", album: "Chasing Summer" }],
    "2020": [{ artist: "Ego Ella May", album: "Honey For Wounds" }],
    "2021": [
      { artist: "Cleo Sol", album: "Mother" },
      { artist: "Hiatus Kaiyote", album: "Mood Valiant" }
    ],
    "2022": [
      { artist: "Samm Henshaw", album: "Untidy Soul" },
      { artist: "Ravyn Lenae", album: "HYPNOS" },
      { artist: "Steve Lacy", album: "Gemini Rights" }
    ],
    "2026": [
      { artist: "Jill Scott", album: "To Whom This May Concern" },
      { artist: "Wesley Joseph", album: "Forever Ends Someday" },
      { artist: "Harriet Tubman and Georgia Anne Muldrow", album: "Electrical Field of Love" },
      { artist: "Cautious Clay", album: "The Hours: High Noon" },
      { artist: "The Olympians", album: "In Search of a Revival" },
      { artist: "The James Hunter Six", album: "Off the Fence" }
    ]
  },
  jazz: {
    "2026": [
      { artist: "Omasta", album: "Hits Different" },
      { artist: "Knats", album: "A Great Day In Newcastle" },
      { artist: "Aaron Shaw", album: "And So It Is" },
      { artist: "Sparklmami", album: "in this body" }
    ]
  }
};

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

function formaterAlbum(item, genre = "") {
  return {
    title: item.name || "",
    artist: item.artists?.map((a) => a.name).join(", ") || "",
    year: item.release_date ? String(item.release_date).slice(0, 4) : "",
    cover: item.images?.[0]?.url || item.images?.[1]?.url || "",
    link: item.external_urls?.spotify || "",
    genre
  };
}

async function chercherAlbums(token, q, limit = 10, offset = 0, genre = "") {
  const safeLimit = Math.min(10, Math.max(1, Number(limit) || 10));
  const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=album&market=FR&limit=${safeLimit}&offset=${offset}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Erreur recherche album (${res.status}): ${txt}`);
  }
  const data = await res.json();
  return (data?.albums?.items || []).map((item) => formaterAlbum(item, genre));
}

async function chercherArtisteEtAlbums(token, q) {
  const urlArtiste = `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=artist&limit=1`;
  const resArtiste = await fetch(urlArtiste, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!resArtiste.ok) return [];
  const dataArtiste = await resArtiste.json();
  const artiste = dataArtiste?.artists?.items?.[0];
  if (!artiste?.id) return [];

  const urlAlbums = `https://api.spotify.com/v1/artists/${artiste.id}/albums?include_groups=album&market=FR&limit=10`;
  const resAlbums = await fetch(urlAlbums, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!resAlbums.ok) return [];
  const dataAlbums = await resAlbums.json();
  return (dataAlbums?.items || []).map((item) => formaterAlbum(item, ""));
}

function normaliserGenreCle(genre) {
  const g = String(genre || "").toLowerCase().trim();
  if (g.includes("hip") || g.includes("rap") || g.includes("boom") || g.includes("trap") || g.includes("drill")) {
    return "hiphop";
  }
  if (g.includes("soul") || g.includes("r&b") || g.includes("rnb")) return "soul";
  if (g.includes("jazz")) return "jazz";
  return g;
}

function extraireCuratedEntrees(year, genre) {
  const cleGenre = normaliserGenreCle(genre);
  const items = [];

  if (year && cleGenre && cleGenre !== "tous") {
    for (const entry of CURATED_CATALOG[cleGenre]?.[year] || []) {
      items.push({ ...entry, genre: cleGenre, year });
    }
    return items;
  }

  if (year) {
    for (const [g, parAnnee] of Object.entries(CURATED_CATALOG)) {
      for (const entry of parAnnee[year] || []) {
        items.push({ ...entry, genre: g, year });
      }
    }
    return items;
  }

  if (cleGenre && cleGenre !== "tous") {
    const parAnnee = CURATED_CATALOG[cleGenre] || {};
    const annees = Object.keys(parAnnee).sort((a, b) => Number(b) - Number(a));
    for (const y of annees) {
      for (const entry of parAnnee[y] || []) {
        items.push({ ...entry, genre: cleGenre, year: y });
      }
    }
  }

  return items;
}

async function resoudreCurated(token, entrees) {
  if (!entrees.length) return [];
  const results = await Promise.all(
    entrees.map(async ({ artist, album, genre, year }) => {
      const trouves = await chercherAlbums(token, `album:${album} artist:${artist}`, 1, 0, genre);
      if (trouves[0]) {
        return { ...trouves[0], year: trouves[0].year || year || "", genre };
      }
      return { title: album, artist, year: year || "", cover: "", link: "", genre };
    })
  );
  return results;
}

export default async function handler(req, res) {
  try {
    const token = await getSpotifyToken();
    const q = String(req.query?.q || "").trim();
    const year = String(req.query?.year || "").trim();
    const genre = String(req.query?.genre || "").trim();

    let albums = [];
    if (year) {
      const curated = await resoudreCurated(token, extraireCuratedEntrees(year, genre));
      const filtre = genre && genre !== "tous" ? `${genre} year:${year}` : `year:${year}`;
      const [p1, p2] = await Promise.all([
        chercherAlbums(token, filtre, 10, 0, genre),
        chercherAlbums(token, filtre, 10, 10, genre)
      ]);
      albums = [...curated, ...p1, ...p2];
    } else if (genre && genre !== "tous") {
      const curated = await resoudreCurated(token, extraireCuratedEntrees("", genre));
      const requete = genre === "hiphop" ? "hip-hop rap" : genre;
      const [p1, p2] = await Promise.all([
        chercherAlbums(token, requete, 10, 0, genre),
        chercherAlbums(token, requete, 10, 10, genre)
      ]);
      albums = [...curated, ...p1, ...p2];
    } else if (q) {
      const [parArtiste, parAlbum] = await Promise.all([
        chercherArtisteEtAlbums(token, q),
        chercherAlbums(token, q, 10, 0, "")
      ]);
      albums = [...parArtiste, ...parAlbum];
    } else {
      const results = await Promise.all(
        NOTABLE_US_ALBUMS.map(({ artist, album }) =>
          chercherAlbums(token, `album:${album} artist:${artist}`, 1, 0, "")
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
