import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useAgriRenta } from './agri-renta';
import { styles } from './agri-renta.styles';

const OWNER_TABS = [
  { route: 'OwnerDashboard', label: 'Dashboard', icon: 'home-outline' },
  { route: 'OwnerListings', label: 'Listings', icon: 'list-outline' },
  { route: 'OwnerEquipment', label: 'Add', icon: 'add-circle-outline' },
  { route: 'OwnerNotifications', label: 'Alerts', icon: 'notifications-outline' },
  { route: 'OwnerMessages', label: 'Messages', icon: 'chatbubble-ellipses-outline' },
  { route: 'OwnerProfile', label: 'Profile', icon: 'person-circle-outline' },
];

const OWNER_CATEGORIES = [
  'Tractors',
  'Harvesters',
  'Tillers',
  'Harvesting tools',
  'Post-harvest',
  'Hand tools',
  'Powered tools',
  'Livestock',
  'Aquaculture',
  'Safety gear',
  'Transport',
  'Others',
];

function OwnerTabBar({ navigation, active }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[ownerStyles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {OWNER_TABS.map((tab) => {
        const selected = tab.route === active;
        return (
          <Pressable
            key={tab.route}
            style={ownerStyles.tab}
            onPress={() =>
              tab.route === 'OwnerEquipment'
                ? navigation.navigate(tab.route, { listingId: undefined })
                : navigation.navigate(tab.route)
            }>
            <View style={[ownerStyles.tabIcon, selected && ownerStyles.tabIconSelected]}>
              <Ionicons
                name={tab.icon}
                size={19}
                color={selected ? '#187343' : '#718477'}
              />
            </View>
            <Text style={[ownerStyles.tabLabel, selected && ownerStyles.tabLabelSelected]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function OwnerFrame({ children, navigation, active }) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={['#34783e', '#93cb8d', '#e7eee4']}
      locations={[0, 0.4, 1]}
      style={styles.container}>
      <View style={{ flex: 1, paddingTop: insets.top }}>
        {children}
      </View>
      <OwnerTabBar navigation={navigation} active={active} />
    </LinearGradient>
  );
}

function OwnerBanner() {
  const player = useVideoPlayer(require('@/assets/images/ownerbanner.mp4'), (videoPlayer) => {
    videoPlayer.loop = true;
    videoPlayer.muted = true;
    videoPlayer.play();
  });
  return (
    <VideoView
      player={player}
      style={styles.ownerBanner}
      contentFit="cover"
      nativeControls={false}
    />
  );
}

function OwnerScroll({ children }) {
  return (
    <ScrollView
      style={ownerStyles.scroll}
      contentContainerStyle={ownerStyles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

function OwnerPageHeading({ title, subtitle, right }) {
  return (
    <View style={ownerStyles.pageHeading}>
      <View style={{ flex: 1 }}>
        <Text style={ownerStyles.title}>{title}</Text>
        {!!subtitle && <Text style={ownerStyles.subtitle}>{subtitle}</Text>}
      </View>
      {right}
    </View>
  );
}

function OwnerButton({ label, onPress, variant = 'primary', icon, disabled }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        ownerStyles.button,
        variant === 'soft' && ownerStyles.buttonSoft,
        variant === 'danger' && ownerStyles.buttonDanger,
        disabled && ownerStyles.buttonDisabled,
        pressed && !disabled && styles.pressed,
      ]}>
      {!!icon && (
        <Ionicons
          name={icon}
          size={17}
          color={variant === 'primary' ? '#fff' : variant === 'danger' ? '#a92f2f' : '#247448'}
        />
      )}
      <Text
        style={[
          ownerStyles.buttonText,
          variant === 'soft' && ownerStyles.buttonTextSoft,
          variant === 'danger' && ownerStyles.buttonTextDanger,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

function OwnerNotice({ message }) {
  if (!message) return null;
  return (
    <View style={ownerStyles.notice}>
      <Ionicons name="information-circle-outline" size={18} color="#8c5c13" />
      <Text style={ownerStyles.noticeText}>{message}</Text>
    </View>
  );
}

function OwnerRequestCard({ request, listing, onUpdate, onPaid }) {
  return (
    <View style={[styles.neu, ownerStyles.requestCard]}>
      <View style={ownerStyles.requestTop}>
        <View style={styles.ownerAvatar}>
          <Text style={styles.ownerAvatarText}>{request.customer.charAt(0)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.ownerName}>{request.customer}</Text>
          <Text style={styles.equipOwner}>{request.code}</Text>
        </View>
        <Text
          style={[
            ownerStyles.statusPill,
            request.status === 'Pending' && ownerStyles.statusPending,
            request.status === 'Declined' && ownerStyles.statusDeclined,
          ]}>
          {request.status}
        </Text>
      </View>
      <View style={ownerStyles.requestDivider} />
      <Text style={ownerStyles.requestEquipment}>{listing?.name || 'Equipment'}</Text>
      <Text style={styles.equipOwner}>{request.dateRange}</Text>
      <Text style={styles.equipOwner}>
        {request.paymentMethod} · Payment {request.paymentStatus}
      </Text>
      <Text style={ownerStyles.requestTotal}>
        ₱{Number(request.total).toLocaleString()} total
      </Text>
      {request.status === 'Pending' && (
        <View style={ownerStyles.actionRow}>
          <OwnerButton label="Approve" icon="checkmark" onPress={() => onUpdate(request.id, 'Approved')} />
          {request.paymentMethod === 'GCash' ? (
            <Text style={ownerStyles.paymentHint}>
              GCash requests cannot be declined in the source workflow.
            </Text>
          ) : (
            <OwnerButton
              label="Decline"
              variant="danger"
              icon="close"
              onPress={() => onUpdate(request.id, 'Declined')}
            />
          )}
        </View>
      )}
      {request.status === 'Approved' && (
        <View style={ownerStyles.actionRow}>
          {request.paymentMethod === 'Cash on Delivery (COD)' &&
            request.paymentStatus !== 'Paid' && (
              <OwnerButton
                label="Mark payment received"
                variant="soft"
                icon="wallet-outline"
                onPress={() => onPaid(request.id)}
              />
            )}
          <OwnerButton
            label="Mark returned"
            icon="checkmark-done"
            onPress={() => onUpdate(request.id, 'Returned')}
          />
        </View>
      )}
      {request.status === 'Returned' && (
        <Text style={ownerStyles.paymentHint}>
          {request.paymentStatus === 'Paid'
            ? 'Returned rental is eligible for the 10% AgriRenta commission record.'
            : 'Confirm the rental payment before calculating the 10% commission.'}
        </Text>
      )}
    </View>
  );
}

export function OwnerDashboardScreen({ navigation }) {
  const {
    ownerListings,
    ownerRequests,
    ownerProfile,
    ownerStorageReady,
    ownerStorageError,
    updateOwnerRequest,
    markOwnerPaymentReceived,
    weather,
    weatherLoading,
    weatherError,
    refreshWeather,
  } = useAgriRenta();
  const pending = ownerRequests.filter((item) => item.status === 'Pending');
  const active = ownerRequests.filter((item) => item.status === 'Approved');
  const earned = ownerRequests
    .filter((item) => item.status === 'Returned' && item.paymentStatus === 'Paid')
    .reduce((sum, item) => sum + Number(item.total || 0) * 0.9, 0);

  const updateRequest = (id, status) => {
    if (!updateOwnerRequest(id, status)) {
      Alert.alert('Request not updated', 'This rental request can no longer be changed.');
    }
  };

  return (
    <OwnerFrame navigation={navigation} active="OwnerDashboard">
      <OwnerScroll>
        <View style={ownerStyles.welcome}>
          <View style={[styles.neu, styles.logoCircle]}>
            <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.roleText}>EQUIPMENT OWNER</Text>
            <Text style={styles.greeting}>Owner dashboard</Text>
            <Text style={styles.subGreeting}>Manage listings and rental requests.</Text>
          </View>
          <Pressable onPress={() => navigation.navigate('OwnerProfile')} style={styles.ownerProfileDot}>
            <Text style={styles.ownerProfileInitial}>
              {ownerProfile.name.charAt(0).toUpperCase()}
            </Text>
          </Pressable>
        </View>

        <OwnerBanner />
        <View style={ownerStyles.sectionHeader}>
          <Text style={styles.sectionTitleDark}>Owner portal</Text>
          <Text style={ownerStyles.verifiedTag}>ID verification: demo</Text>
        </View>

        {!ownerStorageReady ? (
          <View style={ownerStyles.loading}>
            <ActivityIndicator color="#247448" />
            <Text style={styles.equipOwner}>Loading saved owner data...</Text>
          </View>
        ) : (
          <>
            <OwnerNotice message={ownerStorageError} />
            <View style={ownerStyles.statGrid}>
              <OwnerStat icon="cube-outline" value={ownerListings.length} label="Equipment listed" />
              <OwnerStat icon="time-outline" value={pending.length} label="Pending requests" />
              <OwnerStat icon="calendar-outline" value={active.length} label="Active rentals" />
              <OwnerStat icon="wallet-outline" value={'₱' + earned.toLocaleString()} label="Estimated owner share (90%)" />
            </View>
          </>
        )}

        <Pressable
          style={[styles.neu, ownerStyles.reputation]}
          onPress={() => navigation.navigate('OwnerProfile')}>
          <Ionicons name="star" size={26} color="#e8a317" />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={styles.equipOwner}>Your reputation</Text>
            <Text style={ownerStyles.rating}>4.8 ★★★★★</Text>
            <Text style={styles.equipOwner}>12 reviews · see profile</Text>
          </View>
          <Ionicons name="chevron-forward" size={19} color="#66806d" />
        </Pressable>

        <View style={ownerStyles.sectionHeader}>
          <Text style={styles.sectionTitleDark}>Rental requests</Text>
          <Text style={ownerStyles.countTag}>{pending.length} pending</Text>
        </View>
        {ownerRequests.length ? (
          ownerRequests.map((request) => (
            <OwnerRequestCard
              key={request.id}
              request={request}
              listing={ownerListings.find((item) => item.id === request.equipmentId)}
              onUpdate={updateRequest}
              onPaid={(id) => {
                if (!markOwnerPaymentReceived(id)) {
                  Alert.alert('Payment not recorded', 'Only unpaid COD rentals can be marked received.');
                }
              }}
            />
          ))
        ) : (
          <EmptyMessage text="Wala pang rental requests." />
        )}

        <View style={ownerStyles.sectionHeader}>
          <Text style={styles.sectionTitleDark}>Farm weather · Bunawan</Text>
          <Pressable onPress={refreshWeather} disabled={weatherLoading}>
            <Ionicons name="refresh" size={20} color="#247448" />
          </Pressable>
        </View>
        <View style={[styles.neu, ownerStyles.weatherCard]}>
          {weatherLoading ? (
            <ActivityIndicator color="#247448" />
          ) : weatherError ? (
            <Text style={styles.weatherError}>{weatherError}</Text>
          ) : weather?.current ? (
            <View style={{ flex: 1 }}>
              <Text style={styles.weatherTemp}>{Math.round(weather.current.temperature_2m)}°C</Text>
              <Text style={styles.weatherText}>
                Rain chance: {weather.daily?.precipitation_probability_max?.[0] ?? 0}%
              </Text>
            </View>
          ) : (
            <Text style={styles.weatherText}>Weather is not available yet.</Text>
          )}
          <Text style={ownerStyles.weatherNote}>Weather can help plan field rentals. Internet is required.</Text>
        </View>

        <OwnerButton
          label="View commission summary"
          icon="wallet-outline"
          variant="soft"
          onPress={() => navigation.navigate('OwnerCommission')}
        />
        <View style={{ height: 18 }} />
      </OwnerScroll>
    </OwnerFrame>
  );
}

function OwnerStat({ icon, value, label }) {
  return (
    <View style={[styles.neu, ownerStyles.statCard]}>
      <View style={ownerStyles.statIcon}>
        <Ionicons name={icon} size={20} color="#247448" />
      </View>
      <Text style={ownerStyles.statValue}>{value}</Text>
      <Text style={ownerStyles.statLabel}>{label}</Text>
    </View>
  );
}

function EmptyMessage({ text }) {
  return (
    <View style={[styles.neu, ownerStyles.empty]}>
      <Ionicons name="leaf-outline" size={26} color="#6e9375" />
      <Text style={ownerStyles.emptyText}>{text}</Text>
    </View>
  );
}

function OwnerListingCard({ listing, navigation, onVisibility, onDelete }) {
  const photo = listing.photos?.[0]?.uri;
  return (
    <View style={[styles.neu, ownerStyles.listingCard]}>
      <Image
        source={photo ? { uri: photo } : listing.image}
        style={ownerStyles.listingImage}
      />
      <View style={ownerStyles.listingBody}>
        <View style={ownerStyles.sectionHeader}>
          <Text style={ownerStyles.listingName}>{listing.name}</Text>
          <Text
            style={[
              ownerStyles.statusPill,
              listing.status === 'Pending review' && ownerStyles.statusPending,
            ]}>
            {listing.status || 'Approved'}
          </Text>
        </View>
        <Text style={styles.equipOwner}>{listing.desc || listing.category}</Text>
        <Text style={styles.equipmentLocation}>
          <Ionicons name="location" size={14} color="#247448" /> {listing.location || 'Location not set'}
        </Text>
        <Text style={ownerStyles.listingPrice}>₱{Number(listing.price).toLocaleString()} / day</Text>
        <Text style={ownerStyles.visibility}>
          {listing.visible ? 'Visible after approval' : 'Hidden from customers'}
        </Text>
        <View style={ownerStyles.actionRow}>
          <OwnerButton
            label="Edit"
            variant="soft"
            icon="create-outline"
            onPress={() => navigation.push('OwnerEquipment', { listingId: listing.id })}
          />
          <OwnerButton
            label="Availability"
            variant="soft"
            icon="calendar-outline"
            onPress={() => navigation.navigate('OwnerAvailability', { listingId: listing.id })}
          />
        </View>
        <View style={ownerStyles.actionRow}>
          <OwnerButton
            label={listing.visible ? 'Hide listing' : 'Make visible'}
            variant="soft"
            icon={listing.visible ? 'eye-off-outline' : 'eye-outline'}
            onPress={() => onVisibility(listing.id)}
          />
          <OwnerButton label="Delete" variant="danger" icon="trash-outline" onPress={() => onDelete(listing)} />
        </View>
      </View>
    </View>
  );
}

export function OwnerListingsScreen({ navigation }) {
  const { ownerListings, toggleOwnerVisibility, deleteOwnerListing } = useAgriRenta();
  const [query, setQuery] = useState('');
  const visibleListings = ownerListings.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  const confirmDelete = (listing) => {
    Alert.alert(
      'Delete listing?',
      'Remove ' + listing.name + ' from your saved equipment?',
      [
        { text: 'Keep listing', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (!deleteOwnerListing(listing.id)) {
              Alert.alert('Cannot delete', 'This listing has a pending or active rental.');
            }
          },
        },
      ]
    );
  };

  return (
    <OwnerFrame navigation={navigation} active="OwnerListings">
      <OwnerScroll>
        <OwnerPageHeading
          title="My listings"
          subtitle="Manage your equipment, visibility, and availability."
          right={
            <Pressable
              style={ownerStyles.addCircle}
              onPress={() => navigation.navigate('OwnerEquipment', { listingId: undefined })}>
              <Ionicons name="add" size={25} color="#fff" />
            </Pressable>
          }
        />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search my equipment..."
          placeholderTextColor="#718477"
          style={[styles.neu, ownerStyles.search]}
        />
        <Text style={ownerStyles.countTag}>{ownerListings.length} listings</Text>
        {visibleListings.map((listing) => (
          <OwnerListingCard
            key={listing.id}
            listing={listing}
            navigation={navigation}
            onVisibility={toggleOwnerVisibility}
            onDelete={confirmDelete}
          />
        ))}
        {!visibleListings.length && <EmptyMessage text="Walang listing na tumutugma sa search." />}
      </OwnerScroll>
    </OwnerFrame>
  );
}

export function OwnerEquipmentScreen({ navigation, route }) {
  const { ownerListings, addOwnerListing, updateOwnerListing } = useAgriRenta();
  const listingId = route.params?.listingId;
  const existing = ownerListings.find((item) => item.id === listingId);
  const [name, setName] = useState(existing?.name || '');
  const [desc, setDesc] = useState(existing?.desc || '');
  const [category, setCategory] = useState(existing?.category || 'Tractors');
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [location, setLocation] = useState(existing?.location || '');
  const [visible, setVisible] = useState(existing?.visible !== false);
  const [photos, setPhotos] = useState(existing?.photos || []);
  const [orcr, setOrcr] = useState(existing?.orcr || null);
  const [permit, setPermit] = useState(existing?.permit || null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const pickPhotos = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.75,
      });
      if (!result.canceled) {
        const selected = result.assets.slice(0, 4).map((asset) => ({
          uri: asset.uri,
          name: asset.fileName || 'Equipment photo',
        }));
        setPhotos(selected);
      }
    } catch (pickerError) {
      setError(pickerError.message || 'Hindi mabuksan ang photo picker.');
    }
  };

  const pickPaper = async (setPaper) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
      });
      if (!result.canceled) {
        const file = result.assets[0];
        setPaper({ uri: file.uri, name: file.name, size: file.size || 0 });
      }
    } catch (pickerError) {
      setError(pickerError.message || 'Hindi mabuksan ang document picker.');
    }
  };

  const save = () => {
    const parsedPrice = Number(price);
    if (!name.trim() || !desc.trim() || !location.trim()) {
      setError('Punan ang pangalan, detalye, at lokasyon ng equipment.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Maglagay ng tamang rental price bawat araw.');
      return;
    }
    if (!photos.length) {
      setError('Kailangan ng kahit isang equipment photo.');
      return;
    }
    if (!orcr) {
      setError('Kailangan ang OR/CR para maisumite ang listing.');
      return;
    }
    setSaving(true);
    const details = {
      name,
      desc,
      category,
      price: parsedPrice,
      location,
      visible,
      photos,
      orcr,
      permit,
    };
    const success = existing
      ? updateOwnerListing(existing.id, details)
      : (addOwnerListing(details), true);
    setSaving(false);
    if (!success) {
      setError('Hindi ma-save ang equipment. Subukan ulit.');
      return;
    }
    navigation.navigate('OwnerListings');
  };

  return (
    <OwnerFrame navigation={navigation} active="OwnerEquipment">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <OwnerScroll>
          <OwnerPageHeading
            title={existing ? 'Edit equipment' : 'Add equipment'}
            subtitle="Listing and required papers will be stored on this device for review."
          />
          {!!error && <OwnerNotice message={error} />}
          <View style={[styles.neu, ownerStyles.formCard]}>
            <OwnerField label="Equipment name" value={name} onChangeText={setName} placeholder="e.g. Farm Tractor" />
            <OwnerField label="Details" value={desc} onChangeText={setDesc} placeholder="e.g. 50 HP · Diesel" />
            <Text style={ownerStyles.fieldLabel}>Equipment type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {OWNER_CATEGORIES.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[ownerStyles.categoryChip, item === category && ownerStyles.categoryChipActive]}>
                  <Text style={[ownerStyles.categoryText, item === category && ownerStyles.categoryTextActive]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <OwnerField
              label="Price per day (₱)"
              value={price}
              onChangeText={setPrice}
              placeholder="2500"
              keyboardType="numeric"
            />
            <OwnerField
              label="Equipment location"
              value={location}
              onChangeText={setLocation}
              placeholder="Barangay, Bunawan, Agusan del Sur"
            />
            <Text style={ownerStyles.fieldLabel}>Equipment photos (up to 4)</Text>
            <OwnerButton label="Choose equipment photos" icon="images-outline" variant="soft" onPress={pickPhotos} />
            <View style={ownerStyles.photoRow}>
              {photos.map((photo) => (
                <Image key={photo.uri} source={{ uri: photo.uri }} style={ownerStyles.photoPreview} />
              ))}
            </View>
            <Text style={ownerStyles.fieldLabel}>OR/CR registration papers (required)</Text>
            <OwnerButton
              label={orcr?.name || 'Choose OR/CR document'}
              icon="document-attach-outline"
              variant="soft"
              onPress={() => pickPaper(setOrcr)}
            />
            <Text style={ownerStyles.fieldLabel}>Barangay or DTI permit (optional)</Text>
            <OwnerButton
              label={permit?.name || 'Choose permit'}
              icon="document-outline"
              variant="soft"
              onPress={() => pickPaper(setPermit)}
            />
            <Pressable style={ownerStyles.visibilityRow} onPress={() => setVisible((previous) => !previous)}>
              <Ionicons
                name={visible ? 'checkbox' : 'square-outline'}
                size={22}
                color="#247448"
              />
              <Text style={ownerStyles.visibilityLabel}>
                Show to customers after administrator approval
              </Text>
            </Pressable>
            <OwnerButton
              label={saving ? 'Saving...' : existing ? 'Save changes for review' : 'Submit equipment for review'}
              icon="cloud-upload-outline"
              onPress={save}
              disabled={saving}
            />
            <Text style={ownerStyles.privacyHint}>
              Files remain on this device in this demo; this does not upload documents to an administrator.
            </Text>
          </View>
        </OwnerScroll>
      </KeyboardAvoidingView>
    </OwnerFrame>
  );
}

function OwnerField({ label, ...inputProps }) {
  return (
    <>
      <Text style={ownerStyles.fieldLabel}>{label}</Text>
      <TextInput
        {...inputProps}
        placeholderTextColor="#819184"
        style={ownerStyles.input}
      />
    </>
  );
}

export function OwnerAvailabilityScreen({ navigation, route }) {
  const { ownerListings, toggleOwnerUnavailableDate } = useAgriRenta();
  const listing = ownerListings.find((item) => item.id === route.params?.listingId);
  const dates = Array.from({ length: 14 }, (_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + index);
    return date;
  });
  if (!listing) {
    return (
      <OwnerFrame navigation={navigation} active="OwnerListings">
        <OwnerScroll><EmptyMessage text="Equipment listing not found." /></OwnerScroll>
      </OwnerFrame>
    );
  }
  const blocked = listing.unavailableDates || [];
  return (
    <OwnerFrame navigation={navigation} active="OwnerListings">
      <OwnerScroll>
        <OwnerPageHeading title="Equipment availability" subtitle={listing.name} />
        <View style={[styles.neu, ownerStyles.formCard]}>
          <Text style={ownerStyles.availabilityCopy}>
            Tap a date to toggle it unavailable. This demo stores dates locally; existing booking dates should still be honored.
          </Text>
          <View style={ownerStyles.calendarGrid}>
            {dates.map((date) => {
              const key = date.toISOString().slice(0, 10);
              const isBlocked = blocked.includes(key);
              return (
                <Pressable
                  key={key}
                  onPress={() => toggleOwnerUnavailableDate(listing.id, key)}
                  style={[ownerStyles.calendarDay, isBlocked && ownerStyles.calendarDayBlocked]}>
                  <Text style={ownerStyles.calendarWeekday}>
                    {date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </Text>
                  <Text style={[ownerStyles.calendarNumber, isBlocked && ownerStyles.calendarNumberBlocked]}>
                    {date.getDate()}
                  </Text>
                  <Text style={ownerStyles.calendarState}>{isBlocked ? 'Blocked' : 'Available'}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </OwnerScroll>
    </OwnerFrame>
  );
}

export function OwnerNotificationsScreen({ navigation }) {
  const { ownerNotifications, markOwnerNotificationRead } = useAgriRenta();
  const unread = ownerNotifications.filter((item) => !item.read).length;
  return (
    <OwnerFrame navigation={navigation} active="OwnerNotifications">
      <OwnerScroll>
        <OwnerPageHeading
          title="Notifications"
          subtitle={'Unread notifications: ' + unread + '. Tap a notice to mark it as read.'}
        />
        {ownerNotifications.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => markOwnerNotificationRead(item.id)}
            style={[styles.neu, ownerStyles.notificationCard]}>
            <View style={[ownerStyles.notificationDot, item.read && ownerStyles.notificationRead]} />
            <View style={{ flex: 1 }}>
              <Text style={ownerStyles.requestEquipment}>{item.title}</Text>
              <Text style={styles.equipOwner}>{item.body}</Text>
              <Text style={ownerStyles.notificationTime}>{item.time}</Text>
            </View>
          </Pressable>
        ))}
        {!ownerNotifications.length && <EmptyMessage text="Wala pang notifications." />}
      </OwnerScroll>
    </OwnerFrame>
  );
}

const OWNER_CONTACTS = [
  { id: 'maria', name: 'Maria Santos', role: 'Customer' },
  { id: 'jose', name: 'Jose Dela Cruz', role: 'Customer' },
  { id: 'support', name: 'Administrator support', role: 'AgriRenta Support' },
];

export function OwnerMessagesScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const contacts = OWNER_CONTACTS.filter((contact) =>
    contact.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  return (
    <OwnerFrame navigation={navigation} active="OwnerMessages">
      <OwnerScroll>
        <OwnerPageHeading
          title="Messages"
          subtitle="Contact customers or AgriRenta administrator support."
        />
        <View style={[styles.neu, ownerStyles.messagesPanel]}>
          <Text style={ownerStyles.panelTitle}>Chats</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name..."
            placeholderTextColor="#718477"
            style={[styles.neu, ownerStyles.search]}
          />
          <Text style={ownerStyles.sectionLabel}>Customers & support</Text>
          {contacts.map((contact) => (
            <Pressable
              key={contact.id}
              style={ownerStyles.contactRow}
              onPress={() =>
                navigation.navigate('OwnerConversation', {
                  contactId: contact.id,
                  contactName: contact.name,
                  role: contact.role,
                })
              }>
              <View style={styles.ownerAvatar}>
                <Text style={styles.ownerAvatarText}>{contact.name.charAt(0)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.ownerName}>{contact.name}</Text>
                <Text style={styles.equipOwner}>{contact.role}</Text>
              </View>
              <Ionicons name="chevron-forward" size={19} color="#718477" />
            </Pressable>
          ))}
          {!contacts.length && <EmptyMessage text="Walang contact na tumutugma sa search." />}
        </View>
      </OwnerScroll>
    </OwnerFrame>
  );
}

export function OwnerConversationScreen({ navigation, route }) {
  const { ownerMessages, sendOwnerMessage } = useAgriRenta();
  const contactId = String(route.params?.contactId || '');
  const contactName = String(route.params?.contactName || 'Contact');
  const messages = ownerMessages.filter((message) => message.threadId === contactId);
  const [text, setText] = useState('');
  const send = () => {
    if (!text.trim()) return;
    sendOwnerMessage(contactId, text);
    setText('');
  };

  return (
    <OwnerFrame navigation={navigation} active="OwnerMessages">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.neu, ownerStyles.conversationHeader]}>
          <Pressable onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#1F3D24" />
          </Pressable>
          <View style={styles.ownerAvatar}>
            <Text style={styles.ownerAvatarText}>{contactName.charAt(0)}</Text>
          </View>
          <View>
            <Text style={styles.ownerName}>{contactName}</Text>
            <Text style={styles.equipOwner}>{route.params?.role || 'Customer'}</Text>
          </View>
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={ownerStyles.messageList}>
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                ownerStyles.messageBubble,
                message.from === 'owner' && ownerStyles.messageBubbleMine,
              ]}>
              <Text style={ownerStyles.messageText}>{message.text}</Text>
              <Text style={ownerStyles.messageTime}>
                {new Date(message.time).toLocaleString()}
              </Text>
            </View>
          ))}
          {!messages.length && <EmptyMessage text="Wala pang messages. Magpadala ng unang mensahe." />}
        </ScrollView>
        <View style={ownerStyles.composeRow}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Type a message..."
            placeholderTextColor="#718477"
            style={[styles.neu, ownerStyles.composeInput]}
            multiline
          />
          <Pressable style={ownerStyles.sendButton} onPress={send}>
            <Ionicons name="send" size={19} color="#fff" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </OwnerFrame>
  );
}

