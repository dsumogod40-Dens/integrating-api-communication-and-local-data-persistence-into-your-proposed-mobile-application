import { useNavigation } from 'expo-router';

import { OwnerListingsScreen } from '@/components/owner-screens';

export default function OwnerListingsRoute() {
  const navigation = useNavigation();
  return <OwnerListingsScreen navigation={navigation} />;
}
