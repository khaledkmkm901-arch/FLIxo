
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  TextInput,
  Alert,
  I18nManager
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

const translations = {
  ar: {
    home: 'الرئيسية', explore: 'اكتشف', create: 'إنشاء',
    messages: 'الرسائل', profile: 'صفحتي',
    all: 'الكل', music: 'موسيقى', comedy: 'كوميديا',
    sport: 'رياضة', food: 'طبخ', nature: 'طبيعة',
    fashion: 'موضة', like: 'إعجاب', save: 'حفظ',
    share: 'مشاركة', live: 'مباشر', search: 'ابحث عن فيديوهات',
    welcome: 'مرحباً بك في FLIxo', followers: 'المتابعون',
    visitors: 'زوار الصفحة', settings: 'الإعدادات',
    language: 'اللغة', choose: 'اختر اللغة'
  },
  en: {
    home: 'Home', explore: 'Explore', create: 'Create',
    messages: 'Messages', profile: 'Profile',
    all: 'All', music: 'Music', comedy: 'Comedy',
    sport: 'Sport', food: 'Food', nature: 'Nature',
    fashion: 'Fashion', like: 'Like', save: 'Save',
    share: 'Share', live: 'LIVE', search: 'Search videos',
    welcome: 'Welcome to FLIxo', followers: 'Followers',
    visitors: 'Profile visitors', settings: 'Settings',
    language: 'Language', choose: 'Choose language'
  },
  fr: {
    home: 'Accueil', explore: 'Découvrir', create: 'Créer',
    messages: 'Messages', profile: 'Profil',
    all: 'Tout', music: 'Musique', comedy: 'Humour',
    sport: 'Sport', food: 'Cuisine', nature: 'Nature',
    fashion: 'Mode', like: 'J’aime', save: 'Enregistrer',
    share: 'Partager', live: 'DIRECT', search: 'Rechercher',
    welcome: 'Bienvenue sur FLIxo', followers: 'Abonnés',
    visitors: 'Visiteurs', settings: 'Paramètres',
    language: 'Langue', choose: 'Choisir la langue'
  },
  tr: {
    home: 'Ana sayfa', explore: 'Keşfet', create: 'Oluştur',
    messages: 'Mesajlar', profile: 'Profil',
    all: 'Tümü', music: 'Müzik', comedy: 'Komedi',
    sport: 'Spor', food: 'Yemek', nature: 'Doğa',
    fashion: 'Moda', like: 'Beğen', save: 'Kaydet',
    share: 'Paylaş', live: 'CANLI', search: 'Video ara',
    welcome: 'FLIxo’ya hoş geldin', followers: 'Takipçiler',
    visitors: 'Profil ziyaretçileri', settings: 'Ayarlar',
    language: 'Dil', choose: 'Dil seç'
  },
  es: {
    home: 'Inicio', explore: 'Explorar', create: 'Crear',
    messages: 'Mensajes', profile: 'Perfil',
    all: 'Todo', music: 'Música', comedy: 'Comedia',
    sport: 'Deporte', food: 'Cocina', nature: 'Naturaleza',
    fashion: 'Moda', like: 'Me gusta', save: 'Guardar',
    share: 'Compartir', live: 'EN VIVO', search: 'Buscar vídeos',
    welcome: 'Bienvenido a FLIxo', followers: 'Seguidores',
    visitors: 'Visitas al perfil', settings: 'Ajustes',
    language: 'Idioma', choose: 'Elegir idioma'
  },
  de: {
    home: 'Startseite', explore: 'Entdecken', create: 'Erstellen',
    messages: 'Nachrichten', profile: 'Profil',
    all: 'Alle', music: 'Musik', comedy: 'Comedy',
    sport: 'Sport', food: 'Kochen', nature: 'Natur',
    fashion: 'Mode', like: 'Gefällt mir', save: 'Speichern',
    share: 'Teilen', live: 'LIVE', search: 'Videos suchen',
    welcome: 'Willkommen bei FLIxo', followers: 'Follower',
    visitors: 'Profilbesucher', settings: 'Einstellungen',
    language: 'Sprache', choose: 'Sprache wählen'
  }
};

const languages = [
  ['ar', 'العربية'],
  ['en', 'English'],
  ['fr', 'Français'],
  ['tr', 'Türkçe'],
  ['es', 'Español'],
  ['de', 'Deutsch']
];

const categories = [
  'all', 'music', 'comedy', 'sport', 'food', 'nature', 'fashion'
];