export function OwnerProfileScreen({ navigation }) {
  const { ownerProfile, setOwnerProfile } = useAgriRenta();
  const [name, setName] = useState(ownerProfile.name);
  const [phone, setPhone] = useState(ownerProfile.phone);
  const [address, setAddress] = useState(ownerProfile.address);
  const [saved, setSaved] = useState(false);
  const save = () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Enter your name before saving.');
      return;
    }
    setOwnerProfile((previous) => ({
      ...previous,
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
    }));
    setSaved(true);
  };
  return (
    <OwnerFrame navigation={navigation} active="OwnerProfile">
      <OwnerScroll>
        <OwnerPageHeading title="My account" subtitle="Manage equipment owner details." />
        <View style={[styles.neu, ownerStyles.profileSummary]}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>{ownerProfile.name.charAt(0)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileRole}>EQUIPMENT OWNER</Text>
            <Text style={styles.profileName}>{ownerProfile.name}</Text>
            <Text style={styles.equipOwner}>{ownerProfile.email}</Text>
            <Text style={styles.profileVerified}>ID VERIFICATION: DEMO</Text>
          </View>
        </View>
        <View style={[styles.neu, ownerStyles.formCard]}>
          <Text style={ownerStyles.panelTitle}>Personal information</Text>
          <OwnerField label="Full name" value={name} onChangeText={setName} />
          <OwnerField label="Email address" value={ownerProfile.email} editable={false} />
          <OwnerField label="Mobile number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <OwnerField label="Address" value={address} onChangeText={setAddress} />
          <OwnerButton label="Save profile" icon="save-outline" onPress={save} />
          {saved && <Text style={ownerStyles.successText}>Nai-save ang profile sa device.</Text>}
        </View>
        <Pressable
          style={[styles.neu, ownerStyles.menuRow]}
          onPress={() => navigation.navigate('OwnerNotifications')}>
          <Text style={styles.ownerName}>Notifications</Text>
          <Ionicons name="chevron-forward" size={20} color="#1F3D24" />
        </Pressable>
        <Pressable
          style={[styles.neu, ownerStyles.menuRow]}
          onPress={() => navigation.navigate('OwnerCommission')}>
          <Text style={styles.ownerName}>Commission summary</Text>
          <Ionicons name="chevron-forward" size={20} color="#1F3D24" />
        </Pressable>
        <View style={[styles.neu, ownerStyles.reviewCard]}>
          <Text style={ownerStyles.panelTitle}>Your reputation</Text>
          <Text style={ownerStyles.rating}>4.8 ★★★★★</Text>
          <Text style={styles.equipOwner}>12 sample reviews</Text>
        </View>
      </OwnerScroll>
    </OwnerFrame>
  );
}

