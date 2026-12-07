package com.holdfast.td;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Display;
import android.view.KeyEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.zip.GZIPInputStream;
import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/* Holdfast for Android: the whole game in one WebView (Android System WebView, which updates from the Play Store and is newer than some phone
   browsers). For speed the window is hardware accelerated, keeps the screen on, and the page's renderer is marked important. The page knows it
   is in the app by "HoldfastApp/" in the user agent (05-ui.js: IN_APP), hides its full screen buttons, and answers the back button (hfBack).
   The refresh rate follows Settings > Frame rate: the page calls HFApp.hz(60) for Save battery and Normal, which picks the screen's 60 Hz mode and
   lets the system save power, and HFApp.hz(999) for Max and the benchmark, which asks for the fastest mode (often 120 Hz, which a browser tab
   does not always get). HFApp.maxHz() tells the page the fastest mode, so it offers Max only where there is one. Until the page says, 60 Hz.
   Launch without a black frame: Android 12+ shows the game's crest on its splash, the window keeps it (res/drawable/launch.xml), and the WebView
   stays transparent so it shows through until the page draws its gate in the same place (#boot in head.html). When the gate has opened the page
   calls HFApp.ready(): the WebView and the window go back to plain night blue.
   The APK has no holdfast.html, only assets/holdfast.bin: the page minified, gzipped and AES-encrypted by pack.cjs under a key made for each
   build (Pack, written by build-apk.py into build-apk/gen). It is decrypted in memory and served at file:///android_asset/holdfast.html
   (shouldInterceptRequest), so the save (file:// localStorage) keeps its origin. Web debugging (chrome://inspect) is on only in a --debug build. */
public class MainActivity extends Activity {
    static final String PAGE = "file:///android_asset/holdfast.html";
    private byte[] page;                  // the opened page, kept for a reload
    static final String VERSION = "1";
    private WebView web;
    private volatile int wantHz = 60;     // what the page asked for: 60, or 999 for the fastest mode
    private volatile float maxHz = 60;    // the fastest mode at the screen's resolution
    static final int BG = Color.rgb(13, 15, 30);   // the game's night blue

