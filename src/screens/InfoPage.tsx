import { Alert, Linking, Text, View } from 'react-native';
import { ChubbyIcon } from '../components/ChubbyIcon';
import { Button, s } from './ui';
import packageInfo from '../../package.json';

export type InfoRoute = 'guide' | 'about' | 'privacy' | 'terms';
export function InfoPage({ page, navigate, add }: { page: InfoRoute; navigate: (page: InfoRoute) => void; add: () => void }) {
  if (page === 'guide') return <>
    <Text accessibilityRole="header" style={s.heading}>A widget in a few steps</Text>
    <Text style={s.body}>Moss brings a small view of a service to the home screen.</Text>
    {[
      ['Choose a service', 'Add opens the service picker. Vercel is the first integration.'],
      ['Connect once', 'Enter an authorized Vercel access token. No separate Moss login is required.'],
      ['Pick the view', 'Select a team scope, All projects or one project, and a size.'],
      ['Place the widget', 'Android confirms home-screen placement. Confirm Android placement, then resize through the launcher. Add from the launcher picker is also supported.'],
    ].map(([title, body]) => <View key={title} style={s.divider}><Text style={s.title}>{title}</Text><Text style={s.body}>{body}</Text></View>)}
    <Button label="Choose a service" onPress={add} />
  </>;
  if (page === 'about') return <>
    <ChubbyIcon name="leaf" size={80} />
    <Text accessibilityRole="header" style={s.heading}>About Moss</Text>
    <Text style={s.body}>Independent Android home-screen widgets for the tools and projects in daily use.</Text>
    <Text style={s.body}>Version {packageInfo.version}</Text><Text style={s.note}>Personal development build</Text>
    <Button quiet label="Guide" onPress={() => navigate('guide')} />
    <Button quiet label="Privacy" onPress={() => navigate('privacy')} />
    <Button quiet label="Terms" onPress={() => navigate('terms')} />
    <Text style={s.note}>Fonts: Nunito, SIL Open Font License. Third-party dependency notices and a public support contact remain part of release preparation.</Text>
  </>;
  if (page === 'privacy') return <>
    <Text accessibilityRole="header" style={s.heading}>Privacy</Text>
    <Text style={s.note}>Draft for the Vercel release. Native data-handling and retention details require final device validation.</Text>
    <Text style={s.title}>On this device</Text><Text style={s.body}>Moss stores the Vercel token, connection ID, and selected team in platform-backed secure storage. Account and deployment data is fetched directly from Vercel. Widget settings and the last successful deployment data stay in private local storage. Android backup is disabled.</Text>
    <Text style={s.title}>External services</Text><Text style={s.body}>Vercel receives authenticated requests and normal network information. Opening its dashboard or documentation uses the browser and Vercel website.</Text>
    <Text style={s.title}>Disconnect</Text><Text style={s.body}>Disconnect removes the local credential and clears fetched account data. It does not revoke the token with Vercel. Android backup is disabled; reinstalling requires connecting again.</Text>
    <Button quiet label="Vercel token settings help" onPress={() => { void Linking.openURL('https://vercel.com/docs/accounts/access-tokens').catch(() => Alert.alert('Browser unavailable', 'Open Vercel token settings in a browser to manage access.')); }} />
    <Text style={s.note}>Removing saved widget settings affects one instance. Disconnect clears the connection cache; remaining launcher tiles ask for setup. Public contact details, dependency notices, and final policy text must be checked before distribution.</Text>
  </>;
  return <>
    <Text accessibilityRole="header" style={s.heading}>Terms</Text><Text style={s.note}>Draft review copy for a personal development build.</Text>
    <Text style={s.title}>Authorized access</Text><Text style={s.body}>Connections require authorization for the selected account and resources. Provider permissions, terms, and rate limits continue to apply.</Text>
    <Text style={s.title}>Availability</Text><Text style={s.body}>Information can be delayed or unavailable. Deployment state is not a guarantee that production serves all traffic. The provider dashboard remains the place to inspect details.</Text>
    <Text style={s.title}>Development</Text><Text style={s.body}>Moss is unfinished. Android schedules background updates approximately every 30 minutes and may delay them. Manual refresh respects retry limits. Cached data may be stale. Final release terms and licensing remain to be reviewed.</Text>
  </>;
}
