const { withMainApplication, withAndroidManifest, withDangerousMod } = require('expo/config-plugins');
const { cp, mkdir } = require('node:fs/promises');
const path = require('node:path');
module.exports = function withMossWidgets(config) {
  config = withMainApplication(config, mod => {
    const marker = 'PackageList(this).packages.apply {';
    if (!mod.modResults.contents.includes('add(me.jeraldpascual.moss.widgets.MossWidgetsPackage())')) {
      if (!mod.modResults.contents.includes(marker)) throw new Error('Moss widget package registration needs an updated Expo template.');
      mod.modResults.contents = mod.modResults.contents.replace(marker, marker + '\n          add(me.jeraldpascual.moss.widgets.MossWidgetsPackage())');
    }
    return mod;
  });
  config = withAndroidManifest(config, mod => {
    const app = mod.modResults.manifest.application[0];
    app.receiver = (app.receiver || []).filter(item => item.$['android:name'] !== 'me.jeraldpascual.moss.widgets.MossPinReceiver');
    app.receiver.push({ $: { 'android:name': 'me.jeraldpascual.moss.widgets.MossPinReceiver', 'android:exported': 'false' } });
    return mod;
  });
  return withDangerousMod(config, ['android', async mod => {
    const target = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/java/me/jeraldpascual/moss/widgets');
    await mkdir(target, { recursive: true });
    await cp(path.join(mod.modRequest.projectRoot, 'native/moss'), target, { recursive: true });
    return mod;
  }]);
};
