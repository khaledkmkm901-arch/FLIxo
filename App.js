
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Alert,
  SafeAreaView,
} from 'react-native';

const COLORS = {
  bg: '#080711',
  panel: '#171126',
  purple: '#8B35F5',
  pink: '#F02ABF',
  blue: '#397BFF',
  white: '#FFFFFF',
  gray: '#A49BB5',
};

const categories = [
  'الكل', 'موسيقى', 'كوميديا', 'رياضة',
  'طبخ', 'طبيعة', 'موضة'
];

const videos = [
  { id: 1, name: 'محمد', title: 'أهلاً بكم في عالم FLIxo ❤️', category: 'ترفيه', likes: 1250, color: '#49216D' },
  { id: 2, name: 'سارة', title: 'لحظات جميلة تستحق المشاركة ✨', category: 'طبيعة', likes: 890, color: '#243E68' },
  { id: 3, name: 'أحمد', title: 'الموسيقى تجمعنا 🎵', category: 'موسيقى', likes: 2300, color: '#71305D' },
];

export default function App() {
  const [tab, setTab] = useState('الرئيسية');
  const [category, setCategory] = useState('الكل');
  const [liked, setLiked] = useState([]);
  const [saved, setSaved] = useState([]);
  const [search, setSearch] = useState('');

  const toggleLike = (id) => {
    setLiked(old =>
      old.includes(id) ? old.filter(x => x !== id) : [...old, id]
    );
  };

  const toggleSave = (id) => {
    setSaved(old =>
      old.includes(id) ? old.filter(x => x !== id) : [...old, id]
    );
  };

  const showMessage = (message) => Alert.alert('FLIxo', message);

  const Header = () => (
    <View style={styles.header}>
      <View style={styles.logoRow}>
        <Text style={styles.logo}>FLI<Text style={styles.logoPink}>X</Text>o</Text>
        <TouchableOpacity
          style={styles.liveButton}
          onPress={() => showMessage('ميزة البث المباشر قيد التجهيز')}
        >
          <Text style={styles.liveText}>● LIVE</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={() => setTab('اكتشف')}>
        <Text style={styles.headerIcon}>⌕</Text>
      </TouchableOpacity>
    </View>
  );

  const BottomBar = () => {
    const items = [
      ['الرئيسية', '⌂'],
      ['اكتشف', '⌕'],
      ['إنشاء', '＋'],
      ['الرسائل', '✉'],
      ['صفحتي', '♙'],
    ];

    return (
      <View style={styles.bottomBar}>
        {items.map(([name, icon]) => (
          <TouchableOpacity
            key={name}
            style={styles.tabButton}
            onPress={() => {
              if (name === 'إنشاء') {
                showMessage('قريباً ستتمكن من نشر الفيديوهات والصور');
              } else {
                setTab(name);
              }
            }}
          >
            <Text style={[
              styles.tabIcon,
              tab === name && styles.activeTab
            ]}>{icon}</Text>
            <Text style={[
              styles.tabLabel,
              tab === name && styles.activeTab
            ]}>{name}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const VideoCard = ({ item }) => (
    <View style={styles.videoCard}>
      <View style={[styles.videoArea, { backgroundColor: item.color }]}>
        <Text style={styles.videoWatermark}>FLI<Text style={{color: COLORS.pink}}>X</Text>o</Text>
        <Text style={styles.playIcon}>▶</Text>
        <Text style={styles.videoCaption}>{item.title}</Text>
        <View style={styles.videoTag}>
          <Text style={styles.videoTagText}>فيديو تجريبي</Text>
        </View>
      </View>

      <View style={styles.videoInfo}>
        <View style={styles.creator}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.name[0]}</Text>
          </View>
          <View>
            <Text style={styles.creatorName}>{item.name}</Text>
            <Text style={styles.creatorCategory}>{item.category}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity onPress={() => toggleLike(item.id)}>
            <Text style={styles.actionText}>
              {liked.includes(item.id) ? '❤️' : '♡'} {item.likes + (liked.includes(item.id) ? 1 : 0)}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => showMessage('التعليقات قيد التجهيز')}>
            <Text style={styles.actionText}>▢ تعليق</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => toggleSave(item.id)}>
            <Text style={styles.actionText}>
              {saved.includes(item.id) ? '🔖' : '♧'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const HomeScreen = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categories}
      >
        {categories.map(item => (
          <TouchableOpacity
            key={item}
            onPress={() => setCategory(item)}
            style={[
              styles.category,
              category === item && styles.selectedCategory
            ]}
          >
            <Text style={[
              styles.categoryText,
              category === item && styles.selectedCategoryText
            ]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>اكتشف الفيديوهات</Text>
        <Text style={styles.sectionSubtitle}>لحظات تستحق المشاهدة</Text>
      </View>

      {videos
        .filter(v => category === 'الكل' || v.category === category)
        .map(item => <VideoCard key={item.id} item={item} />)}
    </ScrollView>
  );

  const DiscoverScreen = () => (
    <View style={styles.page}>
      <Text style={styles.pageTitle}>اكتشف FLIxo</Text>
      <TextInput
        style={styles.searchInput}
        placeholder="ابحث عن فيديو أو مستخدم..."
        placeholderTextColor={COLORS.gray}
        value={search}
        onChangeText={setSearch}
        textAlign="right"
      />
      <Text style={styles.sectionTitle}>الأقسام الشائعة</Text>
      <View style={styles.discoverGrid}>
        {categories.map(item => (
          <TouchableOpacity
            key={item}
            style={styles.discoverItem}
            onPress={() => {
              setCategory(item);
              setTab('الرئيسية');
            }}
          >
            <Text style={styles.discoverText}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const ProfileScreen = () => (
    <ScrollView style={styles.page}>
      <View style={styles.profileHeader}>
        <View style={styles.profileAvatar}>
          <Text style={styles.profileAvatarText}>F</Text>
        </View>
        <Text style={styles.profileName}>مستخدم FLIxo</Text>
        <Text style={styles.profileHandle}>@user_flixo</Text>
        <Text style={styles.profileBio}>مرحباً بك في مجتمع FLIxo ❤️</Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>المتابعون</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>المتابَعون</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>الإعجابات</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() => showMessage('تعديل الملف الشخصي قيد التجهيز')}
      >
        <Text style={styles.editButtonText}>تعديل الملف الشخصي</Text>
      </TouchableOpacity>

      <View style={styles.profileMenu}>
        {['إطارات الإنجازات', 'الهدايا والمحفظة', 'الإعدادات والخصوصية', 'الإبلاغ والحظر'].map(item => (
          <TouchableOpacity
            key={item}
            style={styles.menuItem}
            onPress={() => showMessage(item + ' - قيد التجهيز')}
          >
            <Text style={styles.menuText}>{item}</Text>
            <Text style={styles.menuArrow}>‹</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );

  const MessagesScreen = () => (
    <View style={styles.page}>
      <Text style={styles.pageTitle}>الرسائل</Text>
      <View style={styles.emptyState}>
        <Text style={styles.emptyIcon}>✉</Text>
        <Text style={styles.emptyTitle}>رسائلك ستظهر هنا</Text>
        <Text style={styles.emptyText}>تواصل مع أصدقائك في FLIxo قريباً</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <Header />

      <View style={styles.content}>
        {tab === 'الرئيسية' && <HomeScreen />}
        {tab === 'اكتشف' && <DiscoverScreen />}
        {tab === 'صفحتي' && <ProfileScreen />}
        {tab === 'الرسائل' && <MessagesScreen />}
      </View>

      <BottomBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    height: 65,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#282036',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  logo: {
    fontSize: 29,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 1,
  },
  logoPink: {
    color: COLORS.pink,
  },
  liveButton: {
    backgroundColor: '#36142F',
    borderWidth: 1,
    borderColor: COLORS.pink,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  liveText: {
    color: COLORS.pink,
    fontSize: 12,
    fontWeight: 'bold',
  },
  headerIcon: {
    color: COLORS.white,
    fontSize: 32,
  },
  content: {
    flex: 1,
  },
  categories: {
    paddingVertical: 14,
    paddingHorizontal: 10,
    flexGrow: 0,
  },
  category: {
    paddingHorizontal: 17,
    paddingVertical: 9,
    marginHorizontal: 5,
    borderRadius: 22,
    backgroundColor: COLORS.panel,
  },
  selectedCategory: {
    backgroundColor: COLORS.purple,
  },
  categoryText: {
    color: COLORS.gray,
    fontSize: 13,
  },
  selectedCategoryText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  sectionHeading: {
    paddingHorizontal: 17,
    paddingVertical: 8,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  sectionSubtitle: {
    color: COLORS.gray,
    textAlign: 'right',
    marginTop: 5,
    fontSize: 12,
  },
  videoCard: {
    marginHorizontal: 13,
    marginTop: 14,
    marginBottom: 12,
    backgroundColor: COLORS.panel,
    borderRadius: 17,
    overflow: 'hidden',
  },
  videoArea: {
    height: 330,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  videoWatermark: {
    position: 'absolute',
    top: 15,
    right: 15,
    color: COLORS.white,
    fontSize: 19,
    fontWeight: '900',
  },
  playIcon: {
    color: '#FFFFFFCC',
    fontSize: 48,
  },
  videoCaption: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 20,
    textAlign: 'center',
    paddingHorizontal: 15,
  },
  videoTag: {
    position: 'absolute',
    bottom: 13,
    left: 13,
    backgroundColor: '#00000066',
    padding: 7,
    borderRadius: 8,
  },
  videoTagText: {
    color: COLORS.white,
    fontSize: 10,
  },
  videoInfo: {
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  creator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  avatar: {
    width: 37,
    height: 37,
    borderRadius: 20,
    backgroundColor: COLORS.purple,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  creatorName: {
    color: COLORS.white,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  creatorCategory: {
    color: COLORS.gray,
    fontSize: 11,
    textAlign: 'right',
    marginTop: 3,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  actionText: {
    color: COLORS.white,
    fontSize: 12,
  },
  bottomBar: {
    height: 68,
    backgroundColor: '#110D1B',
    borderTopWidth: 1,
    borderTopColor: '#30243E',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  tabIcon: {
    color: COLORS.gray,
    fontSize: 23,
  },
  tabLabel: {
    color: COLORS.gray,
    fontSize: 10,
    marginTop: 3,
  },
  activeTab: {
    color: COLORS.pink,
    fontWeight: 'bold',
  },
  page: {
    flex: 1,
    padding: 18,
  },
  pageTitle: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 20,
  },
  searchInput: {
    backgroundColor: COLORS.panel,
    color: COLORS.white,
    borderRadius: 13,
    padding: 15,
    marginBottom: 25,
  },
  discoverGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  discoverItem: {
    width: '48%',
    padding: 22,
    backgroundColor: COLORS.panel,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#30243E',
  },
  discoverText: {
    color: COLORS.white,
    fontSize: 16,
    textAlign: 'center',
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  profileAvatar: {
    width: 95,
    height: 95,
    borderRadius: 50,
    backgroundColor: COLORS.purple,
    borderWidth: 3,
    borderColor: COLORS.pink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileAvatarText: {
    color: COLORS.white,
    fontSize: 42,
    fontWeight: 'bold',
  },
  profileName: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 12,
  },
  profileHandle: {
    color: COLORS.gray,
    marginTop: 5,
  },
  profileBio: {
    color: COLORS.white,
    marginTop: 13,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: COLORS.panel,
    padding: 18,
    borderRadius: 15,
  },
  stat: {
    alignItems: 'center',
  },
  statNumber: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: 'bold',
  },
  statLabel: {
    color: COLORS.gray,
    fontSize: 12,
    marginTop: 5,
  },
  editButton: {
    borderWidth: 1,
    borderColor: COLORS.purple,
    borderRadius: 12,
    padding: 13,
    marginTop: 17,
  },
  editButtonText: {
    color: COLORS.white,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  profileMenu: {
    marginTop: 22,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 17,
    backgroundColor: COLORS.panel,
    borderRadius: 12,
    marginBottom: 9,
  },
  menuText: {
    color: COLORS.white,
    fontSize: 14,
  },
  menuArrow: {
    color: COLORS.pink,
    fontSize: 20,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    color: COLORS.pink,
    fontSize: 55,
  },
  emptyTitle: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 15,
  },
  emptyText: {
    color: COLORS.gray,
    marginTop: 8,
    textAlign: 'center',
  },
});
