import React, { useEffect, useRef, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, BackHandler, Share, StatusBar, View, Text, StyleSheet, Pressable, ScrollView, TextInput, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system/legacy';
import { addText, execute, listFilters, escapeFilterValue } from 'munim-ffmpeg';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { VideoView, useVideoPlayer } from 'expo-video';

const CATEGORIES = ['الكل','موسيقى','كوميديا','رياضة','طبخ','طبيعة','موضة'];
const FILTERS=[{id:'normal',name:'طبيعي',color:'transparent'},{id:'cinema',name:'سينمائي',color:'rgba(20,8,35,0.22)'},{id:'warm',name:'دافئ',color:'rgba(255,145,55,0.20)'},{id:'violet',name:'بنفسجي',color:'rgba(145,55,255,0.23)'},{id:'cool',name:'بارد',color:'rgba(45,145,255,0.20)'},{id:'rose',name:'وردي',color:'rgba(255,65,165,0.20)'}];
const TABS = [{icon:'●',label:'صفحتي'},{icon:'▤',label:'الرسائل'},{icon:'＋',label:'إنشاء'},{icon:'◉',label:'اكتشف'},{icon:'⌂',label:'الرئيسية'}];
const PINK='#ee55d3', PURPLE='#7134c9', BG='#080711', PANEL='#171226';

const SMART_STICKERS = [
  {id:'hello',label:'مرحبا',keywords:['مرحبا','اهلا','أهلا','هلا','السلام عليكم'],art:'👋',caption:'يا هلا!'},
  {id:'love',label:'أحبك',keywords:['احبك','أحبك','بحبك','love'],art:'💗',caption:'أنت غالي!'},
  {id:'thanks',label:'شكراً',keywords:['شكرا','شكراً','مشكور','ممتن'],art:'🥰',caption:'من القلب!'},
  {id:'congrats',label:'مبروك',keywords:['مبروك','تهانينا','نجاح','فزت'],art:'🎉',caption:'تستاهل الفرحة!'},
  {id:'miss',label:'اشتقت لك',keywords:['اشتقت','وحشتني','مشتاق'],art:'🥹',caption:'كثيراً!'},
  {id:'sorry',label:'آسف',keywords:['اسف','آسف','اعتذر','سامحني'],art:'🥺',caption:'حقك عليّ'},
  {id:'laugh',label:'ضحك',keywords:['هههه','ضحك','مضحك','😂'],art:'🤣',caption:'متت من الضحك!'},
  {id:'goodnight',label:'تصبح على خير',keywords:['تصبح على خير','تصبحون على خير','ليلة سعيدة'],art:'🌙',caption:'أحلام سعيدة'},
  {id:'wow',label:'واو!',keywords:['واو','مذهل','رائع','مدهش'],art:'🤩',caption:'يا له من شيء!'},
  {id:'sad',label:'حزين',keywords:['حزين','زعلان','متضايق','حزن'],art:'😢',caption:'أنا معك'}
];
function normalizeStickerText(value){
  return String(value||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ًٌٍَُِّْـ]/g,'').replace(/[^\\p{L}\\p{N}\\s]/gu,' ').replace(/\\s+/g,' ').trim();
}

