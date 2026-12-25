package io.github.antrizz.hm;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Collections;

/** L'unica schermata: mostra app/ e le dà ciò che nel browser fa il browser (condividere, salvare file, appunti, Indietro). */
public final class Principale extends Activity {
  /** Indirizzo interno: nessun sito, le risposte arrivano sempre dall'APK. Non cambiarlo: i dati salvati dipendono da questo. */
  private static final String CASA = "hm.app.localhost";
  private static final String INIZIO = "https://" + CASA + "/index.html";
  private static final int SCEGLI_FILE = 1;

  private FrameLayout radice;
  private WebView vista;
  private View fondoBarra;
  private ValueCallback<Uri[]> attesaFile;
  private int tastiera = 0;
  private long caduta = 0; // quando il sistema ha chiuso la pagina l'ultima volta

  @Override protected void onCreate(Bundle stato) {
    super.onCreate(stato);
    radice = new FrameLayout(this);
    radice.setBackgroundColor(getColor(R.color.fondo));
    // Sotto la barra dell'app prosegue il suo colore (--carta), come nella versione web
    fondoBarra = new View(this);
    fondoBarra.setBackgroundColor(0xfffffdfa);
    setContentView(radice);
    if (Build.VERSION.SDK_INT >= 30) {
      getWindow().setDecorFitsSystemWindows(false);
      int scure = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS; // icone scure sul fondo chiaro
      getWindow().getInsetsController().setSystemBarsAppearance(scure, scure);
    } else radice.setSystemUiVisibility(radice.getSystemUiVisibility() | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    radice.setOnApplyWindowInsetsListener((v, i) -> { bordi(i); return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : i.consumeSystemWindowInsets().consumeDisplayCutout(); });
    creaVista();
    if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::indietro);
  }

