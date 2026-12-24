import React, { useMemo, useState } from 'react';
import { I18nManager, SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const CATEGORIES = ['الكل', 'موسيقى', 'كوميديا', 'رياضة', 'طبخ', 'طبيعة', 'موضة'];
const DEMO = [
  { id: '1', title: 'لحظات جميلة تستحق المشاركة', creator: 'صانع محتوى', symbol: '🌌', color: '#30204F' },
  { id: '2', title: 'الإبداع يبدأ بخطوة', creator: 'مبدع اليوم', symbol: '✨', color: '#482044' },
  { id: '3', title: 'اكتشف العالم من حولك', creator: 'رحّال', symbol: '🌊', color: '#17394D' },
];

function Pill({ label, active, onPress }) {
  return <TouchableOpacity onPress={onPress} style={[styles.pill, active && styles.pillActive]}><Text style={[styles.pillText, active && styles.pillTextActive]}>{label}</Text></TouchableOpacity>;
}

export default function App() {
  const [tab, setTab] = useState('الرئيسية');
  const [category, setCategory] = useState('الكل');
  const [liked, setLiked] = useState({});
  const [saved, setSaved] = useState({});
  const [following, setFollowing] = useState(false);
  const tabs = ['الرئيسية', 'اكتشف', '＋', 'الرسائل', 'صفحتي'];
  const feed = useMemo(() => DEMO, []);
  const toggle = (setter, key) => setter(old => ({ ...old, [key]: !old[key] }));

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#080711" />
      <View style={styles.header}>
        <Text style={styles.logo}>FLI<Text style={styles.logoPink}>xo</Text></Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.live} onPress={() => setTab('البث المباشر')}><Text style={styles.liveText}>● مباشر</Text></TouchableOpacity>
          <Text style={styles.searchIcon}>⌕</Text>
        </View>
      </View>
      {tab === 'الرئيسية' || tab === 'اكتشف' ? (
        <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
          <Text style={styles.heading}>{tab === 'الرئيسية' ? 'لك' : 'اكتشف محتوى جديداً'}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
            {CATEGORIES.map(item => <Pill key={item} label={item} active={category === item} onPress={() => setCategory(item)} />)}
          </ScrollView>
          {feed.map(item => (
            <View key={item.id} style={[styles.video, { backgroundColor: item.color }]}>
              <Text style={styles.videoSymbol}>{item.symbol}</Text>
              <View style={styles.videoShade}>
                <View style={styles.videoInfo}>
                  <Text style={styles.videoTitle}>{item.title}</Text>
                  <Text style={styles.creator}>@{item.creator}</Text>
                </View>
                <View style={styles.videoActions}>
                  <TouchableOpacity onPress={() => toggle(setLiked, item.id)} style={styles.action}><Text style={styles.actionIcon}>{liked[item.id] ? '❤️' : '♡'}</Text><Text style={styles.actionLabel}>إعجاب</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => toggle(setSaved, item.id)} style={styles.action}><Text style={styles.actionIcon}>{saved[item.id] ? '★' : '☆'}</Text><Text style={styles.actionLabel}>حفظ</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => setFollowing(!following)} style={styles.action}><Text style={styles.actionIcon}>＋</Text><Text style={styles.actionLabel}>{following ? 'تتابع' : 'متابعة'}</Text></TouchableOpacity>
                </View>
              </View>
              <Text style={styles.demo}>FLIxo • محتوى تجريبي للواجهة</Text>
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>{tab === '＋' ? '＋' : tab === 'الرسائل' ? '✉' : tab === 'صفحتي' ? '◉' : '●'}</Text>
          <Text style={styles.emptyTitle}>{tab === '＋' ? 'إنشاء فيديو' : tab}</Text>
          <Text style={styles.emptyText}>{tab === '＋' ? 'ستتوفر إضافة الفيديو عند ربط خدمة رفع المحتوى.' : tab === 'الرسائل' ? 'ستظهر محادثاتك هنا بعد إعداد الخادم.' : tab === 'صفحتي' ? 'ملفك الشخصي ومتابعوك وإنجازاتك.' : 'ستتوفر أدوات البث المباشر بعد إعداد خدمة البث.'}</Text>
          {tab === 'صفحتي' && <View style={styles.stats}><View><Text style={styles.statNumber}>0</Text><Text style={styles.statLabel}>المتابعون</Text></View><View><Text style={styles.statNumber}>0</Text><Text style={styles.statLabel}>زوار الصفحة</Text></View></View>}
        </View>
      )}
      <View style={styles.nav}>{tabs.map(item => <TouchableOpacity key={item} onPress={() => setTab(item)} style={styles.navItem}><Text style={[styles.navIcon, tab === item && styles.navActive]}>{item === 'الرئيسية' ? '⌂' : item === 'اكتشف' ? '⌕' : item === '＋' ? '＋' : item === 'الرسائل' ? '✉' : '◉'}</Text><Text style={[styles.navLabel, tab === item && styles.navLabelActive]}>{item === '＋' ? 'إنشاء' : item}</Text></TouchableOpacity>)}</View>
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
  videoActions: { alignItems: 'center', gap: 14 },
  action: { alignItems: 'center' },
  actionIcon: { color: '#FFFFFF', fontSize: 27, fontWeight: '700' },
  actionLabel: { color: '#FFFFFF', fontSize: 10 },
  demo: { position: 'absolute', bottom: 10, left: 12, color: '#D4C6E6', fontSize: 10 },
  nav: { height: 68, backgroundColor: '#100B19', borderTopWidth: 1, borderTopColor: '#2B2038', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  navIcon: { color: '#92869F', fontSize: 23, fontWeight: '700' },
  navActive: { color: '#F02ABF' },
  navLabel: { color: '#92869F', fontSize: 10 },
  navLabelActive: { color: '#FFFFFF' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  emptyIcon: { color: '#C04BFF', fontSize: 54, marginBottom: 16 },
  emptyTitle: { color: '#FFFFFF', fontSize: 23, fontWeight: '800' },
  emptyText: { color: '#A99BB8', fontSize: 14, textAlign: 'center', marginTop: 12, lineHeight: 23 },
  stats: { flexDirection: 'row', gap: 55, marginTop: 30 },
  statNumber: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', textAlign: 'center' },
  statLabel: { color: '#A99BB8', fontSize: 12, marginTop: 4 }
});
