package com.timeflux.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Atualizador do TimeFlux (v1.0.1).
 * Baixa o APK novo do release no GitHub e abre a tela de instalação do Android.
 * O usuário sempre confirma a instalação ("Instalar"); nada é instalado sozinho.
 */
@CapacitorPlugin(name = "Atualizador")
public class AtualizadorPlugin extends Plugin {

    // Só aceita baixar do repositório do TimeFlux.
    private static final String ORIGEM = "https://github.com/Welington93/TimeFlux/";
    private volatile boolean baixando = false;

    /** O Android já deixa o TimeFlux instalar atualizações? */
    @PluginMethod
    public void podeInstalar(PluginCall call) {
        JSObject r = new JSObject();
        r.put("ok", permitido());
        call.resolve(r);
    }

    /** Abre a tela do Android "Instalar apps desconhecidos" para o TimeFlux. */
    @PluginMethod
    public void abrirPermissao(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getActivity().startActivity(i);
        }
        call.resolve();
    }

    /** Baixa o APK (avisando o progresso em "progresso") e abre o instalador. */
    @PluginMethod
    public void baixarEInstalar(PluginCall call) {
        String url = call.getString("url");
        if (url == null || !url.startsWith(ORIGEM)) { call.reject("Endereço de download inválido"); return; }
        if (!permitido()) { call.reject("SEM_PERMISSAO"); return; }
        if (baixando) { call.reject("Download já em andamento"); return; }
        baixando = true;
        new Thread(() -> {
            try {
                File pasta = new File(getContext().getCacheDir(), "atualizacao");
                pasta.mkdirs();
                File parcial = new File(pasta, "TimeFlux.apk.part");
                File apk = new File(pasta, "TimeFlux.apk");
                HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                c.setInstanceFollowRedirects(true);
                c.setConnectTimeout(15000);
                c.setReadTimeout(30000);
                int codigo = c.getResponseCode();
                if (codigo != 200) throw new IOException("HTTP " + codigo);
                long total = c.getContentLengthLong(), lido = 0;
                int ultimo = -1;
                try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(parcial)) {
                    byte[] buf = new byte[64 * 1024];
                    int n;
                    while ((n = in.read(buf)) > 0) {
                        out.write(buf, 0, n);
                        lido += n;
                        if (total > 0) {
                            int pct = (int) (lido * 100 / total);
                            if (pct != ultimo) {
                                ultimo = pct;
                                JSObject p = new JSObject();
                                p.put("pct", pct);
                                notifyListeners("progresso", p);
                            }
                        }
                    }
                } finally {
                    c.disconnect();
                }
                if (apk.exists()) apk.delete();
                if (!parcial.renameTo(apk)) throw new IOException("Não deu para salvar o arquivo");
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk);
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(uri, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getActivity().runOnUiThread(() -> getActivity().startActivity(i));
                call.resolve();
            } catch (Exception e) {
                call.reject("Falha no download: " + e.getMessage());
            } finally {
                baixando = false;
            }
        }).start();
    }

    private boolean permitido() {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.O
                || getContext().getPackageManager().canRequestPackageInstalls();
    }
}
