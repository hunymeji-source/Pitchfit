module.exports = async function handler(req, res) {
  const key = process.env.KMA_KEY || process.env.GOCAMPING_KEY;
  if (!key) return res.status(500).json({ error: "KMA_KEY missing" });

  const nx = String((req.query && req.query.nx) || "98");
  const ny = String((req.query && req.query.ny) || "76");
  // Pick latest safe KMA base_date/base_time (3 hours ago in KST)
  const kst = new Date(Date.now() + 9 * 3600 * 1000 - 3 * 3600 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(kst.getUTCDate()).padStart(2, "0");
  const h = kst.getUTCHours();
  const slots = [2, 5, 8, 11, 14, 17, 20, 23];
  let chosen = 2;
  for (const s of slots) { if (h >= s) chosen = s; }
  const baseDate = `${y}${m}${d}`;
  const baseTime = String(chosen).padStart(2, "0") + "00";

  const params = new URLSearchParams({
    serviceKey: key,
    pageNo: "1",
    numOfRows: "60",
    dataType: "JSON",
    base_date: baseDate,
    base_time: baseTime,
    nx,
    ny,
  });

  try {
    const r = await fetch(`https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst?${params.toString()}`);
    if (!r.ok) return res.status(r.status).json({ error: `KMA HTTP ${r.status}` });
    const data = await r.json();
    const items = (data && data.response && data.response.body && data.response.body.items && data.response.body.items.item) || [];
    const pick = (cat) => ((Array.isArray(items) ? items : [items]).find((x) => x && x.category === cat) || {}).fcstValue || "";
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=600");
    return res.status(200).json({
      baseDate,
      baseTime,
      nx,
      ny,
      temp: pick("TMP"),
      pop: pick("POP"),
      wind: pick("WSD"),
      sky: pick("SKY"),
      pty: pick("PTY"),
    });
  } catch (err) {
    return res.status(502).json({ error: String(err.message || err) });
  }
};
