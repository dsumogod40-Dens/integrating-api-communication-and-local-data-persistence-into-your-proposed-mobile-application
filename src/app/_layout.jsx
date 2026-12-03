import { Stack } from 'expo-router';

import { AppProvider } from '@/components/agri-renta';

export default function RootLayout() {
  return (
    <AppProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#3E7A41' },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: 'bold' },
          animation: 'slide_from_right',
        }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="Home" options={{ headerShown: false }} />
        <Stack.Screen name="Explore" options={{ headerShown: false }} />
        <Stack.Screen name="Bookings" options={{ headerShown: false }} />
        <Stack.Screen name="Notifications" options={{ headerShown: false }} />
        <Stack.Screen
          name="EquipmentDetails"
          options={{ headerShown: false }}
        />
        <Stack.Screen name="Chat" options={{ title: 'Message Owner' }} />
        <Stack.Screen name="BookingForm" options={{ title: 'Book Equipment' }} />
        <Stack.Screen
          name="BookingDetails"
          options={{ title: 'Booking Details' }}
        />
        <Stack.Screen name="Messages" options={{ headerShown: false }} />
        <Stack.Screen name="Profile" options={{ headerShown: false }} />
        <Stack.Screen name="OwnerDashboard" options={{ headerShown: false }} />
        <Stack.Screen name="OwnerListings" options={{ headerShown: false }} />
        <Stack.Screen name="OwnerEquipment" options={{ headerShown: false }} />
        <Stack.Screen name="OwnerAvailability" options={{ headerShown: false }} />
        <Stack.Screen name="OwnerNotifications" options={{ headerShown: false }} />
        <Stack.Screen name="OwnerMessages" options={{ headerShown: false }} />
        <Stack.Screen name="OwnerConversation" options={{ headerShown: false }} />
        <Stack.Screen name="OwnerProfile" options={{ headerShown: false }} />
        <Stack.Screen name="OwnerCommission" options={{ headerShown: false }} />
      </Stack>
    </AppProvider>
  );
}
