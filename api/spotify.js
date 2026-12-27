export default async function handler(req, res) {
  const { q, limit = '18', market = 'FR' } = req.query;
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 18, 1), 30);

  const clientId = process.env.SPOTIFY_CLIENT_ID?.trim();
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    return res.status(500).json({
      error: 'Clés Spotify manquantes sur Vercel (SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET)',
    });
  }

  const parseJsonSafe = (text) => {
    try {
      return { ok: true, data: JSON.parse(text) };
    } catch {
      return { ok: false, data: null };
    }
  };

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
    const tokenParsed = parseJsonSafe(tokenText);

    if (!tokenParsed.ok) {
      return res.status(502).json({
        error: 'Réponse token Spotify non-JSON',
        spotify_status: tokenResponse.status,
        preview: tokenText.slice(0, 300),
      });
    }

    const tokenData = tokenParsed.data;
    if (!tokenResponse.ok || !tokenData.access_token) {
      return res.status(502).json({
        error: 'Échec authentification Spotify',
        spotify_status: tokenResponse.status,
        details: tokenData,
      });
    }

    const query = (q && String(q).trim()) || 'year:2026';
    const headers = { Authorization: `Bearer ${tokenData.access_token}` };

    const fetchSearch = async (includeMarket) => {
      const marketParam = includeMarket && market ? `&market=${encodeURIComponent(market)}` : '';
      const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=album${marketParam}&limit=${safeLimit}`;
      const response = await fetch(url, { headers });
      const text = await response.text();
      return { response, text, parsed: parseJsonSafe(text) };
    };

    let result = await fetchSearch(true);
    if (!result.response.ok && market) {
      result = await fetchSearch(false);
    }

    if (!result.parsed.ok) {
      return res.status(502).json({
        error: 'Réponse recherche Spotify non-JSON',
        spotify_status: result.response.status,
        preview: result.text.slice(0, 300),
      });
    }

    const data = result.parsed.data;
    if (!result.response.ok || data.error) {
      return res.status(result.response.status || 502).json({
        error: data.error?.message || 'Erreur renvoyée par Spotify',
        spotify_status: result.response.status,
        details: data.error || data,
      });
    }

    const albums = (data.albums?.items || []).map((album) => ({
      ...album,
      cover_url:
        album.images?.[0]?.url ||
        album.images?.[1]?.url ||
        album.images?.[2]?.url ||
        '',
    }));

    return res.status(200).json({ albums });
  } catch (error) {
    return res.status(500).json({ error: `Erreur serveur : ${error.message}` });
  }
}
