package me.jeraldpascual.moss.widgets;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import org.json.JSONObject;

public final class MossPinReceiver extends BroadcastReceiver {
  @Override public void onReceive(Context context, Intent intent) {
    int id = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
    String settings = intent.getStringExtra("settings");
    String provider = intent.getStringExtra("provider");
    if (id == AppWidgetManager.INVALID_APPWIDGET_ID || settings == null || provider == null) return;
    AppWidgetProviderInfo info = AppWidgetManager.getInstance(context).getAppWidgetInfo(id);
    if (info == null || !info.provider.getClassName().equals(context.getPackageName() + ".widget." + provider)) return;
    try {
      JSONObject value = new JSONObject(settings);
      value.put("widgetId", id); value.put("provider", provider);
      synchronized (WidgetStore.LOCK) {
        if (!WidgetStore.prefs(context).edit().putString("instance:" + id, value.toString()).commit()) return;
      }
      context.sendBroadcast(new Intent(AppWidgetManager.ACTION_APPWIDGET_UPDATE)
        .setComponent(info.provider).putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, new int[]{id}));
    } catch (Exception ignored) { /* A malformed draft must never bind a widget. */ }
  }
}