export default function App() {
  const [lang, setLang] = useState('ar');
  const [tab, setTab] = useState('home');
  const [category, setCategory] = useState('all');
  const [liked, setLiked] = useState({});
  const [saved, setSaved] = useState({});
  const [video, setVideo] = useState(null);
  const [search, setSearch] = useState('');

  const t = translations[lang];
  const rtl = lang === 'ar';

  const pickVideo = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('FLIxo', 'يرجى السماح بالوصول إلى معرض الهاتف');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      quality: 1
    });

    if (!result.canceled) {
      setVideo(result.assets[0].uri);
      Alert.alert('FLIxo', 'تم اختيار الفيديو. النشر الحقيقي يحتاج إلى خادم.');
    }
  };

  const toggleLike = (id) => {
    setLiked(old => ({ ...old, [id]: !old[id] }));
  };

  const toggleSave = (id) => {
    setSaved(old => ({ ...old, [id]: !old[id] }));
  };

  const videos = [
    { id: 1, title: 'اكتشف لحظات جميلة كل يوم', user: '@creator_one', color: '#39205F', emoji: '🌌' },
    { id: 2, title: 'الإبداع يبدأ من هنا', user: '@creator_two', color: '#51204D', emoji: '✨' },
    { id: 3, title: 'شارك العالم موهبتك', user: '@creator_three', color: '#173C55', emoji: '🎬' }
  ];

  const renderFeed = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {categories.map(item => (
          <TouchableOpacity
            key={item}
            style={[styles.category, category === item && styles.selectedCategory]}
            onPress={() => setCategory(item)}
          >
            <Text style={styles.categoryText}>{t[item]}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {videos.map(item => (
        <View key={item.id} style={[styles.videoCard, { backgroundColor: item.color }]}>
          <Text style={styles.videoEmoji}>{item.emoji}</Text>
          <View style={styles.videoContent}>
            <Text style={styles.videoTitle}>{item.title}</Text>
            <Text style={styles.username}>{item.user}</Text>
          </View>
          <View style={styles.actions}>
            <TouchableOpacity onPress={() => toggleLike(item.id)}>
              <Text style={styles.actionText}>
                {liked[item.id] ? '❤️' : '🤍'} {t.like}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => toggleSave(item.id)}>
              <Text style={styles.actionText}>
                {saved[item.id] ? '⭐' : '☆'} {t.save}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Alert.alert(t.share, 'FLIxo')}>
              <Text style={styles.actionText}>↗ {t.share}</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.demoLabel}>FLIxo • فيديو تجريبي</Text>
        </View>
      ))}
    </ScrollView>
  );

  const renderProfile = () => (
    <ScrollView contentContainerStyle={styles.profile}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>F</Text>
      </View>
      <Text style={styles.profileName}>FLIxo Creator</Text>
      <Text style={styles.username}>@your_account</Text>
      <View style={styles.stats}>
        <View><Text style={styles.statNumber}>0</Text><Text style={styles.statLabel}>{t.followers}</Text></View>
        <View><Text style={styles.statNumber}>0</Text><Text style={styles.statLabel}>{t.visitors}</Text></View>
      </View>
      <Text style={styles.sectionTitle}>{t.settings}</Text>
      <Text style={styles.statLabel}>{t.choose}</Text>
      {languages.map(item => (
        <TouchableOpacity
          key={item[0]}
          style={[styles.languageButton, lang === item[0] && styles.selectedCategory]}
          onPress={() => setLang(item[0])}
        >
          <Text style={styles.categoryText}>{item[1]} {lang === item[0] ? '✓' : ''}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderContent = () => {
    if (tab === 'home') return renderFeed();
    if (tab === 'explore') {
      return (
        <View style={styles.page}>
          <TextInput
            style={styles.search}
            placeholder={t.search}
            placeholderTextColor="#999"
            value={search}
            onChangeText={setSearch}
          />
          <Text style={styles.sectionTitle}>{t.explore}</Text>
          {renderFeed()}
        </View>
      );
    }
    if (tab === 'create') {
      return (
        <View style={styles.center}>
          <Text style={styles.bigIcon}>＋</Text>
          <Text style={styles.sectionTitle}>{t.create}</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={pickVideo}>
            <Text style={styles.primaryText}>اختر فيديو من الهاتف</Text>
          </TouchableOpacity>
          <Text style={styles.demoLabel}>يمكنك اختيار فيديو من معرض جهازك</Text>
        </View>
      );
    }
    if (tab === 'messages') {
      return (
        <View style={styles.center}>
          <Text style={styles.bigIcon}>✉</Text>
          <Text style={styles.sectionTitle}>{t.messages}</Text>
          <Text style={styles.demoLabel}>ستتوفر المحادثات بعد ربط الخادم</Text>
        </View>
      );
    }
    return renderProfile();
  };

  const navItems = [
    ['home', '⌂', t.home],
    ['explore', '⌕', t.explore],
    ['create', '＋', t.create],
    ['messages', '✉', t.messages],
    ['profile', '◉', t.profile]
  ];

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#080711" />
      <View style={styles.header}>
        <Text style={styles.logo}>FLI<Text style={styles.logoPink}>xo</Text></Text>
        <TouchableOpacity style={styles.liveButton}
          onPress={() => Alert.alert(t.live, 'البث المباشر يحتاج إلى خادم متخصص.')}>
          <Text style={styles.liveText}>● {t.live}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {renderContent()}
      </View>

      <View style={styles.bottomBar}>
        {navItems.map(item => (
          <TouchableOpacity
            key={item[0]}
            style={styles.navItem}
            onPress={() => setTab(item[0])}
          >
            <Text style={[styles.navIcon, tab === item[0] && styles.activeNav]}>
              {item[1]}
            </Text>
            <Text style={[styles.navText, tab === item[0] && styles.activeNav]}>
              {item[2]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#080711' },
  header: {
    height: 62, paddingHorizontal: 18, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between',
    borderBottomWidth: 1, borderBottomColor: '#21172F'
  },
  logo: { color: '#FFFFFF', fontSize: 27, fontWeight: '900' },
  logoPink: { color: '#F02ABF' },
  liveButton: {
    backgroundColor: '#35132E', borderWidth: 1,
    borderColor: '#F02ABF', paddingHorizontal: 13,
    paddingVertical: 7, borderRadius: 20
  },
  liveText: { color: '#FF5C9C', fontWeight: 'bold' },
  content: { flex: 1 },
  category: {
    paddingHorizontal: 16, paddingVertical: 10,
    marginHorizontal: 4, marginVertical: 10,
    borderRadius: 20, backgroundColor: '#171126'
  },
  selectedCategory: { backgroundColor: '#7135B8' },
  categoryText: { color: '#FFFFFF', fontSize: 13 },
  videoCard: {
    height: 390, marginHorizontal: 12, marginVertical: 8,
    borderRadius: 18, justifyContent: 'center',
    alignItems: 'center', overflow: 'hidden'
  },
  videoEmoji: { fontSize: 90, opacity: 0.9 },
  videoContent: {
    position: 'absolute', bottom: 75, left: 18, right: 18
  },
  videoTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: 'bold' },
  username: { color: '#D4C9E2', marginTop: 7 },
  actions: {
    position: 'absolute', bottom: 35, left: 15, right: 15,
    flexDirection: 'row', justifyContent: 'space-around'
  },
  actionText: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold' },
  demoLabel: { color: '#B8A9C9', fontSize: 11, marginTop: 12 },
  bottomBar: {
    minHeight: 68,
    paddingVertical: 5, backgroundColor: '#120D1C',
    borderTopWidth: 1, borderTopColor: '#2A1B3B',
    flexDirection: 'row', justifyContent: 'space-around',
    alignItems: 'center'
  },
  navItem: { alignItems: 'center', justifyContent: 'center', flex: 1, minHeight: 55 },
  navIcon: { color: '#9B8BAA', fontSize: 22 },
  navText: { color: '#9B8BAA', fontSize: 10, marginTop: 3 },
  activeNav: { color: '#E84BCB' },
  page: { flex: 1, padding: 12 },
  search: {
    backgroundColor: '#171126', color: '#FFFFFF',
    borderRadius: 12, padding: 13, marginBottom: 12
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  bigIcon: { color: '#F02ABF', fontSize: 70 },
  sectionTitle: { color: '#FFFFFF', fontSize: 21, fontWeight: 'bold', marginVertical: 15 },
  primaryButton: {
    backgroundColor: '#8738D1', padding: 15,
    borderRadius: 12, marginTop: 15
  },
  primaryText: { color: '#FFFFFF', fontWeight: 'bold' },
  profile: { alignItems: 'center', padding: 22 },
  avatar: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#7135B8', justifyContent: 'center',
    alignItems: 'center', borderWidth: 3, borderColor: '#F02ABF'
  },
  avatarText: { color: '#FFFFFF', fontSize: 45, fontWeight: 'bold' },
  profileName: { color: '#FFFFFF', fontSize: 21, fontWeight: 'bold', marginTop: 12 },
  stats: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginVertical: 25 },
  statNumber: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  statLabel: { color: '#B8A9C9', fontSize: 12, marginVertical: 5 },
  languageButton: {
    width: '100%', padding: 13, marginVertical: 4,
    backgroundColor: '#171126', borderRadius: 10
  }
});
