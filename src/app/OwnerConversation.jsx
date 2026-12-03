import { useLocalSearchParams, useNavigation } from 'expo-router';

import { OwnerConversationScreen } from '@/components/owner-screens';

export default function OwnerConversationRoute() {
  const navigation = useNavigation();
  const params = useLocalSearchParams();
  return <OwnerConversationScreen navigation={navigation} route={{ params }} />;
}
