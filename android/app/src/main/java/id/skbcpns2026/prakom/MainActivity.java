package id.skbcpns2026.prakom;

import android.app.UiModeManager;
import android.content.Context;
import android.content.res.Configuration;
import android.os.Bundle;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(LanServerPlugin.class);
        super.onCreate(savedInstanceState);
        configureTvWebView();
    }

    @Override
    public void onResume() {
        super.onResume();
        configureTvWebView();
    }

    private void configureTvWebView() {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        WebView wv = getBridge().getWebView();
        wv.setFocusable(true);
        wv.setFocusableInTouchMode(true);
        UiModeManager uiModeManager = (UiModeManager) getSystemService(Context.UI_MODE_SERVICE);
        boolean isTv = uiModeManager != null
                && uiModeManager.getCurrentModeType() == Configuration.UI_MODE_TYPE_TELEVISION;
        if (isTv) {
            wv.requestFocus();
            wv.post(() -> wv.evaluateJavascript(
                    "document.documentElement.classList.add('is-tv');window.__IS_TV__=true;",
                    null
            ));
        }
    }
}
