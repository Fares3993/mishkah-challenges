package com.almishkah.challenges;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.WindowInsets;
import android.widget.FrameLayout;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;

import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.auth.GoogleAuthProvider;
import com.google.firebase.firestore.DocumentReference;
import com.google.firebase.firestore.FirebaseFirestore;

import org.json.JSONObject;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.Executor;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * التطبيق كله واجهة HTML جوه assets/www.
 * الجافا هنا بس بتشغل الـ WebView وبتعمل طلبات الإنترنت لجوجل شيت (عشان مفيش مشاكل CORS).
 */
public class MainActivity extends Activity {

    private WebView webView;
    private final Handler main = new Handler(Looper.getMainLooper());
    private static final int PICK_IMAGE = 42;
    private ValueCallback<Uri[]> fileCb; // اختيار صورة اللاعب

    // ---------- Firebase (مشروع almishkah-app) ----------
    // القيم دي بتتنشر جوه أي تطبيق Firebase ومش سرية — الحماية في قواعد Firestore (كل يوزر يوصل لبياناته بس)
    private static final String FB_API_KEY = "AIzaSyDIYMYsybqa9N9-9T8ck92n_s-MOji8Hvg";
    private static final String FB_APP_ID = "1:1064467500192:android:8483bfdc60aecc77f80dc5";
    private static final String FB_PROJECT = "almishkah-app";
    private static final String FB_SENDER = "1064467500192";
    private static final String WEB_CLIENT_ID = "1064467500192-rbuij4ib98grk65v9rh3jnksonps6jjl.apps.googleusercontent.com";
    private FirebaseAuth auth;
    private FirebaseFirestore db;
    private final Executor onMain = r -> main.post(r);

    private void initFirebase() {
        try {
            if (FirebaseApp.getApps(this).isEmpty()) {
                FirebaseApp.initializeApp(this, new FirebaseOptions.Builder()
                        .setApiKey(FB_API_KEY).setApplicationId(FB_APP_ID)
                        .setProjectId(FB_PROJECT).setGcmSenderId(FB_SENDER)
                        .setStorageBucket(FB_PROJECT + ".firebasestorage.app").build());
            }
            auth = FirebaseAuth.getInstance();
            db = FirebaseFirestore.getInstance();
        } catch (Exception e) {
            auth = null; db = null;
        }
    }

    private String userJson() {
        FirebaseUser u = auth == null ? null : auth.getCurrentUser();
        if (u == null) return "";
        try {
            JSONObject o = new JSONObject();
            o.put("uid", u.getUid());
            o.put("email", u.getEmail() == null ? "" : u.getEmail());
            o.put("name", u.getDisplayName() == null ? "" : u.getDisplayName());
            o.put("photo", u.getPhotoUrl() == null ? "" : u.getPhotoUrl().toString());
            return o.toString();
        } catch (Exception e) { return ""; }
    }