export function OwnerCommissionScreen({ navigation }) {
  const { ownerRequests } = useAgriRenta();
  const eligible = ownerRequests.filter(
    (item) => item.status === 'Returned' && item.paymentStatus === 'Paid'
  );
  const totalRental = eligible.reduce((sum, item) => sum + Number(item.total || 0), 0);
  const commission = totalRental * 0.1;
  return (
    <OwnerFrame navigation={navigation} active="OwnerDashboard">
      <OwnerScroll>
        <OwnerPageHeading
          title="My commission"
          subtitle="AgriRenta's 10% commission is calculated after a rental is returned and payment is confirmed."
        />
        <OwnerNotice message="Demo summary only. No real payment is processed or transferred." />
        <View style={ownerStyles.statGrid}>
          <OwnerStat icon="cash-outline" value={'₱' + commission.toLocaleString()} label="Commission due (10%)" />
          <OwnerStat icon="wallet-outline" value={'₱' + (totalRental - commission).toLocaleString()} label="Estimated owner share (90%)" />
        </View>
        {eligible.map((request) => (
          <View key={request.id} style={[styles.neu, ownerStyles.requestCard]}>
            <Text style={ownerStyles.requestEquipment}>{request.code}</Text>
            <Text style={styles.equipOwner}>{request.customer} · {request.paymentStatus}</Text>
            <View style={ownerStyles.requestDivider} />
            <View style={ownerStyles.sectionHeader}>
              <Text style={styles.equipOwner}>Rental total</Text>
              <Text style={ownerStyles.listingPrice}>₱{Number(request.total).toLocaleString()}</Text>
            </View>
            <View style={ownerStyles.sectionHeader}>
              <Text style={styles.equipOwner}>AgriRenta commission (10%)</Text>
              <Text style={ownerStyles.listingPrice}>₱{(Number(request.total) * 0.1).toLocaleString()}</Text>
            </View>
          </View>
        ))}
        {!eligible.length && <EmptyMessage text="Wala pang returned rental na may confirmed payment." />}
      </OwnerScroll>
    </OwnerFrame>
  );
}

