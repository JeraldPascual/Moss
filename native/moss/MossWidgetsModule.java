package me.jeraldpascual.moss.widgets;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Intent;
import android.os.Build;
import android.net.Uri;
import com.facebook.react.bridge.*;
import java.util.UUID;

public final class MossWidgetsModule extends ReactContextBaseJavaModule {
  public MossWidgetsModule(ReactApplicationContext context) { super(context); }
  @Override public String getName() { return "MossWidgets"; }
  @ReactMethod public void get(String key, Promise promise) {
    synchronized (WidgetStore.LOCK) { promise.resolve(WidgetStore.prefs(getReactApplicationContext()).getString(key, null)); }
  }
  @ReactMethod public void put(String key, String value, Promise promise) {
    synchronized (WidgetStore.LOCK) {
      if (WidgetStore.prefs(getReactApplicationContext()).edit().putString(key, value).commit()) promise.resolve(null);
      else promise.reject("STORE", "Local settings could not be saved.");
    }
  }
  @ReactMethod public void remove(String key, Promise promise) {
    synchronized (WidgetStore.LOCK) {
      if (WidgetStore.prefs(getReactApplicationContext()).edit().remove(key).commit()) promise.resolve(null);
      else promise.reject("STORE", "Local settings could not be removed.");
    }
  }
  @ReactMethod public void keys(String prefix, Promise promise) {
    synchronized (WidgetStore.LOCK) {
      WritableArray result = Arguments.createArray();
      for (String key : WidgetStore.prefs(getReactApplicationContext()).getAll().keySet()) if (key.startsWith(prefix)) result.pushString(key);
      promise.resolve(result);
    }
  }
  @ReactMethod public void revoke(String connectionId, Promise promise) {
    synchronized (WidgetStore.LOCK) {
      android.content.SharedPreferences prefs = WidgetStore.prefs(getReactApplicationContext());
      android.content.SharedPreferences.Editor editor = prefs.edit().putString("revoked:" + connectionId, "true");
      for (String key : prefs.getAll().keySet()) if (key.startsWith("cache:" + connectionId + ":") || key.equals("cooldown:" + connectionId)) editor.remove(key);
      if (editor.commit()) promise.resolve(null); else promise.reject("STORE", "Cached access could not be removed.");
    }
  }
  @ReactMethod public void writeIfActive(String key, String value, String connectionId, Promise promise) {
    synchronized (WidgetStore.LOCK) {
      android.content.SharedPreferences prefs = WidgetStore.prefs(getReactApplicationContext());
      if (prefs.contains("revoked:" + connectionId)) { promise.resolve(false); return; }
      if (prefs.edit().putString(key, value).commit()) promise.resolve(true); else promise.reject("STORE", "Cached data could not be saved.");
    }
  }
  @ReactMethod public void pin(String providerName, String settings, Promise promise) {
    if (!providerName.matches("(Vercel|GitHub)(Small|Medium|Large)")) { promise.reject("PROVIDER", "Unknown widget."); return; }
    if (Build.VERSION.SDK_INT < 26) { promise.resolve(false); return; }
    try {
      ReactApplicationContext context = getReactApplicationContext();
      AppWidgetManager manager = AppWidgetManager.getInstance(context);
      if (!manager.isRequestPinAppWidgetSupported()) { promise.resolve(false); return; }
      Intent callback = new Intent(context, MossPinReceiver.class)
        .setData(Uri.parse("moss-pin:" + UUID.randomUUID()))
        .putExtra("settings", settings).putExtra("provider", providerName);
      // Android fills the confirmed widget ID; an explicit, one-shot receiver limits mutability.
      int flags = PendingIntent.FLAG_ONE_SHOT | PendingIntent.FLAG_CANCEL_CURRENT;
      if (Build.VERSION.SDK_INT >= 31) flags |= PendingIntent.FLAG_MUTABLE;
      PendingIntent result = PendingIntent.getBroadcast(context, 0, callback, flags);
      ComponentName provider = new ComponentName(context, context.getPackageName() + ".widget." + providerName);
      promise.resolve(manager.requestPinAppWidget(provider, null, result));
    } catch (Exception error) { promise.reject("PIN", "Android could not open widget placement."); }
  }
  @ReactMethod public void scheduleRefresh(boolean hasWidgets, double activeDelayMs, Promise promise) {
    try {
      MossRefreshScheduler.schedule(getReactApplicationContext(), hasWidgets, (long) Math.max(0, activeDelayMs));
      promise.resolve(null);
    } catch (Exception error) { promise.reject("SCHEDULE", "Background refresh could not be scheduled."); }
  }
}
