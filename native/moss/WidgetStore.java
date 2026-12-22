package me.jeraldpascual.moss.widgets;

import android.content.Context;
import android.content.SharedPreferences;

final class WidgetStore {
  static final Object LOCK = new Object();
  static SharedPreferences prefs(Context context) {
    return context.getSharedPreferences("moss_widgets", Context.MODE_PRIVATE);
  }
}
