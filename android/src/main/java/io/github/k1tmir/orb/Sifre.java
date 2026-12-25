package io.github.k1tmir.orb;

import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.AtomicFile;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyStore;
import java.util.Arrays;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Kullanıcının kaydetmeyi seçtiği girişler. Anahtar telefonun anahtar deposunda durur, dışarı çıkmaz: dosya kopyalansa da açılamaz.
 * Depo'dan ayrı klasörde: arayüz, yedek ve senkron buradan yalnızca hangi sistemlerin kayıtlı olduğunu öğrenebilir.
 */
final class Sifre {
  private static final String ANAHTAR = "orb-giris", TUR = "AES/GCM/NoPadding";
  private static final int IV = 12;
  private final File yer;

  Sifre(File kok) { yer = new File(kok, "giris"); yer.mkdirs(); }

  void yaz(String id, String ad, String sifre) throws IOException, GeneralSecurityException, JSONException {
    Cipher c = Cipher.getInstance(TUR); c.init(Cipher.ENCRYPT_MODE, anahtar()); c.updateAAD(id.getBytes(StandardCharsets.UTF_8));
    byte[] gizli = c.doFinal(new JSONObject().put("ad", ad).put("sifre", sifre).toString().getBytes(StandardCharsets.UTF_8));
    AtomicFile d = dosya(id); FileOutputStream f = d.startWrite();
    try { f.write(c.getIV()); f.write(gizli); d.finishWrite(f); } catch (IOException h) { d.failWrite(f); throw h; }
  }

  /** Kayıt yoksa null. Açılamayan kayıt (telefonun anahtarı silinmişse) atılır, yeniden sorulur. */
  JSONObject oku(String id) throws IOException, JSONException {
    if (!dosya(id).getBaseFile().exists()) return null;
    byte[] b = dosya(id).readFully();
    try {
      Cipher c = Cipher.getInstance(TUR); c.init(Cipher.DECRYPT_MODE, anahtar(), new GCMParameterSpec(128, b, 0, IV)); c.updateAAD(id.getBytes(StandardCharsets.UTF_8));
      return new JSONObject(new String(c.doFinal(b, IV, b.length - IV), StandardCharsets.UTF_8));
    } catch (GeneralSecurityException | IllegalArgumentException h) { sil(id); return null; }
  }

  void sil(String id) { dosya(id).delete(); }

  JSONArray kayitli() { String[] l = yer.list((k, ad) -> !ad.contains(".")); Arrays.sort(l); return new JSONArray(Arrays.asList(l)); }

  private AtomicFile dosya(String id) {
    if (!id.matches("[a-z]+")) throw new IllegalArgumentException("sistem adı değil");
    return new AtomicFile(new File(yer, id));
  }

  private static SecretKey anahtar() throws IOException, GeneralSecurityException {
    KeyStore k = KeyStore.getInstance("AndroidKeyStore"); k.load(null);
    if (k.getKey(ANAHTAR, null) instanceof SecretKey s) return s;
    KeyGenerator u = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
    u.init(new KeyGenParameterSpec.Builder(ANAHTAR, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());
    return u.generateKey();
  }
}
