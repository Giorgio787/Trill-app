export default async function handler(req, res) {
  const { q, limit = '18' } = req.query;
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

    const endpoint = q
      ? `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=album&limit=${safeLimit}`
      : `https://api.spotify.com/v1/browse/new-releases?limit=${safeLimit}`;

    const spotifyResponse = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    });

    const rawText = await spotifyResponse.text();
    let data;
    try {
      data = JSON.parse(rawText);
    } catch {
      return res.status(502).json({ error: 'Réponse invalide de Spotify', details: rawText });
    }

    const albums = q ? (data.albums?.items || []) : (data.albums?.items || []);
    return res.status(spotifyResponse.status).json({ albums });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
