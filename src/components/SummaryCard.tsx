import { StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';

import { theme } from '../theme';
import { TextButton } from './TextButton';

type Props = {
  title: string;
  // Plain-language line under the title (G2).
  description?: string;
  // What this setting changes in the app (L8).
  effect?: string;
  onEdit: () => void;
  children: ReactNode;
};

// A section of the "Your Lens" review with an Edit link.
export function SummaryCard({ title, description, effect, onEdit, children }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          {description && <Text style={styles.description}>{description}</Text>}
          {effect && <Text style={styles.effect}>{effect}</Text>}
        </View>
        <TextButton label="Edit" accessibilityLabel={`Edit ${title}`} compact onPress={onEdit} />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: theme.space.md, padding: theme.space.lg, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.card, backgroundColor: theme.colors.surface },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.space.sm },
  titleBlock: { flex: 1 },
  title: { color: theme.colors.ink, ...theme.type.cardTitle },
  description: { color: theme.colors.secondaryText, ...theme.type.small },
  effect: { marginTop: 2, color: theme.colors.accentText, ...theme.type.small },
});
