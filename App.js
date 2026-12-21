import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, StatusBar, FlatList,
  Dimensions, TextInput, Alert, Image, ScrollView
} from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

const { height, width } = Dimensions.get('window');
const C = { bg:'#080711', panel:'#151321', white:'#FFFFFF', muted:'#B8B3C7', purple:'#8B5CF6', pink:'#F43F9E', blue:'#38BDF8' };

const DEMOS = [
  { id:'1', title:'لحظات جميلة تستحق المشاركة ✨', user:'@flixo_creator', color:'#261044', video:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4' },
  { id:'2', title:'اكتشف العالم من حولك 🌍', user:'@daily_moments', color:'#102B42', video:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4' },
  { id:'3', title:'اصنع يومك بنفسك 💜', user:'@good_vibes', color:'#3B1236', video:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4' }
];

function FeedItem({ item, active, onComment, onProfile }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const player = useVideoPlayer(item.video, p => { p.loop = true; p.muted = false; });
  useEffect(() => {
    if (active) player.play();
    else player.pause();
  }, [active, player]);
  return (
    <View style={s.videoPage}>
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} />
      <View style={s.videoTint} />
      <View style={s.topBar}>
        <Text style={s.logo}>FLI<Text style={{color:C.pink}}>x</Text>o</Text>
        <TouchableOpacity style={s.live} onPress={() => Alert.alert('FLIxo LIVE','واجهة البث المباشر ستكون متاحة عند ربط خدمة البث.')}>
          <View style={s.liveDot}/><Text style={s.liveText}>LIVE</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => Alert.alert('البحث','سيتم تفعيل البحث عند ربط خدمات الحسابات.')}>
          <Ionicons name="search" size={24} color="white"/>
        </TouchableOpacity>
      </View>
      <View style={s.sideActions}>
        <TouchableOpacity style={s.action} onPress={() => setLiked(!liked)}>
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={31} color={liked ? C.pink : 'white'}/>
          <Text style={s.actionLabel}>{liked ? '1.1K' : '1K'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.action} onPress={onComment}>
          <Ionicons name="chatbubble-ellipses-outline" size={29} color="white"/><Text style={s.actionLabel}>تعليق</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.action} onPress={() => Alert.alert('مشاركة','يمكنك مشاركة رابط الفيديو بعد تفعيل النشر.')}>
          <Ionicons name="paper-plane-outline" size={28} color="white"/><Text style={s.actionLabel}>مشاركة</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.action} onPress={() => setSaved(!saved)}>
          <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={28} color={saved ? C.blue : 'white'}/><Text style={s.actionLabel}>{saved ? 'محفوظ' : 'حفظ'}</Text>
        </TouchableOpacity>
      </View>
      <View style={s.caption}>
        <TouchableOpacity onPress={onProfile}><Text style={s.user}>{item.user}</Text></TouchableOpacity>
        <Text style={s.description}>{item.title}</Text>
        <Text style={s.music}>♫ الصوت الأصلي · FLIxo</Text>
      </View>
    </View>
  );
}

export default function App() {
  const [tab, setTab] = useState('الرئيسية');
  const [index, setIndex] = useState(0);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [picked, setPicked] = useState(null);

  const chooseVideo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return Alert.alert('إذن مطلوب','اسمح للتطبيق بالوصول إلى الفيديوهات.');
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes:['videos'], allowsEditing:false, quality:1 });
    if (!result.canceled) {
      setPicked(result.assets[0].uri);
      setTab('إنشاء');
    }
  };

  const openComments = () => {
    Alert.prompt ? Alert.prompt('التعليقات','اكتب تعليقك', t => t && setComments([...comments, t])) :
      Alert.alert('التعليقات', comments.length ? comments.join('\n') : 'لا توجد تعليقات بعد.');
  };

  const renderTab = () => {
    if (tab === 'الرئيسية') return (
      <FlatList data={DEMOS} renderItem={({item}) => <FeedItem item={item} active={DEMOS[index]?.id===item.id} onComment={openComments} onProfile={()=>setTab('حسابي')}/>}
        keyExtractor={x=>x.id} pagingEnabled showsVerticalScrollIndicator={false} onMomentumScrollEnd={e=>setIndex(Math.round(e.nativeEvent.contentOffset.y/height))}/>
    );
    if (tab === 'اكتشف') return <View style={s.page}><Text style={s.pageTitle}>اكتشف</Text><Text style={s.muted}>اكتشف مقاطع وحسابات جديدة</Text><View style={s.searchBox}><Ionicons name="search" color={C.muted} size={20}/><TextInput placeholder="ابحث عن فيديو أو حساب" placeholderTextColor={C.muted} style={s.searchInput}/></View><View style={s.discoverGrid}>{DEMOS.map((v,i)=><TouchableOpacity key={v.id} style={[s.discoverTile,{backgroundColor:v.color}]} onPress={()=>{setIndex(i);setTab('الرئيسية')}}><Ionicons name="play-circle" size={34} color="white"/><Text style={s.tileText}>{v.title}</Text></TouchableOpacity>)}</View></View>;
    if (tab === 'إنشاء') return <View style={s.page}><Text style={s.pageTitle}>إنشاء فيديو</Text><Text style={s.muted}>اختر مقطعاً من هاتفك لمعاينته</Text><TouchableOpacity style={s.upload} onPress={chooseVideo}><Ionicons name="cloud-upload-outline" size={48} color={C.pink}/><Text style={s.uploadTitle}>اختيار فيديو</Text><Text style={s.muted}>من معرض الهاتف</Text></TouchableOpacity>{picked && <Text style={s.description}>تم اختيار فيديو بنجاح. النشر يحتاج إلى خدمة تخزين وحساب.</Text>}</View>;
    if (tab === 'الإشعارات') return <View style={s.page}><Text style={s.pageTitle}>الإشعارات</Text><Text style={s.muted}>ستظهر هنا الإعجابات والتعليقات والمتابعات.</Text></View>;
    return <View style={s.page}><View style={s.profileAvatar}><Ionicons name="person" size={42} color="white"/></View><Text style={s.pageTitle}>حسابي</Text><Text style={s.muted}>@flixo_user</Text><View style={s.stats}><Text style={s.stat}>0{"\n"}متابعون</Text><Text style={s.stat}>0{"\n"}أتابع</Text><Text style={s.stat}>0{"\n"}إعجابات</Text></View><TouchableOpacity style={s.outlineButton} onPress={()=>Alert.alert('الملف الشخصي','تسجيل الحساب سيُضاف عند ربط خدمة المستخدمين.')}>تعديل الملف الشخصي</TouchableOpacity></View>;
  };

  return <View style={s.root}><StatusBar hidden/>{renderTab()}
    <View style={s.bottomNav}>{[
      ['الرئيسية','home'],['اكتشف','compass'],['إنشاء','add-circle'],['الإشعارات','notifications'],['حسابي','person']
    ].map(([name,icon])=><TouchableOpacity key={name} style={s.navItem} onPress={()=>name==='إنشاء'?chooseVideo():setTab(name)}>
      <Ionicons name={icon} size={name==='إنشاء'?31:23} color={tab===name?C.pink:C.muted}/><Text style={[s.navText,{color:tab===name?C.pink:C.muted}]}>{name}</Text>
    </TouchableOpacity>)}</View>
  </View>;
}

