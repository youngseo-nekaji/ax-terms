package io.github.youngseonekaji.axterms;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.io.InputStream;

/** 공개 앱 주소를 전체 화면으로 연다. 연결이 없으면 설치 파일에 담긴 용어를 보여 준다. */
public class MainActivity extends Activity {
  private static final String HOST = "youngseo-nekaji.github.io";
  private static final String BASE = "/ax-terms/";
  private WebView web;

  private static boolean ours(Uri u) {
    return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(BASE);
  }

  private boolean online() {
    NetworkInfo n = ((ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE)).getActiveNetworkInfo();
    return n != null && n.isConnected();
  }

  private WebResourceResponse bundled(Uri u) {
    String p = u.getPath().substring(BASE.length());
    if (p.isEmpty()) p = "index.html";
    if (p.contains("..")) return null;
    String t = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css"
        : p.endsWith(".png") ? "image/png" : "application/json";
    try {
      InputStream in = getAssets().open("www/" + p);
      return new WebResourceResponse(t, t.equals("image/png") ? null : "utf-8", in);
    } catch (IOException e) {
      return null;
    }
  }

  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    web = new WebView(this);
    web.setBackgroundColor(getResources().getColor(R.color.bg, getTheme()));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setUserAgentString(s.getUserAgentString() + " AXTermsApp/1");
    web.setWebViewClient(new WebViewClient() {
      @Override
      public boolean shouldOverrideUrlLoading(WebView v, String url) {
        Uri u = Uri.parse(url);
        if (ours(u)) return false;
        if ("https".equals(u.getScheme())) {
          try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
          } catch (ActivityNotFoundException e) {
            // 열 수 있는 브라우저가 없으면 앱 화면에 그대로 머문다.
          }
        }
        return true;
      }

      @Override
      public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        return ours(r.getUrl()) && !online() ? bundled(r.getUrl()) : null;
      }
    });
    setContentView(web);
    if (state == null || web.restoreState(state) == null) web.loadUrl("https://" + HOST + BASE + "#terms");
  }

  @Override
  protected void onSaveInstanceState(Bundle out) {
    super.onSaveInstanceState(out);
    web.saveState(out);
  }

  @Override
  public void onBackPressed() {
    if (web.canGoBack()) web.goBack(); else super.onBackPressed();
  }

  @Override
  protected void onDestroy() {
    web.destroy();
    super.onDestroy();
  }
}
