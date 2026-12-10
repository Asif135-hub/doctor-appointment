import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fonts, useThemeColors } from '@/constants/theme';

export default function TabsLayout() {
  const colors = useThemeColors();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.teal,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.semiBold,
          fontSize: 12,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Doctors',
          tabBarAccessibilityLabel: 'Browse doctors',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'medkit' : 'medkit-outline'}
              size={size}
              color={focused ? colors.teal : colors.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="appointments"
        options={{
          title: 'Appointments',
          tabBarAccessibilityLabel: 'My saved appointments',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'calendar' : 'calendar-outline'}
              size={size}
              color={focused ? colors.teal : colors.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="doctor"
        options={{
          title: 'Doctor',
          tabBarAccessibilityLabel: 'Doctor portal account',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'person-circle' : 'person-circle-outline'}
              size={size}
              color={focused ? colors.teal : colors.muted}
            />
          ),
        }}
      />
    </Tabs>
  );
}