    /* the page's handle on the screen's refresh rate (window.HFApp) */
    public class Bridge {
        @JavascriptInterface public float maxHz() { return maxHz; }
        @JavascriptInterface public void hz(int fps) { runOnUiThread(() -> { wantHz = fps; refresh(); }); }
        /* the Credits panel's site button: web links go to the phone's browser, the game waits behind it */
        @JavascriptInterface public void open(String url) { runOnUiThread(() -> openOutside(url)); }
        /* a camp's code: the phone's share sheet */
        @JavascriptInterface public void share(String text) { runOnUiThread(() -> { try { Intent i = new Intent(Intent.ACTION_SEND); i.setType("text/plain"); i.putExtra(Intent.EXTRA_TEXT, text); startActivity(Intent.createChooser(i, null)); } catch (Exception e) {} }); }
        @JavascriptInterface public String version() { try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; } }
        @JavascriptInterface public void ready() { runOnUiThread(() -> { if (web != null) web.setBackgroundColor(BG); getWindow().setBackgroundDrawable(new ColorDrawable(BG)); }); }
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = w.getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            w.setAttributes(lp);
        }
        refresh();

        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);   // the window's crest shows through until the page draws (HFApp.ready makes it night blue again)
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);              // the save lives in localStorage
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setTextZoom(100);                        // the phone's font size setting must not resize the game's text
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(false);
        s.setUserAgentString(s.getUserAgentString() + " HoldfastApp/" + VERSION);
        if (Build.VERSION.SDK_INT >= 26) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        WebView.setWebContentsDebuggingEnabled(Pack.DEBUG);   // chrome://inspect on a computer, for testing: only a --debug build
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            /* a web link never replaces the game inside the WebView */
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (u.startsWith("http://") || u.startsWith("https://")) { openOutside(u); return true; }
                return false;
            }
            /* the page itself, from assets/holdfast.bin (on the WebView's own thread, not the main one) */
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (!PAGE.equals(r.getUrl().toString())) return null;
                byte[] b = page();
                return b == null ? null : new WebResourceResponse("text/html", "utf-8", new ByteArrayInputStream(b));
            }
        });
        web.addJavascriptInterface(new Bridge(), "HFApp");
        setContentView(web);
        refresh();
        hideBars();
        if (saved != null) web.restoreState(saved);
        else web.loadUrl(PAGE);
    }

    /* assets/holdfast.bin: a 16-byte IV, then the page gzipped and AES-256-CBC encrypted (pack.cjs) */
    private synchronized byte[] page() {
        if (page != null) return page;
        try (InputStream in = getAssets().open("holdfast.bin")) {
            ByteArrayOutputStream all = new ByteArrayOutputStream(6 << 20);
            byte[] buf = new byte[1 << 16];
            int n;
            while ((n = in.read(buf)) > 0) all.write(buf, 0, n);
            byte[] a = all.toByteArray();
            Cipher c = Cipher.getInstance("AES/CBC/PKCS5Padding");
            c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(Pack.key(), "AES"), new IvParameterSpec(a, 0, 16));
            GZIPInputStream z = new GZIPInputStream(new ByteArrayInputStream(c.doFinal(a, 16, a.length - 16)), 1 << 16);
            ByteArrayOutputStream o = new ByteArrayOutputStream(12 << 20);
            while ((n = z.read(buf)) > 0) o.write(buf, 0, n);
            return page = o.toByteArray();
        } catch (Exception e) { return null; }
    }

    private void openOutside(String url) {
        if (url == null || !(url.startsWith("https://") || url.startsWith("http://"))) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { }
    }

    /* the display mode at the current resolution: the fastest when the page asks for more than 60 (Max, the benchmark), else the slowest that still
       shows 60 a second (Save battery draws every second frame of it) */
    private void refresh() {
        if (Build.VERSION.SDK_INT < 23) return;
        Display d = Build.VERSION.SDK_INT >= 30 ? getDisplay() : getWindowManager().getDefaultDisplay();
        if (d == null) return;
        boolean fast = wantHz > 60;
        Display.Mode cur = d.getMode(), top = cur, pick = null;
        for (Display.Mode m : d.getSupportedModes()) {
            if (m.getPhysicalWidth() != cur.getPhysicalWidth() || m.getPhysicalHeight() != cur.getPhysicalHeight()) continue;
            float r = m.getRefreshRate();
            if (r > top.getRefreshRate()) top = m;
            if (r >= 59 && (pick == null || r < pick.getRefreshRate())) pick = m;
        }
        maxHz = top.getRefreshRate();
        Display.Mode best = fast || pick == null ? top : pick;
        WindowManager.LayoutParams lp = getWindow().getAttributes();
        lp.preferredDisplayModeId = best.getModeId();
        lp.preferredRefreshRate = best.getRefreshRate();
        // Android 15+: at Max keep the refresh rate up when nothing is touched (power saving would drop it to 60 Hz); otherwise let the system save
        if (Build.VERSION.SDK_INT >= 35) lp.setFrameRatePowerSavingsBalanced(!fast);
        getWindow().setAttributes(lp);
        if (Build.VERSION.SDK_INT >= 35 && web != null) web.setRequestedFrameRate(fast ? View.REQUESTED_FRAME_RATE_CATEGORY_HIGH : View.REQUESTED_FRAME_RATE_CATEGORY_NORMAL);
    }

    /* no status bar and no navigation bar; a swipe from the edge shows them for a moment */
    private void hideBars() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) { hideBars(); refresh(); }
    }

    /* back: the page decides (close a panel, pause, step back a screen); on the title screen it answers "exit" */
    @Override
    public boolean onKeyDown(int code, KeyEvent ev) {
        if (code == KeyEvent.KEYCODE_BACK && web != null) {
            web.evaluateJavascript("(function(){try{return window.hfBack?hfBack():'exit'}catch(e){return 'exit'}})()", r -> { if ("\"exit\"".equals(r)) finish(); });
            return true;
        }
        return super.onKeyDown(code, ev);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (web != null) { web.onPause(); web.pauseTimers(); }   // the page hears visibilitychange and pauses the battle
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) { web.resumeTimers(); web.onResume(); }
        hideBars();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }

    @Override
    protected void onDestroy() {
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }
}
