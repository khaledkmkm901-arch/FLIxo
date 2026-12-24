import React, { useMemo, useState } from 'react';
import { Alert, I18nManager, SafeAreaView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const CATEGORIES = ['الكل', 'موسيقى', 'كوميديا', 'رياضة', 'طبخ', 'طبيعة', 'موضة'];
const DEMO = [
  { id: '1', title: 'لحظات جميلة تستحق المشاركة', creator: 'صانع محتوى', symbol: '🌌', color: '#30204F', category: 'طبيعة' },
  { id: '2', title: 'الإبداع يبدأ بخطوة', creator: 'مبدع اليوم', symbol: '✨', color: '#482044', category: 'موضة' },
  { id: '3', title: 'اكتشف العالم من حولك', creator: 'رحّال', symbol: '🌊', color: '#17394D', category: 'طبيعة' },
  { id: '4', title: 'إيقاع وحيوية', creator: 'محب الموسيقى', symbol: '🎵', color: '#422044', category: 'موسيقى' },
  { id: '5', title: 'لحظة من الملعب', creator: 'رياضي', symbol: '⚽', color: '#174338', category: 'رياضة' },
  { id: '6', title: 'وصفة اليوم', creator: 'طاهٍ مبدع', symbol: '🍳', color: '#55351E', category: 'طبخ' },
];

function Pill({ label, active, onPress }) {
  return <TouchableOpacity onPress={onPress} style={[styles.pill, active && styles.pillActive]}><Text style={[styles.pillText, active && styles.pillTextActive]}>{label}</Text></TouchableOpacity>;
}

export default function App() {
  const [tab, setTab] = useState('الرئيسية');
  const [category, setCategory] = useState('الكل');
  const [query, setQuery] = useState('');
  const [liked, setLiked] = useState({});
  const [saved, setSaved] = useState({});
  const [following, setFollowing] = useState({});
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [posts, setPosts] = useState([]);
  const tabs = ['الرئيسية', 'اكتشف', '＋', 'الرسائل', 'صفحتي'];
  const feed = useMemo(() => [...posts, ...DEMO].filter(item => (category === 'الكل' || item.category === category) && (!query.trim() || (item.title + item.creator).toLowerCase().includes(query.trim().toLowerCase()))), [posts, category, query]);
  const toggle = (setter, key) => setter(old => ({ ...old, [key]: !old[key] }));

  const chooseVideo = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('إذن المعرض مطلوب', 'اسمح للتطبيق بالوصول إلى الفيديوهات حتى تختار مقطعاً.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], allowsEditing: false, allowsMultipleSelection: false, quality: 1 });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      setSelectedVideo(asset);
      Alert.alert('تم اختيار الفيديو', asset.fileName || 'تم اختيار مقطع من المعرض', [
        { text: 'اختيار مقطع آخر', onPress: chooseVideo },
        { text: 'إضافة إلى قائمتي التجريبية', onPress: () => {
          setPosts(old => [{ id: 'local-' + Date.now(), title: asset.fileName || 'فيديو من هاتفي', creator: 'أنت', symbol: '🎬', color: '#35204F', category: 'الكل', local: true }, ...old]);
          Alert.alert('تمت الإضافة على هذا الهاتف', 'هذا حفظ محلي تجريبي فقط؛ لم يُرفع الفيديو إلى الإنترنت.');
        }},
        { text: 'حسناً' },
      ]);
    } catch (error) {
      Alert.alert('تعذر فتح المعرض', 'حاول مرة أخرى.');
    }
  };

  const openTab = (item) => {
    setTab(item);
    if (item !== 'اكتشف') setQuery('');
  };

  const renderFeed = () => (
    <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
      <Text style={styles.heading}>{tab === 'الرئيسية' ? 'لك' : tab === 'اكتشف' ? 'اكتشف محتوى جديداً' : 'نتائج البحث'}</Text>
      {tab === 'اكتشف' && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>{CATEGORIES.map(item => <Pill key={item} label={item} active={category === item} onPress={() => setCategory(item)} />)}</ScrollView>}
      {feed.length === 0 ? <Text style={styles.emptyText}>لا توجد نتائج. جرّب كلمة أو تصنيفاً آخر.</Text> : feed.map(item => (
        <View key={item.id} style={[styles.video, { backgroundColor: item.color }]}>
          <Text style={styles.videoSymbol}>{item.symbol}</Text>
          <View style={styles.videoShade}>
            <View style={styles.videoInfo}>
              <Text style={styles.videoTitle}>{item.title}</Text>
              <Text style={styles.creator}>@{item.creator}</Text>
              {item.local && <Text style={styles.localTag}>محفوظ محلياً - غير منشور</Text>}
            </View>
            <View style={styles.videoActions}>
              <TouchableOpacity onPress={() => toggle(setLiked, item.id)} style={styles.action}><Text style={styles.actionIcon}>{liked[item.id] ? '❤️' : '♡'}</Text><Text style={styles.actionLabel}>{liked[item.id] ? 'أعجبك' : 'إعجاب'}</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => toggle(setSaved, item.id)} style={styles.action}><Text style={styles.actionIcon}>{saved[item.id] ? '★' : '☆'}</Text><Text style={styles.actionLabel}>{saved[item.id] ? 'محفوظ' : 'حفظ'}</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => toggle(setFollowing, item.creator)} style={styles.action}><Text style={styles.actionIcon}>{following[item.creator] ? '✓' : '＋'}</Text><Text style={styles.actionLabel}>{following[item.creator] ? 'تتابع' : 'متابعة'}</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => Alert.alert('مشاركة', 'مشاركة المنشورات ستتوفر بعد ربط خدمة النشر.') } style={styles.action}><Text style={styles.actionIcon}>↗</Text><Text style={styles.actionLabel}>مشاركة</Text></TouchableOpacity>
            </View>
          </View>
          <Text style={styles.demo}>FLIxo • {item.local ? 'فيديو محلي تجريبي' : 'محتوى تجريبي للواجهة'}</Text>
        </View>
      ))}
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#080711" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => openTab('الرئيسية')}><Text style={styles.logo}>FLI<Text style={styles.logoPink}>xo</Text></Text></TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.live} onPress={() => openTab('البث المباشر')}><Text style={styles.liveText}>● مباشر</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => openTab('بحث')}><Text style={styles.searchIcon}>⌕</Text></TouchableOpacity>
        </View>
      </View>

      {(tab === 'الرئيسية' || tab === 'اكتشف') && renderFeed()}
      {tab === 'بحث' && <View style={styles.panel}><Text style={styles.emptyTitle}>البحث عن المحتوى</Text><TextInput value={query} onChangeText={setQuery} placeholder="اكتب كلمة للبحث..." placeholderTextColor="#8F829D" style={styles.searchInput} autoFocus/><TouchableOpacity style={styles.primaryButton} onPress={() => setTab('نتائج البحث')}><Text style={styles.primaryText}>عرض النتائج</Text></TouchableOpacity></View>}
      {tab === 'نتائج البحث' && renderFeed()}
      {tab === '＋' && <View style={styles.panel}><Text style={styles.emptyIcon}>＋</Text><Text style={styles.emptyTitle}>إنشاء فيديو</Text><Text style={styles.emptyText}>اختر مقطع فيديو من معرض هاتفك لبدء الإعداد.</Text><TouchableOpacity style={styles.primaryButton} onPress={chooseVideo}><Text style={styles.primaryText}>اختيار فيديو من المعرض</Text></TouchableOpacity>{selectedVideo && <Text style={styles.selectedFile}>آخر فيديو اخترته: {selectedVideo.fileName || 'مقطع فيديو'}</Text>}<Text style={styles.note}>حالياً الاختيار والحفظ محليان للتجربة. النشر العام يحتاج إلى خادم رفع محتوى.</Text></View>}
      {tab === 'البث المباشر' && <View style={styles.panel}><Text style={styles.emptyIcon}>●</Text><Text style={styles.emptyTitle}>البث المباشر</Text><Text style={styles.emptyText}>واجهة البث جاهزة، لكن بدء بث حقيقي يحتاج إلى خدمة بث وخادم.</Text><TouchableOpacity style={styles.primaryButton} onPress={() => Alert.alert('البث المباشر', 'سيتم تفعيل بدء البث بعد ربط خدمة البث المباشر.') }><Text style={styles.primaryText}>إعداد البث المباشر</Text></TouchableOpacity></View>}
      {tab === 'الرسائل' && <View style={styles.panel}><Text style={styles.emptyIcon}>✉</Text><Text style={styles.emptyTitle}>الرسائل</Text><Text style={styles.emptyText}>ستظهر محادثاتك هنا بعد إعداد حسابات المستخدمين والخادم.</Text><TouchableOpacity style={styles.primaryButton} onPress={() => Alert.alert('الرسائل', 'نحتاج إلى خدمة حسابات ومحادثات حتى تعمل الرسائل بين المستخدمين.') }><Text style={styles.primaryText}>حالة خدمة الرسائل</Text></TouchableOpacity></View>}
      {tab === 'صفحتي' && <View style={styles.panel}><Text style={styles.emptyIcon}>◉</Text><Text style={styles.emptyTitle}>ملفي الشخصي</Text><Text style={styles.emptyText}>ملفك الشخصي ومتابعوك وإنجازاتك.</Text><View style={styles.stats}><View><Text style={styles.statNumber}>{Object.values(following).filter(Boolean).length}</Text><Text style={styles.statLabel}>تتابع</Text></View><View><Text style={styles.statNumber}>{posts.length}</Text><Text style={styles.statLabel}>فيديوهات محلية</Text></View></View><TouchableOpacity style={styles.secondaryButton} onPress={() => Alert.alert('الملف الشخصي', 'تعديل الملف الشخصي يحتاج إلى إعداد حساب مستخدم.') }><Text style={styles.primaryText}>تعديل الملف الشخصي</Text></TouchableOpacity></View>}

      <View style={styles.nav}>{tabs.map(item => <TouchableOpacity key={item} onPress={() => openTab(item)} style={styles.navItem}><Text style={[styles.navIcon, tab === item && styles.navActive]}>{item === 'الرئيسية' ? '⌂' : item === 'اكتشف' ? '⌕' : item === '＋' ? '＋' : item === 'الرسائل' ? '✉' : '◉'}</Text><Text style={[styles.navLabel, tab === item && styles.navLabelActive]}>{item === '＋' ? 'إنشاء' : item}</Text></TouchableOpacity>)}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080711' },
  header: { height: 62, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#21182F' },
  logo: { color: '#FFFFFF', fontSize: 28, fontWeight: '900', letterSpacing: 1 },
  logoPink: { color: '#F02ABF' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  live: { backgroundColor: '#35132E', borderWidth: 1, borderColor: '#F02ABF', borderRadius: 18, paddingHorizontal: 12, paddingVertical: 6 },
  liveText: { color: '#FF70D8', fontWeight: '800', fontSize: 12 },
  searchIcon: { color: '#FFFFFF', fontSize: 30 },
  body: { flex: 1 },
  heading: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', textAlign: 'right', marginHorizontal: 18, marginTop: 18 },
  categories: { paddingHorizontal: 14, paddingVertical: 14, gap: 8 },
  pill: { borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8, backgroundColor: '#171126', borderWidth: 1, borderColor: '#302342' },
  pillActive: { backgroundColor: '#6526A5', borderColor: '#A95AFF' },
  pillText: { color: '#C9BED7', fontSize: 13, fontWeight: '600' },
  pillTextActive: { color: '#FFFFFF' },
  video: { height: 390, marginHorizontal: 12, marginBottom: 16, borderRadius: 20, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  videoSymbol: { fontSize: 100 },
  videoShade: { position: 'absolute', left: 0, right: 0, bottom: 32, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  videoInfo: { flex: 1, alignItems: 'flex-end', paddingRight: 10 },
  videoTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', textAlign: 'right' },
  creator: { color: '#E2D7EE', fontSize: 12, marginTop: 6 },
  localTag: { color: '#FFC3F1', fontSize: 10, marginTop: 5 },
  videoActions: { alignItems: 'center', gap: 12 },
  action: { alignItems: 'center' },
  actionIcon: { color: '#FFFFFF', fontSize: 25, fontWeight: '700' },
  actionLabel: { color: '#FFFFFF', fontSize: 10 },
  demo: { position: 'absolute', bottom: 10, left: 12, color: '#D4C6E6', fontSize: 10 },
  nav: { height: 68, backgroundColor: '#100B19', borderTopWidth: 1, borderTopColor: '#2B2038', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  navIcon: { color: '#92869F', fontSize: 23, fontWeight: '700' },
  navActive: { color: '#F02ABF' },
  navLabel: { color: '#92869F', fontSize: 10 },
  navLabelActive: { color: '#FFFFFF' },
  panel: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  emptyIcon: { color: '#C04BFF', fontSize: 54, marginBottom: 16 },
  emptyTitle: { color: '#FFFFFF', fontSize: 23, fontWeight: '800', textAlign: 'center' },
  emptyText: { color: '#A99BB8', fontSize: 14, textAlign: 'center', marginTop: 12, lineHeight: 23 },
  searchInput: { width: '100%', backgroundColor: '#171126', borderColor: '#49345E', borderWidth: 1, borderRadius: 14, color: '#FFFFFF', padding: 14, marginTop: 22, textAlign: 'right' },
  primaryButton: { backgroundColor: '#7D2BC2', paddingHorizontal: 24, paddingVertical: 13, borderRadius: 14, marginTop: 22 },
  secondaryButton: { backgroundColor: '#3B2454', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14, marginTop: 24 },
  primaryText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  selectedFile: { color: '#E8D6F5', textAlign: 'center', marginTop: 16 },
  note: { color: '#9B8BAA', fontSize: 11, textAlign: 'center', marginTop: 18, lineHeight: 18 },
  stats: { flexDirection: 'row', gap: 55, marginTop: 30 },
  statNumber: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', textAlign: 'center' },
  statLabel: { color: '#A99BB8', fontSize: 12, marginTop: 4 }
});
