export default async function handler(req, res) {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ error: 'Paramètre de recherche q manquant' });
  }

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

    const searchResponse = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track,album&limit=10`,
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      }
    );

    const searchText = await searchResponse.text();
    let searchData;
    try {
      searchData = JSON.parse(searchText);
    } catch {
      return res.status(502).json({ error: 'Réponse invalide de Spotify (search)', details: searchText });
    }

    return res.status(searchResponse.status).json(searchData);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

