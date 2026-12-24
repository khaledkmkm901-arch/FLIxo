import React, { useState } from 'react';
import { StatusBar, View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

const CATEGORIES = ['الكل','موسيقى','كوميديا','رياضة','طبخ','طبيعة','موضة'];
const TABS = [{icon:'⌂',label:'الرئيسية'},{icon:'⌕',label:'اكتشف'},{icon:'＋',label:'إنشاء'},{icon:'✉',label:'الرسائل'},{icon:'◉',label:'صفحتي'}];

function Screen() {
  const [category, setCategory] = useState('الكل');
  const [tab, setTab] = useState('الرئيسية');
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={s.safe} edges={['top','left','right']}>
      <StatusBar barStyle="light-content" backgroundColor="#080711" />
      <View style={s.header}>
        <Text style={s.brand}>VEX<Text style={s.pink}>ONE</Text></Text>
        <Text style={s.headerAction}>⌕　♧</Text>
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
            <LinearGradient colors={['#25134a','#111024','#080711']} style={StyleSheet.absoluteFill} />
            <View style={s.live}><Text style={s.liveText}>● LIVE</Text></View>
            <View style={s.videoCenter}>
              <Text style={s.play}>▶</Text>
              <Text style={s.videoTitle}>عالم واحد، تجربة واحدة</Text>
              <Text style={s.videoSub}>اكتشف محتوى VEXONE</Text>
            </View>
            <View style={s.actions}>
              <Text style={s.action}>＋</Text><Text style={s.action}>♡</Text><Text style={s.action}>▢</Text><Text style={s.action}>↗</Text>
            </View>
            <View style={s.caption}>
              <Text style={s.captionTitle}>مرحباً بك في VEXONE 👑</Text>
              <Text style={s.muted}>ابدأ رحلتك واكتشف مقاطع جديدة.</Text>
            </View>
          </View>
        </>
      ) : (
        <View style={s.placeholder}>
          <Text style={s.placeholderTitle}>{tab}</Text>
          <Text style={s.muted}>هذه الواجهة قيد التجهيز.</Text>
        </View>
      )}
      <View style={[s.bottom,{paddingBottom:Math.max(insets.bottom,12)}]}>
        {TABS.map(item => (
          <Pressable key={item.label} onPress={() => setTab(item.label)} style={s.tab}>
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
  headerAction:{color:'#fff',fontSize:25},
  categories:{paddingHorizontal:12,paddingVertical:10,gap:8},
  chip:{paddingHorizontal:15,paddingVertical:9,borderRadius:22,backgroundColor:'#19152a'},
  chipActive:{backgroundColor:'#7134c9'},
  chipText:{color:'#fff',fontSize:13},
  video:{flex:1,marginHorizontal:10,marginBottom:10,borderRadius:22,overflow:'hidden',justifyContent:'center'},
  live:{position:'absolute',top:16,left:16,backgroundColor:'#e53c72',paddingHorizontal:12,paddingVertical:6,borderRadius:8},
  liveText:{color:'#fff',fontWeight:'800'},
  videoCenter:{alignItems:'center'},
  play:{color:'#fff',fontSize:52,opacity:.9},
  videoTitle:{color:'#fff',fontSize:21,fontWeight:'800',marginTop:12},
  videoSub:{color:'#c6b8df',marginTop:7},
  actions:{position:'absolute',right:14,top:'33%',gap:20},
  action:{fontSize:30,color:'#fff',textAlign:'center'},
  caption:{position:'absolute',bottom:18,left:16},
  captionTitle:{color:'#fff',fontWeight:'800',fontSize:16},
  muted:{color:'#b8b0c9',marginTop:6},
  bottom:{minHeight:66,backgroundColor:'#100d1b',borderTopWidth:1,borderTopColor:'#29213c',flexDirection:'row',justifyContent:'space-around',alignItems:'center',paddingTop:8},
  tab:{alignItems:'center',minWidth:55},
  tabIcon:{fontSize:22,color:'#aaa'},
  tabLabel:{fontSize:10,color:'#aaa',marginTop:3},
  placeholder:{flex:1,alignItems:'center',justifyContent:'center'},
  placeholderTitle:{fontSize:25,color:'#fff',fontWeight:'800'}
});
