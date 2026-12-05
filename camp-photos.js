module.exports = async function handler(req, res) {
  const key = process.env.GOCAMPING_KEY;
  const contentId = String((req.query && req.query.contentId) || "").trim();
  if (!key) return res.status(500).json({ error: "GOCAMPING_KEY missing" });
  if (!contentId) return res.status(400).json({ error: "contentId required" });

  const params = new URLSearchParams({
    serviceKey: key,
    numOfRows: "12",
    pageNo: "1",
    MobileOS: "ETC",
    MobileApp: "PitchFit",
    _type: "json",
    contentId,
  });

  try {
    const r = await fetch(`https://apis.data.go.kr/B551011/GoCamping/imageList?${params.toString()}`);
    if (!r.ok) return res.status(r.status).json({ error: `GoCamping imageList HTTP ${r.status}` });
    const data = await r.json();
    const raw = (data && data.response && data.response.body && data.response.body.items && data.response.body.items.item) || [];
    const urls = (Array.isArray(raw) ? raw : [raw]).map((x) => x && x.imageUrl).filter(Boolean);
    res.setHeader("Cache-Control", "s-maxage=86400, stale-while-revalidate=3600");
    return res.status(200).json({ contentId, gallery: urls });
  } catch (err) {
    return res.status(502).json({ error: String(err.message || err) });
  }
};
