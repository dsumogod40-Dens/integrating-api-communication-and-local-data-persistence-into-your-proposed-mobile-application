import { useNavigation } from 'expo-router';

import { ProfileScreen } from '@/components/agri-renta';

export default function ProfileRoute() {
  const navigation = useNavigation();
  return <ProfileScreen navigation={navigation} />;
}
