import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../theme';

type Props = {
  // Small muted label before the chip, e.g. "Platform" or "Audience".
  label: string;
  value: string;
};

// Label + filled chip for facts about a post (platform, audience, topic).
// Shared by the reading page (C8) and Ready to share (C17) so the audience
// looks the same everywhere it appears. Matches the chip style on
// dp6-check-composer's reading page (metaItem / metaChip).
export function InfoChip({ label, value }: Props) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.item}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.chip}>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
  label: { color: theme.colors.muted, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  chip: {
    minHeight: 28,
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.colors.chipFill,
  },
  value: { color: theme.colors.primary, fontSize: 13, fontWeight: '600', lineHeight: 18 },
});
