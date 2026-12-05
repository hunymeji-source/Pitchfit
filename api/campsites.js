export default async function handler(req, res) {
  const key = process.env.GOCAMPING_KEY;
  if (!key) {
    return res.status(500).json({ error: "GOCAMPING_KEY environment variable is not set." });
  }
  const pageNo = Number(req.query.pageNo || 1);
  const numOfRows = Math.min(500, Number(req.query.numOfRows || 200));
  const keyword = (req.query.keyword || "").trim();

  const endpoint = keyword ? "searchList" : "basedList";
  const params = new URLSearchParams({
    serviceKey: key,
    numOfRows: String(numOfRows),
    pageNo: String(pageNo),
    MobileOS: "ETC",
    MobileApp: "PitchFit",
    _type: "json",
  });
  if (keyword) params.set("keyword", keyword);

  try {
    const url = `https://apis.data.go.kr/B551011/GoCamping/${endpoint}?${params.toString()}`;
    const r = await fetch(url);
    if (!r.ok) return res.status(r.status).json({ error: `GoCamping HTTP ${r.status}` });
    const data = await r.json();
    const raw = data?.response?.body?.items?.item || [];
    const items = (Array.isArray(raw) ? raw : [raw]).filter(Boolean).map((it) => ({
      contentId: it.contentId || "",
      name: (it.facltNm || "").trim(),
      addr: it.addr1 || "",
      region: it.doNm || "",
      sigungu: it.sigunguNm || "",
      firstImageUrl: it.firstImageUrl || "",
      resveUrl: it.resveUrl || it.homepage || "",
      tel: it.tel || "",
      lineIntro: it.lineIntro || "",
      sbrsCl: it.sbrsCl || "",
    }));

    // Edge cache for 24 hours so consumers get 0.1s instant real photos with zero clicks
    res.setHeader("Cache-Control", "s-maxage=86400, stale-while-revalidate=3600");
    return res.status(200).json({ total: items.length, items });
  } catch (err) {
    return res.status(502).json({ error: String(err.message || err) });
  }
}
