import { useNavigation } from 'expo-router';

import { MessagesScreen } from '@/components/agri-renta';

export default function MessagesRoute() {
  const navigation = useNavigation();
  return <MessagesScreen navigation={navigation} />;
}
