package me.jeraldpascual.moss.widgets;

import android.content.Context;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import java.util.concurrent.TimeUnit;

final class MossRefreshScheduler {
  private static final String UNIQUE_PERIODIC = "moss.auto_refresh.periodic";
  private static final String UNIQUE_ACTIVE = "moss.auto_refresh.active";
  private static final long MIN_ACTIVE_DELAY_MS = 30_000L;
  private static final long MAX_ACTIVE_DELAY_MS = 15L * 60_000L;

  private MossRefreshScheduler() {}

  static void schedule(Context context, boolean hasWidgets, long activeDelayMs) {
    WorkManager workManager = WorkManager.getInstance(context);
    if (!hasWidgets) {
      workManager.cancelUniqueWork(UNIQUE_PERIODIC);
      workManager.cancelUniqueWork(UNIQUE_ACTIVE);
      return;
    }

    Constraints connected = new Constraints.Builder()
      .setRequiredNetworkType(NetworkType.CONNECTED)
      .build();

    PeriodicWorkRequest periodic = new PeriodicWorkRequest.Builder(
      MossRefreshWorker.class,
      15,
      TimeUnit.MINUTES
    ).setConstraints(connected).build();

    workManager.enqueueUniquePeriodicWork(
      UNIQUE_PERIODIC,
      ExistingPeriodicWorkPolicy.KEEP,
      periodic
    );

    if (activeDelayMs > 0L) {
      long delay = Math.max(MIN_ACTIVE_DELAY_MS, Math.min(MAX_ACTIVE_DELAY_MS, activeDelayMs));
      OneTimeWorkRequest active = new OneTimeWorkRequest.Builder(MossRefreshWorker.class)
        .setInitialDelay(delay, TimeUnit.MILLISECONDS)
        .setConstraints(connected)
        .build();
      workManager.enqueueUniqueWork(UNIQUE_ACTIVE, ExistingWorkPolicy.REPLACE, active);
    } else {
      workManager.cancelUniqueWork(UNIQUE_ACTIVE);
    }
  }
}
