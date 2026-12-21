import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { colors } from '../theme';

export function SampleWidget({ width, height, fontScale }: {
  width: number;
  height: number;
  fontScale: number;
}) {
  const compact = width / fontScale < 150 || height / fontScale < 150;
  return (
    <FlexWidget
      accessibilityLabel="Moss sample widget. Example deployment, Ready. This is not live data."
      clickAction="OPEN_APP"
      style={{
        width: 'match_parent',
        height: 'match_parent',
        backgroundColor: colors.forest,
        borderRadius: 24,
        padding: compact ? 8 : 16,
        justifyContent: 'space-between',
      }}
    >
      <TextWidget
        text={compact ? 'Sample' : 'Moss sample'}
        maxLines={1}
        truncate="END"
        style={{ color: colors.onForestMuted, fontSize: 12 }}
      />
      <FlexWidget>
        <TextWidget
          text="Ready"
          maxLines={1}
          truncate="END"
          style={{ color: colors.lime, fontSize: compact ? 18 : 26, fontWeight: 'bold' }}
        />
        {!compact && <TextWidget
          text="Example deployment"
          maxLines={2}
          truncate="END"
          style={{ color: colors.onForest, fontSize: 13, marginTop: 4 }}
        />}
      </FlexWidget>
      {!compact && <TextWidget
        text="Example data"
        maxLines={1}
        truncate="END"
        style={{ color: colors.onForestMuted, fontSize: 11 }}
      />}
    </FlexWidget>
  );
}
