import { useNavigation } from 'expo-router';

import { OwnerNotificationsScreen } from '@/components/owner-screens';

export default function OwnerNotificationsRoute() {
  const navigation = useNavigation();
  return <OwnerNotificationsScreen navigation={navigation} />;
}
