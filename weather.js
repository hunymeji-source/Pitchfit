export default async function handler(req, res) {
  const key = process.env.KMA_KEY || process.env.GOCAMPING_KEY;
  if (!key) return res.status(500).json({ error: "KMA_KEY not set" });

  const nx = String(req.query.nx || "98");
  const ny = String(req.query.ny || "76");
  const now = new Date(Date.now() + 9 * 3600 * 1000); // KST
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const baseDate = `${y}${m}${d}`;
  const baseTime = "0500";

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
    const items = data?.response?.body?.items?.item || [];
    const pick = (cat) => (items.find((x) => x.category === cat) || {}).fcstValue || "";
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=600");
    return res.status(200).json({
      baseDate,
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
}
