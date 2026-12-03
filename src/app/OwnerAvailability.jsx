import { useLocalSearchParams, useNavigation } from 'expo-router';

import { OwnerAvailabilityScreen } from '@/components/owner-screens';

export default function OwnerAvailabilityRoute() {
  const navigation = useNavigation();
  const params = useLocalSearchParams();
  return <OwnerAvailabilityScreen navigation={navigation} route={{ params }} />;
}
