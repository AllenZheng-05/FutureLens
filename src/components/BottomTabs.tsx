import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '../theme';

export type Tab = 'Check' | 'My Lens' | 'Footprint';

type Props = {
  activeTab: Tab;
  onTabPress?: (tab: Tab) => void;
  availableTabs?: readonly Tab[];
};

type IconName = ComponentProps<typeof Ionicons>['name'];

const tabs: readonly Tab[] = ['Check', 'My Lens', 'Footprint'];

// Filled icon when active, outline when not, so the state never relies on color alone.
const tabIcons: Record<Tab, { active: IconName; inactive: IconName }> = {
  Check: { active: 'create', inactive: 'create-outline' },
  'My Lens': { active: 'eye', inactive: 'eye-outline' },
  Footprint: { active: 'footsteps', inactive: 'footsteps-outline' },
};

export function BottomTabs({ activeTab, onTabPress, availableTabs = ['Check'] }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 16) }]}
    >
      {tabs.map((tab) => {
        const selected = tab === activeTab;
        const disabled = !availableTabs.includes(tab);
        const color = selected ? theme.colors.primary : theme.colors.muted;

        return (
          <Pressable
            key={tab}
            accessibilityRole="tab"
            accessibilityLabel={tab}
            accessibilityHint={disabled ? 'Not available in this preview' : undefined}
            accessibilityState={{ selected, disabled }}
            disabled={disabled}
            onPress={() => onTabPress?.(tab)}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <View accessible={false} style={[styles.indicator, selected && styles.selectedIndicator]} />
            <Ionicons
              accessible={false}
              name={selected ? tabIcons[tab].active : tabIcons[tab].inactive}
              size={24}
              color={color}
            />
            <Text style={[styles.label, { color }, selected && styles.selectedLabel]}>{tab}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    minHeight: 84,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  tab: {
    flex: 1,
    minHeight: theme.minTouch,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: theme.space.xs,
  },
  // Short bar on top of the active tab.
  indicator: {
    width: 32,
    height: 3,
    marginBottom: 9,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: 'transparent',
  },
  selectedIndicator: { backgroundColor: theme.colors.primary },
  label: { ...theme.type.tab },
  selectedLabel: { fontWeight: '700' },
  pressed: { opacity: 0.7 },
});
