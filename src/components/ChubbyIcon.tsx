import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../theme';

type IconName = 'leaf' | 'plus' | 'shield' | 'vercel' | 'github' | 'copilot' | 'reddit' | 'menu' | 'book' | 'info' | 'document';

export function ChubbyIcon({ name, size = 32, color = colors.forest, muted = false }: {
  name: IconName;
  size?: number;
  color?: string;
  muted?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" accessible={false}>
      {name === 'leaf' && <>
        <Path d="M27 4C12 2 4 9 6 19c1 7 9 9 15 4 6-5 6-12 6-19Z" fill={muted ? colors.outline : colors.leaf} />
        <Path d="M27 4c-2 8-6 14-14 17 7 4 15-2 14-17Z" fill={muted ? colors.muted : '#409B57'} />
        <Path d="M5 28 21 12" stroke={color} strokeWidth="4" strokeLinecap="round" />
      </>}
      {name === 'plus' && <Path d="M16 7v18M7 16h18" stroke={color} strokeWidth="5" strokeLinecap="round" />}
      {name === 'menu' && <><Circle cx="16" cy="7" r="2.5" fill={color} /><Circle cx="16" cy="16" r="2.5" fill={color} /><Circle cx="16" cy="25" r="2.5" fill={color} /></>}
      {name === 'book' && <>
        <Path d="M16 8C12 5 7 5 3 7v19c5-2 9-2 13 1 4-3 8-3 13-1V7c-4-2-9-2-13 1Z" fill={color} />
        <Path d="M16 8v19" stroke={colors.lime} strokeWidth="3.5" strokeLinecap="round" />
      </>}
      {name === 'info' && <>
        <Circle cx="16" cy="16" r="13" fill={color} />
        <Path d="M16 14v8" stroke={colors.paper} strokeWidth="3.5" strokeLinecap="round" />
        <Circle cx="16" cy="9.5" r="2" fill={colors.paper} />
      </>}
      {name === 'document' && <>
        <Path d="M7 3h12l7 7v19H7Z" fill={color} />
        <Path d="M19 3v7h7M12 16h9M12 21h9M12 26h6" stroke={colors.paper} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>}
      {name === 'shield' && <>
        <Path d="M16 3 27 7v9c0 7-7 11-11 13C12 27 5 23 5 16V7Z" fill={color} />
        <Path d="m11 16 4 4 7-8" stroke={colors.lime} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>}
      {name === 'vercel' && <Path d="m16 5 13 22H3Z" fill={color} stroke={color} strokeWidth="2" strokeLinejoin="round" />}
      {name === 'github' && <>
        <Path d="M7 12 6 5l8 4h4l8-4-1 7c3 3 3 9-1 12-4 3-12 3-16 0-4-3-4-9-1-12Z" fill={color} />
        <Rect x="9" y="15" width="14" height="8" rx="4" fill={colors.paper} />
        <Path d="M12 18v2m8-2v2M12 26v3m8-3v3" stroke={color} strokeWidth="3" strokeLinecap="round" />
      </>}
      {name === 'copilot' && <>
        <Rect x="3" y="9" width="26" height="19" rx="8" fill={color} />
        <Path d="M16 5v4" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <Rect x="6" y="12" width="9" height="8" rx="3" fill="#B9E5F0" />
        <Rect x="17" y="12" width="9" height="8" rx="3" fill="#B9E5F0" />
        <Path d="M13 24h6" stroke="#B9E5F0" strokeWidth="2.5" strokeLinecap="round" />
      </>}
      {name === 'reddit' && <>
        <Path d="m18 12 3-7 6 2" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Circle cx="27" cy="7" r="3" fill={color} />
        <Circle cx="5" cy="17" r="4" fill={color} />
        <Circle cx="27" cy="17" r="4" fill={color} />
        <Path d="M3 21c0-7 6-11 13-11s13 4 13 11c0 5-6 8-13 8S3 26 3 21Z" fill={color} />
        <Circle cx="11" cy="19" r="2" fill="#FFD9BC" />
        <Circle cx="21" cy="19" r="2" fill="#FFD9BC" />
        <Path d="M11 24q5 3 10 0" stroke="#FFD9BC" strokeWidth="2" strokeLinecap="round" fill="none" />
      </>}
    </Svg>
  );
}
