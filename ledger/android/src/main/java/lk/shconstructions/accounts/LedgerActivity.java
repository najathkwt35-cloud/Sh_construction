package lk.shconstructions.accounts;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.IOException;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

public class LedgerActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private static final int OPEN_BACKUP = 1;
    private static final int SAVE_EXPORT = 2;
    private final Map<String, String> assets = new HashMap<>();
    {
        assets.put("index.html", "text/html");
        assets.put("style.css", "text/css");
        assets.put("mark.webp", "image/webp");
        assets.put("store.js", "text/javascript");
        assets.put("reports.js", "text/javascript");
        assets.put("workbook.js", "text/javascript");
        assets.put("app.js", "text/javascript");
    }
    private ValueCallback<Uri[]> fileCallback;
    private byte[] pendingExport;

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xFF0F100E);
        getWindow().setNavigationBarColor(0xFF0F100E);
        WebView view = new WebView(this);
        view.setBackgroundColor(0xFF0F100E);
        view.getSettings().setJavaScriptEnabled(true);
        view.getSettings().setDomStorageEnabled(true);
        view.getSettings().setAllowFileAccess(false);
        view.getSettings().setAllowContentAccess(false);
        view.addJavascriptInterface(new Exports(), "LedgerAndroid");
        view.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView webView, WebResourceRequest request) {
                return true;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView webView, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String name = uri.getLastPathSegment();
                if ("https".equals(uri.getScheme()) && "appassets.androidplatform.net".equals(uri.getAuthority())
                    && name != null && assets.containsKey(name) && ("/" + name).equals(uri.getPath())) {
                    try {
                        return new WebResourceResponse(assets.get(name), "UTF-8", getAssets().open(name));
                    } catch (IOException error) {
                        return new WebResourceResponse("text/plain", "UTF-8", null);
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", null);
            }
        });
        view.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent picker = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                picker.addCategory(Intent.CATEGORY_OPENABLE);
                picker.setType("*/*");
                startActivityForResult(picker, OPEN_BACKUP);
                return true;
            }
        });
        setContentView(view);
        view.loadUrl(ORIGIN + "/index.html");
    }

    private final class Exports {
        @JavascriptInterface
        public void save(String name, String mimeType, String data) {
            runOnUiThread(() -> {
                if (pendingExport != null) return;
                pendingExport = Base64.decode(data, Base64.DEFAULT);
                Intent picker = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                picker.addCategory(Intent.CATEGORY_OPENABLE);
                picker.setType(mimeType);
                picker.putExtra(Intent.EXTRA_TITLE, name);
                startActivityForResult(picker, SAVE_EXPORT);
            });
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == OPEN_BACKUP && fileCallback != null) {
            fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            fileCallback = null;
        } else if (request == SAVE_EXPORT && pendingExport != null) {
            byte[] export = pendingExport;
            pendingExport = null;
            if (result != RESULT_OK || data == null || data.getData() == null) return;
            try (OutputStream stream = getContentResolver().openOutputStream(data.getData(), "wt")) {
                if (stream == null) throw new IOException("Could not open destination");
                stream.write(export);
            } catch (IOException | SecurityException error) {
                Toast.makeText(this, "Could not save the file.", Toast.LENGTH_LONG).show();
            }
        }
    }
}