function VideoPreview({uri,onProgress,onComplete}) {
  const player=useVideoPlayer(uri,p=>{p.loop=true;p.play();});
  const callbacks=useRef({onProgress,onComplete});
  useEffect(()=>{callbacks.current={onProgress,onComplete};},[onProgress,onComplete]);
  useEffect(()=>{
    player.timeUpdateEventInterval=1;
    const timeSub=player.addListener('timeUpdate',event=>callbacks.current.onProgress?.(event.currentTime||0));
    const endSub=player.addListener('playToEnd',()=>callbacks.current.onComplete?.());
    return ()=>{timeSub.remove();endSub.remove();};
  },[player]);
  return <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls />;
}
function Action({label,onPress,icon='›'}) {
  return <Pressable onPress={onPress} style={s.actionRow}><Text style={s.actionArrow}>{icon}</Text><Text style={s.actionRowText}>{label}</Text></Pressable>;
}
function Pill({children,active,onPress}) {
  return <Pressable onPress={onPress} style={[s.pill,active&&s.pillActive]}><Text style={s.pillText}>{children}</Text></Pressable>;
}
function Screen() {
  const [tab,setTab]=useState('الرئيسية');
  const [createTool,setCreateTool]=useState(null);
  const [category,setCategory]=useState('الكل');
  const [preferredCategories,setPreferredCategories]=useState([]);
  const [preferencesLoaded,setPreferencesLoaded]=useState(false);
  const [showInterestSetup,setShowInterestSetup]=useState(false);
  const [videoUri,setVideoUri]=useState(null);
  const [imageUri,setImageUri]=useState(null);
  const [mediaType,setMediaType]=useState('video');
  const [mediaSource,setMediaSource]=useState('library');
  const [aiEditMode,setAiEditMode]=useState('ترتيب المكان');
  const [aiEditPrompt,setAiEditPrompt]=useState('');
  const [selectedFilter,setSelectedFilter]=useState('normal');
  const [videoTitle,setVideoTitle]=useState('');
  const [displayName,setDisplayName]=useState('عضو VEXONE');
  const [profileEditing,setProfileEditing]=useState(false);
  const [userHandle,setUserHandle]=useState('vexone_creator');
  const [liked,setLiked]=useState(false);
  const [saved,setSaved]=useState(false);
  const [following,setFollowing]=useState(false);
  // Story indicator stays hidden until an active story is available for the video creator.
  const [creatorHasActiveStory,setCreatorHasActiveStory]=useState(false);
  const [search,setSearch]=useState('');
  const [message,setMessage]=useState('');
  const [messages,setMessages]=useState([]);
  const [avatar,setAvatar]=useState('🧑‍🚀');
  const [avatarImageUri,setAvatarImageUri]=useState(null);
  const [avatarMode,setAvatarMode]=useState('manual');
  const [avatarSkin,setAvatarSkin]=useState('#d99b78');
  const [avatarHair,setAvatarHair]=useState('🦱');
  const [avatarEyes,setAvatarEyes]=useState('👀');
  const [avatarOutfit,setAvatarOutfit]=useState('👕');
  const [avatarAccessory,setAvatarAccessory]=useState('✨');
  const [avatarSavedLooks,setAvatarSavedLooks]=useState([]);
  const [avatarEditorTab,setAvatarEditorTab]=useState('الشخصية');
  const [avatarAiPrompt,setAvatarAiPrompt]=useState('');
  const [avatarAiStyle,setAvatarAiStyle]=useState('3D كرتوني واقعي');
  const [avatarHydrated,setAvatarHydrated]=useState(false);
  const [comments,setComments]=useState([]);
  const [comment,setComment]=useState('');
  const [liveStarted,setLiveStarted]=useState(false);
  const [muted,setMuted]=useState(false);
  const analyticsQueue=useRef(Promise.resolve());
  const lastWatchedSecond=useRef(0);
  const lastSavedWatchSecond=useRef(0);
  const insets=useSafeAreaInsets();
  useEffect(()=>{
    let active=true;
    (async()=>{
      try{
        const raw=await AsyncStorage.getItem('vexone.contentPreferences.v1');
        if(raw&&active){const saved=JSON.parse(raw);if(Array.isArray(saved.categories))setPreferredCategories(saved.categories);}
        else if(active)setShowInterestSetup(true);
      }catch(e){if(active)setShowInterestSetup(true);}
      if(active)setPreferencesLoaded(true);
    })();
    return ()=>{active=false;};
  },[]);
  useEffect(()=>{
    let active=true;
    (async()=>{
      try{
        const raw=await AsyncStorage.getItem('vexone.avatarStudio.v1');
        if(raw&&active){
          const saved=JSON.parse(raw);
          if(saved.skin)setAvatarSkin(saved.skin);
          if(saved.hair)setAvatarHair(saved.hair);
          if(saved.eyes)setAvatarEyes(saved.eyes);
          if(saved.outfit)setAvatarOutfit(saved.outfit);
          if(saved.accessory)setAvatarAccessory(saved.accessory);
          if(saved.emoji)setAvatar(saved.emoji);
          if(saved.mode)setAvatarMode(saved.mode);
          if(saved.image)setAvatarImageUri(saved.image);
          if(Array.isArray(saved.looks))setAvatarSavedLooks(saved.looks);
          if(saved.prompt)setAvatarAiPrompt(saved.prompt);
          if(saved.style)setAvatarAiStyle(saved.style);
          if(saved.tab)setAvatarEditorTab(saved.tab);
        }
      }catch(e){}
      if(active)setAvatarHydrated(true);
    })();
    return ()=>{active=false;};
  },[]);
  useEffect(()=>{
    if(!avatarHydrated)return;
    const data={skin:avatarSkin,hair:avatarHair,eyes:avatarEyes,outfit:avatarOutfit,accessory:avatarAccessory,emoji:avatar,mode:avatarMode,image:avatarImageUri,looks:avatarSavedLooks,prompt:avatarAiPrompt,style:avatarAiStyle,tab:avatarEditorTab};
    AsyncStorage.setItem('vexone.avatarStudio.v1',JSON.stringify(data)).catch(()=>{});
  },[avatarHydrated,avatarSkin,avatarHair,avatarEyes,avatarOutfit,avatarAccessory,avatar,avatarMode,avatarImageUri,avatarSavedLooks,avatarAiPrompt,avatarAiStyle,avatarEditorTab]);
  useEffect(()=>{
    const subscription=BackHandler.addEventListener('hardwareBackPress',()=>{
      if(tab!=='الرئيسية'){
        setTab('الرئيسية');
        return true;
      }
      if(videoUri){
        setVideoUri(null);
        return true;
      }
      return false;
    });
    return ()=>subscription.remove();
  },[tab,videoUri]);
  function recordAnalyticsEvent(eventType,details={}){
    const event={type:eventType,category:category==='الكل'?'غير مصنف':category,seconds:Number(details.seconds||0),at:Date.now()};
    analyticsQueue.current=analyticsQueue.current.then(async()=>{
      const raw=await AsyncStorage.getItem('vexone.watchAnalytics.v1');
      const data=raw?JSON.parse(raw):{version:1,events:[],categories:{},totals:{views:0,watchSeconds:0,completions:0,likes:0,saves:0,shares:0,comments:0,follows:0,skips:0}};
      data.events.push(event);
      if(data.events.length>1000)data.events=data.events.slice(-1000);
      const stats=data.categories[event.category]||(data.categories[event.category]={views:0,watchSeconds:0,completions:0,likes:0,saves:0,shares:0,comments:0,follows:0,skips:0});
      if(eventType==='view'){stats.views++;data.totals.views++;}
      if(eventType==='watch_progress'){stats.watchSeconds+=event.seconds;data.totals.watchSeconds+=event.seconds;}
      if(eventType==='completion'){stats.completions++;data.totals.completions++;}
      if(eventType==='like'){stats.likes++;data.totals.likes++;}
      if(eventType==='save'){stats.saves++;data.totals.saves++;}
      if(eventType==='share'){stats.shares++;data.totals.shares++;}
      if(eventType==='comment'){stats.comments++;data.totals.comments++;}
      if(eventType==='follow'){stats.follows++;data.totals.follows++;}
      if(eventType==='skip'){stats.skips++;data.totals.skips++;}
      await AsyncStorage.setItem('vexone.watchAnalytics.v1',JSON.stringify(data));
    }).catch(()=>{});
  }
  function handlePlaybackProgress(currentTime){
    const second=Math.max(0,Math.floor(currentTime));
    if(second<lastWatchedSecond.current){lastWatchedSecond.current=second;lastSavedWatchSecond.current=second;return;}
    lastWatchedSecond.current=second;
    const pending=second-lastSavedWatchSecond.current;
    if(pending>=5){recordAnalyticsEvent('watch_progress',{seconds:pending});lastSavedWatchSecond.current=second;}
  }
  function handlePlaybackComplete(){
    const remainder=Math.max(0,lastWatchedSecond.current-lastSavedWatchSecond.current);
    if(remainder)recordAnalyticsEvent('watch_progress',{seconds:remainder});
    lastSavedWatchSecond.current=0;lastWatchedSecond.current=0;
    recordAnalyticsEvent('completion');
  }
  useEffect(()=>{
    if(videoUri){lastWatchedSecond.current=0;lastSavedWatchSecond.current=0;recordAnalyticsEvent('view');}
  },[videoUri]);
  const followerCount=1250;
  const frameLevel=followerCount>10000000?'supreme':followerCount>=1000000?'legendary':followerCount>=100000?'gold':followerCount>=10000?'silver':followerCount>=1000?'bronze':'none';
  const frameLabel=frameLevel==='supreme'?'التاج الملكي الماسي':frameLevel==='legendary'?'التاج الأسطوري':frameLevel==='gold'?'التاج الذهبي':frameLevel==='silver'?'التاج الفضي':frameLevel==='bronze'?'التاج البرونزي':'لا يوجد تاج بعد';
  const immersive=tab==='الرئيسية'&&!!videoUri;

  function setPickedMedia(asset,source='library'){
    if(!asset?.uri)return;
    const type=asset.type==='video'?'video':'image';
    setMediaType(type);setMediaSource(source);setVideoUri(type==='video'?asset.uri:null);setImageUri(type==='image'?asset.uri:null);
    setTab('إنشاء');setSelectedFilter('normal');setLiked(false);setSaved(false);
    lastWatchedSecond.current=0;lastSavedWatchSecond.current=0;
  }
  async function chooseMedia(){
    try{
      const p=await ImagePicker.requestMediaLibraryPermissionsAsync();
      if(!p.granted){Alert.alert('إذن مطلوب','اسمح بالوصول إلى الصور والفيديوهات في هاتفك.');return;}
      const r=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images','videos'],allowsEditing:false,videoMaxDuration:180,quality:1});
      if(!r.canceled&&r.assets?.[0])setPickedMedia(r.assets[0]);
    }catch(e){Alert.alert('تعذر فتح المعرض','حاول مرة أخرى.');}
  }
  async function captureMedia(type){
    try{
      const p=await ImagePicker.requestCameraPermissionsAsync();
      if(!p.granted){Alert.alert('إذن الكاميرا مطلوب','اسمح للتطبيق باستخدام الكاميرا والميكروفون لتصوير الفيديو.');return;}
      const r=await ImagePicker.launchCameraAsync({mediaTypes:type==='video'?['videos']:['images'],allowsEditing:false,videoMaxDuration:180,quality:1});
      if(!r.canceled&&r.assets?.[0])setPickedMedia(r.assets[0],'capture');
    }catch(e){Alert.alert('تعذر تشغيل الكاميرا','تأكد من منح أذونات الكاميرا ثم حاول مجدداً.');}
  }
  async function saveToPhone(){
    const uri=mediaType==='video'?videoUri:imageUri;
    if(!uri){Alert.alert('لا يوجد محتوى','صوّر أو اختر صورة أو فيديو أولاً.');return;}
    let textFile=null;
    try{
      const permission=await MediaLibrary.requestPermissionsAsync(true);
      if(!permission.granted){Alert.alert('إذن الحفظ مطلوب','اسمح للتطبيق بإضافة الصور والفيديوهات إلى معرض الهاتف.');return;}
      const safeName=(displayName||'عضو VEXONE').trim().replace(/[{}]/g,'').slice(0,40);
      const safeHandle=(userHandle||'vexone_creator').trim().replace(/^@/,'').replace(/[{}]/g,'').slice(0,30);
      const outputUri=`${FileSystem.cacheDirectory}vexone-watermarked-${Date.now()}.${mediaType==='video'?'mp4':'jpg'}`;
      const availableFilters=await listFilters();
      if(!availableFilters.includes('subtitles'))throw new Error('مرشح دمج العلامة المائية غير متاح في هذه النسخة.');
      textFile=`${FileSystem.cacheDirectory}vexone-watermark-${Date.now()}.ass`;
      const assContent=`[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,38,&H20FFFFFF,&H000000FF,&H90000000,&H70000000,1,0,0,0,100,100,0,0,3,1.5,0,1,34,34,42,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,9:59:59.00,Default,,0,0,0,,{\\c&H0058A8FF&}VEX{\\c&H00A34CFF&}ONE{\\c&H0058A8FF&}  {\\c&H0058D7F5&}@${safeHandle}{\\c&H00FFFFFF&}  {\\c&H00E5C15A&}♛{\\c&H00FFFFFF&}  ${safeName}
`;
      await FileSystem.writeAsStringAsync(textFile,assContent,{encoding:FileSystem.EncodingType.UTF8});
      const filter=`subtitles=filename=${escapeFilterValue(textFile)}`;
      const args=mediaType==='video'
        ? ['-y','-i',uri,'-vf',filter,'-c:a','copy','-movflags','+faststart',outputUri]
        : ['-y','-i',uri,'-vf',filter,'-frames:v','1','-q:v','2',outputUri];
      const result=await execute(args);
      if(!result.success)throw new Error(result.failStackTrace||result.output||'تعذرت معالجة الملف.');
      const info=await FileSystem.getInfoAsync(outputUri);
      if(!info.exists||!info.size)throw new Error('لم يتم إنشاء الملف النهائي بعلامته المائية.');
      await MediaLibrary.saveToLibraryAsync(outputUri);
      Alert.alert('تم الحفظ','تم حفظ نسخة تحمل علامة VEXONE واسم المستخدم داخل الملف.');
    }catch(e){
      Alert.alert('تعذرت إضافة العلامة المائية',String(e?.message||'حدث خطأ أثناء معالجة الملف. لم نحفظ النسخة الأصلية على أنها تحمل علامة مائية.'));
    }finally{
      if(textFile){FileSystem.deleteAsync(textFile,{idempotent:true}).catch(()=>{});}
    }
  }
  function publishMedia(){
    if(!videoUri&&!imageUri){Alert.alert('لا يوجد محتوى','صوّر أو اختر صورة أو فيديو أولاً.');return;}
    Alert.alert('النشر غير مفعّل بعد','النشر المباشر غير مفعّل بعد لعدم وجود خادم وحسابات متصلة. عند تفعيل النشر سيُرفع الملف المعالج بعلامة VEXONE واسم الحساب، ويمكنك الآن حفظ النسخة المعالجة على هاتفك.');
  }
  function share(){recordAnalyticsEvent('share');Share.share({message:'اكتشف VEXONE — عالم واحد، تجربة واحدة.'}).catch(()=>{});}
  function go(label){setTab(label);}
  function sendMessage(){if(message.trim()){setMessages(v=>[...v,{type:'text',text:message.trim()}]);setMessage('');}}
  function sendSmartSticker(sticker){setMessages(v=>[...v,{type:'sticker',label:sticker.label,art:sticker.art,caption:sticker.caption}]);setMessage('');}
  async function chooseAvatarPhoto(useCamera=false){
    try{
      const permission=useCamera?await ImagePicker.requestCameraPermissionsAsync():await ImagePicker.requestMediaLibraryPermissionsAsync();
      if(!permission.granted){Alert.alert('إذن مطلوب','اسمح بالوصول إلى الكاميرا أو الصور لاختيار صورة الأفاتار.');return;}
      const result=useCamera?await ImagePicker.launchCameraAsync({mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:1}):await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:1});
      if(!result.canceled&&result.assets?.[0]?.uri){setAvatarImageUri(result.assets[0].uri);setAvatarMode('photo');}
    }catch(e){Alert.alert('تعذر اختيار الصورة','حاول مرة أخرى.');}
  }
  function saveAvatarLook(){
    const look={id:String(Date.now()),skin:avatarSkin,hair:avatarHair,eyes:avatarEyes,outfit:avatarOutfit,accessory:avatarAccessory,emoji:avatar,image:avatarImageUri};
    setAvatarSavedLooks(v=>[look,...v.filter(item=>item.skin!==look.skin||item.hair!==look.hair||item.eyes!==look.eyes||item.outfit!==look.outfit||item.accessory!==look.accessory)].slice(0,10));
    Alert.alert('تم حفظ الإطلالة','حُفظت على هذا الهاتف، وستبقى بعد إغلاق التطبيق.');
  }
  function sendComment(){if(comment.trim()){recordAnalyticsEvent('comment');setComments(v=>[...v,comment.trim()]);setComment('');}}
  function openLive(){setTab('البث المباشر');}
  const header=()=> <View style={s.header}>
    <Pressable onPress={()=>setTab('الرئيسية')}><View style={s.brandMark}><Text style={s.brandCrown}>♛</Text><Text style={s.brand}><Text style={s.brandV}>V</Text><Text style={s.brandE}>E</Text><Text style={s.brandX}>X</Text><Text style={s.brandO}>O</Text><Text style={s.brandN}>N</Text><Text style={s.brandLast}>E</Text></Text></View></Pressable>
    <View style={s.headerRight}>
      <Pressable onPress={openLive} style={s.liveButton}><Text style={s.liveButtonText}>● LIVE</Text></Pressable>
      <Pressable onPress={()=>setTab('اكتشف')}><Text style={s.headerAction}>⌕</Text></Pressable>
    </View>
  </View>;
  const interestSetup=()=> <ScrollView contentContainerStyle={[s.page,{flexGrow:1,justifyContent:'center'}]}>
    <Text style={s.pageTitle}>ما المحتوى الذي تحب مشاهدته؟</Text>
    <Text style={s.note}>اختر اهتماماتك مرة واحدة. سنستخدمها لتخصيص اقتراحاتك، ويمكن تغييرها لاحقاً من الإعدادات.</Text>
    <View style={s.wrap}>{CATEGORIES.filter(x=>x!=='الكل').map(x=>{const active=preferredCategories.includes(x);return <Pill key={x} active={active} onPress={()=>setPreferredCategories(v=>active?v.filter(y=>y!==x):[...v,x])}>{(active?'✓ ':'')+x}</Pill>;})}</View>
    <Pressable style={s.primary} onPress={async()=>{if(!preferredCategories.length){Alert.alert('اختر اهتماماً واحداً على الأقل','حدد مجالاً أو أكثر لتخصيص اقتراحاتك.');return;}try{await AsyncStorage.setItem('vexone.contentPreferences.v1',JSON.stringify({categories:preferredCategories}));const raw=await AsyncStorage.getItem('vexone.watchAnalytics.v1');const data=raw?JSON.parse(raw):{version:1,events:[],categories:{},totals:{views:0,watchSeconds:0,completions:0,likes:0,saves:0,shares:0,comments:0,follows:0,skips:0}};for(const name of preferredCategories){if(!data.categories[name])data.categories[name]={views:0,watchSeconds:0,completions:0,likes:0,saves:0,shares:0,comments:0,follows:0,skips:0};}await AsyncStorage.setItem('vexone.watchAnalytics.v1',JSON.stringify(data));setShowInterestSetup(false);}catch(e){Alert.alert('تعذر الحفظ','حاول مرة أخرى.');}}}><Text style={s.primaryText}>حفظ الاختيارات والمتابعة</Text></Pressable>
    <Text style={s.note}>يمكنك تخطي الاختيار لاحقاً، وسيعتمد ترتيب المحتوى على تفاعلك عند توفر بيانات مشاهدة فعلية.</Text>
  </ScrollView>;
  const home=()=> <View style={s.main}>
    <View style={s.video}>
      {videoUri?<VideoPreview uri={videoUri} onProgress={handlePlaybackProgress} onComplete={handlePlaybackComplete}/>:<LinearGradient colors={['#482078','#17132c',BG]} style={StyleSheet.absoluteFill}/>}
      <View style={s.videoBrand}><Text style={s.videoBrandText}>● VEXONE</Text></View>
      {videoUri&&<Pressable onPress={()=>{if(lastWatchedSecond.current<5)recordAnalyticsEvent('skip');const remainder=Math.max(0,lastWatchedSecond.current-lastSavedWatchSecond.current);if(remainder)recordAnalyticsEvent('watch_progress',{seconds:remainder});lastWatchedSecond.current=0;lastSavedWatchSecond.current=0;setVideoUri(null);setTab('الرئيسية');}} style={s.videoClose}><Text style={s.videoCloseText}>✕ إغلاق</Text></Pressable>}
      {!videoUri&&<View style={s.videoCenter}><Text style={s.play}>V</Text><Text style={s.videoTitle}>عالم واحد، تجربة واحدة</Text><Text style={s.muted}>اكتشف وشارك لحظاتك مع العالم</Text><Pressable style={s.primary} onPress={chooseMedia}><Text style={s.primaryText}>＋ اختر فيديو من هاتفك</Text></Pressable></View>}
      <View style={s.videoActions}>
        <Pressable style={s.videoActionItem} onPress={()=>setFollowing(v=>{recordAnalyticsEvent('follow');return !v;})}>
          <View style={s.videoCreatorAvatarWrap}>
            <View style={[s.videoCreatorAvatarRing,creatorHasActiveStory&&s.videoCreatorStoryRing,frameLevel==='bronze'&&s.videoCreatorBronzeRing,frameLevel==='silver'&&s.videoCreatorSilverRing,frameLevel==='gold'&&s.videoCreatorGoldRing,frameLevel==='legendary'&&s.videoCreatorLegendaryRing,frameLevel==='supreme'&&s.videoCreatorSupremeRing]}>
              <View style={s.videoCreatorAvatar}>
                {avatarImageUri?<Image source={{uri:avatarImageUri}} style={s.videoCreatorAvatarImage}/>:<Text style={s.videoCreatorAvatarEmoji}>{avatar||'👤'}</Text>}
              </View>
              <View style={[s.videoCreatorFollowBadge,following&&s.videoCreatorFollowBadgeActive]}><MaterialCommunityIcons name={following?'check':'plus'} size={13} color="#fff"/></View>
              {creatorHasActiveStory&&<View style={s.videoCreatorStoryDot}><MaterialCommunityIcons name="play" size={8} color="#fff"/></View>}
            </View>
            {frameLevel!=='none'&&<View style={[s.videoCreatorCrown,frameLevel==='bronze'&&s.videoCreatorCrownBronze,frameLevel==='silver'&&s.videoCreatorCrownSilver,frameLevel==='gold'&&s.videoCreatorCrownGold,frameLevel==='legendary'&&s.videoCreatorCrownLegendary,frameLevel==='supreme'&&s.videoCreatorCrownSupreme]}><Text style={[s.videoCreatorCrownGlyph,frameLevel==='bronze'&&s.videoCreatorCrownGlyphBronze,frameLevel==='silver'&&s.videoCreatorCrownGlyphSilver,frameLevel==='gold'&&s.videoCreatorCrownGlyphGold,frameLevel==='legendary'&&s.videoCreatorCrownGlyphLegendary,frameLevel==='supreme'&&s.videoCreatorCrownGlyphSupreme]}>♛</Text></View>}
          </View>
          <Text style={s.actionLabel}>{following?'تتابع':'متابعة'}</Text>
        </Pressable>
        <Pressable style={s.videoActionItem} onPress={()=>setLiked(v=>{if(!v)recordAnalyticsEvent('like');return !v;})}><View style={[s.videoActionCircle,s.videoLikeCircle,liked&&s.videoActionLikeActive]}><MaterialCommunityIcons name={liked?'heart':'heart-outline'} size={30} color={liked?'#ff45b8':'#ffffff'}/></View><Text style={[s.actionLabel,liked&&s.videoActionLabelActive]}>إعجاب</Text></Pressable>
        <Pressable style={s.videoActionItem} onPress={()=>setTab('التعليقات')}><View style={[s.videoActionCircle,s.videoCommentCircle]}><MaterialCommunityIcons name="chat-processing-outline" size={27} color="#ffffff"/></View><Text style={s.actionLabel}>تعليقات</Text></Pressable>
        <Pressable style={s.videoActionItem} onPress={()=>setSaved(v=>{if(!v)recordAnalyticsEvent('save');return !v;})}><View style={[s.videoActionCircle,s.videoSaveCircle,saved&&s.videoSaveActive]}><MaterialCommunityIcons name={saved?'bookmark':'bookmark-outline'} size={28} color={saved?'#9ceaff':'#ffffff'}/></View><Text style={[s.actionLabel,saved&&s.videoSaveLabelActive]}>حفظ</Text></Pressable>
        <Pressable style={s.videoActionItem} onPress={share}><View style={s.videoActionCircle}><MaterialCommunityIcons name="share-variant" size={26} color="#ffffff"/></View><Text style={s.actionLabel}>مشاركة</Text></Pressable>
      </View>
      <View style={s.videoCaption}><Text style={s.captionTitle}>{videoUri?(videoTitle||'فيديو من جهازك'):'مرحباً بك في VEXONE 👑'}</Text><Text style={s.captionText}>{videoUri?'معاينة محلية — لم يتم رفع الفيديو أو نشره.':'منصتك لاكتشاف الفيديوهات وصناعة المحتوى.'}</Text></View>
    </View>
  </View>;
  const explore=()=> <ScrollView contentContainerStyle={s.page}>
    <Text style={s.pageTitle}>اكتشف VEXONE</Text><TextInput value={search} onChangeText={setSearch} placeholder="ابحث عن فيديو أو مستخدم أو وسم..." placeholderTextColor="#827990" style={s.input}/>
    <Text style={s.sectionTitle}>التصنيفات</Text><View style={s.wrap}>{CATEGORIES.map(x=><Pill key={x} active={category===x} onPress={()=>setCategory(x)}>{x}</Pill>)}</View>
    <Text style={s.sectionTitle}>الأكثر رواجاً</Text>
    {['تحدي VEXONE الأسبوعي','لحظات إبداعية','مواهب وموسيقى','رياضة ولياقة'].map((x,i)=><View key={x} style={s.listCard}><Text style={s.cardEmoji}>{['🔥','✨','🎵','⚽'][i]}</Text><View style={s.cardBody}><Text style={s.cardTitle}>{x}</Text><Text style={s.muted}>اكتشف محتوى جديداً من مجتمع VEXONE</Text></View></View>)}
    <Text style={s.note}>المحتوى المعروض هنا تجريبي إلى حين ربط قاعدة بيانات ومحتوى المستخدمين.</Text>
  </ScrollView>;
  const create=()=>{
    if(createTool){
      const titles={ai:'VEXONE AI Studio',filters:'الفلاتر والتأثيرات',caption:'وصف المنشور',watermark:'العلامة المائية'};
      return <ScrollView contentContainerStyle={s.page}>
        <Pressable style={s.toolBack} onPress={()=>setCreateTool(null)}><Text style={s.toolBackText}>‹ رجوع إلى الاستوديو</Text></Pressable>
        <Text style={s.pageTitle}>{titles[createTool]}</Text>
        {createTool==='ai'&&<View style={s.aiStudioCard}>
          <Text style={s.sectionTitle}>✦ ماذا تريد أن يغيّر الذكاء الاصطناعي؟</Text>
          <View style={s.wrap}>{['ترتيب المكان','تغيير الخلفية','إزالة عناصر','تحسين الجودة','تغيير الأجواء'].map(x=><Pill key={x} active={aiEditMode===x} onPress={()=>setAiEditMode(x)}>{x}</Pill>)}</View>
          <TextInput value={aiEditPrompt} onChangeText={setAiEditPrompt} multiline placeholder="اكتب وصف التعديل الذي تريده..." placeholderTextColor="#827990" style={[s.input,s.aiPrompt]}/>
          <Pressable style={s.publishButton} onPress={()=>Alert.alert('VEXONE AI','واجهة الطلب جاهزة، لكن التعديل الفعلي يحتاج إلى ربط خدمة ذكاء اصطناعي وخادم آمن. لم يتم تغيير الملف بعد.')}><Text style={s.primaryText}>✦ تجهيز طلب التعديل</Text></Pressable>
          <Text style={s.filterNote}>لن تتغير الصورة أو الفيديو حتى يتم توصيل محرك AI.</Text>
        </View>}
        {createTool==='filters'&&<><Text style={s.muted}>اختر تأثيراً لمعاينة ألوان المحتوى.</Text><View style={s.filterGrid}>{FILTERS.map(f=><Pressable key={f.id} onPress={()=>setSelectedFilter(f.id)} style={[s.filterChip,selectedFilter===f.id&&s.filterChipActive]}><View style={[s.filterSwatch,{backgroundColor:f.color==='transparent'?'#54466b':f.color}]}/><Text style={s.filterText}>{f.name}</Text></Pressable>)}</View><Text style={s.filterNote}>الفلاتر للمعاينة البصرية فقط حالياً، ولا تُدمج في الملف النهائي بعد.</Text></>}
        {createTool==='caption'&&<><Text style={s.muted}>اكتب عنواناً أو وصفاً يظهر مع منشورك.</Text><TextInput value={videoTitle} onChangeText={setVideoTitle} multiline placeholder="اكتب وصفاً أو عنواناً للمحتوى..." placeholderTextColor="#827990" style={[s.input,s.aiPrompt]}/></>}
        {createTool==='watermark'&&<><Text style={s.muted}>معاينة العلامة المائية على المحتوى.</Text><View style={s.watermarkToolPreview}><Text style={s.exportWatermarkCrown}>♛</Text><Text style={s.exportWatermarkBrand}>VEXONE</Text><Text style={s.exportWatermarkName}>{displayName} · @{userHandle}</Text></View></>}
        <Pressable style={s.primary} onPress={()=>setCreateTool(null)}><Text style={s.primaryText}>تم — العودة إلى المعاينة</Text></Pressable>
      </ScrollView>;
    }
    return <ScrollView contentContainerStyle={s.page}>
    <Text style={s.pageTitle}>استوديو VEXONE</Text>
    <Text style={s.muted}>صوّر لحظتك أو اختر صورة وفيديو من هاتفك، ثم أضف لمستك الخاصة.</Text>
    <View style={s.createActions}>
      <Pressable style={s.createAction} onPress={()=>captureMedia('video')}><Text style={s.createActionIcon}>▣</Text><Text style={s.createActionTitle}>تصوير فيديو</Text><Text style={s.createActionHint}>افتح الكاميرا</Text></Pressable>
      <Pressable style={s.createAction} onPress={()=>captureMedia('image')}><Text style={s.createActionIcon}>◎</Text><Text style={s.createActionTitle}>التقاط صورة</Text><Text style={s.createActionHint}>صورة مباشرة</Text></Pressable>
      <Pressable style={s.createAction} onPress={chooseMedia}><Text style={s.createActionIcon}>▧</Text><Text style={s.createActionTitle}>من المعرض</Text><Text style={s.createActionHint}>صور أو فيديو</Text></Pressable>
    </View>
    {(videoUri||imageUri)&&<>
      <Text style={s.sectionTitle}>معاينة المحتوى والفلاتر</Text>
      <View style={s.previewBox}>
        {mediaType==='video'?<VideoPreview uri={videoUri}/>:<Image source={{uri:imageUri}} style={StyleSheet.absoluteFill} resizeMode="cover"/>}
        <View pointerEvents="none" style={[s.filterOverlay,{backgroundColor:FILTERS.find(f=>f.id===selectedFilter)?.color||'transparent'}]}/>
        <View style={s.exportWatermark}><Text style={s.exportWatermarkCrown}>♛</Text><Text style={s.exportWatermarkBrand}><Text style={s.brandV}>V</Text><Text style={s.brandE}>E</Text><Text style={s.brandX}>X</Text><Text style={s.brandO}>O</Text><Text style={s.brandN}>N</Text><Text style={s.brandLast}>E</Text></Text><Text style={s.exportWatermarkName}>{displayName} · @{userHandle}</Text></View>
      </View>
      <Text style={s.sectionTitle}>أدوات الاستوديو</Text>
      <View style={s.createToolGrid}>
        {[{id:'ai',icon:'✦',title:'الذكاء الاصطناعي',hint:'تعديل ذكي للمحتوى'},{id:'filters',icon:'◈',title:'الفلاتر',hint:'ألوان وأجواء'},{id:'caption',icon:'T',title:'الوصف',hint:'عنوان ونص المنشور'},{id:'watermark',icon:'♛',title:'العلامة المائية',hint:'هوية VEXONE'}].map(tool=><Pressable key={tool.id} style={s.createToolTile} onPress={()=>setCreateTool(tool.id)}><View style={s.createToolIcon}><Text style={s.createToolGlyph}>{tool.icon}</Text></View><Text style={s.createToolTitle}>{tool.title}</Text><Text style={s.createToolHint}>{tool.hint}</Text></Pressable>)}
      </View>
      <View style={s.publishActions}>{mediaSource==='capture'&&<Pressable style={s.saveButton} onPress={saveToPhone}><Text style={s.primaryText}>↓ حفظ على الهاتف</Text></Pressable>}<Pressable style={s.publishButton} onPress={publishMedia}><Text style={s.primaryText}>نشر المحتوى</Text></Pressable></View>
      <Pressable style={s.cancelMedia} onPress={()=>{setVideoUri(null);setImageUri(null);setSelectedFilter('normal');}}><Text style={s.cancelMediaText}>إزالة المعاينة</Text></Pressable>
    </>}
    <Text style={s.note}>لن يُنشر المحتوى تلقائياً. زر النشر سيظل بحاجة إلى ربط خادم VEXONE وتسجيل الحسابات قبل إتاحته فعلياً للآخرين.</Text>
  </ScrollView>;;
  };
  const profile=()=> <ScrollView contentContainerStyle={s.profilePage} showsVerticalScrollIndicator={false}>
    <View style={s.profileTopLine}>
      <View style={s.profileBrandLockup}><View style={s.profileBrandMark}><Text style={s.profileBrandPlay}>▶</Text></View><Text style={s.profileTopBrand}>VEX<Text style={{color:'#ed35d7'}}>ONE</Text></Text></View>
      <View style={s.profileTopActions}><Pressable onPress={()=>setTab('اكتشف')}><Text style={s.profileTopIcon}>⌕</Text></Pressable><Pressable onPress={()=>setTab('الإعدادات')}><Text style={s.profileTopIcon}>⚙</Text></Pressable></View>
    </View>
    <View style={s.profileShowcase}><LinearGradient colors={['rgba(119,20,255,0.18)','rgba(8,7,17,0.05)','rgba(20,60,255,0.16)']} style={s.profileCosmicGlow} />
      <View style={s.profileAvatarStage}>
        <LinearGradient colors={['#f8c75b','#ff8a24','#a52cff','#247bff']} style={s.profileAvatarHalo}>
          <View style={s.profileAvatarInner}>
            {avatarMode==='photo'&&avatarImageUri?<Image source={{uri:avatarImageUri}} style={s.profileAvatarPhoto}/>:<Text style={s.profileAvatarEmoji}>{avatar}</Text>}
          </View>
        </LinearGradient>
        <View style={[s.profileRoyalCrown,frameLevel==='legendary'&&s.profileLegendaryCrown,frameLevel==='supreme'&&s.profileLegendaryCrown]}><Text style={s.profileRoyalCrownGlyph}>👑</Text></View>
        <View style={s.profileVerified}><Text style={s.profileVerifiedGlyph}>✓</Text></View>
      </View>
      <Text style={s.profileDisplayName}>{displayName}</Text>
      <Text style={s.profileHandle}>@{userHandle}</Text>
      <View style={s.profileRank}><Text style={s.profileRankDiamond}>◆</Text><Text style={s.profileRankText}>{frameLevel==='supreme'?'ملكي ماسي':frameLevel==='legendary'?'أسطوري':frameLevel==='gold'?'ذهبي':frameLevel==='silver'?'فضي':'برونزي'}</Text></View>
    </View>
    <View style={s.profileStatsPanel}>
      <View style={s.profileStat}><Text style={s.profileStatIcon}>♧</Text><Text style={s.profileStatNumber}>8.7K</Text><Text style={s.profileStatLabel}>مشاركة</Text></View>
      <View style={s.profileStatDivider}/>
      <View style={s.profileStat}><Text style={[s.profileStatIcon,{color:'#ed28d7'}]}>♥</Text><Text style={s.profileStatNumber}>152.3K</Text><Text style={s.profileStatLabel}>إعجاب</Text></View>
      <View style={s.profileStatDivider}/>
      <View style={s.profileStat}><Text style={s.profileStatIcon}>♟</Text><Text style={s.profileStatNumber}>{followerCount.toLocaleString('en-US')}</Text><Text style={s.profileStatLabel}>متابع</Text></View>
    </View>
    <Pressable onPress={()=>setProfileEditing(v=>!v)}><LinearGradient colors={['#c20cff','#6625f5','#124cff']} start={{x:0,y:0.5}} end={{x:1,y:0.5}} style={s.profileEditButton}><Text style={s.profileEditText}>{profileEditing?'إغلاق التعديل':'تعديل الملف الشخصي'}</Text><Text style={s.profileEditIcon}>✎</Text></LinearGradient></Pressable>
    {profileEditing&&<View style={s.profileEditPanel}>
      <Text style={s.profileEditHeading}>تعديل بيانات الملف الشخصي</Text>
      <TextInput value={displayName} onChangeText={setDisplayName} placeholder="اسم الحساب" placeholderTextColor="#9a8aaa" style={s.profileEditInput}/>
      <TextInput value={userHandle} onChangeText={v=>setUserHandle(v.replace(/^@/,''))} placeholder="اسم المستخدم" placeholderTextColor="#9a8aaa" style={s.profileEditInput}/>
      <Pressable style={s.profileSaveButton} onPress={()=>{setProfileEditing(false);Alert.alert('تم الحفظ','تم حفظ التعديلات على هذه الجلسة. مزامنتها بين الأجهزة تحتاج إلى خادم الحسابات.');}}><Text style={s.profileSaveText}>حفظ التعديلات</Text></Pressable>
    </View>}
    <View style={s.profileQuickGrid}>
      <Pressable style={[s.profileQuickTile,s.profileQuickTileActive]} onPress={()=>Alert.alert('إحصائياتي','إحصاءات الحساب التفصيلية ستظهر عند ربط بيانات الحساب والخادم.')}><Text style={s.profileQuickIcon}>▥</Text><Text style={s.profileQuickText}>إحصائياتي</Text></Pressable>
      <Pressable style={s.profileQuickTile} onPress={()=>setTab('إنشاء')}><Text style={s.profileQuickIcon}>▣</Text><Text style={s.profileQuickText}>أعمالي</Text></Pressable>
      <Pressable style={s.profileQuickTile} onPress={()=>Alert.alert('محفوظاتي','قائمة المحتوى المحفوظ ستظهر هنا عند ربط الحفظ بالحساب.')}><Text style={s.profileQuickIcon}>▣</Text><Text style={s.profileQuickText}>محفوظاتي</Text></Pressable>
      <Pressable style={s.profileQuickTile} onPress={()=>setTab('الإعدادات')}><Text style={s.profileQuickIcon}>⚙</Text><Text style={s.profileQuickText}>إعدادات</Text></Pressable>
    </View>
    <Text style={s.profileFooterNote}>{frameLabel} • {followerCount.toLocaleString('en-US')} متابع</Text>
  </ScrollView>;
    const messagesScreen=()=>{
    const normalizedMessage=normalizeStickerText(message);
    const matchingStickers=normalizedMessage.length<2?[]:SMART_STICKERS.filter(sticker=>sticker.keywords.some(keyword=>normalizedMessage.includes(normalizeStickerText(keyword))||normalizeStickerText(keyword).includes(normalizedMessage)));
    return <ScrollView contentContainerStyle={s.page}>
      <Text style={s.pageTitle}>الرسائل</Text>
      <View style={s.empty}><Text style={s.bigEmoji}>✉</Text><Text style={s.cardTitle}>محادثاتك في مكان واحد</Text><Text style={s.muted}>واجهة تجريبية محلية؛ الإرسال بين المستخدمين يحتاج إلى خادم وحسابات.</Text></View>
      <Text style={s.sectionTitle}>اكتب وسنقترح ملصقاً تلقائياً ✨</Text>
      <TextInput value={message} onChangeText={setMessage} placeholder="مثلاً: مرحبا..." placeholderTextColor="#827990" style={s.input}/>
      {normalizedMessage.length>=2&&<View style={s.smartStickerPanel}>
        <View style={s.smartStickerHeader}><Text style={s.smartStickerTitle}>ملصقات تناسب كلامك</Text><Text style={s.smartStickerHint}>اقتراح تلقائي</Text></View>
        {matchingStickers.length>0?<View style={s.smartStickerResults}>{matchingStickers.map(sticker=><Pressable key={sticker.id} style={s.smartStickerCard} onPress={()=>sendSmartSticker(sticker)}><Text style={s.smartStickerArt}>{sticker.art}</Text><Text style={s.smartStickerPhrase}>{sticker.label}</Text><Text style={s.smartStickerCaption}>{sticker.caption}</Text></Pressable>)}</View>:<Text style={s.smartStickerEmpty}>لم نجد ملصقاً مطابقاً بعد. جرّب كلمة مثل «مرحبا» أو «شكراً».</Text>}
      </View>}
      <Pressable style={s.primary} onPress={sendMessage}><Text style={s.primaryText}>إرسال النص للمعاينة</Text></Pressable>
      <Text style={s.sectionTitle}>الملصقات المقترحة</Text><Text style={s.muted}>تظهر اقتراحات الملصقات أثناء الكتابة، ويمكنك لمس الملصق لإضافته للمحادثة.</Text>
      {messages.map((item,i)=>item.type==='sticker'?<View key={i} style={s.sentSticker}><Text style={s.sentStickerArt}>{item.art}</Text><View><Text style={s.sentStickerLabel}>{item.label}</Text><Text style={s.sentStickerCaption}>{item.caption}</Text></View><Text style={s.sentStickerBrand}>VEXONE</Text></View>:<Text key={i} style={s.bubble}>{item.text}</Text>)}
    </ScrollView>;
  };
  const live=()=> <ScrollView contentContainerStyle={s.page}>
    <Text style={s.pageTitle}>البث المباشر</Text><View style={s.liveStage}><LinearGradient colors={['#61228c','#24143f','#100d1b']} style={StyleSheet.absoluteFill}/><Text style={s.liveBig}>● LIVE</Text><Text style={s.liveTitle}>{liveStarted?'غرفة البث التجريبية':'ابدأ لحظتك المباشرة'}</Text><Text style={s.muted}>واجهة تجريبية — لا يوجد بث فيديو حقيقي متصل حالياً</Text><Pressable style={s.primary} onPress={()=>{setLiveStarted(v=>!v);}}><Text style={s.primaryText}>{liveStarted?'إنهاء المعاينة':'＋ بدء معاينة البث'}</Text></Pressable></View>
    <Text style={s.sectionTitle}>تفاعلات المشاهدين</Text><View style={s.wrap}>{['❤️','🔥','👏','😍','🎉','⭐'].map(x=><Pill key={x} onPress={()=>Alert.alert('تفاعل تجريبي',x+' — سيظهر للمشاهدين عند تفعيل البث الحقيقي.')}>{x}</Pill>)}</View>
    <Action label="الفلاتر والمؤثرات أثناء البث" onPress={()=>Alert.alert('الفلاتر','ستضاف فلاتر الكاميرا بعد ربط SDK البث والكاميرا.')}/><Action label="التعليقات والهدايا" onPress={()=>Alert.alert('الهدايا','الهدايا والمدفوعات تحتاج إلى خادم ونظام دفع آمن.')}/>
  </ScrollView>;
  const commentsScreen=()=> <View style={s.page}><Text style={s.pageTitle}>التعليقات</Text><Text style={s.muted}>تعليقات محلية للمعاينة فقط.</Text><TextInput value={comment} onChangeText={setComment} placeholder="اكتب تعليقاً..." placeholderTextColor="#827990" style={s.input}/><Pressable style={s.primary} onPress={sendComment}><Text style={s.primaryText}>إضافة تعليق</Text></Pressable>{comments.map((x,i)=><Text key={i} style={s.bubble}>{x}</Text>)}</View>;
  const challenges=()=> <ScrollView contentContainerStyle={s.page}><Text style={s.pageTitle}>التحديات والجوائز</Text>{['تحدي المبدعين الأسبوعي','تحدي أفضل فيديو','داعم المجتمع'].map((x,i)=><View key={x} style={s.listCard}><Text style={s.cardEmoji}>{['🏆','🎬','💎'][i]}</Text><View style={s.cardBody}><Text style={s.cardTitle}>{x}</Text><Text style={s.muted}>نظام المشاركة والترتيب والمكافآت قيد الربط.</Text></View></View>)}</ScrollView>;
  const safety=()=> <ScrollView contentContainerStyle={s.page}><Text style={s.pageTitle}>السلامة والحماية</Text><Text style={s.muted}>نهدف إلى مجتمع آمن ومحترم.</Text><Action label="الإبلاغ عن محتوى" onPress={()=>Alert.alert('الإبلاغ','سيتم إرسال البلاغ إلى فريق الإشراف بعد تفعيل الخادم.')}/><Action label="حظر مستخدم" onPress={()=>Alert.alert('الحظر','الحظر الفعلي بين الحسابات يحتاج إلى نظام مستخدمين.')}/><Action label="إرشادات المحتوى" onPress={()=>Alert.alert('إرشادات المجتمع','يُمنع المحتوى الضار أو الاستغلالي أو المخالف للقانون. سيتم تطبيق مراجعة المحتوى عند ربط نظام الإشراف.')}/><Action label="أدوات المشرف" onPress={()=>setTab('المشرف')}/></ScrollView>;
  const admin=()=> <ScrollView contentContainerStyle={s.page}><Text style={s.pageTitle}>VEXONE ADMIN</Text><Text style={s.note}>واجهة تصور للمالك فقط. هذه ليست مصادقة إدارية ولا تمنح صلاحيات فعلية قبل بناء خادم آمن.</Text>{['إدارة المستخدمين','مراجعة البلاغات','إدارة المحتوى','إحصاءات المنصة','إعدادات الهدايا ونسبة المبدع'].map(x=><Action key={x} label={x} onPress={()=>Alert.alert(x,'تحتاج هذه الأداة إلى لوحة خلفية وصلاحيات مالك محمية على الخادم.')}/>)}</ScrollView>;
  const moderator=()=> <ScrollView contentContainerStyle={s.page}><Text style={s.pageTitle}>VEXONE MODERATOR</Text><Text style={s.note}>واجهة توضيحية لصلاحيات إشراف محدودة؛ لا توجد حسابات مشرفين أو إجراءات حقيقية متصلة بعد.</Text>{['قائمة البلاغات','مراجعة المحتوى','إجراءات الحظر المؤقت'].map(x=><Action key={x} label={x} onPress={()=>Alert.alert(x,'ستعمل بعد إنشاء حسابات المشرفين وربط صلاحياتهم بالخادم.')}/>)}</ScrollView>;
  const settings=()=> <ScrollView contentContainerStyle={s.page}><Text style={s.pageTitle}>الإعدادات</Text><Action label={muted?'تشغيل صوت العلامة (لاحقاً)':'كتم صوت العلامة (لاحقاً)'} onPress={()=>setMuted(v=>!v)}/><Text style={s.note}>صوت المقدمة غير مضاف حالياً لعدم وجود ملف صوتي معتمد. خيار الكتم محفوظ كتصميم أولي.</Text><Action label="الخصوصية" onPress={()=>Alert.alert('الخصوصية','تتوفر إعدادات الخصوصية عند تفعيل الحسابات.')}/><Action label="حول VEXONE" onPress={()=>Alert.alert('VEXONE','One World, One Experience')}/></ScrollView>;

  let content=home();
  if(tab==='اكتشف')content=explore();
  else if(tab==='إنشاء')content=create();
  else if(tab==='صفحتي')content=profile();
  else if(tab==='الرسائل')content=messagesScreen();
  else if(tab==='البث المباشر')content=live();
  else if(tab==='التعليقات')content=commentsScreen();
  else if(tab==='التحديات')content=challenges();
  else if(tab==='السلامة')content=safety();
  else if(tab==='الإعدادات')content=settings();
  else if(tab==='الإدارة')content=admin();
  else if(tab==='المشرف')content=moderator();

  if(!preferencesLoaded)return <SafeAreaView style={s.safe}><StatusBar barStyle="light-content" backgroundColor={BG}/><View style={s.empty}><Text style={s.muted}>VEXONE</Text></View></SafeAreaView>;
  return <SafeAreaView style={s.safe} edges={['top','left','right']}><StatusBar barStyle="light-content" backgroundColor={BG}/>
    {!showInterestSetup&&!immersive&&header()}
    <View style={[s.content,immersive&&{paddingBottom:insets.bottom}]}>{showInterestSetup?interestSetup():content}</View>
    {preferencesLoaded&&!showInterestSetup&&!immersive&&<View style={[s.bottomOuter,{paddingBottom:Math.max(insets.bottom,8)}]}><View style={s.bottomNeon}>{TABS.map(x=>x.label==='إنشاء'?<Pressable key={x.label} onPress={()=>go(x.label)} style={s.navCreate}><Text style={s.navCreateGlyph}>＋</Text></Pressable>:<Pressable key={x.label} onPress={()=>go(x.label)} style={[s.navItem,tab===x.label&&s.navItemActive]}><Text style={[s.navGlyph,tab===x.label&&s.navGlyphActive]}>{x.icon}</Text><Text style={[s.navLabel,tab===x.label&&s.navLabelActive]}>{x.label}</Text>{tab===x.label&&<View style={s.navActiveLine}/>}</Pressable>)}</View></View>}
  </SafeAreaView>;
}
export default function App(){return <SafeAreaProvider><Screen/></SafeAreaProvider>;}
const s=StyleSheet.create({
 smartStickerPanel:{backgroundColor:'#1b1429',borderRadius:18,borderWidth:1,borderColor:'#68408a',padding:13,marginTop:4,marginBottom:10},
 smartStickerHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:10},
 smartStickerTitle:{color:'#fff',fontWeight:'900',fontSize:15},
 smartStickerHint:{color:'#ef8bdd',fontSize:10,fontWeight:'800'},
 smartStickerResults:{flexDirection:'row',flexWrap:'wrap',justifyContent:'flex-end',gap:8},
 smartStickerCard:{width:95,minHeight:112,borderRadius:15,backgroundColor:'#2a1c3d',borderWidth:1,borderColor:'#8150a6',alignItems:'center',justifyContent:'center',padding:8},
 smartStickerArt:{fontSize:36,marginBottom:3},
 smartStickerPhrase:{color:'#fff',fontWeight:'900',fontSize:13},
 smartStickerCaption:{color:'#d8c4eb',fontSize:10,marginTop:3},
 smartStickerEmpty:{color:'#c2b3d1',textAlign:'right',lineHeight:20,paddingVertical:8},
 sentSticker:{alignSelf:'flex-end',flexDirection:'row',alignItems:'center',gap:10,backgroundColor:'#2b1b40',borderWidth:1,borderColor:'#8150a6',borderRadius:17,padding:12,marginTop:9,minWidth:190},
 sentStickerArt:{fontSize:34},
 sentStickerLabel:{color:'#fff',fontWeight:'900',fontSize:14,textAlign:'right'},
 sentStickerCaption:{color:'#d9c4e8',fontSize:11,textAlign:'right',marginTop:3},
 sentStickerBrand:{color:'#f18bdd',fontSize:9,fontWeight:'900',marginLeft:'auto'},
 avatarPreviewCard:{alignItems:'center',justifyContent:'center',backgroundColor:'#211832',borderWidth:1,borderColor:'#68408a',borderRadius:24,padding:12,marginTop:14,overflow:'hidden'},avatarAiCard:{backgroundColor:'#211630',borderWidth:1,borderColor:'#8754b4',borderRadius:20,padding:14,marginTop:16,marginBottom:12},avatarAiHeader:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:14},avatarAiIcon:{fontSize:28,color:'#e58aff'},avatarAiTitle:{fontSize:16,fontWeight:'900',color:'#fff',textAlign:'right'},avatarAiSubtitle:{fontSize:11,color:'#c9b5d9',textAlign:'right',marginTop:3},avatarAiBadge:{color:'#fff',backgroundColor:'#7435a6',paddingHorizontal:10,paddingVertical:5,borderRadius:10,fontWeight:'900'},avatarAiStyle:{paddingHorizontal:10,paddingVertical:9,borderRadius:14,backgroundColor:'#171126',borderWidth:1,borderColor:'#49345f'},avatarAiStyleActive:{backgroundColor:'#60308c',borderColor:'#ec75dc'},avatarAiStyleText:{fontSize:10,color:'#d9c7e8',fontWeight:'800'},avatarAiStyleTextActive:{color:'#fff'},avatarAiInput:{minHeight:92,maxHeight:150,textAlignVertical:'top',textAlign:'right',color:'#fff',backgroundColor:'#171126',borderWidth:1,borderColor:'#59416f',borderRadius:14,padding:12,marginBottom:10},avatarAiPhotoButton:{padding:11,alignItems:'center',borderRadius:12,borderWidth:1,borderColor:'#79509a',marginBottom:10},avatarAiPhotoText:{color:'#e5c7ff',fontWeight:'800',fontSize:12},avatarAiFootnote:{color:'#a995b8',fontSize:10,lineHeight:16,textAlign:'right',marginTop:8},avatarEditorTabs:{flexDirection:'row',gap:8,paddingVertical:10,paddingHorizontal:2},avatarEditorTab:{paddingHorizontal:15,paddingVertical:11,borderRadius:18,backgroundColor:'#211832',borderWidth:1,borderColor:'#49335f'},avatarEditorTabActive:{backgroundColor:'#6731a5',borderColor:'#ed75dc'},avatarEditorTabText:{color:'#c9b6d9',fontWeight:'800',fontSize:12},avatarEditorTabTextActive:{color:'#fff'},avatarEditorPanel:{backgroundColor:'#1b1429',borderRadius:18,borderWidth:1,borderColor:'#68408a',padding:13,minHeight:125},avatarEditorTitle:{color:'#fff',fontSize:14,fontWeight:'900',textAlign:'right',marginBottom:12},avatarOptionRow:{flexDirection:'row',flexWrap:'wrap',justifyContent:'flex-end',alignItems:'center',gap:8},avatarStudioPreview:{width:'100%',alignItems:'center',borderRadius:20,paddingVertical:18,paddingHorizontal:12,borderWidth:1,borderColor:'#8a5bb8'},avatarHeadStage:{width:190,height:190,borderRadius:95,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(255,255,255,0.06)',borderWidth:1,borderColor:'rgba(221,170,255,0.5)',marginBottom:8},avatarHeadDisc:{width:158,height:158,borderRadius:79,alignItems:'center',justifyContent:'center',borderWidth:5,borderColor:'#d9aaff',shadowColor:'#b65cff',shadowOpacity:0.55,shadowRadius:18,elevation:12},avatarHero:{fontSize:88,textAlign:'center'},avatarDetailsRow:{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:8,marginTop:12},avatarDetailChip:{minWidth:66,alignItems:'center',justifyContent:'center',paddingVertical:8,paddingHorizontal:10,borderRadius:13,backgroundColor:'rgba(255,255,255,0.08)',borderWidth:1,borderColor:'rgba(190,140,230,0.35)'},avatarDetailIcon:{fontSize:21},avatarDetailLabel:{fontSize:10,color:'#e5d6f2',fontWeight:'800',marginTop:3},avatarCharacterGrid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'flex-end',gap:10,marginTop:12},avatarCharacterTile:{width:'30%',minWidth:88,maxWidth:112,minHeight:122,backgroundColor:'#1c152a',borderRadius:18,borderWidth:1,borderColor:'#49345f',padding:7,alignItems:'center',justifyContent:'center'},avatarCharacterSelected:{borderColor:'#ee55d3',borderWidth:2,backgroundColor:'#30203e',shadowColor:'#ee55d3',shadowOpacity:0.35,shadowRadius:10,elevation:5},avatarCharacterArt:{width:'100%',height:76,borderRadius:13,alignItems:'center',justifyContent:'center',overflow:'hidden',borderWidth:1,borderColor:'rgba(255,255,255,0.12)'},avatarCharacterEmoji:{fontSize:43,textAlign:'center'},avatarCharacterGlow:{position:'absolute',width:52,height:52,borderRadius:26,backgroundColor:'rgba(255,255,255,0.08)',top:5,right:5},avatarCharacterName:{fontSize:11,color:'#fff',fontWeight:'900',marginTop:8,textAlign:'center'},avatarCharacterHint:{fontSize:9,color:'#d3a6ec',marginTop:3},avatarPhotoPreview:{width:150,height:150,borderRadius:75,borderWidth:4,borderColor:PINK},avatarManualPreview:{width:150,height:150,borderRadius:75,borderWidth:4,borderColor:'#d8b2ff',alignItems:'center',justifyContent:'center',overflow:'hidden'},avatarHair:{fontSize:35,position:'absolute',top:5},avatarFace:{fontSize:56,marginTop:10},avatarEyes:{fontSize:22,position:'absolute',top:67},avatarOutfit:{fontSize:27,position:'absolute',bottom:2},avatarPreviewCaption:{color:'#d9c4e8',fontSize:12,fontWeight:'800',marginTop:10},avatarColorDot:{width:38,height:38,borderRadius:19,borderWidth:3,margin:5},stickerTile:{width:58,height:58,borderRadius:16,backgroundColor:'#211832',borderWidth:1,borderColor:'#49335f',alignItems:'center',justifyContent:'center',margin:4},stickerSelected:{borderColor:'#ee55d3',borderWidth:2},stickerEmoji:{fontSize:29},aiStudioCard:{marginTop:18,marginBottom:18,padding:16,borderRadius:22,backgroundColor:'#1d1530',borderWidth:1,borderColor:'#573477'},aiPrompt:{minHeight:100,textAlignVertical:'top',paddingTop:14},
 safe:{flex:1,backgroundColor:BG},header:{height:56,paddingHorizontal:18,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},brandMark:{position:'relative',alignItems:'center',justifyContent:'flex-end',paddingTop:13},brandCrown:{position:'absolute',top:-7,alignSelf:'center',fontSize:18,lineHeight:20,color:'#f5c65b',textShadowColor:'#ffcf58',textShadowRadius:9,fontWeight:'900'},brand:{fontSize:25,fontWeight:'900',letterSpacing:1,color:'#fff'},brandV:{color:'#a94cff'},brandE:{color:'#914cff'},brandX:{color:'#7555ff'},brandO:{color:'#5965ff'},brandN:{color:'#3978ff'},brandLast:{color:'#168fff'},pink:{color:PINK},headerRight:{flexDirection:'row',alignItems:'center',gap:16},headerAction:{color:'#fff',fontSize:30},liveButton:{backgroundColor:'#e53c72',paddingHorizontal:12,paddingVertical:7,borderRadius:9},liveButtonText:{color:'#fff',fontWeight:'900'},content:{flex:1},main:{flex:1},categories:{paddingHorizontal:12,paddingVertical:10,gap:8,alignItems:'center'},pill:{paddingHorizontal:15,paddingVertical:9,borderRadius:22,backgroundColor:'#211a32',marginRight:7,marginBottom:7},pillActive:{backgroundColor:PURPLE},pillText:{color:'#fff',fontSize:13},video:{flex:1,marginHorizontal:10,marginBottom:10,borderRadius:22,overflow:'hidden',justifyContent:'center'},videoFull:{marginHorizontal:0,marginBottom:0,borderRadius:0},videoBrand:{position:'absolute',top:14,left:14,backgroundColor:'#e53c72',paddingHorizontal:11,paddingVertical:6,borderRadius:8,zIndex:2},videoBrandText:{color:'#fff',fontWeight:'900'},videoClose:{position:'absolute',top:14,right:14,zIndex:5,backgroundColor:'rgba(0,0,0,0.6)',paddingHorizontal:13,paddingVertical:9,borderRadius:20},videoCloseText:{color:'#fff',fontWeight:'800'},videoCenter:{alignItems:'center',paddingHorizontal:24},play:{color:'#fff',fontSize:70,fontWeight:'900'},videoTitle:{color:'#fff',fontSize:21,fontWeight:'800',marginTop:12},muted:{color:'#b8b0c9',marginTop:6,textAlign:'center',lineHeight:21},primary:{marginTop:18,backgroundColor:PURPLE,paddingHorizontal:18,paddingVertical:13,borderRadius:24,alignItems:'center'},primaryText:{color:'#fff',fontWeight:'800',textAlign:'center'},videoActions:{position:'absolute',left:10,right:undefined,top:'25%',gap:13,zIndex:3,alignItems:'center'},videoActionItem:{width:58,minHeight:66,alignItems:'center',justifyContent:'center',gap:4},videoActionCircle:{width:48,height:48,borderRadius:24,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(12,8,25,0.58)',borderWidth:1,borderColor:'rgba(224,190,255,0.48)',shadowColor:'#8f35ff',shadowOpacity:0.38,shadowRadius:9,elevation:6},videoActionCircleActive:{backgroundColor:'rgba(75,25,115,0.82)',borderColor:'#d85cff',shadowColor:'#b936ff',shadowOpacity:0.9,shadowRadius:13,elevation:10},videoActionLikeActive:{backgroundColor:'rgba(95,12,65,0.82)',borderColor:'#ff45b8',shadowColor:'#ff35a9',shadowOpacity:1,shadowRadius:14,elevation:11},videoFollowCircle:{borderColor:'rgba(181,93,255,0.75)',backgroundColor:'rgba(48,17,78,0.72)'},videoCreatorAvatarWrap:{width:66,height:70,alignItems:'center',justifyContent:'flex-end',position:'relative',paddingTop:13},videoCreatorAvatarRing:{width:54,height:54,borderRadius:27,padding:3,borderWidth:2,borderColor:'#a64dff',backgroundColor:'rgba(24,9,42,0.92)',alignItems:'center',justifyContent:'center',shadowColor:'#9d35ff',shadowOpacity:0.75,shadowRadius:10,elevation:8,position:'relative'},videoCreatorCrown:{position:'absolute',top:-1,alignSelf:'center',zIndex:5,width:36,height:24,alignItems:'center',justifyContent:'center',backgroundColor:'transparent',shadowOpacity:0.95,shadowRadius:8,elevation:9},videoCreatorCrownGlyph:{fontSize:24,lineHeight:26,fontWeight:'900',color:'#f5c65b',textShadowColor:'#ffcf58',textShadowRadius:8},videoCreatorCrownBronze:{shadowColor:'#c58a45'},videoCreatorCrownBronzeGlyph:{color:'#c58a45'},videoCreatorCrownGlyphBronze:{color:'#c58a45',textShadowColor:'#d89b58'},videoCreatorCrownGlyphSilver:{color:'#dce6f3',textShadowColor:'#ffffff'},videoCreatorCrownGlyphGold:{color:'#f5c65b',textShadowColor:'#ffcf58'},videoCreatorCrownGlyphLegendary:{color:'#ee55d3',textShadowColor:'#ff66e5'},videoCreatorCrownGlyphSupreme:{color:'#8deaff',textShadowColor:'#62e5ff'},videoCreatorCrownSilver:{shadowColor:'#e4edf8'},videoCreatorCrownGold:{shadowColor:'#f5c65b'},videoCreatorCrownLegendary:{shadowColor:'#ee55d3',shadowOpacity:1,shadowRadius:13},videoCreatorCrownSupreme:{shadowColor:'#62e5ff',shadowOpacity:1,shadowRadius:16},videoCreatorBronzeRing:{borderColor:'#c58a45',shadowColor:'#c58a45'},videoCreatorSilverRing:{borderColor:'#c9d1dc',shadowColor:'#dce6f3'},videoCreatorGoldRing:{borderColor:'#f0c64d',shadowColor:'#f0c64d'},videoCreatorLegendaryRing:{borderColor:'#ee55d3',shadowColor:'#ee55d3',shadowOpacity:1,shadowRadius:14},videoCreatorSupremeRing:{borderColor:'#8deaff',shadowColor:'#62e5ff',shadowOpacity:1,shadowRadius:18},videoCreatorStoryRing:{borderColor:'#ff3dbb',borderWidth:3,shadowColor:'#ff35bd',shadowOpacity:1,shadowRadius:13,elevation:11},videoCreatorAvatar:{width:44,height:44,borderRadius:22,backgroundColor:'#2b1740',alignItems:'center',justifyContent:'center',overflow:'hidden'},videoCreatorAvatarImage:{width:44,height:44,borderRadius:22},videoCreatorAvatarEmoji:{fontSize:25,color:'#fff'},videoCreatorFollowBadge:{position:'absolute',right:-4,bottom:-3,width:21,height:21,borderRadius:11,backgroundColor:'#a52cff',borderWidth:2,borderColor:'#080711',alignItems:'center',justifyContent:'center'},videoCreatorFollowBadgeActive:{backgroundColor:'#22a879'},videoCreatorStoryDot:{position:'absolute',left:-3,top:-3,width:16,height:16,borderRadius:8,backgroundColor:'#ff3dbb',borderWidth:2,borderColor:'#080711',alignItems:'center',justifyContent:'center'},videoFollowActive:{borderColor:'#d85cff',backgroundColor:'rgba(93,30,135,0.9)',shadowColor:'#bd42ff',shadowOpacity:1,shadowRadius:14,elevation:11},videoLikeCircle:{borderColor:'rgba(255,105,190,0.68)'},videoCommentCircle:{borderColor:'rgba(107,174,255,0.72)',backgroundColor:'rgba(16,43,82,0.72)',shadowColor:'#398cff'},videoSaveCircle:{borderColor:'rgba(98,207,255,0.7)',backgroundColor:'rgba(12,48,70,0.72)',shadowColor:'#35cfff'},videoSaveActive:{borderColor:'#72e2ff',backgroundColor:'rgba(16,91,122,0.88)',shadowColor:'#35cfff',shadowOpacity:1,shadowRadius:14,elevation:11},actionLabel:{fontSize:10,color:'#fff',textAlign:'center',fontWeight:'800',textShadowColor:'rgba(0,0,0,0.9)',textShadowRadius:5},videoActionLabelActive:{color:'#ff9be0'},videoSaveLabelActive:{color:'#9ceaff'},videoCaption:{position:'absolute',bottom:17,left:14,right:76,zIndex:2},captionTitle:{color:'#fff',fontWeight:'800',fontSize:16},captionText:{color:'#ddd4e8',fontSize:11,marginTop:5},bottomOuter:{paddingHorizontal:10,paddingTop:8,backgroundColor:'transparent'},bottomNeon:{minHeight:86,paddingHorizontal:8,paddingTop:8,paddingBottom:7,borderRadius:34,backgroundColor:'#100a25',borderWidth:1.5,borderColor:'#7135cf',flexDirection:'row',justifyContent:'space-around',alignItems:'center',shadowColor:'#852cff',shadowOpacity:0.45,shadowRadius:18,elevation:16},navItem:{flex:1,minHeight:68,alignItems:'center',justifyContent:'center',borderRadius:22,position:'relative'},navItemActive:{backgroundColor:'#241044'},navGlyph:{fontSize:28,color:'#c7c2ec',fontWeight:'800',textShadowColor:'#7460c9',textShadowRadius:5},navGlyphActive:{color:'#ed39ff',fontSize:31,textShadowColor:'#f02aff',textShadowRadius:14},navLabel:{fontSize:12,color:'#c9c0dd',fontWeight:'700',marginTop:4},navLabelActive:{color:'#fff',fontWeight:'900'},navActiveLine:{position:'absolute',bottom:-5,width:42,height:3,borderRadius:3,backgroundColor:'#e52cff',shadowColor:'#e52cff',shadowOpacity:1,shadowRadius:8},navCreate:{width:66,height:66,borderRadius:33,alignItems:'center',justifyContent:'center',marginHorizontal:3,backgroundColor:'#170d2b',borderWidth:3,borderColor:'#bb38ff',shadowColor:'#a32cff',shadowOpacity:1,shadowRadius:15,elevation:15},navCreateGlyph:{fontSize:48,lineHeight:53,color:'#f3d7ff',fontWeight:'300',textShadowColor:'#b832ff',textShadowRadius:12},page:{padding:18,paddingBottom:30},pageTitle:{fontSize:25,fontWeight:'900',color:'#fff',textAlign:'right',marginBottom:18},sectionTitle:{fontSize:17,fontWeight:'800',color:'#fff',textAlign:'right',marginTop:20,marginBottom:12},input:{backgroundColor:PANEL,borderWidth:1,borderColor:'#302440',borderRadius:13,padding:14,color:'#fff',textAlign:'right',marginVertical:9},wrap:{flexDirection:'row',flexWrap:'wrap',justifyContent:'flex-end'},listCard:{backgroundColor:PANEL,borderRadius:15,padding:14,marginBottom:10,flexDirection:'row',alignItems:'center',gap:12},cardEmoji:{fontSize:28},cardBody:{flex:1},cardTitle:{color:'#fff',fontSize:15,fontWeight:'800',textAlign:'right'},note:{color:'#a99db9',fontSize:12,lineHeight:20,textAlign:'right',marginTop:15},uploadBox:{borderWidth:1,borderColor:'#62428c',borderStyle:'dashed',borderRadius:18,padding:28,alignItems:'center',backgroundColor:PANEL},createActions:{flexDirection:'row',gap:8,marginTop:18},createToolGrid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:10,marginTop:12},createToolTile:{width:'48%',minHeight:118,backgroundColor:'#1c152b',borderWidth:1,borderColor:'#563875',borderRadius:18,padding:13,alignItems:'center',justifyContent:'center'},createToolIcon:{width:48,height:48,borderRadius:16,backgroundColor:'#34204c',borderWidth:1,borderColor:'#9a5ac5',alignItems:'center',justifyContent:'center',marginBottom:8},createToolGlyph:{fontSize:26,color:'#f0a0ff',fontWeight:'900'},createToolTitle:{color:'#fff',fontSize:13,fontWeight:'900'},createToolHint:{color:'#bca9ce',fontSize:10,marginTop:5},toolBack:{alignSelf:'flex-start',paddingVertical:9,paddingHorizontal:13,borderRadius:14,backgroundColor:'#30203f',borderWidth:1,borderColor:'#79509b',marginBottom:12},toolBackText:{color:'#f0d9ff',fontWeight:'900'},filterGrid:{flexDirection:'row',flexWrap:'wrap',gap:10,marginTop:15},watermarkToolPreview:{minHeight:120,borderRadius:18,backgroundColor:'#0b0913',borderWidth:1,borderColor:'#65418b',alignItems:'flex-start',justifyContent:'center',padding:20,marginTop:18,marginBottom:16},createAction:{flex:1,minHeight:112,backgroundColor:PANEL,borderWidth:1,borderColor:'#38264f',borderRadius:15,alignItems:'center',justifyContent:'center',padding:8},createActionIcon:{fontSize:29,color:PINK,marginBottom:6},createActionTitle:{fontSize:13,color:'#fff',fontWeight:'900'},createActionHint:{fontSize:10,color:'#b8b0c9',marginTop:4},filterOverlay:{...StyleSheet.absoluteFillObject},filterList:{gap:8,paddingVertical:4},filterChip:{backgroundColor:PANEL,borderWidth:1,borderColor:'#38264f',borderRadius:13,padding:10,alignItems:'center',minWidth:75},filterChipActive:{borderColor:PINK,backgroundColor:'#30203e'},filterSwatch:{width:30,height:30,borderRadius:15,borderWidth:1,borderColor:'#8d7aa6'},filterText:{color:'#fff',fontSize:11,marginTop:6},exportWatermark:{position:'absolute',bottom:12,left:12,backgroundColor:'rgba(0,0,0,0.38)',paddingHorizontal:12,paddingVertical:8,borderRadius:12,alignItems:'flex-start',borderWidth:1,borderColor:'rgba(150,80,255,0.45)'},exportWatermarkCrown:{color:'#f5c65b',fontSize:14,lineHeight:16,fontWeight:'900',textShadowColor:'#ffcf58',textShadowRadius:6},exportWatermarkBrand:{color:'rgba(255,255,255,0.82)',fontWeight:'900',fontSize:12,letterSpacing:1},exportWatermarkName:{color:'rgba(255,255,255,0.78)',fontSize:10,marginTop:2},filterNote:{color:'#a99db9',fontSize:11,lineHeight:18,textAlign:'right',marginTop:7},publishActions:{flexDirection:'row',gap:10,marginTop:14},saveButton:{flex:1,backgroundColor:'#302342',borderWidth:1,borderColor:'#8a61b9',padding:14,borderRadius:13,alignItems:'center'},publishButton:{flex:1,backgroundColor:PURPLE,padding:14,borderRadius:13,alignItems:'center'},cancelMedia:{alignItems:'center',padding:12},cancelMediaText:{color:'#ff8ba8',fontWeight:'700'},uploadIcon:{fontSize:42,color:PINK,marginBottom:10},previewBox:{height:300,borderRadius:18,overflow:'hidden',marginTop:15,backgroundColor:'#000'},profileHero:{backgroundColor:PANEL,borderRadius:20,padding:20,alignItems:'center'},avatarWrap:{position:'relative',width:112,height:112,alignItems:'center',justifyContent:'flex-end',paddingBottom:4},crownBadge:{position:'absolute',top:-15,zIndex:4,alignSelf:'center',width:52,height:42,alignItems:'center',justifyContent:'center',backgroundColor:'transparent',shadowColor:'#f5c65b',shadowOpacity:0.5,shadowRadius:8,elevation:8},crownGlyph:{fontSize:34,lineHeight:40,fontWeight:'900',color:'#f5c65b',textAlign:'center',textShadowColor:'#ffdb75',textShadowRadius:8},crownBronze:{shadowColor:'#c58a45'},crownSilver:{shadowColor:'#e4edf8'},crownGold:{shadowColor:'#f5c65b'},crownLegendary:{shadowColor:'#ee55d3',shadowOpacity:0.9,shadowRadius:14},crownSupreme:{shadowColor:'#62e5ff',shadowOpacity:1,shadowRadius:18},avatar:{width:86,height:86,borderRadius:43,borderWidth:4,borderColor:'#c58a45',backgroundColor:'#332047',alignItems:'center',justifyContent:'center'},avatarText:{fontSize:38,fontWeight:'900',color:'#fff'},frameBronze:{borderColor:'#c58a45',borderWidth:5},frameSilver:{borderColor:'#c9d1dc',borderWidth:5},frameGold:{borderColor:'#f0c64d',borderWidth:6},frameLegendary:{borderColor:'#ee55d3',borderWidth:7,shadowColor:'#ee55d3',shadowOpacity:1,shadowRadius:14,elevation:14},frameSupreme:{borderColor:'#8deaff',borderWidth:8,shadowColor:'#62e5ff',shadowOpacity:1,shadowRadius:22,elevation:20},frameStatus:{color:'#f0c64d',fontWeight:'800',marginTop:8},profileName:{fontSize:20,fontWeight:'900',color:'#fff',marginTop:10},stats:{flexDirection:'row',justifyContent:'space-around',width:'100%',marginVertical:20},statNum:{fontSize:17,fontWeight:'900',color:'#fff',textAlign:'center'},statLabel:{fontSize:11,color:'#b8b0c9',marginTop:4,textAlign:'center'},actionRow:{backgroundColor:PANEL,padding:16,borderRadius:13,marginTop:9,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},actionRowText:{color:'#fff',fontWeight:'700',fontSize:14},actionArrow:{color:PINK,fontSize:22},empty:{flex:1,alignItems:'center',justifyContent:'center',padding:22},bigEmoji:{fontSize:48,marginBottom:12},bubble:{backgroundColor:'#38215b',color:'#fff',padding:12,borderRadius:12,marginTop:8,textAlign:'right'},liveStage:{height:330,borderRadius:20,overflow:'hidden',alignItems:'center',justifyContent:'center',padding:22},liveBig:{color:'#ff638d',fontWeight:'900',fontSize:18,marginBottom:20},liveTitle:{color:'#fff',fontSize:22,fontWeight:'900',marginBottom:8,textAlign:'center'},
 profilePage:{paddingBottom:28,backgroundColor:'#080711'},
 profileTopLine:{height:70,paddingHorizontal:20,flexDirection:'row',alignItems:'center',justifyContent:'space-between',backgroundColor:'#080611',borderBottomLeftRadius:28,borderBottomRightRadius:28,borderBottomWidth:1,borderColor:'rgba(147,65,255,0.28)'},profileBrandLockup:{flexDirection:'row',alignItems:'center',gap:10},profileBrandMark:{width:42,height:42,borderRadius:13,borderWidth:2,borderColor:'#b32cff',alignItems:'center',justifyContent:'center',backgroundColor:'#1b0a38',shadowColor:'#a52cff',shadowOpacity:0.8,shadowRadius:12,elevation:8},profileBrandPlay:{fontSize:23,color:'#e8baff',marginLeft:3},
 profileTopBrand:{fontSize:27,fontWeight:'900',letterSpacing:1,color:'#fff'},
 profileTopActions:{flexDirection:'row',alignItems:'center',gap:26},
 profileTopIcon:{fontSize:31,color:'#fff',fontWeight:'700'},
 profileShowcase:{alignItems:'center',paddingTop:22,paddingBottom:18,backgroundColor:'#080711',overflow:'hidden'},profileCosmicGlow:{position:'absolute',top:0,left:0,right:0,height:420,opacity:0.9},
 profileAvatarStage:{width:270,height:270,alignItems:'center',justifyContent:'center',marginTop:0,marginBottom:0},
 profileAvatarHalo:{width:224,height:224,borderRadius:112,padding:8,alignItems:'center',justifyContent:'center',shadowColor:'#a42cff',shadowOpacity:1,shadowRadius:32,elevation:22},
 profileAvatarInner:{width:208,height:208,borderRadius:104,backgroundColor:'#201630',borderWidth:4,borderColor:'#9d4dff',alignItems:'center',justifyContent:'center',overflow:'hidden'},
 profileAvatarPhoto:{width:'100%',height:'100%',resizeMode:'cover'},
 profileAvatarEmoji:{fontSize:100,color:'#fff'},
 profileRoyalCrown:{position:'absolute',top:-18,alignSelf:'center',zIndex:4,width:170,height:105,alignItems:'center',justifyContent:'center',shadowColor:'#ffb52e',shadowOpacity:1,shadowRadius:25,elevation:20},
 profileRoyalCrownGlyph:{fontSize:76,lineHeight:90,color:'#ffc33d',fontWeight:'900',textShadowColor:'#ff8a19',textShadowRadius:18},
 profileLegendaryCrown:{shadowColor:'#e72dff',shadowRadius:28},
 profileVerified:{position:'absolute',right:15,bottom:16,width:46,height:46,borderRadius:23,backgroundColor:'#a82cff',borderWidth:3,borderColor:'#dba4ff',alignItems:'center',justifyContent:'center'},
 profileVerifiedGlyph:{fontSize:29,color:'#fff',fontWeight:'900'},
 profileDisplayName:{fontSize:30,color:'#fff',fontWeight:'900',marginTop:4,textAlign:'center'},
 profileHandle:{fontSize:13,color:'#c8b7dc',marginTop:3},
 profileRank:{marginTop:14,minWidth:230,paddingHorizontal:27,paddingVertical:12,borderRadius:25,borderWidth:2,borderColor:'#f0b83b',backgroundColor:'#351052',flexDirection:'row',alignItems:'center',justifyContent:'center',gap:13,shadowColor:'#a52cff',shadowOpacity:0.9,shadowRadius:18,elevation:11},
 profileRankDiamond:{fontSize:28,color:'#d8caff'},
 profileRankText:{fontSize:25,color:'#ffd52d',fontWeight:'900'},
 profileStatsPanel:{marginHorizontal:18,marginTop:8,marginBottom:20,minHeight:142,paddingVertical:15,paddingHorizontal:8,borderRadius:30,borderWidth:1.5,borderColor:'#7135c9',backgroundColor:'#100a25',flexDirection:'row',alignItems:'center',justifyContent:'space-around',shadowColor:'#5522c9',shadowOpacity:0.35,shadowRadius:15,elevation:8},
 profileStat:{flex:1,alignItems:'center',justifyContent:'center'},
 profileStatIcon:{fontSize:31,color:'#d7a0ff',height:39},
 profileStatNumber:{fontSize:27,color:'#fff',fontWeight:'900',marginTop:2},
 profileStatLabel:{fontSize:17,color:'#d8c7e9',marginTop:2},
 profileStatDivider:{width:1.5,height:82,backgroundColor:'#a42cff'},
 profileEditButton:{marginHorizontal:18,minHeight:76,borderRadius:28,borderWidth:2,borderColor:'#df65ff',paddingHorizontal:22,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:18,shadowColor:'#a72cff',shadowOpacity:0.85,shadowRadius:18,elevation:12},
 profileEditText:{fontSize:23,color:'#fff',fontWeight:'900'},
 profileEditIcon:{fontSize:34,color:'#e3b8ff',fontWeight:'900'},
 profileEditPanel:{marginHorizontal:18,marginTop:12,padding:15,borderRadius:20,backgroundColor:'#171027',borderWidth:1,borderColor:'#7134c9'},
 profileEditHeading:{color:'#fff',fontSize:16,fontWeight:'900',textAlign:'right',marginBottom:8},
 profileEditInput:{backgroundColor:'#0e0a19',borderWidth:1,borderColor:'#51316f',borderRadius:13,padding:13,color:'#fff',textAlign:'right',marginTop:8},
 profileSaveButton:{marginTop:12,padding:13,borderRadius:14,backgroundColor:'#7134c9',alignItems:'center'},
 profileSaveText:{color:'#fff',fontSize:15,fontWeight:'900'},
 profileQuickGrid:{flexDirection:'row',gap:8,marginHorizontal:18,marginTop:20},
 profileQuickTile:{flex:1,minHeight:108,borderRadius:24,borderWidth:1.5,borderColor:'#46216e',backgroundColor:'#100a22',alignItems:'center',justifyContent:'center',padding:7,shadowColor:'#6022b8',shadowOpacity:0.25,shadowRadius:10,elevation:5},
 profileQuickTileActive:{borderColor:'#e12dff',backgroundColor:'#210b38',shadowColor:'#e12dff',shadowOpacity:0.9,shadowRadius:16,elevation:10},
 profileQuickIcon:{fontSize:27,color:'#d7a0ff',fontWeight:'900'},
 profileQuickText:{fontSize:13,color:'#e6d4f7',fontWeight:'800',marginTop:6},
 profileFooterNote:{color:'#9d8cad',fontSize:11,textAlign:'center',marginTop:17}
});