    private DocumentReference userDoc() {
        FirebaseUser u = auth == null ? null : auth.getCurrentUser();
        return (u == null || db == null) ? null : db.collection("users").document(u.getUid());
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // الشاشة متطفيش وانتوا بتصوروا
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#0E0B08"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);

        initFirebase();
        webView.addJavascriptInterface(new Bridge(), "AndroidBridge");
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("image/*");
                try {
                    startActivityForResult(Intent.createChooser(i, "اختار صورة"), PICK_IMAGE);
                } catch (Exception e) {
                    fileCb = null;
                    return false;
                }
                return true;
            }
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("file".equals(uri.getScheme())) return false;
                // أي لينك خارجي يفتح في المتصفح
                try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
                return true;
            }
        });
        // أندرويد ١٥ بيرسم التطبيق ورا شريط الحالة والأزرار — نسيب مسافة عشان محدش يستخبى
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#0E0B08"));
        root.addView(webView, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int l, t, r, b;
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                l = i.left; t = i.top; r = i.right; b = i.bottom;
            } else {
                l = insets.getSystemWindowInsetLeft(); t = insets.getSystemWindowInsetTop();
                r = insets.getSystemWindowInsetRight(); b = insets.getSystemWindowInsetBottom();
            }
            v.setPadding(l, t, r, b);
            return insets;
        });
        setContentView(root);
        webView.loadUrl("file:///android_asset/www/index.html");
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != PICK_IMAGE || fileCb == null) return;
        Uri[] result = null;
        if (resultCode == RESULT_OK && data != null && data.getData() != null) result = new Uri[]{data.getData()};
        fileCb.onReceiveValue(result);
        fileCb = null;
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        // الواجهة هي اللي تقرر: ترجع خطوة ولا تقفل التطبيق
        webView.evaluateJavascript("window.handleBack ? window.handleBack() : false", value -> {
            if (!"true".equals(value)) MainActivity.super.onBackPressed();
        });
    }

    private void deliver(final String cbId, final boolean ok, final String body) {
        final String js = "window.__httpCb(" + JSONObject.quote(cbId) + "," + ok + "," + JSONObject.quote(body == null ? "" : body) + ")";
        main.post(() -> webView.evaluateJavascript(js, null));
    }

    private class Bridge {
        @JavascriptInterface
        public String user() { return userJson(); }

        @JavascriptInterface
        public void signIn(final String cbId) {
            if (auth == null) { deliver(cbId, false, "firebase"); return; }
            main.post(() -> {
                GetSignInWithGoogleOption opt = new GetSignInWithGoogleOption.Builder(WEB_CLIENT_ID).build();
                GetCredentialRequest req = new GetCredentialRequest.Builder().addCredentialOption(opt).build();
                CredentialManager.create(MainActivity.this).getCredentialAsync(MainActivity.this, req, null, onMain,
                        new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                            @Override
                            public void onResult(GetCredentialResponse r) {
                                Credential c = r.getCredential();
                                if (!(c instanceof CustomCredential) || !GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType())) {
                                    deliver(cbId, false, "unsupported");
                                    return;
                                }
                                String token;
                                try { token = GoogleIdTokenCredential.createFrom(((CustomCredential) c).getData()).getIdToken(); }
                                catch (Exception e) { deliver(cbId, false, "token"); return; }
                                auth.signInWithCredential(GoogleAuthProvider.getCredential(token, null)).addOnCompleteListener(t -> {
                                    if (t.isSuccessful()) deliver(cbId, true, userJson());
                                    else deliver(cbId, false, "auth: " + (t.getException() == null ? "" : t.getException().getMessage()));
                                });
                            }

                            @Override
                            public void onError(GetCredentialException e) {
                                deliver(cbId, false, e instanceof GetCredentialCancellationException ? "cancelled" : e.getClass().getSimpleName() + ": " + e.getMessage());
                            }
                        });
            });
        }

        @JavascriptInterface
        public void signOut(final String cbId) {
            if (auth != null) auth.signOut();
            main.post(() -> CredentialManager.create(MainActivity.this).clearCredentialStateAsync(new ClearCredentialStateRequest(), null, onMain,
                    new CredentialManagerCallback<Void, ClearCredentialException>() {
                        @Override public void onResult(Void v) { deliver(cbId, true, ""); }
                        @Override public void onError(ClearCredentialException e) { deliver(cbId, true, ""); }
                    }));
        }

        // بيانات اليوزر: { state: نص JSON بالأسئلة اللي اتسألت, updatedAt: وقت آخر تعديل }
        @JavascriptInterface
        public void cloudLoad(final String cbId) {
            DocumentReference d = userDoc();
            if (d == null) { deliver(cbId, false, "signed-out"); return; }
            d.get().addOnCompleteListener(t -> {
                if (!t.isSuccessful() || t.getResult() == null) { deliver(cbId, false, "load"); return; }
                try {
                    JSONObject o = new JSONObject();
                    o.put("exists", t.getResult().exists());
                    String st = t.getResult().getString("state");
                    Long up = t.getResult().getLong("updatedAt");
                    o.put("state", st == null ? "" : st);
                    o.put("updatedAt", up == null ? 0 : up);
                    deliver(cbId, true, o.toString());
                } catch (Exception e) { deliver(cbId, false, "load"); }
            });
        }

        @JavascriptInterface
        public void cloudSave(final String state, final double updatedAt, final String cbId) {
            DocumentReference d = userDoc();
            if (d == null) { deliver(cbId, false, "signed-out"); return; }
            Map<String, Object> m = new HashMap<>();
            m.put("state", state);
            m.put("updatedAt", (long) updatedAt);
            d.set(m).addOnCompleteListener(t -> deliver(cbId, t.isSuccessful(), t.isSuccessful() ? "" : "save"));
        }

        @JavascriptInterface
        public String appVersion() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (Exception e) {
                return "0";
            }
        }

        @JavascriptInterface
        public void share(final String text) {
            main.post(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(i, "شير الأسئلة"));
                } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public void copy(final String text) {
            main.post(() -> {
                try {
                    android.content.ClipboardManager cm = (android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                    cm.setPrimaryClip(android.content.ClipData.newPlainText("أسئلة التحدي", text));
                } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public void openUrl(final String url) {
            if (url == null || !(url.startsWith("https://") || url.startsWith("http://"))) return;
            main.post(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public void httpGet(final String url, final String cbId) {
            new Thread(() -> {
                HttpURLConnection c = null;
                try {
                    String current = url;
                    for (int i = 0; i < 5; i++) {
                        c = (HttpURLConnection) new URL(current).openConnection();
                        c.setInstanceFollowRedirects(false);
                        c.setConnectTimeout(15000);
                        c.setReadTimeout(30000);
                        c.setRequestProperty("User-Agent", "MishkahChallenges-Android");
                        c.setRequestProperty("Accept", "application/vnd.github+json");
                        int code = c.getResponseCode();
                        if (code >= 300 && code < 400) {
                            String loc = c.getHeaderField("Location");
                            c.disconnect();
                            if (loc == null) break;
                            current = new URL(new URL(current), loc).toString();
                            continue;
                        }
                        InputStream in = code < 400 ? c.getInputStream() : c.getErrorStream();
                        StringBuilder sb = new StringBuilder();
                        if (in != null) {
                            BufferedReader r = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8));
                            String line;
                            while ((line = r.readLine()) != null) sb.append(line).append('\n');
                            r.close();
                        }
                        deliver(cbId, code < 400, sb.toString());
                        return;
                    }
                    deliver(cbId, false, "too many redirects");
                } catch (Exception e) {
                    deliver(cbId, false, String.valueOf(e.getMessage()));
                } finally {
                    if (c != null) c.disconnect();
                }
            }).start();
        }
    }
}
