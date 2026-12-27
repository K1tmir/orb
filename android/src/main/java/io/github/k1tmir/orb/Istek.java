package io.github.k1tmir.orb;

import android.net.Uri;
import android.webkit.CookieManager;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Okula giden istek. Çerezler okul sayfalarının açıldığı görünümle ortak, yönlendirmeler tek tek izlenir: son adres girişin açık olup olmadığını söylüyor. */
final class Istek {
  int durum;
  String adres, tur, ek; // tur: Content-Type, ek: Content-Disposition
  byte[] govde;

  /** Yalnızca okulun siteleri, yalnızca https. */
  static boolean okulMu(Uri u) {
    String s = u.getHost();
    return "https".equals(u.getScheme()) && s != null && (u.getPort() == -1 || u.getPort() == 443) && u.getUserInfo() == null && (s.endsWith(".ieu.edu.tr") || s.endsWith(".izmirekonomi.edu.tr"));
  }

  /**
   * Okula giden her isteğin ve okul sayfalarının tarayıcı adı: WebView'in Chrome sürümü, bilgisayar adıyla. Okuyucular bilgisayardaki sayfaları tanıyor.
   * Telefon adıyla Panopto kendi uygulamasını öneren ara sayfaya yönlendiriyor, OBS'nin giriş sayfası da değişiyor (25.12.2026'da bakıldı).
   */
  static String masaustu(String asil) {
    Matcher m = Pattern.compile("Chrome/[\\d.]+").matcher(asil);
    return m.find() ? "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) " + m.group() + " Safari/537.36" : asil;
  }

  /** enCok: cevabın en büyük boyu, bayt. Aşanı belleğe sığmaz, boşuna inmez. sure: cevabın en çok ne kadar bekleneceği, milisaniye. */
  static Istek gonder(String adres, String yontem, Map<String, String> basliklar, byte[] govde, boolean cerez, String tarayici, int enCok, int sure) throws IOException {
    CookieManager kutu = CookieManager.getInstance();
    for (int i = 0; i < 12; i++) {
      if (!okulMu(Uri.parse(adres))) throw new IOException("izinsiz adres");
      HttpURLConnection b = (HttpURLConnection) new URL(adres).openConnection();
      try {
        b.setInstanceFollowRedirects(false); b.setUseCaches(false); b.setConnectTimeout(20000); b.setReadTimeout(sure); b.setRequestMethod(yontem);
        for (Map.Entry<String, String> x : basliklar.entrySet()) b.setRequestProperty(x.getKey(), x.getValue());
        b.setRequestProperty("User-Agent", tarayici); b.setRequestProperty("Accept-Language", "tr-TR,tr;q=0.9,en;q=0.5");
        if (!basliklar.containsKey("accept")) b.setRequestProperty("Accept", "*/*");
        String c = cerez ? kutu.getCookie(adres) : null;
        if (c != null) b.setRequestProperty("Cookie", c);
        if (govde != null) { b.setDoOutput(true); b.setFixedLengthStreamingMode(govde.length); b.getOutputStream().write(govde); }
        int durum = b.getResponseCode();
        if (cerez) for (Map.Entry<String, List<String>> x : b.getHeaderFields().entrySet()) if ("Set-Cookie".equalsIgnoreCase(x.getKey())) for (String v : x.getValue()) kutu.setCookie(adres, v);
        String yeni = b.getHeaderField("Location");
        if (yeni != null && (durum == 301 || durum == 302 || durum == 303 || durum == 307 || durum == 308)) {
          adres = new URL(new URL(adres), yeni).toString();
          if (durum < 307 && !yontem.equals("GET")) { yontem = "GET"; govde = null; basliklar.remove("content-type"); }
          continue;
        }
        if (b.getContentLengthLong() > enCok) throw new IOException("çok büyük");
        Istek r = new Istek();
        r.durum = durum; r.adres = adres; r.tur = b.getContentType(); r.ek = b.getHeaderField("Content-Disposition");
        try (InputStream g = durum >= 400 ? b.getErrorStream() : b.getInputStream()) { r.govde = g == null ? new byte[0] : hepsi(g, enCok); }
        return r;
      } finally { b.disconnect(); }
    }
    throw new IOException("çok fazla yönlendirme");
  }

  private static byte[] hepsi(InputStream g, int enCok) throws IOException {
    ByteArrayOutputStream c = new ByteArrayOutputStream();
    byte[] p = new byte[65536];
    for (int n; (n = g.read(p)) > 0; c.write(p, 0, n)) if (n > enCok - c.size()) throw new IOException("çok büyük");
    return c.toByteArray();
  }
}
