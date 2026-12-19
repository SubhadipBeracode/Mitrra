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

import { View, Platform, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, ListMusic, Settings as SettingsIcon, Download } from 'lucide-react-native';
import { useAppTheme } from '../../theme/useAppTheme';
import MiniPlayerBar from '../../components/MiniPlayerBar';

export default function TabsLayout() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();

  // Dynamic bottom offset so it sits nicely above the iOS home indicator or Android nav bar
  const bottomOffset = Math.max(insets.bottom, 16);
  const tabBarHeight = 70;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Tabs
        // Hardware back walks back through previously visited tabs (step by step)
        // instead of jumping straight to the first tab (Home).
        backBehavior="history"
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
  floatingTabBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    borderRadius: 42,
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