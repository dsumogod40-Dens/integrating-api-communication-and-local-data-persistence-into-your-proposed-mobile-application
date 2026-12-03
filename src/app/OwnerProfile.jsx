import { useNavigation } from 'expo-router';

import { OwnerProfileScreen } from '@/components/owner-screens';

export default function OwnerProfileRoute() {
  const navigation = useNavigation();
  return <OwnerProfileScreen navigation={navigation} />;
}
