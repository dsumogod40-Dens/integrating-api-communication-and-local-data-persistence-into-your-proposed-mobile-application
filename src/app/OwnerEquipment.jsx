import { useLocalSearchParams, useNavigation } from 'expo-router';

import { OwnerEquipmentScreen } from '@/components/owner-screens';

export default function OwnerEquipmentRoute() {
  const navigation = useNavigation();
  const params = useLocalSearchParams();
  return <OwnerEquipmentScreen navigation={navigation} route={{ params }} />;
}
