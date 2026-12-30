package me.jeraldpascual.moss.widgets;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import com.reactnativeandroidwidget.RNWidgetJsCommunication;

public final class MossRefreshWorker extends Worker {
  private static final String[] PROVIDERS = {
    "VercelSmall",
    "VercelMedium",
    "VercelLarge",
    "GitHubSmall",
    "GitHubMedium",
    "GitHubLarge",
  };

  public MossRefreshWorker(@NonNull Context context, @NonNull WorkerParameters params) {
    super(context, params);
  }

  @NonNull
  @Override
  public Result doWork() {
    Context context = getApplicationContext();
    AppWidgetManager manager = AppWidgetManager.getInstance(context);
    boolean hasWidgets = false;
    for (String name : PROVIDERS) {
      ComponentName component = new ComponentName(context, context.getPackageName() + ".widget." + name);
      int[] ids = manager.getAppWidgetIds(component);
      if (ids != null && ids.length > 0) {
        hasWidgets = true;
        RNWidgetJsCommunication.requestWidgetUpdate(context, name);
      }
    }
    if (!hasWidgets) {
      MossRefreshScheduler.schedule(context, false, 0L);
    }
    return Result.success();
  }
}
