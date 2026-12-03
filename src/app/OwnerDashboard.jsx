import { useNavigation } from 'expo-router';

import { OwnerDashboardScreen } from '@/components/owner-screens';

export default function OwnerDashboardRoute() {
  const navigation = useNavigation();
  return <OwnerDashboardScreen navigation={navigation} />;
}