const s = StyleSheet.create({
  root:{flex:1,backgroundColor:C.bg}, videoPage:{height,width,backgroundColor:'#171322',justifyContent:'flex-end'},
  videoTint:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(0,0,0,0.12)'},
  topBar:{position:'absolute',top:45,left:20,right:20,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  logo:{fontSize:29,fontWeight:'900',color:'white',letterSpacing:-1}, live:{flexDirection:'row',alignItems:'center',backgroundColor:'rgba(244,63,158,0.8)',paddingHorizontal:12,paddingVertical:6,borderRadius:18},
  liveDot:{width:7,height:7,borderRadius:5,backgroundColor:'white',marginRight:6},liveText:{color:'white',fontWeight:'900',fontSize:11},
  sideActions:{position:'absolute',right:14,bottom:125,alignItems:'center',gap:21},action:{alignItems:'center',gap:4},actionLabel:{color:'white',fontSize:11,fontWeight:'700'},
  caption:{position:'absolute',left:18,right:85,bottom:130},user:{color:'white',fontWeight:'900',fontSize:15,marginBottom:8},description:{color:'white',fontSize:14,fontWeight:'600',lineHeight:22},music:{color:'white',fontSize:12,marginTop:9},
  bottomNav:{height:66,backgroundColor:'#100E1A',flexDirection:'row',alignItems:'center',justifyContent:'space-around',borderTopWidth:1,borderTopColor:'#292438',paddingBottom:5},
  navItem:{alignItems:'center',justifyContent:'center',gap:2,flex:1},navText:{fontSize:10,fontWeight:'700'},
  page:{flex:1,backgroundColor:C.bg,paddingTop:65,paddingHorizontal:20,alignItems:'center'},pageTitle:{fontSize:27,color:'white',fontWeight:'900',marginBottom:10},muted:{color:C.muted,fontSize:14,textAlign:'center'},
  searchBox:{marginTop:25,backgroundColor:C.panel,borderRadius:14,paddingHorizontal:14,flexDirection:'row',alignItems:'center',width:'100%',height:48},searchInput:{color:'white',flex:1,textAlign:'right',paddingHorizontal:10},
  discoverGrid:{marginTop:20,width:'100%',gap:10},discoverTile:{height:110,borderRadius:16,padding:15,justifyContent:'space-between'},tileText:{color:'white',fontWeight:'700'},
  upload:{marginTop:50,width:'100%',height:220,borderRadius:22,borderWidth:1,borderColor:'#57416D',borderStyle:'dashed',alignItems:'center',justifyContent:'center',gap:10,backgroundColor:'#151020'},uploadTitle:{color:'white',fontWeight:'800',fontSize:18},
  profileAvatar:{width:90,height:90,borderRadius:50,backgroundColor:C.purple,alignItems:'center',justifyContent:'center',marginBottom:15},stats:{flexDirection:'row',justifyContent:'space-around',width:'100%',marginVertical:28},stat:{color:'white',textAlign:'center',fontWeight:'700',lineHeight:26},outlineButton:{borderWidth:1,borderColor:C.purple,paddingVertical:12,paddingHorizontal:35,borderRadius:25,marginTop:10,color:'white'}
});
