// Vercel serverless function: hides the API key and caches the rates.
module.exports = async (req, res) => {
  const key = process.env.EXCHANGE_API_KEY;
  if (!key) return res.status(500).json({ error: "missing key" });
  try {
    const r = await fetch("https://v6.exchangerate-api.com/v6/" + key + "/latest/USD");
    const d = await r.json();
    if (d.result !== "success") return res.status(502).json({ error: "provider" });
    res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=3600");
    return res.status(200).json({ rates: d.conversion_rates, updated: d.time_last_update_utc });
  } catch (e) {
    return res.status(502).json({ error: "fetch" });
  }
};
