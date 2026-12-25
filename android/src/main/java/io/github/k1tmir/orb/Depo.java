package io.github.k1tmir.orb;

import android.util.AtomicFile;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import org.json.JSONException;
import org.json.JSONObject;

/** Eklentideki chrome.storage.local'in karşılığı. Her ad ayrı dosya: yazma yarıda kesilirse eskisi durur. */
final class Depo {
  private final File yer;

  Depo(File kok) { yer = new File(kok, "depo"); yer.mkdirs(); }

  private AtomicFile dosya(String ad) throws IOException { return new AtomicFile(new File(yer, URLEncoder.encode(ad, "UTF-8"))); }

  String oku(String ad) throws IOException {
    try { return new String(dosya(ad).readFully(), StandardCharsets.UTF_8); } catch (FileNotFoundException h) { return null; }
  }

  JSONObject hepsi() throws IOException, JSONException {
    JSONObject x = new JSONObject();
    for (String f : yer.list()) {
      if (f.endsWith(".new") || f.endsWith(".bak")) continue; // yarıda kalmış yazma
      String ad = URLDecoder.decode(f, "UTF-8"), v = oku(ad);
      if (v != null) x.put(ad, v);
    }
    return x;
  }

  void yaz(String ad, String deger) throws IOException {
    AtomicFile d = dosya(ad);
    FileOutputStream c = d.startWrite();
    try { c.write(deger.getBytes(StandardCharsets.UTF_8)); d.finishWrite(c); } catch (IOException h) { d.failWrite(c); throw h; }
  }

  void sil(String ad) throws IOException { dosya(ad).delete(); }
}
