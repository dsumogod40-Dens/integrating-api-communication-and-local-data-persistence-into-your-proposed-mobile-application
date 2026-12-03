import { useNavigation } from 'expo-router';

import { OwnerMessagesScreen } from '@/components/owner-screens';

export default function OwnerMessagesRoute() {
  const navigation = useNavigation();
  return <OwnerMessagesScreen navigation={navigation} />;
}
