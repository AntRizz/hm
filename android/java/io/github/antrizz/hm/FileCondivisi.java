package io.github.antrizz.hm;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;

/** Fa leggere all'app scelta nel menu "Condividi" il solo file preparato da HM. */
public final class FileCondivisi extends ContentProvider {
  private static File cartella(Context c) { return new File(c.getCacheDir(), "condivisi"); }

  static String tipo(String nome) { return nome.endsWith(".pdf") ? "application/pdf" : "application/json"; }

  /** Nel nome restano solo lettere, cifre, punto e trattini: non può indicare altre cartelle. */
  static String nomeSicuro(String nome) {
    String n = nome.replaceAll("[^A-Za-z0-9._-]", "-").replaceAll("^\\.+", "");
    return n.isEmpty() ? "HM" : n;
  }

  /** Resta un solo file: il precedente viene cancellato. */
  static Uri prepara(Context c, String nome, byte[] byteDelFile) throws IOException {
    File qui = cartella(c);
    File[] vecchi = qui.listFiles();
    if (vecchi != null) for (File f : vecchi) f.delete();
    qui.mkdirs();
    try (FileOutputStream o = new FileOutputStream(new File(qui, nome))) { o.write(byteDelFile); }
    return Uri.parse("content://io.github.antrizz.hm.file/" + nome);
  }

  private File trova(Uri u) throws FileNotFoundException {
    String nome = u.getLastPathSegment();
    File f = nome == null ? null : new File(cartella(getContext()), nomeSicuro(nome));
    if (f == null || !f.isFile()) throw new FileNotFoundException(String.valueOf(u));
    return f;
  }

  @Override public boolean onCreate() { return true; }

  @Override public String getType(Uri u) { return tipo(String.valueOf(u.getLastPathSegment())); }

  @Override public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException {
    if (!"r".equals(modo)) throw new SecurityException("Sola lettura");
    return ParcelFileDescriptor.open(trova(u), ParcelFileDescriptor.MODE_READ_ONLY);
  }

  @Override public Cursor query(Uri u, String[] colonne, String s, String[] a, String o) {
    String[] volute = colonne != null ? colonne : new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
    MatrixCursor c = new MatrixCursor(volute, 1);
    try {
      File f = trova(u);
      Object[] riga = new Object[volute.length];
      for (int i = 0; i < volute.length; i++) {
        if (OpenableColumns.DISPLAY_NAME.equals(volute[i])) riga[i] = f.getName();
        else if (OpenableColumns.SIZE.equals(volute[i])) riga[i] = f.length();
      }
      c.addRow(riga);
    } catch (FileNotFoundException e) { /* elenco vuoto */ }
    return c;
  }

  @Override public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }
  @Override public int delete(Uri u, String s, String[] a) { throw new UnsupportedOperationException(); }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
}
