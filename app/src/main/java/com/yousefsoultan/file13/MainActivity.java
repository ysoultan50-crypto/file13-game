package com.yousefsoultan.file13;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.SslErrorHandler;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.net.http.SslError;

public class MainActivity extends Activity {

    private static final String START_URL = "https://ysoultan50-crypto.github.io/file13-game/";
    private WebView webView;

    private static final int FULLSCREEN_FLAGS =
        View.SYSTEM_UI_FLAG_FULLSCREEN |
        View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
        View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
        View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
        View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
        View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN, WindowManager.LayoutParams.FLAG_FULLSCREEN);
        hideSystemUI();

        webView = new WebView(this);
        setContentView(webView);

        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setAllowFileAccess(false);
        webView.getSettings().setAllowContentAccess(false);
        webView.getSettings().setMediaPlaybackRequiresUserGesture(false);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setWebChromeClient(new WebChromeClient());

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost();
                String originalHost = Uri.parse(START_URL).getHost();
                if (host != null && (host.equals(originalHost) || host.endsWith("supabase.co") || host.endsWith("jsdelivr.net"))) {
                    return false;
                }
                try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (request.isForMainFrame()) showOfflineScreen();
            }

            @Override
            public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
                handler.cancel();
                showOfflineScreen();
            }
        });

        webView.loadUrl(START_URL);
    }

    private void showOfflineScreen() {
        String html =
            "<html dir='rtl' lang='ar'><head><meta name='viewport' content='width=device-width,initial-scale=1'>" +
            "<style>body{background:#07080c;color:#e8e4da;font-family:sans-serif;text-align:center;" +
            "display:flex;flex-direction:column;justify-content:center;align-items:center;height:100vh;margin:0}" +
            "h2{color:#f2c14e}button{padding:14px 32px;border:0;border-radius:12px;background:#b3392e;" +
            "color:white;font-size:18px;font-weight:bold}</style></head><body>" +
            "<h2>مفيش اتصال بالإنترنت</h2>" +
            "<p>اللعبة محتاجة نت. اتأكد من الاتصال وحاول تاني.</p>" +
            "<button onclick=\"location.href='" + START_URL + "'\">حاول تاني</button>" +
            "</body></html>";
        webView.loadDataWithBaseURL(START_URL, html, "text/html", "UTF-8", null);
    }

    private void hideSystemUI() {
        getWindow().getDecorView().setSystemUiVisibility(FULLSCREEN_FLAGS);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUI();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }
}
