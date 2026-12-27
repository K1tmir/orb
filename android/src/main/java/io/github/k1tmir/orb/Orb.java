package io.github.k1tmir.orb;

import android.app.Activity;
import android.app.UiModeManager;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.IntentSender;
import android.content.pm.ActivityInfo;
import android.content.pm.ApplicationInfo;
import android.content.res.ColorStateList;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import com.google.android.gms.auth.api.identity.AuthorizationClient;
import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.ClearTokenRequest;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.Scope;
import java.io.IOException;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Consumer;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Üç görünüm: arayüz (eklentinin dosyaları, köprü yalnızca burada), OBS (kapatılınca da arkada açık kalır, içinden okunur) ve öteki okul sayfaları.
 * Okul sayfaları köprüyü göremez.
 */
public final class Orb extends Activity {
  static final String KOKEN = "https://" + WebViewAssetLoader.DEFAULT_DOMAIN, OBS = "obs.izmirekonomi.edu.tr", PANOPTO = "panopto.ieu.edu.tr";
  private static final int DOSYA_SEC = 1, GOOGLE = 2;
  // Okulun üç giriş sayfasında çalışır. null: giriş sayfası olan bir site değil, false: giriş formu yok, true: form açık.
  // Form gönderilirken yazılanı orbKasa'ya verir (OBS'nin düğmesi "submit" olayı çıkarmıyor), kayıt verilirse boş formu doldurur. "Beni hatırla" sayfa başına bir kez işaretlenir.
  private static final String GIRIS = """
    (kayit) => {
      const yer = { "https://obs.izmirekonomi.edu.tr": ["#txtParamT01", "#txtParamT02"], "https://learn.ieu.edu.tr": ["#loginForm [name=email]", "#loginForm [name=password]", "#loginForm [name=remember]"], "https://zcstd.izmirekonomi.edu.tr": ["#zLoginForm [name=username]", "#zLoginForm [name=password]", "#zLoginForm [name=zrememberme]"] }[location.origin];
      if (!yer) return null;
      const [ad, sifre, hatirla] = yer.map((s) => document.querySelector(s));
      if (!ad || !sifre) return false;
      if (!window.orbGiris) {
        window.orbGiris = true; sifre.removeAttribute("readonly"); if (hatirla) hatirla.checked = true;
        const ver = () => { if (ad.value && sifre.value) window.orbKasa?.postMessage(JSON.stringify({ ad: ad.value, sifre: sifre.value })); };
        addEventListener("submit", (e) => { if (e.target.contains(sifre)) ver(); }, true);
        addEventListener("click", (e) => { if (e.target.closest?.("#btnLogin")) ver(); }, true);
        addEventListener("keydown", (e) => { if (e.key === "Enter") ver(); }, true);
      }
      if (kayit && !sifre.value && (!ad.value || ad.value === kayit.ad)) for (const [e, v] of [[ad, kayit.ad], [sifre, kayit.sifre]]) { e.value = v; for (const o of ["input", "change"]) e.dispatchEvent(new Event(o, { bubbles: true })); }
      return true;
    }""";
  private static final Map<String, String[]> GIRISLER = Map.of(OBS, new String[] {"obs", "OBS"}, "learn.ieu.edu.tr", new String[] {"ieulearn", "IEULearn"}, "zcstd.izmirekonomi.edu.tr", new String[] {"webmail", "Webmail"});
  private final ExecutorService depoSirasi = Executors.newSingleThreadExecutor(), ag = Executors.newFixedThreadPool(8);
  private Depo depo;
  private Sifre sifre;
  private String[] yazilan; // az önce gönderilen giriş: sunucu, ad, şifre. Giriş başarılı olursa kaydetmek için sorulur
  private final Set<String> istenmeyen = new java.util.HashSet<>(); // "Şimdi değil" denenler, uygulama kapanana kadar sorulmaz
  private FrameLayout kok, sayfalar;
  private View tamEkran; // oynayan video
  private WebChromeClient.CustomViewCallback tamEkranBitti;
  private LinearLayout okulKutusu;
  private TextView okulAdi;
  private Button don;
  private ProgressBar ilerleme;
  private String tema; // Ayarlar'daki seçim: otomatik, acik, koyu
  private WebView arayuz, obs, okul, sessiz;
  private Runnable sessizBitti;
  private String tarayici;
  private ValueCallback<Uri[]> dosyaBekleyen;
  private Consumer<AuthorizationResult> googleBekleyen;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    depo = new Depo(getFilesDir()); sifre = new Sifre(getFilesDir());
    try { depo.sil("kilit"); } catch (IOException h) { /* yoktur */ } // kapatılan uygulamanın kilidi beklenmesin
    if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
    if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
      TextView t = new TextView(this); t.setText("Orb için Android System WebView’in güncellenmesi gerekiyor. Play Store’dan güncelleyip yeniden aç."); t.setPadding(48, 160, 48, 48); t.setTextSize(18); setContentView(t); return;
    }
    tema = getPreferences(MODE_PRIVATE).getString("tema", "otomatik");
    setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC); // ses tuşları videonun sesini değiştirsin
    kur();
  }

  private void kur() {
    kok = new FrameLayout(this);
    kok.setOnApplyWindowInsetsListener((v, i) -> {
      android.graphics.Insets k = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
      v.setPadding(k.left, k.top, k.right, k.bottom); return WindowInsets.CONSUMED;
    });
    arayuz = gorunum(); tarayici = Istek.masaustu(arayuz.getSettings().getUserAgentString());
    WebViewAssetLoader dosyalar = new WebViewAssetLoader.Builder().addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
    arayuz.setWebViewClient(new Istemci() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest i) {
        // kopru.js ve uygulama.js assets'in kökünde, sayfa orb/ içinde.
        String yol = i.getUrl().getPath();
        Uri u = KOKEN.equals(i.getUrl().getScheme() + "://" + i.getUrl().getHost()) && ("/orb/kopru.js".equals(yol) || "/orb/uygulama.js".equals(yol)) ? Uri.parse(KOKEN + yol.substring(4)) : i.getUrl();
        return dosyalar.shouldInterceptRequest(u);
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest i) { // bu görünüm Orb'dan başka sayfaya gitmez
        if (i.isForMainFrame() && !(KOKEN + "/orb/index.html").equals(i.getUrl().buildUpon().fragment(null).build().toString())) { ac(i.getUrl()); return true; }
        return !i.isForMainFrame();
      }
    });
    WebViewCompat.addWebMessageListener(arayuz, "yerli", Set.of(KOKEN), (v, m, koken, anaCerceve, cevap) -> { if (anaCerceve) al(m.getData(), cevap); });

    okulAdi = new TextView(this); okulAdi.setSingleLine(true); okulAdi.setEllipsize(android.text.TextUtils.TruncateAt.START);
    don = new Button(this); don.setText("Orb’a dön"); don.setAllCaps(false); don.setOnClickListener((v) -> don());
    LinearLayout serit = new LinearLayout(this); serit.setGravity(Gravity.CENTER_VERTICAL); int p = Math.round(12 * getResources().getDisplayMetrics().density); serit.setPadding(p, 0, p, 0);
    serit.addView(okulAdi, new LinearLayout.LayoutParams(0, -2, 1)); serit.addView(don);
    ilerleme = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal); ilerleme.setContentDescription("Sayfa yükleniyor"); ilerleme.setVisibility(View.INVISIBLE);
    ilerleme.setProgressTintList(ColorStateList.valueOf(getColor(R.color.turuncu))); ilerleme.setIndeterminateTintList(ColorStateList.valueOf(getColor(R.color.turuncu)));
    sayfalar = new FrameLayout(this);
    okulKutusu = new LinearLayout(this); okulKutusu.setOrientation(LinearLayout.VERTICAL); okulKutusu.addView(serit); okulKutusu.addView(ilerleme, new LinearLayout.LayoutParams(-1, p / 3)); okulKutusu.addView(sayfalar, new LinearLayout.LayoutParams(-1, 0, 1)); okulKutusu.setVisibility(View.GONE);
    kok.addView(arayuz); kok.addView(okulKutusu); setContentView(kok); boya();
    arayuz.loadUrl(KOKEN + "/orb/index.html");
  }

  // ---------- Tema ----------
  /** Seçilen temanın renkleri. Otomatikte telefonunki. */
  private Context temali() {
    Configuration c = new Configuration(getResources().getConfiguration());
    if (!tema.equals("otomatik")) c.uiMode = c.uiMode & ~Configuration.UI_MODE_NIGHT_MASK | (tema.equals("koyu") ? Configuration.UI_MODE_NIGHT_YES : Configuration.UI_MODE_NIGHT_NO);
    return createConfigurationContext(c);
  }
  @SuppressWarnings("deprecation") private void boya() { // çubuk renkleri Android 14 ve öncesinde geçerli, sonrasında arkadaki kok görünür
    Context t = temali(); int zemin = t.getColor(R.color.zemin), murekkep = t.getColor(R.color.murekkep), acikMi = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
    kok.setBackgroundColor(zemin); okulKutusu.setBackgroundColor(zemin); okulAdi.setTextColor(murekkep); don.setTextColor(murekkep); don.setBackgroundTintList(ColorStateList.valueOf(t.getColor(R.color.dolgu)));
    arayuz.setBackgroundColor(zemin);
    getWindow().setStatusBarColor(zemin); getWindow().setNavigationBarColor(zemin);
    boolean koyu = (t.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    getWindow().getInsetsController().setSystemBarsAppearance(koyu ? 0 : acikMi, acikMi);
  }
  private void temaSec(String x) {
    tema = x; getPreferences(MODE_PRIVATE).edit().putString("tema", x).apply();
    // Android 12 ve sonrası seçimi kendisi de saklar: açılış ekranı, sorular ve okul sayfaları da uyar. AUTO burada "telefonu izle" demek.
    if (Build.VERSION.SDK_INT >= 31) getSystemService(UiModeManager.class).setApplicationNightMode(x.equals("koyu") ? UiModeManager.MODE_NIGHT_YES : x.equals("acik") ? UiModeManager.MODE_NIGHT_NO : UiModeManager.MODE_NIGHT_AUTO);
    boya();
  }
  @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); if (okulKutusu != null) boya(); }

  // ---------- Köprü ----------
  private interface Is { Object yap() throws Exception; }

  private void al(String veri, JavaScriptReplyProxy cevap) {
    try {
      JSONObject i = new JSONObject(veri); int no = i.getInt("no");
      switch (i.getString("is")) {
        case "oku" -> yap(depoSirasi, no, cevap, () -> {
          if (i.isNull("adlar")) return depo.hepsi();
          JSONObject x = new JSONObject(); JSONArray l = i.getJSONArray("adlar");
          for (int k = 0; k < l.length(); k++) { String v = depo.oku(l.getString(k)); if (v != null) x.put(l.getString(k), v); }
          return x;
        });
        case "yaz" -> yap(depoSirasi, no, cevap, () -> { JSONObject x = i.getJSONObject("kayit"); for (Iterator<String> k = x.keys(); k.hasNext(); ) { String ad = k.next(); depo.yaz(ad, x.getString(ad)); } return null; });
        case "sil" -> yap(depoSirasi, no, cevap, () -> { JSONArray l = i.getJSONArray("adlar"); for (int k = 0; k < l.length(); k++) depo.sil(l.getString(k)); return null; });
        case "istek" -> yap(ag, no, cevap, () -> istek(i));
        case "indir" -> yap(ag, no, cevap, () -> indir(i.getString("ad"), i.getString("tur"), Base64.decode(i.getString("govde"), Base64.DEFAULT)));
        case "indirBasla" -> yap(ag, no, cevap, () -> { Uri u = indirmeYeri(i.getString("ad"), i.getString("tur"), true); inenler.put(u.toString(), i.getString("ad")); return u.toString(); });
        case "indirEkle" -> yap(ag, no, cevap, () -> {
          String yer = i.getString("yer"); if (!inenler.containsKey(yer)) throw new IOException("bilinmeyen indirme");
          try (OutputStream c = getContentResolver().openOutputStream(Uri.parse(yer), "wa")) { c.write(Base64.decode(i.getString("govde"), Base64.DEFAULT)); } catch (IOException | RuntimeException h) { inenler.remove(yer); getContentResolver().delete(Uri.parse(yer), null, null); throw h; }
          return null;
        });
        case "indirBitir" -> yap(ag, no, cevap, () -> {
          String yer = i.getString("yer"), ad = inenler.remove(yer); if (ad == null) throw new IOException("bilinmeyen indirme");
          ContentValues d = new ContentValues(); d.put(MediaStore.Downloads.IS_PENDING, 0); getContentResolver().update(Uri.parse(yer), d, null, null); return ad;
        });
        case "ac" -> { ac(Uri.parse(i.getString("adres"))); cevapla(cevap, no, null, null); }
        case "tema" -> { String x = i.getString("tema"); if (Set.of("otomatik", "acik", "koyu").contains(x)) { temaSec(x); cevapla(cevap, no, null, null); } else cevapla(cevap, no, null, "bilinmeyen tema"); }
        case "panoptoBagla" -> panoptoBagla(() -> cevapla(cevap, no, null, null));
        case "obsAdresi" -> cevapla(cevap, no, obs != null && OBS.equals(Uri.parse(String.valueOf(obs.getUrl())).getHost()) ? obs.getUrl() : null, null);
        case "obsGoster" -> { if (obs == null || !i.isNull("adres")) ac(Uri.parse(i.optString("adres"))); else goster(obs); cevapla(cevap, no, null, null); }
        // Çalıştırılan kod arayüzden gelir, yalnızca OBS'nin kendi sayfasında çalışır.
        case "obsCalistir" -> { if (obs == null || !OBS.equals(Uri.parse(String.valueOf(obs.getUrl())).getHost())) cevapla(cevap, no, "null", null); else obs.evaluateJavascript(i.getString("kod"), (s) -> cevapla(cevap, no, s, null)); }
        case "girisler" -> yap(depoSirasi, no, cevap, sifre::kayitli);
        case "girisSil" -> yap(depoSirasi, no, cevap, () -> { sifre.sil(i.getString("id")); return null; });
        case "google" -> google(i.optBoolean("sor"), i.isNull("eski") ? null : i.getString("eski"), no, cevap);
        default -> cevapla(cevap, no, null, "bilinmeyen iş");
      }
    } catch (JSONException h) { throw new IllegalStateException(h); } // yalnızca kopru.js yazıyor
  }

  private void yap(ExecutorService sira, int no, JavaScriptReplyProxy cevap, Is is) {
    sira.execute(() -> {
      String y; // cevabın yazısı da burada kurulur: çok büyük dosyada yer kalmazsa uygulama kapanmaz, sayfa hatayı alır
      try { y = yazi(no, is.yap(), null); } catch (Exception | OutOfMemoryError h) { y = yazi(no, null, h.getClass().getSimpleName()); }
      String s = y; runOnUiThread(() -> { if (!isDestroyed()) cevap.postMessage(s); });
    });
  }

  private void cevapla(JavaScriptReplyProxy cevap, int no, Object x, String hata) {
    if (!isDestroyed()) cevap.postMessage(yazi(no, x, hata));
  }
  private static String yazi(int no, Object x, String hata) {
    try { return new JSONObject().put("no", no).put("hata", hata).put("x", x == null ? JSONObject.NULL : x).toString(); } catch (JSONException h) { throw new IllegalStateException(h); }
  }

  // ---------- Google ----------
  // Yalnızca Drive'daki gizli uygulama klasörünün izni. Uygulama Google'a paket adı ve imzasıyla tanıtılır, içinde anahtar durmaz.
  private void google(boolean sor, String eski, int no, JavaScriptReplyProxy cevap) {
    AuthorizationClient g = Identity.getAuthorizationClient(this);
    Runnable iste = () -> g.authorize(AuthorizationRequest.builder().setRequestedScopes(List.of(new Scope("https://www.googleapis.com/auth/drive.appdata"))).build())
      .addOnSuccessListener((r) -> {
        if (!r.hasResolution()) { jeton(r, no, cevap); return; }
        if (!sor || googleBekleyen != null) { cevapla(cevap, no, null, null); return; }
        googleBekleyen = (y) -> jeton(y, no, cevap);
        try { startIntentSenderForResult(r.getPendingIntent().getIntentSender(), GOOGLE, null, 0, 0, 0); } catch (IntentSender.SendIntentException h) { googleBekleyen = null; cevapla(cevap, no, null, null); }
      }).addOnFailureListener((h) -> { Log.w("Orb", "Google izni alınamadı", h); cevapla(cevap, no, null, null); });
    if (eski == null) iste.run(); else g.clearToken(ClearTokenRequest.builder().setToken(eski).build()).addOnCompleteListener((t) -> iste.run()); // süresi geçen telefonda saklı kalabiliyor
  }
  private void jeton(AuthorizationResult r, int no, JavaScriptReplyProxy cevap) {
    try { cevapla(cevap, no, r == null || r.getAccessToken() == null ? null : new JSONObject().put("jeton", r.getAccessToken()).put("sure", 3000), null); } catch (JSONException h) { throw new IllegalStateException(h); }
  }

  private JSONObject istek(JSONObject i) throws IOException, JSONException {
    Map<String, String> basliklar = new HashMap<>(); JSONObject b = i.getJSONObject("basliklar");
    for (Iterator<String> k = b.keys(); k.hasNext(); ) { String ad = k.next(); basliklar.put(ad, b.getString(ad)); }
    // OBS'ye buradan istek atılırsa kullanıcı OBS'den çıkıyor: o yalnızca kendi görünümünden okunur.
    if (OBS.equals(Uri.parse(i.getString("adres")).getHost())) throw new IOException("izinsiz adres");
    Istek r = Istek.gonder(i.getString("adres"), i.getString("yontem"), basliklar, i.isNull("govde") ? null : Base64.decode(i.getString("govde"), Base64.DEFAULT), i.getBoolean("cerez"), tarayici, 45 << 20, i.optInt("sure", 20000)); // sayfa da bundan büyüğünü almıyor (arkaplan.js, EN_BUYUK)
    return new JSONObject().put("durum", r.durum).put("adres", r.adres).put("tur", r.tur).put("govde", Base64.encodeToString(r.govde, Base64.NO_WRAP));
  }

  /** İndirilenler klasörüne yazar, dosyanın orada aldığı adı döner. */
  private String indir(String ad, String tur, byte[] govde) throws IOException {
    Uri u = indirmeYeri(ad, tur, false);
    try (OutputStream c = getContentResolver().openOutputStream(u)) { c.write(govde); } catch (IOException | RuntimeException h) { getContentResolver().delete(u, null, null); throw h; }
    return ad;
  }
  private final Map<String, String> inenler = new java.util.concurrent.ConcurrentHashMap<>(); // parça parça yazılanlar: yeri → adı. Bitmeyeni Android kendisi siler (IS_PENDING)
  private Uri indirmeYeri(String ad, String tur, boolean parcali) throws IOException {
    ContentValues d = new ContentValues(); if (parcali) d.put(MediaStore.Downloads.IS_PENDING, 1);
    d.put(MediaStore.Downloads.DISPLAY_NAME, ad); d.put(MediaStore.Downloads.MIME_TYPE, tur); d.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, d);
    if (u == null) throw new IOException("yer açılamadı");
    return u;
  }

  // ---------- Okul sayfaları ----------
  /** Okulun sayfası uygulamada (oturum orada), ötekiler telefonun tarayıcısında açılır. */
  private void ac(Uri u) {
    if (Istek.okulMu(u)) {
      if (oynatici(u) && okul != null) okuluKapat(); // her video temiz bir görünümde: eskisinin üstüne açılan ikinci video başlamıyordu
      WebView w = OBS.equals(u.getHost()) ? obsGorunumu() : okulGorunumu();
      w.loadUrl(u.toString()); goster(w); return;
    }
    if (!Set.of("https", "http", "mailto").contains(String.valueOf(u.getScheme()))) return;
    try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); } catch (ActivityNotFoundException h) { Toast.makeText(this, "Bunu açacak uygulama yok.", Toast.LENGTH_LONG).show(); }
  }
  private WebView obsGorunumu() { return obs != null ? obs : (obs = okulSayfasi()); }
  private WebView okulGorunumu() { return okul != null ? okul : (okul = okulSayfasi()); }

  private WebView okulSayfasi() {
    WebView w = gorunum(); w.setBackgroundColor(android.graphics.Color.WHITE); WebSettings a = w.getSettings(); a.setUserAgentString(tarayici); // zemin yazmayan sayfa koyu temada okunur kalsın
    a.setMediaPlaybackRequiresUserGesture(false); // kayda dokunulunca başlasın: Panopto videoyu yükledikten sonra başlatıyor, o an dokunma sayılmıyor
    a.setUseWideViewPort(true); a.setLoadWithOverviewMode(true); a.setBuiltInZoomControls(true); a.setDisplayZoomControls(false);
    w.setWebViewClient(new Istemci() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest i) { // giriş başka bir siteden geçebilir: sayfalar burada, uygulama bağlantıları dışarıda
        String s = i.getUrl().getScheme(); if ("https".equals(s)) return false;
        Uri g = i.getUrl().buildUpon().scheme("https").build();
        if ("http".equals(s) && Istek.okulMu(g)) { if (i.isForMainFrame()) v.loadUrl(g.toString()); return true; } // Panopto'nun kendi bağlantıları http yazıyor
        if (i.isForMainFrame() && i.hasGesture()) ac(i.getUrl()); return true;
      }
      @Override public void onReceivedHttpError(WebView v, WebResourceRequest i, WebResourceResponse r) { if (v == okul && PANOPTO.equals(Uri.parse(String.valueOf(v.getUrl())).getHost())) videoHatasi("HTTP " + r.getStatusCode() + " " + i.getUrl()); }
      @Override public void onReceivedError(WebView v, WebResourceRequest i, WebResourceError h) { if (i.isForMainFrame() && v.getVisibility() == View.VISIBLE) ilerleme.setVisibility(View.INVISIBLE); if (v == okul && PANOPTO.equals(Uri.parse(String.valueOf(v.getUrl())).getHost())) videoHatasi(h.getDescription() + " " + i.getUrl()); }
      @Override public void doUpdateVisitedHistory(WebView v, String url, boolean yeniden) { if (v.getVisibility() == View.VISIBLE) okulAdi.setText(Uri.parse(url).getHost()); }
      @Override public void onPageFinished(WebView v, String url) {
        CookieManager.getInstance().flush(); if (v != sessiz) v.evaluateJavascript("(" + GIRIS + ")(null)", (x) -> girisBak(v, Uri.parse(url).getHost(), x));
        arayuz.evaluateJavascript("sayfaYuklendi()", null);
        if (v == sessiz && PANOPTO.equals(Uri.parse(url).getHost())) v.postDelayed(sessizBitti, 700); // arada kendiliğinden geçilen bir sayfa olabilir
      }
    });
    WebViewCompat.addWebMessageListener(w, "orbKasa", Set.of("https://" + OBS, "https://learn.ieu.edu.tr", "https://zcstd.izmirekonomi.edu.tr"), (v, m, koken, anaCerceve, cevap) -> {
      if (!anaCerceve) return;
      try { JSONObject x = new JSONObject(m.getData()); yazilan = new String[] {koken.getHost(), x.getString("ad"), x.getString("sifre")}; } catch (JSONException h) { /* bizim betiğimizin yazdığı değil */ }
    });
    w.setDownloadListener((url, t, ek, tur, boy) -> {
      if (!Istek.okulMu(Uri.parse(url))) { ac(Uri.parse(url)); return; }
      Toast.makeText(this, "İndiriliyor…", Toast.LENGTH_SHORT).show();
      ag.execute(() -> {
        String soz;
        try { Istek r = Istek.gonder(url, "GET", new HashMap<>(), null, true, tarayici, Integer.MAX_VALUE, 20000); if (r.durum != 200) throw new IOException(); soz = indir(URLUtil.guessFileName(url, r.ek != null ? r.ek : ek, tur), tur, r.govde) + " İndirilenler klasörüne kaydedildi."; }
        catch (IOException | RuntimeException | OutOfMemoryError h) { soz = "Dosya indirilemedi."; }
        String s = soz; runOnUiThread(() -> Toast.makeText(this, s, Toast.LENGTH_LONG).show());
      });
    });
    sayfalar.addView(w); return w;
  }

  // ---------- Giriş bilgileri ----------
  /** Giriş sayfası açıksa kayıtlı bilgiyi yazar. Form gittiyse giriş olmuştur: yeni yazılanı kaydetmek için sorar. */
  private void girisBak(WebView w, String sunucu, String form) {
    String[] s = sunucu == null ? null : GIRISLER.get(sunucu); if (s == null) return;
    if ("true".equals(form)) kayitOku(s[0], (k) -> { if (k != null && sunucu.equals(Uri.parse(String.valueOf(w.getUrl())).getHost())) w.evaluateJavascript("(" + GIRIS + ")(" + k + ")", null); });
    else if ("false".equals(form) && yazilan != null && yazilan[0].equals(sunucu)) {
      String ad = yazilan[1], yeni = yazilan[2]; yazilan = null;
      kayitOku(s[0], (k) -> { if (!istenmeyen.contains(s[0]) && (k == null || !ad.equals(k.optString("ad")) || !yeni.equals(k.optString("sifre")))) girisSor(s, ad, yeni, k != null); });
    }
  }
  private void kayitOku(String id, Consumer<JSONObject> sonra) {
    depoSirasi.execute(() -> {
      JSONObject k = null; try { k = sifre.oku(id); } catch (IOException | JSONException h) { Log.w("Orb", "Kayıtlı giriş okunamadı: " + h.getClass().getSimpleName()); }
      JSONObject x = k; runOnUiThread(() -> { if (!isFinishing() && !isDestroyed()) sonra.accept(x); });
    });
  }
  private void girisSor(String[] s, String ad, String yeni, boolean vardi) {
    new android.app.AlertDialog.Builder(this).setTitle(s[1] + (vardi ? " girişin güncellensin mi?" : " girişin kaydedilsin mi?"))
      .setMessage("Kullanıcı adın ve şifren yalnızca bu telefonda, şifrelenmiş durur. Giriş sayfası açılınca kendiliğinden yazılır. Ayarlar’dan silebilirsin.")
      .setNegativeButton("Şimdi değil", (d, n) -> istenmeyen.add(s[0]))
      .setPositiveButton(vardi ? "Güncelle" : "Kaydet", (d, n) -> depoSirasi.execute(() -> {
        String soz = s[1] + " girişin kaydedildi."; try { sifre.yaz(s[0], ad, yeni); } catch (IOException | java.security.GeneralSecurityException | JSONException h) { Log.w("Orb", "Giriş kaydedilemedi: " + h.getClass().getSimpleName()); soz = "Giriş kaydedilemedi."; }
        String y = soz; runOnUiThread(() -> { if (isDestroyed()) return; Toast.makeText(this, y, Toast.LENGTH_SHORT).show(); arayuz.evaluateJavascript("girisleriOku()", null); });
      })).show();
  }

  /** IEULearn'deki Panopto bağlantısını görünmeden açar: Panopto oturumu yalnızca böyle kuruluyor. Panopto açılınca ya da 25 saniyede biter. */
  private void panoptoBagla(Runnable bitti) {
    if (sessiz != null) { bitti.run(); return; }
    WebView w = sessiz = okulSayfasi(); w.setVisibility(View.INVISIBLE);
    sessizBitti = () -> { if (sessiz != w) return; sessiz = null; CookieManager.getInstance().flush(); sayfalar.removeView(w); w.destroy(); bitti.run(); };
    kok.postDelayed(sessizBitti, 25000); w.loadUrl("https://learn.ieu.edu.tr/student/panopto");
  }

  // ---------- Video ----------
  private void tamEkranAc(View v, WebChromeClient.CustomViewCallback bitti) {
    if (tamEkran != null) { bitti.onCustomViewHidden(); return; }
    tamEkran = v; tamEkranBitti = bitti; v.setBackgroundColor(0xff000000); kok.addView(v, new FrameLayout.LayoutParams(-1, -1));
    WindowInsetsController c = getWindow().getInsetsController(); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars());
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
  }
  private void tamEkranKapat() {
    if (tamEkran == null) return;
    kok.removeView(tamEkran); tamEkran = null; getWindow().getInsetsController().show(WindowInsets.Type.systemBars());
    getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED); tamEkranBitti.onCustomViewHidden();
  }
  private void videoyuDurdur() { if (okul != null) okul.evaluateJavascript("document.querySelectorAll('video').forEach((v) => v.pause())", null); }
  private static boolean oynatici(Uri u) { return PANOPTO.equals(u.getHost()) && "/Panopto/Pages/Embed.aspx".equalsIgnoreCase(u.getPath()); }
  private boolean oynaticiMi() { return oynatici(Uri.parse(String.valueOf(okul.getUrl()))); }
  private void okuluKapat() { WebView w = okul; okul = null; tamEkranKapat(); sayfalar.removeView(w); w.destroy(); }

  /** Çubuk yalnızca görünen okul sayfasını izler. Sunucu cevap verene kadar yüzde artmaz: o sırada çubuk akar. */
  private void ilerle(WebView w) {
    if (w.getParent() != sayfalar || w.getVisibility() != View.VISIBLE) return;
    int p = w.getProgress(); ilerleme.setIndeterminate(p <= 10); ilerleme.setProgress(p); ilerleme.setVisibility(p < 100 ? View.VISIBLE : View.INVISIBLE);
  }
  private void goster(WebView w) {
    for (int i = 0; i < sayfalar.getChildCount(); i++) sayfalar.getChildAt(i).setVisibility(sayfalar.getChildAt(i) == w ? View.VISIBLE : View.INVISIBLE);
    okulAdi.setText(w.getUrl() == null ? "" : Uri.parse(w.getUrl()).getHost()); okulKutusu.setVisibility(View.VISIBLE); arayuz.setVisibility(View.INVISIBLE); ilerle(w); w.requestFocus();
  }
  /** Oynatıcının durumu teknik rapora: yalnızca video öğelerinin hali ve sayfanın hataları. */
  private static final String VIDEO_HALI = """
    ({ girisli: window.Panopto?.user?.isAuthenticated, mse: !!window.MediaSource, h264: !!window.MediaSource?.isTypeSupported('video/mp4; codecs="avc1.4d401f,mp4a.40.2"'), hataKutusu: !!document.querySelector("#errorMessage, .error-message"),
       video: [...document.querySelectorAll("video")].filter((v) => !v.currentSrc.startsWith("data:")).map((v) => ({ an: Math.round(v.currentTime), hazir: v.readyState, ag: v.networkState, duruk: v.paused, sessiz: v.muted, ses: v.volume, sesVerisi: v.webkitAudioDecodedByteCount > 0, hata: v.error?.code ?? 0, kaynak: v.currentSrc.split(":")[0] })) })""";
  private final java.util.List<String> videoHatalari = new java.util.ArrayList<>();
  private void videoHatasi(String s) { if (videoHatalari.size() < 8) videoHatalari.add(s); }
  private void don() {
    if (okul != null && okul.getVisibility() == View.VISIBLE && oynaticiMi()) {
      JSONArray l = new JSONArray(videoHatalari); videoHatalari.clear();
      WebView w = okul; w.evaluateJavascript(VIDEO_HALI, (x) -> arayuz.evaluateJavascript("videoIzi({ hal: " + x + ", hatalar: " + l + " })", null));
      videoyuDurdur(); w.postDelayed(() -> { if (okul == w && okulKutusu.getVisibility() != View.VISIBLE) okuluKapat(); }, 500);
    }
    CookieManager.getInstance().flush(); okulKutusu.setVisibility(View.GONE); arayuz.setVisibility(View.VISIBLE); arayuz.requestFocus();
    arayuz.evaluateJavascript("dispatchEvent(new Event('focus'))", null); // yeni girilen sistem beklemeden okunsun
  }

  // ---------- Ortak ----------
  private class Istemci extends WebViewClient {
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { if (!isFinishing() && !isDestroyed()) recreate(); return true; }
  }
  private WebView gorunum() {
    WebView w = new WebView(this); WebSettings a = w.getSettings();
    a.setJavaScriptEnabled(true); a.setDomStorageEnabled(true); a.setAllowFileAccess(false); a.setAllowContentAccess(false); a.setSupportMultipleWindows(false); a.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    w.setWebChromeClient(new WebChromeClient() {
      @Override public void onProgressChanged(WebView v, int p) { ilerle(v); }
      @Override public void onShowCustomView(View v, CustomViewCallback bitti) { tamEkranAc(v, bitti); }
      @Override public boolean onConsoleMessage(ConsoleMessage m) {
        if (w == okul && m.messageLevel() == ConsoleMessage.MessageLevel.ERROR && PANOPTO.equals(Uri.parse(String.valueOf(w.getUrl())).getHost())) runOnUiThread(() -> videoHatasi(m.message()));
        return false;
      }
      @Override public void onHideCustomView() { tamEkranKapat(); }
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cevap, FileChooserParams p) {
        if (dosyaBekleyen != null) dosyaBekleyen.onReceiveValue(null);
        dosyaBekleyen = cevap;
        try { startActivityForResult(p.createIntent().setType("*/*"), DOSYA_SEC); return true; } catch (ActivityNotFoundException h) { dosyaBekleyen = null; return false; }
      }
    });
    return w;
  }
  @Override protected void onActivityResult(int istek, int sonuc, Intent veri) {
    if (istek == GOOGLE && googleBekleyen != null) {
      Consumer<AuthorizationResult> f = googleBekleyen; googleBekleyen = null; AuthorizationResult r = null;
      try { if (sonuc == RESULT_OK) r = Identity.getAuthorizationClient(this).getAuthorizationResultFromIntent(veri); } catch (ApiException h) { Log.w("Orb", "Google izni alınamadı", h); }
      f.accept(r); return;
    }
    if (istek != DOSYA_SEC || dosyaBekleyen == null) return;
    dosyaBekleyen.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(sonuc, veri)); dosyaBekleyen = null;
  }
  // OBS'de geri gitmek açık sayfayı bozuyor: orada geri tuşu Orb'a döner.
  @SuppressWarnings("deprecation") @Override public void onBackPressed() {
    if (tamEkran != null) { tamEkranKapat(); return; }
    if (okulKutusu != null && okulKutusu.getVisibility() == View.VISIBLE) { if (okul != null && okul.getVisibility() == View.VISIBLE && !oynaticiMi() && okul.canGoBack()) okul.goBack(); else don(); }
    else if (arayuz != null && arayuz.canGoBack()) arayuz.goBack(); else moveTaskToBack(true); // kapanmaz: OBS oturumu dursun
  }
  @Override protected void onPause() { super.onPause(); videoyuDurdur(); CookieManager.getInstance().flush(); }
  @Override protected void onDestroy() { for (WebView w : new WebView[] {arayuz, obs, okul, sessiz}) if (w != null) w.destroy(); depoSirasi.shutdown(); ag.shutdown(); super.onDestroy(); }
}
