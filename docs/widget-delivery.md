# Widget delivery architecture

03 is stacked on unmerged 02 at `ba4caa6`; 04 and 05 will stack on the preceding issue branch. Separate signed commits retain each reviewable unit. Build preparation belongs to 07, not a v1 release.

Two shapes considered: infer placement by comparing launcher IDs after a pin request, or use Android's success callback carrying the exact draft. Use the callback: cancellation produces no settings, and simultaneous picker requests cannot consume another widget's draft.

A small owned Android bridge stores non-secret, per-ID settings in private SharedPreferences and binds app pin drafts only in the success receiver. Picker configuration uses the widget library's registered configuration activity and explicit ok/cancel results. SecureStore remains the sole credential owner. No token crosses the pin callback or instance settings.

Instances reference immutable connection IDs and frozen team/project/production scopes. Cache keys include every authorization/filter field. Cache writes are rejected after native connection revocation, including late network responses. A shared fetch service owns in-flight deduplication, persisted retry deadlines, and last-good data. Android's provider update period is 30 minutes and opportunistic, with manual refresh throttled. No exact-time guarantee or new scheduler dependency.

One Vercel renderer serves native previews and launcher output. Available dimensions and font scale select focused small or useful medium content. Android owns physical resize/removal; deleting saved settings displays configuration on the remaining launcher tile. A removed instance cannot be recreated by an old refresh.

Sources: [Android updates](https://developer.android.com/develop/ui/views/appwidgets/advanced), [configuration API](https://saleksovski.github.io/react-native-android-widget/docs/tutorial/make-widget-configurable). Native storage/receiver, provider scheduling, and launcher behavior require APK/device checks.

Implementation followed the sketch. Standards/spec review corrections retained tile identity after saved-settings removal, project-filter parity in previews, timestamps during failures, and 48 dp action targets. Both review axes confirmed their findings resolved. No new product scope or credential storage owner was introduced.
