// GET /api/image?u=<MoMA image URL>
// Fetches a MoMA image server-side (adding the API token if needed) so the
// browser never sees the token. Add &debug=1 to see what each attempt returned.

const ALLOWED_HOSTS = ["api.moma.org", "moma-images.museum.moma.org", "www.moma.org"];

export default async function handler(req, res) {
  const { u, debug } = req.query;
  let url;
  try { url = new URL(u); } catch { return res.status(400).json({ error: "bad url" }); }
  if (!ALLOWED_HOSTS.includes(url.hostname)) return res.status(400).json({ error: "host not allowed" });

  const withToken = new URL(url);
  withToken.searchParams.set("token", process.env.MOMA_API_TOKEN || "");
  // Size3 (large) lives on an internal host; also try the same file at Size2/Size1 on api.moma.org.
  const file = url.pathname.split("/").pop();
  // The internal Size3 host does not answer from outside MoMA, so the public sizes go first.
  const attempts = [
    `https://api.moma.org/Images/Size2/Images/${file}?token=${process.env.MOMA_API_TOKEN || ""}`,
    `https://api.moma.org/Images/Size1/Images/${file}?token=${process.env.MOMA_API_TOKEN || ""}`,
    url.toString(),
    withToken.toString(),
  ];

  const log = [];
  for (const a of attempts) {
    try {
      const r = await fetch(a, { signal: AbortSignal.timeout(6000) });
      const type = r.headers.get("content-type") || "";
      log.push({ url: a.replace(/token=[^&]+/, "token=…"), status: r.status, type });
      if (r.ok && type.startsWith("image/") && !debug) {
        res.setHeader("content-type", type);
        res.setHeader("cache-control", "public, max-age=86400, s-maxage=604800");
        return res.status(200).send(Buffer.from(await r.arrayBuffer()));
      }
    } catch (e) {
      log.push({ url: a.replace(/token=[^&]+/, "token=…"), error: e.message });
    }
  }
  res.status(debug ? 200 : 502).json({ attempts: log });
}
