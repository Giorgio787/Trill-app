export default async function handler(req, res) {
  const { q, limit = '18', market = 'FR' } = req.query;
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 18, 1), 30);

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return res.status(500).json({ error: 'Clés Spotify manquantes sur Vercel' });
  }

  try {
    const authString = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authString}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });

    const tokenText = await tokenResponse.text();
    let tokenData;
    try {
      tokenData = JSON.parse(tokenText);
    } catch {
      return res.status(502).json({ error: 'Réponse invalide de Spotify (token)', details: tokenText });
    }

    if (!tokenResponse.ok || !tokenData.access_token) {
      return res.status(500).json({ error: 'Impossible de récupérer le token Spotify', details: tokenData });
    }

    const headers = { Authorization: `Bearer ${tokenData.access_token}` };

    const endpoint = q
      ? `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=album&market=${encodeURIComponent(market)}&limit=${safeLimit}`
      : `https://api.spotify.com/v1/browse/new-releases?country=${encodeURIComponent(market)}&limit=${safeLimit}`;

    const spotifyResponse = await fetch(endpoint, { headers });
    const rawText = await spotifyResponse.text();

    let data;
    try {
      data = JSON.parse(rawText);
    } catch {
      return res.status(502).json({ error: 'Réponse invalide de Spotify', details: rawText });
    }

    let albums = data.albums?.items || [];

    // Secours si new-releases renvoie vide sur le marché demandé
    if (!q && albums.length === 0) {
      const fallbackRes = await fetch(
        `https://api.spotify.com/v1/search?q=year:2026&type=album&market=${encodeURIComponent(market)}&limit=${safeLimit}`,
        { headers }
      );
      if (fallbackRes.ok) {
        const fallbackData = await fallbackRes.json();
        albums = fallbackData.albums?.items || [];
      }
    }

    // Normalise les pochettes pour garantir une URL exploitable
    const normalized = albums.map((album) => {
      const bestImage =
        album.images?.[0]?.url ||
        album.images?.[1]?.url ||
        album.images?.[2]?.url ||
        '';
      return {
        ...album,
        cover_url: bestImage,
      };
    });

    return res.status(spotifyResponse.status).json({ albums: normalized });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
