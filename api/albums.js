// api/albums.js
// Pochettes via l'API de recherche iTunes : aucune clé nécessaire.
export default async function handler(req, res) {
  const q = String(req.query.q || "").trim() || "rap français";
  const url = "https://itunes.apple.com/search?" + new URLSearchParams({
    term: q, country: "FR", media: "music", entity: "album", limit: "24",
  });

  try {
    const reponse = await fetch(url);
    if (!reponse.ok) throw new Error(`iTunes a répondu ${reponse.status}`);
    const data = await reponse.json();

    res.setHeader("Cache-Control", "s-maxage=86400"); // cache 24 h
    res.status(200).json(data.results.map((a) => ({
      id: a.collectionId,
      title: a.collectionName,
      artist: a.artistName,
      year: a.releaseDate?.slice(0, 4),
      cover: a.artworkUrl100?.replace("100x100", "600x600"),
      link: a.collectionViewUrl,
    })));
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: e.message });
  }
}
