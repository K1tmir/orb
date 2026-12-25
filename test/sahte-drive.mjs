// Sahte Google: giriş sayfası hemen izin verir, Drive'ın gizli uygulama klasörü bellekte durur. izin false ise giriş de jeton da reddedilir.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type", "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE" };
export function sahteDrive() {
  const g = { izin: true, dosyalar: new Map(), istekler: [], jetonlar: 0 }; let no = 0, an = Date.now();
  const J = (x, status = 200) => ({ status, headers: { "Content-Type": "application/json", ...CORS }, body: JSON.stringify(x) }), simdi = () => new Date(++an).toISOString();
  g.cevap = async (host, yol, { yontem, basliklar, govde }) => {
    const u = new URL(yol, `https://${host}`), q = u.searchParams;
    if (host === "accounts.google.com") { if (u.pathname !== "/o/oauth2/v2/auth") return; g.jetonlar++; /* tarayıcının kendi istekleri sayılmaz */ return { status: 302, headers: { Location: `${q.get("redirect_uri")}#${new URLSearchParams(g.izin ? { access_token: "uydurma-jeton", expires_in: 3599, state: q.get("state") } : { error: "login_required", state: q.get("state") })}` } }; }
    if (yontem === "OPTIONS") return { status: 204, headers: CORS };
    g.istekler.push(`${yontem} ${u.pathname}`); if (!g.izin || basliklar.authorization !== "Bearer uydurma-jeton") return J({}, 401);
    if (u.pathname === "/drive/v3/about") return J({ user: { emailAddress: "ogrenci@example.com" } });
    const id = u.pathname.match(/\/files\/([^/]+)$/)?.[1], d = id && g.dosyalar.get(id); if (id && !d) return J({}, 404);
    if (yontem === "POST") { const x = JSON.parse(govde), yeni = `d${++no}`; if (x.parents?.[0] !== "appDataFolder") return J({}, 403); g.dosyalar.set(yeni, { id: yeni, name: x.name, modifiedTime: simdi(), govde: "" }); return J({ id: yeni }); }
    if (yontem === "PATCH") { d.govde = govde; d.modifiedTime = simdi(); return J({ id }); }
    if (yontem === "DELETE") { g.dosyalar.delete(id); return { status: 204, headers: CORS }; }
    if (id) return { headers: { "Content-Type": "application/octet-stream", ...CORS }, body: Buffer.from(d.govde, "latin1") };
    return q.get("spaces") === "appDataFolder" ? J({ files: [...g.dosyalar.values()].map(({ govde: _, ...x }) => x) }) : J({}, 403);
  };
  return g;
}
