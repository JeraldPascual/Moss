import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import notices from '../legal/notices.json';
import { Button, s } from './ui';
export function Licenses() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const matching = notices.filter(item => `${item.name} ${item.license}`.toLowerCase().includes(search.toLowerCase()));
  return <>
    <Text accessibilityRole="header" style={s.heading}>Open-source notices</Text>
    <Text style={s.body}>Moss includes Nunito under the SIL Open Font License and open-source packages under their respective licenses.</Text>
    <Text style={s.note}>This index covers the installed JavaScript dependency graph, including its tooling. Native dependency attribution is also retained where supplied in Android packages; final distribution review remains part of release acceptance.</Text>
    <TextInput accessibilityLabel="Find a package or license" placeholder="Find a package or license" value={search} onChangeText={value => { setSearch(value); setSelected(null); }} style={s.input} />
    <Text accessibilityLiveRegion="polite" style={s.note}>{matching.length} packages. Showing up to 25 matches.</Text>
    {matching.slice(0, 25).map(item => {
      const key = `${item.name}@${item.version}`;
      return <View key={key} style={s.divider}>
        <Button quiet expanded={selected === key} label={`${item.name}\n${item.version} ${item.license}`} onPress={() => setSelected(selected === key ? null : key)} />
        {selected === key && (item.notices.length ? item.notices.map(notice => <View key={notice.file} style={s.section}><Text style={s.title}>{notice.file}</Text><Text selectable style={s.body}>{notice.text}</Text></View>) : <Text style={s.body}>The installed package declares {item.license} and supplies no separate license file. Its source distribution remains the reference.</Text>)}
      </View>;
    })}
  </>;
}
