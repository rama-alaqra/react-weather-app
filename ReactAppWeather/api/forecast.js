// Vercel serverless function.
// The browser calls /api/forecast?city=..., and this function adds the
// OpenWeatherMap key on the server, so the key never reaches the browser.
module.exports = async (req, res) => {
  const city = String(req.query.city || '').trim();
  if (!city) {
    res.status(400).json({ cod: '400', message: 'City is required' });
    return;
  }

  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) {
    res.status(500).json({ cod: '500', message: 'Server is missing OPENWEATHER_API_KEY' });
    return;
  }

  const url = 'https://api.openweathermap.org/data/2.5/forecast'
    + '?q=' + encodeURIComponent(city)
    + '&appid=' + key;

  try {
    const response = await fetch(url);
    const data = await response.json();
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate');
    res.status(response.status).json(data);
  } catch (err) {
    res.status(502).json({ cod: '502', message: 'Weather service unavailable' });
  }
};
