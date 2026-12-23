import { Alert, Linking, Text, View } from 'react-native';
import { ChubbyIcon } from '../components/ChubbyIcon';
import { Button, s } from './ui';
import { Licenses } from './Licenses';
import packageInfo from '../../package.json';

export type InfoRoute = 'guide' | 'about' | 'privacy' | 'terms' | 'licenses';
const tokenSettings = 'https://vercel.com/account/settings/tokens';
function open(url: string) { void Linking.openURL(url).catch(() => Alert.alert('Browser unavailable', 'Open this page from a browser and try again.')); }
const support = <Button quiet label="Support and project owner" onPress={() => open('https://jeraldpascual.me')} />;
export function InfoPage({ page, navigate, add }: { page: InfoRoute; navigate: (page: InfoRoute) => void; add: () => void }) {
  if (page === 'licenses') return <Licenses />;
  if (page === 'guide') return <>
    <Text accessibilityRole="header" style={s.heading}>Setup guide</Text>
    <Text style={s.body}>Set up independent home-screen widgets for each developer service and project you want to monitor.</Text>
    <View style={s.section}><Text style={s.title}>Create a read-only access token</Text><Text style={s.body}>Open your service account settings and create a personal access token named Moss. Grant only the read permissions required for the resources you want to monitor, pick an expiration, and copy the token while it is visible.</Text><Button label="Open Vercel token settings" onPress={() => open(tokenSettings)} /><Text style={s.note}>Tokens are shown once. Keep them private. A token scoped to one project limits widgets to that project; a broader scope supports an all-projects view.</Text></View>
    <View style={s.section}><Text style={s.title}>Connect in Moss</Text><Text style={s.body}>Choose Add, tap a service icon, paste the token, and connect. Moss stores credentials in Android-backed secure storage on your device with no Moss account or backend.</Text></View>
    <View style={s.section}><Text style={s.title}>Choose the first view</Text><Text style={s.body}>Pick an account, team, or project scope and choose Small, Medium, or Large. Small focuses on the latest status and recent timeline; Medium and Large expand the history view.</Text></View>
    <View style={s.section}><Text style={s.title}>Place the widget</Text><Text style={s.body}>Select Add widget, then Open Android placement. Confirm in the launcher&apos;s prompt. Cancelling leaves no new configured widget. Resize by holding the tile on the home screen.</Text></View>
    <View style={s.section}><Text style={s.title}>Add another widget</Text><Text style={s.body}>Open Add again, choose a service, pick another project or scope, and confirm placement. Each widget keeps its own settings; editing one does not change the others.</Text></View>
    <View style={s.section}><Text style={s.title}>Manage and refresh</Text><Text style={s.body}>Swipe the wallet cards or use Previous and Next, then Configure or Manage widget. Deployment history in setup can be expanded. Home-screen and wallet refresh are limited to once a minute and wait longer after failures or rate limits. Setup requests can be retried directly. Android may delay the nominal 30-minute background update.</Text></View>
    <View style={s.section}><Text style={s.title}>Use Android&apos;s widget picker</Text><Text style={s.body}>Hold the home screen, open Widgets, find Moss, and choose Vercel small, medium, or large. Complete Moss setup and return to the launcher. Saved settings can be removed in Moss; the physical tile is removed through the launcher.</Text></View>
    <Button label="Choose a service" onPress={add} />
  </>;
  if (page === 'about') return <>
    <ChubbyIcon name="leaf" size={80} /><Text accessibilityRole="header" style={s.heading}>About Moss</Text>
    <Text style={s.body}>Independent Android home-screen widgets for the tools and projects in daily use.</Text>
    <Text style={s.body}>Version {packageInfo.version}</Text><Text style={s.note}>Local-only Android widgets for monitoring developer services.</Text>
    <Button quiet label="Setup guide" onPress={() => navigate('guide')} /><Button quiet label="Privacy" onPress={() => navigate('privacy')} /><Button quiet label="Terms" onPress={() => navigate('terms')} /><Button quiet label="Open-source notices" onPress={() => navigate('licenses')} />{support}
  </>;
  if (page === 'privacy') return <>
    <Text accessibilityRole="header" style={s.heading}>Privacy</Text><Text style={s.note}>Personal Vercel preview. Updated 22 December 2026.</Text>
    <Text style={s.title}>Local storage</Text><Text style={s.body}>Moss has no backend, Moss account, or cloud sync. The Vercel token, connection ID, and selected team use platform-backed secure storage. Private app storage holds widget scopes and cached project names, deployment states, commit messages, dashboard links, update times, and retry information. Android backup is disabled.</Text>
    <Text style={s.title}>Requests and visibility</Text><Text style={s.body}>Moss sends authenticated requests directly to Vercel. Vercel receives the token and normal network information such as the device&apos;s IP address. Tokens are excluded from widget settings and displayed data. Widget content is visible on the home screen. No Moss analytics or crash-reporting service is configured.</Text>
    <Text style={s.title}>Retention and removal</Text><Text style={s.body}>Caches are shared only within the same authorized connection and resource scope. Removing one widget removes its saved settings; shared cached data may remain while the connection is active. Disconnect removes local credentials and that connection&apos;s cache. Widget references remain so each tile can be explicitly configured again. Clearing app data or uninstalling removes Moss&apos;s local data; reinstalling requires connection again.</Text>
    <Text style={s.title}>External services</Text><Text style={s.body}>Disconnect does not revoke a Vercel token. Revoke it in Vercel account settings when access is no longer needed. Opening dashboard, support, or policy links uses the browser and those websites&apos; own data practices.</Text>
    <Button quiet label="Vercel token settings" onPress={() => open(tokenSettings)} /><Button quiet label="Vercel privacy notice" onPress={() => open('https://vercel.com/legal/privacy-notice')} />{support}
  </>;
  return <>
    <Text accessibilityRole="header" style={s.heading}>Terms</Text><Text style={s.note}>Personal Vercel preview. Updated 22 December 2026.</Text>
    <Text style={s.title}>Authorized use</Text><Text style={s.body}>Use Moss only with accounts and resources for which access is authorized. Vercel permissions, service terms, and rate limits continue to apply. Moss is an independent app and is not affiliated with or endorsed by Vercel.</Text>
    <Text style={s.title}>Data and availability</Text><Text style={s.body}>Moss is provided as a personal preview without a guarantee of availability or accuracy. Cached information may be delayed, stale, or unavailable. A Ready deployment does not guarantee that all production traffic is served. Confirm important deployment details in the provider dashboard.</Text>
    <Text style={s.title}>Updates and access</Text><Text style={s.body}>Android controls widget placement and background scheduling. Updates are not real-time. Home-screen and wallet refresh follow local retry delays. Setup requests can be retried directly. Provider rate limits continue to apply. Tokens may expire or be revoked, and provider changes may interrupt access.</Text>
    <Text style={s.title}>Third-party software</Text><Text style={s.body}>Bundled open-source components retain their own licenses. Service names and marks identify the integrations. Public release remains subject to device testing and owner approval.</Text>
    <Button quiet label="Open-source notices" onPress={() => navigate('licenses')} /><Button quiet label="Vercel terms" onPress={() => open('https://vercel.com/legal/terms')} />{support}
  </>;
}
