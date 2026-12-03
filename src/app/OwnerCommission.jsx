import { useNavigation } from 'expo-router';

import { OwnerCommissionScreen } from '@/components/owner-screens';

export default function OwnerCommissionRoute() {
  const navigation = useNavigation();
  return <OwnerCommissionScreen navigation={navigation} />;
}