  private void creaVista() {
    vista = new WebView(this);
    vista.setBackgroundColor(getColor(R.color.fondo));
    vista.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = vista.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(true); // per leggere la copia di sicurezza scelta dall'utente
    s.setTextZoom(100); // stesse misure della versione web
    s.setSupportZoom(false);
    vista.addJavascriptInterface(new Ponte(), "PonteAndroid");
    vista.setWebViewClient(new Pagine());
    vista.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> risposta, FileChooserParams p) { return scegliFile(risposta); }
    });
    radice.removeAllViews();
    radice.addView(vista, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    radice.addView(fondoBarra, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, android.view.Gravity.BOTTOM));
    radice.requestApplyInsets();
    vista.loadUrl(INIZIO);
  }

  /** La pagina sta tra le barre del telefono. La tastiera la copre senza rimpicciolirla, come nel browser: ponte.js avvisa la pagina. */
  @SuppressWarnings("deprecation")
  private void bordi(WindowInsets i) {
    int sinistra, sopra, destra, sotto, coperta;
    if (Build.VERSION.SDK_INT >= 30) {
      Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
      sinistra = b.left; sopra = b.top; destra = b.right; sotto = b.bottom;
      coperta = Math.max(0, i.getInsets(WindowInsets.Type.ime()).bottom - sotto);
    } else {
      sinistra = i.getSystemWindowInsetLeft(); sopra = i.getSystemWindowInsetTop(); destra = i.getSystemWindowInsetRight();
      sotto = Math.min(i.getSystemWindowInsetBottom(), i.getStableInsetBottom());
      coperta = Math.max(0, i.getSystemWindowInsetBottom() - sotto);
    }
    ((FrameLayout.LayoutParams) vista.getLayoutParams()).setMargins(sinistra, sopra, destra, sotto);
    fondoBarra.getLayoutParams().height = sotto;
    radice.requestLayout();
    if (coperta != tastiera) { tastiera = coperta; diciTastiera(); }
  }
  private void diciTastiera() { esegui("tastiera(" + tastiera / getResources().getDisplayMetrics().density + ")"); }
  private void esegui(String cosa) { vista.evaluateJavascript("globalThis.ponteHM && ponteHM." + cosa, null); }

  // ---------- tasto Indietro: chiude il foglio aperto, altrimenti esce ----------
  private void indietro() {
    vista.evaluateJavascript("!!globalThis.ponteHM && ponteHM.indietro()", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
  }
  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() { indietro(); } // fino ad Android 12

  // ---------- file scelto per "Ripristina una copia" ----------
  private boolean scegliFile(ValueCallback<Uri[]> risposta) {
    if (attesaFile != null) attesaFile.onReceiveValue(null);
    attesaFile = risposta;
    // Ogni tipo: molti gestori di file non riconoscono i .json. Il contenuto lo controlla l'app.
    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
    try { startActivityForResult(i, SCEGLI_FILE); } catch (RuntimeException e) { attesaFile = null; messaggio("Non riesco ad aprire i file."); return false; }
    return true;
  }
  @Override protected void onActivityResult(int richiesta, int esito, Intent dati) {
    if (richiesta != SCEGLI_FILE || attesaFile == null) return;
    Uri u = esito == RESULT_OK && dati != null ? dati.getData() : null;
    attesaFile.onReceiveValue(u == null ? null : new Uri[] {u});
    attesaFile = null;
  }

  private void messaggio(String testo) { runOnUiThread(() -> Toast.makeText(this, testo, Toast.LENGTH_LONG).show()); }

  /** Metodi chiamati da ponte.js, su un filo diverso da quello della schermata. */
  private final class Ponte {
    @JavascriptInterface public boolean condividiTesto(String testo) {
      return apri(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, testo));
    }
    @JavascriptInterface public boolean condividiFile(String nome, String base64) {
      try {
        String n = FileCondivisi.nomeSicuro(nome);
        Uri u = FileCondivisi.prepara(Principale.this, n, Base64.decode(base64, Base64.DEFAULT));
        Intent i = new Intent(Intent.ACTION_SEND).setType(FileCondivisi.tipo(n)).putExtra(Intent.EXTRA_STREAM, u);
        i.setClipData(ClipData.newRawUri(n, u));
        return apri(i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
      } catch (IOException | RuntimeException e) { return false; }
    }
    private boolean apri(Intent i) {
      try { startActivity(Intent.createChooser(i, null)); return true; } catch (RuntimeException e) { return false; }
    }
    /** Salva nella cartella Download del telefono. */
    @JavascriptInterface public boolean salva(String nome, String base64) {
      String n = FileCondivisi.nomeSicuro(nome);
      ContentValues v = new ContentValues();
      v.put(MediaStore.MediaColumns.DISPLAY_NAME, n);
      v.put(MediaStore.MediaColumns.MIME_TYPE, FileCondivisi.tipo(n));
      v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
      v.put(MediaStore.MediaColumns.IS_PENDING, 1);
      Uri u = null;
      try {
        u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
        try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(Base64.decode(base64, Base64.DEFAULT)); }
        v.clear(); v.put(MediaStore.MediaColumns.IS_PENDING, 0);
        getContentResolver().update(u, v, null, null);
        return true;
      } catch (IOException | RuntimeException e) {
        if (u != null) getContentResolver().delete(u, null, null);
        return false;
      }
    }
    @JavascriptInterface public boolean copia(String testo) {
      try { getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("HM", testo)); return true; } catch (RuntimeException e) { return false; }
    }
    @JavascriptInterface public String incolla() {
      ClipData c = getSystemService(ClipboardManager.class).getPrimaryClip();
      CharSequence t = c == null || c.getItemCount() == 0 ? null : c.getItemAt(0).coerceToText(Principale.this);
      return t == null ? "" : t.toString();
    }
  }

  /** Risponde a ogni richiesta con i file dell'APK; tutto il resto è rifiutato. */
  private final class Pagine extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      Uri u = r.getUrl();
      String schema = u.getScheme();
      if ("blob".equals(schema) || "data".equals(schema) || "content".equals(schema)) return null;
      if (CASA.equals(u.getHost()) && u.getPath() != null) {
        String via = u.getPath().substring(1);
        try { return new WebResourceResponse(tipo(via), testuale(via) ? "utf-8" : null, getAssets().open("app/" + via)); } catch (IOException e) { /* non c'è */ }
      }
      return new WebResourceResponse("text/plain", "utf-8", 404, "Non trovato", Collections.emptyMap(), new java.io.ByteArrayInputStream(new byte[0]));
    }
    private boolean testuale(String via) { return via.endsWith(".html") || via.endsWith(".js") || via.endsWith(".css") || via.endsWith(".svg"); }
    private String tipo(String via) {
      switch (via.substring(via.lastIndexOf('.') + 1)) {
        case "html": return "text/html";
        case "js": return "text/javascript";
        case "css": return "text/css";
        case "svg": return "image/svg+xml";
        case "webp": return "image/webp";
        case "png": return "image/png";
        case "woff2": return "font/woff2";
        default: return "application/octet-stream";
      }
    }
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !CASA.equals(r.getUrl().getHost()); }
    @Override public void onPageFinished(WebView v, String url) { if (tastiera > 0) diciTastiera(); }
    /** Il sistema ha chiuso la pagina per liberare memoria: si riapre. I dati sono già salvati. */
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
      radice.removeView(v);
      v.destroy();
      long ora = SystemClock.elapsedRealtime();
      if (caduta > 0 && ora - caduta < 60000) finishAndRemoveTask(); else { caduta = ora; creaVista(); } // due volte in un minuto: riaprire non serve
      return true;
    }
  }

  @Override protected void onDestroy() { if (vista.getParent() != null) vista.destroy(); super.onDestroy(); }
}
