import { copyFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'bun';
import packageInfo from '../package.json';
import appConfig from '../app.config';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const jdkDirectory = process.env.JAVA_HOME;
if (jdkDirectory && !existsSync(join(jdkDirectory, 'bin', process.platform === 'win32' ? 'jlink.exe' : 'jlink'))) {
  throw new Error('JAVA_HOME must point to a full JDK that includes jlink.');
}

function run(command: string[], cwd = projectRoot) {
  const result = spawnSync(command, { cwd, stdin: 'inherit', stdout: 'inherit', stderr: 'inherit' });
  if (result.exitCode !== 0) process.exit(result.exitCode);
}

run(['bun', 'run', 'notices']);
run(['bun', 'run', 'prebuild']);

const licenseDirectory = join(projectRoot, 'android/app/src/main/assets/licenses');
await mkdir(licenseDirectory, { recursive: true });
await copyFile(
  join(projectRoot, 'node_modules/@expo-google-fonts/nunito/LICENSE_FONT'),
  join(licenseDirectory, 'Nunito-OFL.txt'),
);

const gradleArgs = [
  ':app:assembleRelease',
  '-PreactNativeArchitectures=arm64-v8a',
  '-Pandroid.enableMinifyInReleaseBuilds=false',
  '--max-workers=1',
  '-Dorg.gradle.jvmargs=-Xmx1024m -XX:MaxMetaspaceSize=512m -XX:+UseSerialGC',
  '-Pkotlin.compiler.execution.strategy=in-process',
  '--no-daemon',
  '--console=plain',
];
if (process.platform === 'win32') {
  gradleArgs.push('--init-script', join(projectRoot, 'scripts/short-native-paths.gradle'));
}
const androidDirectory = join(projectRoot, 'android');
run(
  process.platform === 'win32'
    ? ['cmd.exe', '/d', '/c', 'gradlew.bat', ...gradleArgs]
    : ['./gradlew', ...gradleArgs],
  androidDirectory,
);

const outputDirectory = join(projectRoot, '.scratch/builds');
await mkdir(outputDirectory, { recursive: true });
const outputFile = join(outputDirectory, `moss-${packageInfo.version}-preview-${appConfig.android.versionCode}.apk`);
await copyFile(join(androidDirectory, 'app/build/outputs/apk/release/app-release.apk'), outputFile);
console.info(`APK: ${outputFile}`);