export function OwnerStatCard({ value, label, icon }) {
  return <OwnerStat value={value} label={label} icon={icon} />;
}

const ownerStyles = {
  scroll: { flex: 1 },
  content: { paddingHorizontal: 17, paddingTop: 14, paddingBottom: 22 },
  welcome: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  pageHeading: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  title: { color: '#fff', fontSize: 30, fontWeight: '900' },
  subtitle: { color: '#eef7eb', fontSize: 14, marginTop: 3 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  verifiedTag: {
    color: '#247448',
    backgroundColor: '#e5f1e2',
    borderRadius: 16,
    paddingHorizontal: 9,
    paddingVertical: 6,
    fontSize: 10,
    fontWeight: '800',
    overflow: 'hidden',
  },
  countTag: { color: '#247448', fontSize: 12, fontWeight: '800', marginBottom: 8 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statCard: { width: '48%', minHeight: 116, marginBottom: 12, padding: 13 },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#dcebd8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statValue: { color: '#1f492c', fontSize: 21, fontWeight: '900' },
  statLabel: { color: '#66806d', fontSize: 11, fontWeight: '700', marginTop: 2 },
  reputation: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 18 },
  rating: { color: '#1f492c', fontSize: 20, fontWeight: '900', marginVertical: 3 },
  requestCard: { padding: 14, marginBottom: 13 },
  requestTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  requestDivider: { height: 1, backgroundColor: '#cfdbca', marginVertical: 10 },
  requestEquipment: { color: '#1f492c', fontSize: 16, fontWeight: '800', marginBottom: 4 },
  requestTotal: { color: '#247448', fontSize: 17, fontWeight: '900', marginTop: 7 },
  statusPill: {
    alignSelf: 'flex-start',
    color: '#247448',
    backgroundColor: '#dcefd9',
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
    fontSize: 10,
    fontWeight: '800',
    overflow: 'hidden',
  },
  statusPending: { color: '#8a6217', backgroundColor: '#f6edce' },
  statusDeclined: { color: '#a92f2f', backgroundColor: '#f6dedd' },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  paymentHint: { color: '#8b691e', fontSize: 11, flex: 1, minWidth: '100%', marginTop: 5 },
  button: {
    minHeight: 40,
    borderRadius: 13,
    backgroundColor: '#25814f',
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    elevation: 3,
  },
  buttonSoft: { backgroundColor: '#e7f0e3', borderWidth: 1, borderColor: '#cbdcc7' },
  buttonDanger: { backgroundColor: '#f9e9e7', borderWidth: 1, borderColor: '#efcbc6' },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  buttonTextSoft: { color: '#247448' },
  buttonTextDanger: { color: '#a92f2f' },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 12,
    backgroundColor: '#fff6db',
    borderWidth: 1,
    borderColor: '#f0d99c',
    padding: 10,
    marginBottom: 12,
  },
  noticeText: { color: '#775b19', fontSize: 12, flex: 1 },
  loading: { padding: 20, alignItems: 'center', gap: 8 },
  weatherCard: { padding: 14, marginBottom: 15 },
  weatherNote: { fontSize: 11, color: '#738477', marginTop: 7 },
  empty: { alignItems: 'center', padding: 22, marginBottom: 12 },
  emptyText: { color: '#607666', textAlign: 'center', marginTop: 7 },
  listingCard: { marginBottom: 15, overflow: 'hidden' },
  listingImage: { width: '100%', height: 175, resizeMode: 'cover' },
  listingBody: { padding: 14 },
  listingName: { flex: 1, color: '#1f492c', fontSize: 18, fontWeight: '900' },
  listingPrice: { color: '#247448', fontSize: 16, fontWeight: '900', marginTop: 5 },
  visibility: { color: '#62786a', fontSize: 11, marginTop: 4 },
  addCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#25814f',
  },
  search: { paddingHorizontal: 14, paddingVertical: 12, marginBottom: 10, color: '#1f492c' },
  formCard: { padding: 15, marginBottom: 14 },
  fieldLabel: { color: '#274c32', fontSize: 13, fontWeight: '800', marginTop: 12, marginBottom: 6 },
  input: {
    minHeight: 45,
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 10,
    backgroundColor: '#e7eee4',
    color: '#1f492c',
    fontSize: 14,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#d3dfd0',
  },
  categoryChip: {
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#e7eee4',
    marginRight: 8,
    marginBottom: 6,
  },
  categoryChipActive: { backgroundColor: '#25814f' },
  categoryText: { color: '#4d6956', fontSize: 11, fontWeight: '700' },
  categoryTextActive: { color: '#fff' },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  photoPreview: { width: 76, height: 68, borderRadius: 10 },
  visibilityRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 15 },
  visibilityLabel: { flex: 1, color: '#3e5e47', fontSize: 12 },
  privacyHint: { color: '#78887b', fontSize: 10, marginTop: 10, textAlign: 'center' },
  successText: { color: '#247448', fontWeight: '700', marginTop: 10 },
  availabilityCopy: { color: '#607666', fontSize: 12, lineHeight: 18, marginBottom: 12 },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calendarDay: {
    width: '25%',
    minHeight: 78,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
    borderWidth: 1,
    borderColor: '#d6e0d2',
    backgroundColor: '#e4f0e0',
  },
  calendarDayBlocked: { backgroundColor: '#f7e3df' },
  calendarWeekday: { fontSize: 10, color: '#6b7f6c' },
  calendarNumber: { color: '#247448', fontSize: 18, fontWeight: '900' },
  calendarNumberBlocked: { color: '#ad3e33' },
  calendarState: { color: '#667b6a', fontSize: 9 },
  notificationCard: { flexDirection: 'row', gap: 12, padding: 14, marginBottom: 12 },
  notificationDot: { width: 13, height: 13, borderRadius: 7, backgroundColor: '#e53935', marginTop: 5 },
  notificationRead: { backgroundColor: '#bdcbb9' },
  notificationTime: { color: '#7b8b7d', fontSize: 10, marginTop: 6 },
  messagesPanel: { padding: 14 },
  panelTitle: { color: '#1f492c', fontSize: 21, fontWeight: '900', marginBottom: 10 },
  sectionLabel: { color: '#718477', fontSize: 11, fontWeight: '800', textTransform: 'uppercase', marginVertical: 10 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#d9e3d6' },
  conversationHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 14, marginVertical: 10, padding: 12 },
  messageList: { paddingHorizontal: 14, paddingBottom: 12, flexGrow: 1, justifyContent: 'flex-end' },
  messageBubble: { alignSelf: 'flex-start', maxWidth: '84%', borderRadius: 15, borderBottomLeftRadius: 4, padding: 11, backgroundColor: '#f5f8f2', marginBottom: 9 },
  messageBubbleMine: { alignSelf: 'flex-end', backgroundColor: '#d8ecd5', borderBottomLeftRadius: 15, borderBottomRightRadius: 4 },
  messageText: { color: '#1f492c', fontSize: 14 },
  messageTime: { color: '#758679', fontSize: 9, marginTop: 5 },
  composeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 8 },
  composeInput: { flex: 1, maxHeight: 90, minHeight: 44, padding: 11, color: '#1f492c', borderRadius: 18 },
  sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#25814f', alignItems: 'center', justifyContent: 'center' },
  profileSummary: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 15 },
  menuRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, marginBottom: 11 },
  reviewCard: { padding: 15, marginBottom: 15 },
  tabBar: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#e7eee4',
    borderTopWidth: 1,
    borderTopColor: '#fff',
    paddingTop: 6,
    elevation: 9,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabIcon: { width: 38, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 13 },
  tabIconSelected: { backgroundColor: '#d1e4ce' },
  tabLabel: { color: '#718477', fontSize: 9, fontWeight: '700', marginTop: 1 },
  tabLabelSelected: { color: '#187343' },
};
