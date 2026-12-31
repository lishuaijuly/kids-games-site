// Minimal legacy URL compatibility; never builds a destination from user host/path input.
// Public application code and historical assets are not part of this bridge.
const BASE='https://witkite.com', PREFIX='/kids-games-site';
const paths=['analytics-privacy','animal-coloring-pages','circle-mazes','daily','easy-mazes-for-kids','game','hexagon-mazes','hidden-object-worksheets','mazes','picture-matching','play','privacy','spot-play','spot-the-difference','studio','support','winter-holiday-activities'];
const langs=new Set(['en','de','ko','zh-Hans','zh-Hant','ja','es','fr','pt-BR','it','pl','ru','ar']);
const ids=new Set(['animal-maze','animal-puzzle-fun','animal-spot-difference','animal-link','bottle-pour-puzzle','little-track-pathways','app-6810252613','animal-color-garden','app-6812618036','app-6840018324']);
const channels=new Set(['pinterest','wechat','xiaohongshu','douyin','bilibili','weibo','youtube','instagram','facebook','reddit','tiktok','x','newsletter','qr']);
const creative=new Set(['icon','screens','demo','trailer','review','launch','post1','post2','post3','castle01_en','forestspot01_de','bio','banner','round02-pin','round02-short','round02-reel','round02-slides','spot01-pin','spot01-short','spot01-reel','spot01-slides']);
const campaign=new Set(['family_puzzles','organic_social','social','referral','qr']);
const bounds={theme:5,shape:2,level:4,seed:4294967295,day:99999};
const packPaths=new Set(['animal-coloring-pages','circle-mazes','easy-mazes-for-kids','hexagon-mazes','hidden-object-worksheets','picture-matching','spot-the-difference','winter-holiday-activities']);
function safeNumeric(k,v){return /^\d{1,10}$/.test(v)&&Number(v)<=bounds[k];}
function route(p){
 if(p===PREFIX||p===PREFIX+'/'||p===PREFIX+'/index.html')return '/';
 if(!p.startsWith(PREFIX+'/'))return null;
 const suffix=p.slice(PREFIX.length+1).replace(/\/$/,'').replace(/\.html$/,'').replace(/\/index$/,'');
 return paths.includes(suffix)?'/'+suffix:null;
}
function legacyDestination(source){
 const u=new URL(source),p=route(u.pathname);if(p===null)return null;
 const dst=new URL(p,BASE);
 for(const [k,v] of u.searchParams){
  let accept=false;
  if(k==='lang')accept=langs.has(v);
  else if(k==='id'&&p==='/game'||k==='game'&&p==='/picture-matching')accept=ids.has(v);
  else if(Object.hasOwn(bounds,k)&&['/play','/daily','/studio'].includes(p))accept=safeNumeric(k,v);
  else if(k==='daily'&&p==='/spot-play')accept=v==='1';
  else if(k==='scene'&&p==='/spot-play')accept=/^witkite-spot-story-[0-9]{3}$/.test(v);
  else if(k==='utm_source')accept=channels.has(v);
  else if(k==='utm_content')accept=creative.has(v);
  else if(k==='utm_campaign'||k==='utm_medium')accept=campaign.has(v);
  if(accept&&!dst.searchParams.has(k))dst.searchParams.set(k,v);
 }
 const h=u.hash;
 if(h==='#main'||p==='/'&&['#games','#online','#daily-choice'].includes(h)||p==='/picture-matching'&&h==='#twins'||packPaths.has(p.slice(1))&&/^#(?:book-[1-3]|sheet-(?:[1-9]|1[0-5]))$/.test(h))dst.hash=h;
 return dst.href;
}
if(typeof window!=='undefined'){
 const dest=legacyDestination(window.location.href);
 if(dest)window.location.replace(dest);
}
