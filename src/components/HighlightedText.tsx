import { StyleSheet, Text } from 'react-native';
import type { StyleProp, TextStyle } from 'react-native';

import { theme } from '../theme';

type Props = {
  text: string;
  // Words to highlight; longest first so overlapping terms stay whole.
  terms: readonly string[];
  style?: StyleProp<TextStyle>;
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Renders a draft with the flagged words marked. Read aloud as one sentence.
export function HighlightedText({ text, terms, style }: Props) {
  const active = terms.filter(term => term.length > 0);
  if (active.length === 0) return <Text style={style}>{text}</Text>;

  const sorted = [...active].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${sorted.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);
  const lowered = new Set(sorted.map(term => term.toLowerCase()));

  return (
    <Text style={style}>
      {parts.map((part, index) => (
        lowered.has(part.toLowerCase())
          ? <Text key={index} style={styles.highlight}>{part}</Text>
          : part
      ))}
    </Text>
  );
}

const styles = StyleSheet.create({
  highlight: {
    color: theme.colors.highText,
    backgroundColor: theme.colors.highFill,
    fontWeight: '600',
  },
});
