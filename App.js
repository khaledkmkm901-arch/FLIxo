import React, { useState } from 'react';
import { Alert, Share, StatusBar, View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { VideoView, useVideoPlayer } from 'expo-video';

const CATEGORIES = ['الكل','موسيقى','كوميديا','رياضة','طبخ','طبيعة','موضة'];
const TABS = [{icon:'⌂',label:'الرئيسية'},{icon:'⌕',label:'اكتشف'},{icon:'＋',label:'إنشاء'},{icon:'✉',label:'الرسائل'},{icon:'◉',label:'صفحتي'}];

function VideoPreview({ uri }) {
  const player = useVideoPlayer(uri, p => { p.loop = true; p.play(); });
  return <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls />;
}

function Screen() {
  const [category, setCategory] = useState('الكل');
  const [tab, setTab] = useState('الرئيسية');
  const [videoUri, setVideoUri] = useState(null);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [following, setFollowing] = useState(false);
  const insets = useSafeAreaInsets();

  async function chooseVideo() {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('إذن مطلوب', 'اسمح للتطبيق بالوصول إلى مكتبة الوسائط لاختيار فيديو.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        allowsEditing: false,
        videoMaxDuration: 90,
        quality: 1
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        setVideoUri(result.assets[0].uri);
        setTab('الرئيسية');
        setLiked(false);
        setSaved(false);
      }
    } catch (error) {
      Alert.alert('تعذر اختيار الفيديو', 'حاول مرة أخرى.');
    }
  }

  function selectTab(label) {
    if (label === 'إنشاء') {
      chooseVideo();
      return;
    }
    setTab(label);
  }

  async function shareVideo() {
    try {
      await Share.share({ message: 'اكتشف VEXONE — عالم واحد، تجربة واحدة.' });
    } catch (_) {}
  }

  return (
    <SafeAreaView style={s.safe} edges={['top','left','right']}>
      <StatusBar barStyle="light-content" backgroundColor="#080711" />
      <View style={s.header}>
        <Text style={s.brand}>VEX<Text style={s.pink}>ONE</Text></Text>
        <View style={{flexDirection:'row',alignItems:'center',gap:16}}>
          <Pressable onPress={() => Alert.alert('البث المباشر', 'واجهة البث المباشر قيد التجهيز. البث الحقيقي يحتاج إلى ربط خدمة بث وخادم قبل إتاحته للمستخدمين.')} style={{backgroundColor:'#e53c72',paddingHorizontal:12,paddingVertical:7,borderRadius:9}}><Text style={{color:'#fff',fontWeight:'900'}}>● LIVE</Text></Pressable>
          <Pressable onPress={() => setTab('اكتشف')} hitSlop={10}><Text style={s.headerAction}>⌕</Text></Pressable>
        </View>
      </View>
      {tab === 'الرئيسية' ? (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.categories}>
            {CATEGORIES.map(item => (
              <Pressable key={item} onPress={() => setCategory(item)} style={[s.chip, category === item && s.chipActive]}>
                <Text style={s.chipText}>{item}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <View style={s.video}>
            {videoUri ? <VideoPreview uri={videoUri} /> : <LinearGradient colors={['#35175f','#17132c','#080711']} style={StyleSheet.absoluteFill} />}
            <View style={s.live}><Text style={s.liveText}>● VEXONE</Text></View>
            {!videoUri && <View style={s.videoCenter}>
              <Text style={s.play}>V</Text>
              <Text style={s.videoTitle}>عالم واحد، تجربة واحدة</Text>
              <Text style={s.videoSub}>ابدأ رحلتك مع VEXONE</Text>
              <Pressable style={s.addVideo} onPress={chooseVideo}><Text style={s.addVideoText}>＋ اختر فيديو من هاتفك</Text></Pressable>
            </View>}
            <View style={s.actions}>
              <Pressable onPress={() => setFollowing(v => !v)}><Text style={s.action}>{following ? '✓' : '＋'}</Text><Text style={s.actionLabel}>{following ? 'تتابع' : 'متابعة'}</Text></Pressable>
              <Pressable onPress={() => setLiked(v => !v)}><Text style={[s.action, liked && s.pink]}>{liked ? '♥' : '♡'}</Text><Text style={s.actionLabel}>{liked ? 'أعجبك' : 'إعجاب'}</Text></Pressable>
              <Pressable onPress={() => setSaved(v => !v)}><Text style={[s.action, saved && s.pink]}>{saved ? '★' : '☆'}</Text><Text style={s.actionLabel}>{saved ? 'محفوظ' : 'حفظ'}</Text></Pressable>
              <Pressable onPress={shareVideo}><Text style={s.action}>↗</Text><Text style={s.actionLabel}>مشاركة</Text></Pressable>
            </View>
            <View style={s.caption}>
              <Text style={s.captionTitle}>مرحباً بك في VEXONE 👑</Text>
              <Text style={s.muted}>{videoUri ? 'معاينة فيديو من جهازك — لم يتم نشره.' : 'اكتشف محتوى جديداً وشارك لحظاتك.'}</Text>
            </View>
          </View>
        </>
      ) : (
        <View style={s.placeholder}>
          <Text style={s.placeholderIcon}>{tab === 'اكتشف' ? '⌕' : tab === 'الرسائل' ? '✉' : '◉'}</Text>
          <Text style={s.placeholderTitle}>{tab}</Text>
          <Text style={s.muted}>هذه الواجهة قيد التطوير وستتوفر في التحديثات القادمة.</Text>
          {tab === 'صفحتي' && <Text style={s.muted}>ملفك الشخصي سيظهر هنا.</Text>}
        </View>
      )}
      <View style={[s.bottom,{paddingBottom:Math.max(insets.bottom,12)}]}>
        {TABS.map(item => (
          <Pressable key={item.label} onPress={() => selectTab(item.label)} style={s.tab}>
            <Text style={[s.tabIcon,tab === item.label && s.pink]}>{item.icon}</Text>
            <Text style={[s.tabLabel,tab === item.label && s.pink]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Screen /></SafeAreaProvider>;
}

const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:'#080711'},
  header:{height:56,paddingHorizontal:18,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  brand:{fontSize:25,fontWeight:'900',letterSpacing:1,color:'#fff'},
  pink:{color:'#ee55d3'},
  headerAction:{color:'#fff',fontSize:30},
  categories:{paddingHorizontal:12,paddingVertical:10,gap:8},
  chip:{paddingHorizontal:15,paddingVertical:9,borderRadius:22,backgroundColor:'#19152a'},
  chipActive:{backgroundColor:'#7134c9'},
  chipText:{color:'#fff',fontSize:13},
  video:{flex:1,marginHorizontal:10,marginBottom:10,borderRadius:22,overflow:'hidden',justifyContent:'center'},
  live:{position:'absolute',top:16,left:16,backgroundColor:'#e53c72',paddingHorizontal:12,paddingVertical:6,borderRadius:8,zIndex:2},
  liveText:{color:'#fff',fontWeight:'800'},
  videoCenter:{alignItems:'center',paddingHorizontal:24},
  play:{color:'#fff',fontSize:70,fontWeight:'900'},
  videoTitle:{color:'#fff',fontSize:21,fontWeight:'800',marginTop:12},
  videoSub:{color:'#c6b8df',marginTop:7},
  addVideo:{marginTop:22,backgroundColor:'#7134c9',paddingHorizontal:18,paddingVertical:12,borderRadius:24},
  addVideoText:{color:'#fff',fontWeight:'800'},
  actions:{position:'absolute',right:12,top:'30%',gap:18,zIndex:3,alignItems:'center'},
  action:{fontSize:29,color:'#fff',textAlign:'center'},
  actionLabel:{fontSize:9,color:'#fff',textAlign:'center',marginTop:-3},
  caption:{position:'absolute',bottom:18,left:14,right:72,zIndex:2},
  captionTitle:{color:'#fff',fontWeight:'800',fontSize:16},
  muted:{color:'#b8b0c9',marginTop:6,textAlign:'center'},
  bottom:{minHeight:66,backgroundColor:'#100d1b',borderTopWidth:1,borderTopColor:'#29213c',flexDirection:'row',justifyContent:'space-around',alignItems:'center',paddingTop:8},
  tab:{alignItems:'center',minWidth:55},
  tabIcon:{fontSize:22,color:'#aaa'},
  tabLabel:{fontSize:10,color:'#aaa',marginTop:3},
  placeholder:{flex:1,alignItems:'center',justifyContent:'center',padding:28},
  placeholderIcon:{fontSize:45,color:'#ee55d3',marginBottom:12},
  placeholderTitle:{fontSize:25,color:'#fff',fontWeight:'800'}
});
