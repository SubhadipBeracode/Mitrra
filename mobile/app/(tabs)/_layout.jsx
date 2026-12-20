// import { View } from 'react-native';
// import { Tabs } from 'expo-router';
// import { Home, ListMusic, Settings as SettingsIcon, Download } from 'lucide-react-native';
// import { useAppTheme } from '../../theme/useAppTheme';
// import MiniPlayerBar from '../../components/MiniPlayerBar';

// export default function TabsLayout() {
//   const { colors } = useAppTheme();

//   return (
//     <View style={{ flex: 1 }}>
//       <Tabs
//         screenOptions={{
//           headerShown: false,
//           tabBarStyle: {
//             backgroundColor: colors.surface,
//             borderTopColor: colors.border,
//             height: 70,
//             paddingBottom: 10,
//             paddingTop: 10,
//           },
//           tabBarItemStyle: {
//             justifyContent: 'center',
//             alignItems: 'center',
//           },
//           tabBarActiveTintColor: colors.primary,
//           tabBarInactiveTintColor: colors.textMuted,
//         }}
//       >
//         <Tabs.Screen
//           name="index"
//           options={{
//             title: 'Home',
//             tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
//           }}
//         />
//         <Tabs.Screen
//           name="sources"
//           options={{
//             title: 'Sources',
//             tabBarIcon: ({ color, size }) => <ListMusic color={color} size={size} />,
//           }}
//         />
//         <Tabs.Screen
//           name="downloads"
//           options={{
//             title: 'Downloads',
//             tabBarIcon: ({ color, size }) => <Download color={color} size={size} />,
//           }}
//         />
//         <Tabs.Screen
//           name="settings"
//           options={{
//             title: 'Settings',
//             tabBarIcon: ({ color, size }) => <SettingsIcon color={color} size={size} />,
//           }}
//         />

//       </Tabs>
//       <MiniPlayerBar />
//     </View>
//   );
// }

import { memo, useCallback, useEffect, useRef } from 'react';
import { Animated, Pressable, Text, View, Platform, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { Home, ListMusic, Settings as SettingsIcon, Download } from 'lucide-react-native';
import { useAppTheme } from '../../theme/useAppTheme';
import MiniPlayerBar from '../../components/MiniPlayerBar';

const TAB_ITEMS = [
  { name: 'index', label: 'Home', Icon: Home },
  { name: 'sources', label: 'Sources', Icon: ListMusic },
  { name: 'downloads', label: 'Downloads', Icon: Download },
  { name: 'settings', label: 'Settings', Icon: SettingsIcon },
];

const withAlpha = (color, alpha) =>
  /^#[0-9a-f]{6}$/i.test(color)
    ? color + Math.round(alpha * 255).toString(16).padStart(2, '0')
    : color;

// iPhone Liquid Glass-style bottom bar: frosted blur + translucent tint,
// floating pill with spring press on the active tab.
// Navigation behaviour (incl. history back) unchanged.
const KitTabBarItem = memo(function KitTabBarItem({ isFocused, label, accessibilityLabel, onPress, colors, children }) {
  const scale = useRef(new Animated.Value(isFocused ? 1.08 : 1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: isFocused ? 1.08 : 1,
      friction: 5,
      tension: 180,
      useNativeDriver: true,
    }).start();
  }, [isFocused, scale]);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={accessibilityLabel || label}
      style={styles.tabItem}
    >
      <Animated.View
        style={[
          styles.tabPill,
          isFocused && { backgroundColor: withAlpha(colors.primary, 0.16) },
          { transform: [{ scale }] },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
});

function KitTabBar({ state, descriptors, navigation, colors, isDark, bottomOffset, tabBarHeight }) {
  return (
    <View
      style={[
        styles.floatingTabBar,
        {
          borderColor: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)',
          bottom: bottomOffset,
          height: tabBarHeight,
        },
      ]}
    >
      <View style={styles.glassClip}>
        <BlurView
          intensity={isDark ? 60 : 75}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: withAlpha(colors.surface, isDark ? 0.45 : 0.55) },
          ]}
        />
        <View style={styles.tabRow}>
        {state.routes.map((route, index) => {
          const config = TAB_ITEMS.find((t) => t.name === route.name) || TAB_ITEMS[index];
          const isFocused = state.index === index;
          const options = descriptors[route.key]?.options;
          const color = isFocused ? colors.primary : colors.textMuted;

          if (!config) return null;
          const { Icon } = config;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <KitTabBarItem
              key={route.key}
              isFocused={isFocused}
              label={config.label}
              accessibilityLabel={options?.tabBarAccessibilityLabel}
              onPress={onPress}
              colors={colors}
            >
              <Icon color={color} size={isFocused ? 23 : 21} strokeWidth={isFocused ? 2.5 : 1.8} />
              <Text style={[styles.tabLabel, { color }]} numberOfLines={1}>
                {config.label}
              </Text>
            </KitTabBarItem>
          );
        })}
      </View>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { colors, mode } = useAppTheme();
  const isDark = mode === 'dark';
  const insets = useSafeAreaInsets();

  // Dynamic bottom offset so it sits nicely above the iOS home indicator or Android nav bar
  const bottomOffset = Math.max(insets.bottom, 16);
  const tabBarHeight = 70;

  // Stable renderer identity so tab switches don't remount the whole bar
  // (that remount was part of the navigation lag).
  const renderTabBar = useCallback(
    (props) => (
      <KitTabBar
        {...props}
        colors={colors}
        isDark={isDark}
        bottomOffset={bottomOffset}
        tabBarHeight={tabBarHeight}
      />
    ),
    [colors, isDark, bottomOffset, tabBarHeight]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Tabs
        // Hardware back walks back through previously visited tabs (step by step)
        // instead of jumping straight to the first tab (Home).
        backBehavior="history"
        tabBar={renderTabBar}
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: true,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
            marginTop: 0,
          },
          tabBarItemStyle: {
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 6,
          },
          tabBarStyle: [
            styles.floatingTabBar,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              bottom: bottomOffset,
              height: tabBarHeight,

            },
          ],
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size, focused }) => (
              <Home
                color={color}
                size={focused ? 23 : 21}
                strokeWidth={focused ? 2.5 : 1.8}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="sources"
          options={{
            title: 'Sources',
            tabBarIcon: ({ color, size, focused }) => (
              <ListMusic
                color={color}
                size={focused ? 23 : 21}
                strokeWidth={focused ? 2.5 : 1.8}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="downloads"
          options={{
            title: 'Downloads',
            tabBarIcon: ({ color, size, focused }) => (
              <Download
                color={color}
                size={focused ? 23 : 21}
                strokeWidth={focused ? 2.5 : 1.8}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color, size, focused }) => (
              <SettingsIcon
                color={color}
                size={focused ? 23 : 21}
                strokeWidth={focused ? 2.5 : 1.8}
              />
            ),
          }}
        />
      </Tabs>

      {/* Positioned cleanly above the floating tab bar */}
      <View
        pointerEvents="box-none"
        style={[
          styles.miniPlayerWrapper,
          { bottom: bottomOffset + tabBarHeight + 10 },
        ]}
      >
        <MiniPlayerBar />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPill: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    minWidth: 64,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  glassClip: {
    flex: 1,
    borderRadius: 35,
    overflow: 'hidden',
  },
  floatingTabBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    borderRadius: 35,
    borderTopWidth: 1, // Keep border all around for crisp edges on dark/light themes
    borderWidth: 1,
    paddingBottom: 0, // Override default React Navigation safe-area padding inside the bar
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.14,
        shadowRadius: 16,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  miniPlayerWrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
});