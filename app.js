(function(){
var DOOR="بوده المكسيكي";
var $=function(i){return document.getElementById(i)};
var DEF={cfg:{name:"متجر بوده المكسيكي",sub:"كل ما يخص التطبيقات والألعاب",banner:"",author:"المشرف",cats:["ألعاب","تطبيقات","أدوات","شروحات"],theme:"purple",reqLogin:false,t:{home:" الرئيسية",search:" ابحث عن تطبيق أو لعبة...",apps:"آخر التطبيقات",posts:"الشروحات والمقالات",foot:""}},
apps:[],posts:[],sections:[],bans:[],ov:{},cm:[],cmHid:[],alog:[],admins:[],pub:null,logTopic:"",stats:{},maint:{on:false,msg:"الموقع تحت الصيانة حاليًا، نعود قريبًا "},
ads:{top:{on:false},mid:{on:false},bot:{on:false}},gallery:[],ticker:[],adlinks:[],
chan:[{id:"c1",name:"مجموعة واتساب",desc:"انضم لمجموعتنا على واتساب",url:"https://chat.whatsapp.com/D4tkhgh8D5KKvQlFhX0Af2?s=cl&p=a&mlu=4&ilr=4",kind:"wa"},
{id:"c2",name:"الــمـكــ🇲🇽ـسـيـكي🛡",desc:"تابع القناة في واتساب",url:"https://whatsapp.com/channel/0029Vb7xTVb3AzNPUC4TiU2k",kind:"wa"},
{id:"c3",name:"تيك توك",desc:"@b__o__d__a__04",url:"https://www.tiktok.com/@b__o__d__a__04",kind:"tt"},
{id:"c4",name:"فيسبوك",desc:"تابع صفحتنا على فيسبوك",url:"https://www.facebook.com/share/1GogYKyH26/",kind:"fb"}]};
function ensure(d){var D=JSON.parse(JSON.stringify(DEF)),k;d=d||{};for(k in D)if(d[k]===undefined)d[k]=D[k];
 d.cfg=d.cfg||D.cfg;for(k in D.cfg)if(d.cfg[k]===undefined)d.cfg[k]=D.cfg[k];
 d.cfg.t=d.cfg.t||D.cfg.t;for(k in D.cfg.t)if(d.cfg.t[k]===undefined)d.cfg.t[k]=D.cfg.t[k];
 ['top','mid','bot'].forEach(function(x){d.ads[x]=d.ads[x]||{on:false}});
 d.maint=d.maint||D.maint;
 d.apps.forEach(function(a){a.shots=a.shots||[];if(!a.id)a.id=id();if(!a.date)a.date=0;a.name=a.name||'';a.cat=a.cat||''});
 d.posts.forEach(function(p){if(!p.id)p.id=id();p.body=String(p.body||'');p.title=p.title||''});
 d.sections.forEach(function(s){if(!s.id)s.id=id();s.ids=s.ids||[];s.kind=s.kind||'manual';s.title=s.title||''});
 d.admins.forEach(function(a){a.perms=a.perms||{pub:1,ban:1,msg:1}});return d}
var THEMES=[
{id:"purple",n:"بنفسجي",g:"linear-gradient(90deg,#9b3fc4,#e0506a)",a:"#9b3fc4",bn:"linear-gradient(135deg,#c2117a,#f0308f)",top:"#121214"},
{id:"ocean",n:"المحيط",g:"linear-gradient(90deg,#0ea5e9,#2563eb)",a:"#2563eb",bn:"linear-gradient(135deg,#0369a1,#0ea5e9)",top:"#0b1b2e"},
{id:"sunset",n:"الغروب",g:"linear-gradient(90deg,#f97316,#e11d48)",a:"#ea580c",bn:"linear-gradient(135deg,#e11d48,#f59e0b)",top:"#2a1208"},
{id:"emerald",n:"الزمرد",g:"linear-gradient(90deg,#10b981,#047857)",a:"#059669",bn:"linear-gradient(135deg,#047857,#34d399)",top:"#06231a"},
{id:"rose",n:"وردي",g:"linear-gradient(90deg,#ec4899,#be185d)",a:"#db2777",bn:"linear-gradient(135deg,#be185d,#f472b6)",top:"#2a0a1a"},
{id:"royal",n:"ملكي ذهبي (داكن)",g:"linear-gradient(90deg,#f59e0b,#b45309)",a:"#f59e0b",bn:"linear-gradient(135deg,#1c1404,#7c4a0a)",top:"#000",d:"--bg:#0b0a07;--card:#16130c;--tx:#f6efdc;--mut:#b3a98e;--bd:#2e2716;--soft:#1d1910"},
{id:"neon",n:"نيون ليلي (داكن)",g:"linear-gradient(90deg,#22d3ee,#a855f7)",a:"#22d3ee",bn:"linear-gradient(135deg,#312e81,#7c3aed)",top:"#05060f",d:"--bg:#07080f;--card:#0f1220;--tx:#e8eaff;--mut:#9aa3c7;--bd:#1e2440;--soft:#151a30"}];
$('thst').textContent=THEMES.map(function(t){return ':root[data-th="'+t.id+'"]{--g:'+t.g+';--a:'+t.a+';--bn:'+t.bn+';--top:'+t.top+';'+(t.d||'')+'}'}).join('\n');
var S=ensure(null),cat='الكل',q='',sort='new',secId='',role=null,isAdm=false,tab='apps',F=null,RT={},rtT=null,blocked=false,baseVer=0,BASE=null,cur=null,timer=null;
var _sess=false;try{sessionStorage.removeItem('adm');sessionStorage.removeItem('admk');_sess=sessionStorage.getItem('sess')==='1'}catch(e){}
isAdm=!!role;

/* ---------- helpers ---------- */
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null}
function esc(s){var d=document.createElement('div');d.textContent=s==null?'':String(s);return d.innerHTML.replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
function ico(n,c){return '<svg class="ic'+(c?' '+c:'')+'" width="24" height="24" aria-hidden="true" focusable="false"><use href="#i-'+n+'"/></svg>'}
var CATICON={'ألعاب':'gamepad','تطبيقات':'apps','أدوات':'wrench','شروحات':'book','مدفوعة':'diamond'};
var CATART={'ألعاب':'linear-gradient(135deg,#7c3aed,#4338ca)','تطبيقات':'linear-gradient(135deg,#0ea5e9,#2563eb)','أدوات':'linear-gradient(135deg,#f59e0b,#ef4444)','شروحات':'linear-gradient(135deg,#10b981,#0d9488)','مدفوعة':'linear-gradient(135deg,#a855f7,#db2777)'};
function catIcon(k){return CATICON[k]||'apps'}
function catArt(k){return CATART[k]||'linear-gradient(135deg,#7c3aed,#db2777)'}
function chipIcon(k){if(k==='الكل')return ico('apps');if(k==='⭐ المفضلة')return ico('heart');return ico(catIcon(k))}
function chipLabel(k){return k==='⭐ المفضلة'?'المفضلة':k}
function lbl(s){try{return String(s==null?'':s).replace(/^[\s\u200d\ufe0f]*(?:\p{Extended_Pictographic}|\p{Emoji_Component})[\s\u200d\ufe0f]*/u,'')}catch(e){return String(s==null?'':s)}}
function catCards(c){var ks=(c.cats||[]).filter(function(k){return S.apps.some(function(a){return a.cat===k})});if(!ks.length)return '';
 return '<div class="catrow">'+ks.map(function(k){var n=S.apps.filter(function(a){return a.cat===k}).length;
 return '<button class="catcard" data-cat="'+esc(k)+'"><span class="catimg" style="background-image:'+catArt(k)+'"><svg class="ic" width="24" height="24" aria-hidden="true" focusable="false"><use href="#i-'+catIcon(k)+'"/></svg></span><b>'+esc(k)+'</b><small>'+(n===1?'تطبيق واحد':n===2?'تطبيقان':(n>=3&&n<=10)?n+' تطبيقات':n+' تطبيقًا')+'</small></button>'}).join('')+'</div>'}
function url(u){u=String(u||'').trim();if(/^(https?:\/\/|uploads\/)/i.test(u))return u;if(/^[\w-]+(\.[\w-]+)+/.test(u))return 'https://'+u;return ''}
function hexB(buf){return Array.from(new Uint8Array(buf)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}
function sha(s){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(hexB)}
async function ph(v,salt){var k=await crypto.subtle.importKey('raw',new TextEncoder().encode(v),'PBKDF2',false,['deriveBits']);return hexB(await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt||'bm-salt-1'),iterations:100000,hash:'SHA-256'},k,256))}

var RESERVED=['بوده','بوده المكسيكي','المكسيكي','boda','boda el mexicano','admin','administrator','المدير','الادارة','الموقع','support','الدعم','مطور الموقع'];
function isReservedName(n){var k=normName(n);if(!k)return false;
 if(S.cfg&&S.cfg.ownerName&&normName(S.cfg.ownerName)===k)return true;
 if((S.admins||[]).some(function(a){return normName(a.name)===k}))return true;
 return RESERVED.some(function(r){return normName(r)===k})}
var VISBADGE=' <span style="font-size:.66rem;background:var(--soft);border:1px solid var(--bd);border-radius:99px;padding:1px 6px;color:var(--mut)">زائر</span>';
var PWMIN=14,PWBLOCK=['password','passw0rd','password1','password12','password123','password1234','12345678','123456789','1234567890','12345678901234','qwerty','qwertyuiop','qwerty123','qwerty1234','iloveyou','admin','admin123','administrator','welcome','welcome1','letmein','monkey','dragon','abc12345','11111111','00000000','football','baseball','master123','sunshine','princess','superman','trustno1','boda12345678','boda123456789','ميكسيكانو','بوده','المكسيكي','كلمة السر','كلمةالسر','باسورد','باسورد123'];
function pwCheck(pw){if(typeof pw!=='string'||!pw)return 'اكتب كلمة السر';if(pw.length<PWMIN)return 'كلمة السر لازم تكون '+PWMIN+' حرف على الأقل (انت كتبت '+pw.length+')';
 var low=pw.toLowerCase();
 if(PWBLOCK.indexOf(low)>-1||PWBLOCK.indexOf(low.replace(/[0-9!@#$%^&*._\-\s]+$/,''))>-1)return 'كلمة السر دي من أشهر كلمات السر في العالم، اختار حاجة غيرها';
 if(/password|passw0rd|qwerty|123456|iloveyou|letmein/.test(low))return 'كلمة السر فيها كلمة مشهورة زي password أو 123456، اختار حاجة أصعب';
 if(/^(.)\1+$/.test(low))return 'كلمة السر كلها نفس الحرف، اختار كلمة أقوى';
 if(/^(0123456789|1234567890|abcdefghijklmn|qwertyuiopasdf)/.test(low))return 'كلمة السر دي أرقام أو حروف متسلسلة، سهل تتخمن';
 if(/(boda|bod01|dshdljfs|mexicano|github|gmail|email)/.test(low))return 'متستخدمش اسم الموقع أو حسابك أو كلمة github أو gmail جوه كلمة السر';
 var u={};for(var i=0;i<low.length;i++)u[low[i]]=1;
 if(Object.keys(u).length<7)return 'كلمة السر فيها تكرار كتير، نوّع الحروف والأرقام والرموز';
 return ''}
var PWNWARN='<div class="pn" style="border:2px solid var(--dng);background:rgba(220,38,38,.06)"><h3>'+ico('shield')+' تنبيه أمان لكلمة السر</h3><div style="font-size:.9rem;line-height:1.95">• كلمة السر دي للموقع ده بس. متستخدمهاش في GitHub ولا الإيميل ولا أي حساب تاني.<br>• الحد الأدنى بقى '+PWMIN+' حرف، وكلمات السر المشهورة والمتسلسلة والمكررة مرفوضة.<br>• الأفضل جملة طويلة تتذكرها: 4 كلمات مختلفة + رقم + رمز.<br>• الباسورد بيتحفظ كـ هاش في data.json، لكن الملف نفسه عام، فأي حد يعرف كلمة سرك يقدر يدخل اللوحة.<br>• الحماية الحقيقية للنشر هي توكن GitHub بصلاحية على المستودع ده بس — شوف خطوات التوكن في تبويب «الربط».<br>• لو حسيت إن كلمة السر اتكشفت، غيّرها من هنا فورًا.</div></div>';
var TOKSTEPS='<div class="pn"><h3>'+ico('key')+' إزاي تعمل توكن GitHub صح (fine-grained)</h3><details><summary style="cursor:pointer;font-weight:700">اضغط لعرض الخطوات</summary><div style="font-size:.9rem;line-height:1.95;margin-top:8px">1. افتح <b dir="ltr">github.com/settings/personal-access-tokens/new</b><br>2. الاسم: <b dir="ltr">store-panel</b> — والمدة 90 يوم.<br>3. <b>Repository access</b>: اختار <b dir="ltr">Only select repositories</b> وبعدها <b dir="ltr">dshdljfs-prog/-</b> بس.<br>4. <b>Repository permissions</b>: خلي <b dir="ltr">Contents = Read and write</b>، وكل الباقي <b dir="ltr">No access</b> (الـ Metadata بيتظبط لوحده).<br>5. اضغط <b dir="ltr">Generate token</b> وانسخه في الحال — بيظهر مرة واحدة بس، ويبدأ بـ <b dir="ltr">github_pat_</b>.<br>6. الصقه في خانة الرمز اللي فوق واضغط «حفظ الربط»، وبعدها «اختبار الربط».<br>• متستخدمش classic token بصلاحية كاملة: لو اتسرب بيدّي الوصول لكل مستودعاتك.<br>• لو حسيت إنه اتسرب: افتح نفس الصفحة واضغط <b dir="ltr">Revoke</b> واعمل واحد جديد.</div></details></div>';
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function rnd(){return Array.from(crypto.getRandomValues(new Uint8Array(12))).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}
function fd(t){return new Date(t).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'})}
function digits(s){return String(s||'').replace(/[\u0660-\u0669]/g,function(d){return d.charCodeAt(0)-0x660}).replace(/[\u06F0-\u06F9]/g,function(d){return d.charCodeAt(0)-0x6F0}).replace(/\D/g,'')}
function normPhone(p){var d=digits(p);return d.length>10?d.slice(-10):d}
function normName(n){return String(n||'').trim().replace(/\s+/g,' ').toLowerCase()}
function waNum(p){var d=digits(p);if(d.indexOf('00')===0)d=d.slice(2);else if(d[0]==='0')d='20'+d.slice(1);return d}
function ytId(u){var m=String(u||'').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/|v\/))([\w-]{11})/);return m?m[1]:''}
var RAW=null,SZ={},PKGF={};(function(){var h=location.hostname,p=location.pathname.split('/')[1];/* own-host: no raw.githubusercontent rewrite */})();
var PV={};function im(u){if(!u)return '';if(PV[u])return PV[u];if(RAW&&/^uploads\//.test(u))return RAW+u;return u}
var ICO={
wa:'<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><g transform="translate(6.3 6.3) scale(.5)"><path fill="#fff" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></g></svg>',
tt:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>',
fb:'<svg viewBox="0 0 24 24"><text x="12" y="20" font-size="22" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">f</text></svg>',
link:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M3.9 12c0-1.7 1.4-3.1 3.1-3.1h4V7H7a5 5 0 0 0 0 10h4v-1.9H7c-1.7 0-3.1-1.4-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.7 0 3.1 1.4 3.1 3.1s-1.4 3.1-3.1 3.1h-4V17h4a5 5 0 0 0 0-10z"/></svg>'};
var DL='<svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>';
function chIcon(c){return c.icon?'<img src="'+esc(im(c.icon))+'" alt="'+esc(c.name||'')+'">':(ICO[c.kind]||ICO.link)}
function chColor(c){return c.color||({wa:'#25d366',tt:'#111',fb:'#1877f2'})[c.kind]||'var(--a)'}

/* ---------- roles ---------- */
function adm(){return role&&role!=='owner'?S.admins.find(function(a){return a.id===role.id}):null}
function can(p){if(role==='owner')return true;if(!role)return false;if(!p)return true;if(p==='gm')return !!(window.MSAuth&&MSAuth.isAdmin&&MSAuth.isAdmin());if(p==='own'||p==='set')return false;var a=adm();return !!(a&&a.perms&&a.perms[p])}
function need(p){if(can(p))return true;msg('ليس لديك صلاحية لهذا الإجراء');return false}
function setRole(r){role=r;isAdm=true;admHide=false;try{sessionStorage.setItem('sess','1')}catch(e){}}
async function tryLogin(nm,pw){nm=normName(nm);if(!pw)return null;var _b=apiBase();if(!_b)return null;var a=nm?S.admins.find(function(x){return normName(x.name)===nm}):null;if(nm&&!a)return null;try{var r=await fetch(_b.replace(/\/$/,'')+'/auth',{method:'POST',cache:'no-store',headers:{'content-type':'application/json'},body:JSON.stringify({u:a?a.name:'',p:pw})});if(!r.ok)return null;var j=await r.json();if(!j||!j.t)return null;ADM_TOK=j.t;return a?{id:a.id}:'owner'}catch(e){return null}}

/* ---------- counters (ratings / downloads / visitors) ---------- */
var API='https://abacus.jasoncameron.dev',NS='bm_'+(location.hostname+location.pathname).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,40);
function cget(k){var ck='cg_'+NS+'_'+k;try{var c=JSON.parse(localStorage.getItem(ck)||'null');if(c&&Date.now()-c.t<600000)return Promise.resolve(c.v)}catch(e){}return fetch(API+'/get/'+NS+'/'+k).then(function(r){return r.ok?r.json():{value:0}}).then(function(j){var v=+j.value||0;try{localStorage.setItem(ck,JSON.stringify({v:v,t:Date.now()}))}catch(e){}return v}).catch(function(){return null})}
function chit(k){return fetch(API+'/hit/'+NS+'/'+k).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
function day(){return new Date().toISOString().slice(0,10).replace(/-/g,'')}
function beat(){if(!document.hidden)chit('on'+Math.floor(Date.now()/60000))}
function track(){if(!window.__trd){window.__trd=1;setTimeout(track,3500);return}try{if(!sessionStorage.getItem('v')){sessionStorage.setItem('v','1');chit('visits');chit('d'+day())}}catch(e){}if(!ls('u')){ls('u','1');chit('uniq')}beat();setInterval(beat,60000)}
function loadStats(){if(!window.__lsd){window.__lsd=1;setTimeout(loadStats,3000);return}var b=Math.floor(Date.now()/60000);Promise.all([cget('visits'),cget('uniq'),cget('d'+day()),cget('on'+b),cget('on'+(b-1))]).then(function(v){var o=function(x){return x===null?'—':x};var set=function(i,t){var e=$(i);if(e)e.textContent=t};set('st_v',o(v[0]));set('st_u',o(v[1]));set('st_d',o(v[2]));set('st_o',v[3]===null?'—':Math.max(v[3],v[4]||0))})}
function loadRT(){S.apps.forEach(function(x){if(RT[x.id])return;RT[x.id]={n:0,s:0,dl:0,live:false};Promise.all([cget('rn_'+x.id),cget('rs_'+x.id),cget('dl_'+x.id)]).then(function(v){if(v[0]!==null){RT[x.id]={n:v[0],s:v[1]||0,dl:v[2]||0,live:true};clearTimeout(rtT);rtT=setTimeout(function(){route();updRate(cur)},400)}})})}
function stat(a){var o=(S.ov||{})[a];if(o)return {n:+o.n||0,s:(+o.n||0)*(+o.avg||0),dl:+o.dl||0};var r=RT[a]&&RT[a].live?RT[a]:{n:0,s:0,dl:0},sn=(S.stats||{})[a]||{n:0,s:0,dl:0};return {n:Math.max(r.n,sn.n),s:r.n>=sn.n?r.s:sn.s,dl:Math.max(r.dl||0,sn.dl||0)}}
function mine(a){return +ls('r_'+a)||0}
function agg(a){var r=stat(a);if(r.n)return {avg:r.s/r.n,c:r.n};var m=mine(a);return {avg:m,c:m?1:0}}
function dlc(a){return stat(a).dl}
function soon(x){return !!(x&&+x.rel>Date.now())}
function relTxt(t){var d=Math.max(0,+t-Date.now()),n=Math.floor(d/1000),dd=Math.floor(n/86400),h=Math.floor(n%86400/3600),m=Math.floor(n%3600/60),ss=n%60;
 if(dd)return dd+' يوم و '+h+' ساعة';if(h)return h+' ساعة و '+m+' دقيقة';return m+':'+('0'+ss).slice(-2)}
function relVal(t){if(!t)return '';var d=new Date(+t),z=function(n){return ('0'+n).slice(-2)};return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'T'+z(d.getHours())+':'+z(d.getMinutes())}
var PRE={};
function preN(id){return PRE[id]!==undefined?PRE[id]:(+ls('pre_'+id)||0)}
function preLbl(n){return (n?n.toLocaleString('ar-EG'):'0')+' مسجل مسبقًا'}
function soonBox(x){var pm=!!ls('pre_me_'+x.id);return '<div class="soonbox"><div class="soonb">'+ico('clock')+' قريبًا — '+fd(x.rel)+'</div><div class="bigcd" data-cd="'+x.rel+'">'+relTxt(x.rel)+'</div><div class="soonpre" data-pren="'+x.id+'">'+preLbl(preN(x.id))+'</div><button class="install big'+(pm?' on':'')+'" data-pre="'+x.id+'"'+(pm?' disabled':'')+'>'+(pm?ico('check')+' مسجل مسبقًا':ico('bell')+' سجّل مسبقًا')+'</button></div>'}
function preLoad(){S.apps.forEach(function(x){if(!soon(x))return;cget('pr_'+x.id).then(function(v){if(v===null||v===undefined)return;var n=Math.max(+v||0,+ls('pre_'+x.id)||0);PRE[x.id]=n;try{ls('pre_'+x.id,String(n))}catch(e){}updPre(x.id)}).catch(function(){})})}
function updPre(id){var n=preN(id);[].forEach.call(document.querySelectorAll('[data-pren="'+id+'"]'),function(e){e.textContent=preLbl(n)})}
function preBtns(id){var done=!!ls('pre_me_'+id);[].forEach.call(document.querySelectorAll('[data-pre="'+id+'"]'),function(b){b.innerHTML=done?ico('check')+' مسجل مسبقًا':ico('bell')+' سجّل مسبقًا';if(done){b.classList.add('on');b.disabled=true}})}
function preReg(id){if(!gate())return;var x=S.apps.find(function(a){return a.id===id});if(!x)return;
 if(!soon(x)){msg('التطبيق نزل خلاص — تقدر تحمله',1);return}
 if(ls('pre_me_'+id)){msg('انت مسجل مسبقًا في «'+x.name+'»',1);return}
 PRE[id]=preN(id)+1;try{ls('pre_'+id,String(PRE[id]));ls('pre_me_'+id,'1')}catch(e){}updPre(id);preBtns(id);
 chit('pr_'+id);evt(' سجّل مسبقًا في تطبيق «'+x.name+'»');msg('تم التسجيل المسبق في «'+x.name+'» — هنبلغك أول ما ينزل ',1)}
function cdTick(){var hit=false;[].forEach.call(document.querySelectorAll('[data-cd]'),function(e){var t=+e.getAttribute('data-cd');if(t>Date.now())e.textContent=relTxt(t);else hit=true});
 if(hit){if(cur)openApp(cur);else route()}}
setInterval(cdTick,1000);
function soonRail(){var a=S.apps.filter(soon).sort(function(x,y){return x.rel-y.rel});if(!a.length)return '';
 return '<div class="sc soonrail"><div class="sch"><span class="secimg"><svg class="ic" width="24" height="24" aria-hidden="true" focusable="false"><use href="#i-clock"/></svg></span><h2>قريبًا على المتجر</h2><span class="chev">'+ico('sparkle')+'</span></div><div class="row">'+a.slice(0,12).map(function(x){var i=x.icon||(x.shots&&x.shots[0]);
 return '<div class="tl soon-tl" data-app="'+x.id+'"><span class="tli" '+(i?'style="background-image:url('+esc(im(i))+')"':'')+'>'+(i?'':ico('apps'))+'<b class="tlbadge">قريبًا</b></span><b>'+esc(x.name)+'</b><small class="cd" data-cd="'+x.rel+'">'+relTxt(x.rel)+'</small><small class="pren" data-pren="'+x.id+'">'+preLbl(preN(x.id))+'</small></div>'}).join('')+'</div></div>'}
function similarHTML(id){var x=S.apps.find(function(a){return a.id===id});if(!x)return '';var a=S.apps.filter(function(y){return y.id!==id&&y.cat===x.cat&&!soon(y)}).slice(0,8);
 if(!a.length)return '';return '<div class="sec" style="margin:18px 0 4px"><h2>'+ico('apps')+' تطبيقات مشابهة</h2></div><div class="row">'+a.map(tile).join('')+'</div>'}
var LBI='',LBK=0;
function lightbox(i,k){var x=S.apps.find(function(a){return a.id===i});if(!x||!x.shots||!x.shots.length)return;var n=x.shots.length;LBI=i;LBK=((k%n)+n)%n;
 var o=document.getElementById('lb');if(!o){o=document.createElement('div');o.id='lb';document.body.appendChild(o)}
 o.className='lb';o.innerHTML='<button class="lbb" data-lbc aria-label="إغلاق">'+ico('x')+'</button><button class="lbn prev" data-lbp aria-label="السابق">'+ico('chevron')+'</button><img src="'+esc(im(x.shots[LBK]))+'" alt="'+esc(x.name)+' — لقطة شاشة '+(LBK+1)+'"><button class="lbn next" data-lbn aria-label="التالي">'+ico('chevron')+'</button><div class="lbc">'+(LBK+1)+' / '+n+'</div>'}
function lbClose(){var o=document.getElementById('lb');if(o){o.className='hidden';o.innerHTML=''}}
function stars(v){var h='';for(var i=1;i<=5;i++)h+=i<=Math.round(v)?ico('star','on'):ico('star','off');return h}
function ratingHTML(i){var r=agg(i),m=mine(i),d=dlc(i),st='';for(var k=1;k<=5;k++)st+='<i data-rate="'+k+'">'+(k<=m?ico('star','on'):ico('star','off'))+'</i>';return {sum:'<span class="stars">'+stars(r.avg)+'</span> <small>'+(r.c?r.avg.toFixed(1)+' ('+r.c+' تقييم)':'لا تقييمات بعد')+(d?' · '+ico('dl')+' '+d+' تحميل':'')+'</small>',box:'<div>'+(m?'تقييمك:':'قيّم التطبيق:')+'</div><div class="stars">'+st+'</div>'}}
function updRate(i){if(!cur||cur!==i||!$('rsum'))return;var h=ratingHTML(i);$('rsum').innerHTML=h.sum;$('rbox').innerHTML=h.box}
function rate(a,v){if(!gate())return;if(mine(a)){msg('قيّمت هذا التطبيق من قبل',1);return}ls('r_'+a,v);var ap=S.apps.find(function(x){return x.id===a});evt(' تقييم '+v+' من 5 لتطبيق «'+(ap?ap.name:a)+'»');
 var r=RT[a]&&RT[a].live?RT[a]:(RT[a]={n:0,s:0,dl:0,live:true});r.n++;r.s+=v;route();updRate(a);msg('شكرًا لتقييمك ',1);chit('rn_'+a);for(var i=0;i<v;i++)chit('rs_'+a)}
function dlEvent(i){var ap=S.apps.find(function(x){return x.id===i}),k='dlev_'+i;try{dlRecMark(i)}catch(e){}var _un=$('dlupd');if(_un&&_un.parentNode)_un.parentNode.removeChild(_un);chit('dl_'+i);var r=RT[i]&&RT[i].live?RT[i]:(RT[i]={n:0,s:0,dl:0,live:true});r.dl=(r.dl||0)+1;if(Date.now()-(+ls(k)||0)>3600000){ls(k,Date.now());evt(' تم تنزيل تطبيق «'+(ap?ap.name:i)+'»')}route();updRate(i)}

/* ---------- ads ---------- */
function ad(k){var a=S.ads[k];if(!a||!a.on||!(a.img||a.text||a.code))return '';var u=url(a.link);if(a.code)return '<div class="ad adc" data-k="'+k+'"></div>';return '<a class="ad" '+(u?'href="'+esc(u)+'" target="_blank" rel="noopener sponsored"':'')+'>إعلان<br>'+(a.text?esc(a.text):'')+(a.img?'<img src="'+esc(im(a.img))+'" alt="'+esc(a.text||'إعلان')+'" loading="lazy" decoding="async">':'')+'</a>'}
function fillCodes(){document.querySelectorAll('.adc').forEach(function(el){if(el.dataset.done)return;el.dataset.done=1;var a=S.ads[el.dataset.k];if(!a||!a.code)return;var f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');f.setAttribute('referrerpolicy','no-referrer');f.setAttribute('title','إعلان');f.style.cssText='width:100%;border:0;height:0;display:block';f.addEventListener('load',function(){try{f.contentWindow.postMessage({bodaAd:1,html:String(a.code)},'*')}catch(e){}});f.src='adframe.html';el.appendChild(f)})}
window.addEventListener('message',function(e){var d=e.data;if(!d||d.bodaAd!==1||!d.height)return;var fs=document.querySelectorAll('iframe[sandbox]');for(var i=0;i<fs.length;i++){if(fs[i].contentWindow===e.source){var h=Math.max(40,Math.min(600,+d.height||0));fs[i].style.height=h+'px';break}}});

/* ---------- crypto (private messages / registrations) ---------- */
var RSA={name:'RSA-OAEP',hash:'SHA-256'};
function bytesB64(buf){var a=new Uint8Array(buf),s='';for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)}
function b64Bytes(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}

function ckGet(){var k=ls('ck');if(!k){k=bytesB64(crypto.getRandomValues(new Uint8Array(32)));ls('ck',k)}return k}
async function sealSym(kb,obj){var k=await crypto.subtle.importKey('raw',b64Bytes(kb),{name:'AES-GCM'},false,['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,new TextEncoder().encode(JSON.stringify(obj)));return 'C1:'+JSON.stringify({i:bytesB64(iv),c:bytesB64(ct)})}
async function openSym(kb,txt){var o=JSON.parse(txt.slice(3)),k=await crypto.subtle.importKey('raw',b64Bytes(kb),{name:'AES-GCM'},false,['decrypt']),pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64Bytes(o.i)},k,b64Bytes(o.c));return JSON.parse(new TextDecoder().decode(pt))}
var PRIVK=null;
function setPrivKey(k){PRIVK=k||null;try{if(k)zKeyStore(k);else zKeyDrop()}catch(e){}}
async function genKeys(){var kp=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);setPrivKey(JSON.stringify(await crypto.subtle.exportKey('jwk',kp.privateKey)));return crypto.subtle.exportKey('jwk',kp.publicKey)}
async function seal(obj){var k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,new TextEncoder().encode(JSON.stringify(obj))),raw=await crypto.subtle.exportKey('raw',k),pk=await crypto.subtle.importKey('jwk',S.pub,RSA,false,['encrypt']),wk=await crypto.subtle.encrypt({name:'RSA-OAEP'},pk,raw);return 'E1:'+JSON.stringify({i:bytesB64(iv),c:bytesB64(ct),k:bytesB64(wk)})}
async function openSeal(txt){var pr=PRIVK;if(!pr)return null;var o=JSON.parse(txt.slice(3)),sk=await crypto.subtle.importKey('jwk',JSON.parse(pr),RSA,false,['decrypt']),raw=await crypto.subtle.decrypt({name:'RSA-OAEP'},sk,b64Bytes(o.k)),k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']),pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64Bytes(o.i)},k,b64Bytes(o.c));return JSON.parse(new TextDecoder().decode(pt))}
/* بوابة الكتابة: لو cfg.apiBase متظبط، كل الإرسال يمر بالـ Worker بدل ntfy مباشرة */
/* بوابة الكتابة v2: مفيش أي مفتاح في المتصفح. كل إرسال بيروح للـ Worker بنوع العملية،
   والـ Worker هو اللي يحدد اسم الموضوع وحدود الحجم والمعدل. العمليات الإدارية بتطلب
   توكن جلسة قصير (بيتصدر من /auth بعد تحقق حقيقي من كلمة السر) وبيبقى في الذاكرة بس. */
/* ---- Turnstile: حماية نماذج الرسائل والبلاغات (توكن بيتولد لكل إرسال) ---- */
var TS_KEY='0x4AAAAAAG8ULPQLu2Xd3W29';
function tsToken(){
  return new Promise(function(res){
    var done=false,t0=Date.now(),d=null,id=null,waitTimer=null,limitTimer=null;
    function cleanup(){
      if(waitTimer){clearTimeout(waitTimer);waitTimer=null}
      if(limitTimer){clearTimeout(limitTimer);limitTimer=null}
      if(id&&window.turnstile){try{turnstile.remove(id)}catch(e){}id=null}
      if(d){try{d.remove()}catch(e){}d=null}
    }
    function fin(t){if(done)return;done=true;cleanup();res(t||'')}
    function wait(){
      if(done)return;
      try{
        if(!window.turnstile){
          if(Date.now()-t0>4000)return fin('');
          waitTimer=setTimeout(wait,200);return;
        }
        d=document.createElement('div');
        d.style.cssText='position:fixed;right:10px;bottom:calc(var(--nav,64px) + env(safe-area-inset-bottom,0px) + 16px);z-index:99999;max-width:calc(100vw - 20px)';
        document.body.appendChild(d);
        limitTimer=setTimeout(function(){fin('')},15000);
        id=turnstile.render(d,{sitekey:TS_KEY,appearance:'interaction-only',
          callback:function(t){fin(t)},
          'error-callback':function(){fin('')},
          'timeout-callback':function(){fin('')}});
        if(done)cleanup();
      }catch(e){fin('')}
    }
    wait();
  });
}
var ADM_TOK=null;
window.__setAdmTok=function(t,p,u){ADM_TOK=t||null;if(t){setTimeout(function(){try{keyReady()}catch(e){}},0)}};
/* واجهة صغيرة لملفات إضافية في اللوحة (زي تبويب طلبات المطورين في js/dev-admin.js) */
window.MSAdmApi={st:function(){return S},commit:function(m){return commit(m,true)},pubFile:pubFile,msg:msg,need:need,ico:ico,esc:esc,id:id,tabNow:function(){return tab},token:function(){return ADM_TOK},render:function(){renderAdmin()}};
function apiBase(){return (S.cfg&&S.cfg.apiBase)||''}
var GHREPO='dshdljfs-prog/-';
function srvMode(){return !!apiBase()}
/* تنظيف المتصفح: مفيش توكن GitHub ولا مفتاح خاص يتخزن هنا خلاص */
function scrubBrowser(){
 try{
  try{var _pk=localStorage.getItem('rsa_priv');if(_pk){zKeyStore(_pk);PRIVK=_pk}}catch(e){}
  var kill={gh:1,rsa_priv:1};
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(!k)continue;var v='';try{v=String(localStorage.getItem(k)||'')}catch(e){}
   if(/^(github_pat_|ghp_|gho_|ghu_|ghs_|ghr_)/.test(v)||/"token"\s*:\s*"gh/.test(v))kill[k]=1}}catch(e){}
  for(var kk in kill){try{localStorage.removeItem(kk)}catch(e){}}
 }catch(e){}
}
try{scrubBrowser()}catch(e){}
async function keyPull(){
 try{
  if(PRIVK)return true;
  var base=apiBase();if(!base||!ADM_TOK)return false;
  var r=await fetch(base.replace(/\/$/,'')+'/key',{method:'POST',cache:'no-store',headers:{'content-type':'application/json','Authorization':'Bearer '+ADM_TOK},body:'{}'});
  if(!r.ok)return false;
  var j=await r.json(),k=j&&j.k;
  if(!k)return false;
  try{if(!JSON.parse(k).d)return false}catch(e){return false}
  setPrivKey(k);return true;
 }catch(e){return false}
}
async function keyReady(){var got=await keyPull();if(got){try{await zArchSync();await pollLog();if(isAdm)renderAdmin()}catch(e){}}return got}
function sendKind(topic){if(!topic)return'';if(topic===topicC())return'cmt';if(S.cfg&&topic===S.cfg.newsTopic)return'news';if(S.cfg&&topic===S.cfg.admTopic)return'adm';if(topic===S.logTopic)return'log';return''}
async function workerAuth(nm,pw){var base=apiBase();ADM_TOK=null;if(!base)return null;try{var r=await fetch(base.replace(/\/$/,'')+'/auth',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({u:nm||'',p:pw})});if(!r.ok)return null;var j=await r.json();ADM_TOK=j&&j.t?j.t:null;if(ADM_TOK)setTimeout(function(){try{keyReady()}catch(e){}},0);return ADM_TOK}catch(e){return null}}
async function ntfySend(topic,body,headers){if(!topic)return false;if(typeof body!=='string'||body.length>3000)return false;var base=apiBase();if(!base)return false;var k=sendKind(topic);if(!k)return false;var p={k:k,d:body},x={};if(headers){if(headers.Click)x.Click=headers.Click;if(headers.Tags)x.Tags=headers.Tags;if(headers.Title)x.Title=headers.Title;if(headers.Delay)x.Delay=String(headers.Delay)}if(Object.keys(x).length)p.x=x;if(k!=='news'&&k!=='adm'){try{var tk=await tsToken();if(tk)p.t=tk}catch(e){}}var h={'content-type':'application/json'};if(k==='news'||k==='adm'){if(!ADM_TOK)return false;h.Authorization='Bearer '+ADM_TOK}return fetch(base.replace(/\/$/,'')+'/send',{method:'POST',body:JSON.stringify(p),headers:h}).then(function(r){return r.ok}).catch(function(){return false})}
async function sendRep(uid,body){var base=apiBase();if(!base)return false;var rp={k:'rep',u:uid,d:body};try{var rt=await tsToken();if(rt)rp.t=rt}catch(e){}return fetch(base.replace(/\/$/,'')+'/send',{method:'POST',body:JSON.stringify(rp),headers:{'content-type':'application/json'}}).then(function(r){return r.ok}).catch(function(){return false})}
function post(m){return ntfySend(S.logTopic,m)}
function evt(m){post(m)}
async function sendSealed(o){if(!S.pub||!S.logTopic)throw {message:'هذه الخدمة غير مفعّلة حاليًا'};var ok=await post(await seal(o));if(!ok)throw {message:'تعذّر الإرسال، تأكد من الإنترنت وحاول مرة أخرى'}}

/* ---------- visitor accounts / bans ---------- */
function me(){var g=(window.MSAuth&&MSAuth.me)?MSAuth.me():null;if(g)return g;try{return JSON.parse(ls('me')||'null')}catch(e){return null}}
function uid(){var u=ls('uid');if(!u){u=rnd();ls('uid',u)}return u}
async function checkBan(){if(!S.bans.length){blocked=false;return}var m=me(),u=await ph('u:'+uid()),nn=m?normName(m.n):'',pp=m&&m.p?normPhone(m.p):'';
 blocked=false;
 for(var i=0;i<S.bans.length;i++){var b=S.bans[i];if(b.until&&b.until<Date.now())continue;
  if(b.hi&&IPV&&b.hi===await ph('i:'+IPV)){blocked=true;break}
  if(b.hu&&b.hu===u){blocked=true;break}
  if(b.hn&&nn&&b.hn===await ph('n:'+nn,b.s)){blocked=true;break}
  if(b.hp&&pp&&b.hp===await ph('p:'+pp,b.s)){blocked=true;break}
 }}
function gate(){if(blocked)return false;if(S.cfg.reqLogin&&!me()){userModal('سجّل دخولك أولًا للمتابعة');return false}return true}
function updUser(){var b=$('ubtn');if(b){b.classList.toggle('on',!!me());b.setAttribute('aria-label',me()?'حسابك':'تسجيل الدخول')}if(window.MSAuth&&MSAuth.paint)MSAuth.paint()}
function userModal(note){if(window.MSAuth&&MSAuth.openAccount){MSAuth.openAccount(note||'',userModalLocal);return}userModalLocal(note)}
window.__msLocalUserModal=userModalLocal;
function userModalLocal(note){var m=me();if(m){modal('<h3 style="margin-top:24px">'+ico('user')+' حسابك</h3><p><b>'+esc(m.n)+'</b><br><span dir="ltr">'+esc(m.p)+'</span></p><button class="btn dg" data-ulogout>تسجيل الخروج</button>');return}
 modal('<h3 style="margin-top:24px">'+ico('user')+' تسجيل الدخول</h3>'+(note?'<p class="msg">'+esc(note)+'</p>':'')+'<div class="f"><button class="btn" data-gologin2>'+ico('user')+' الدخول بجوجل</button></div><small style="color:var(--mut)">الدخول بحساب جوجل بس.</small>');var g2=document.querySelector('[data-gologin2]');if(g2)g2.onclick=function(){try{closeM()}catch(e){}if(window.MSAuth&&MSAuth.openAccount)MSAuth.openAccount('',function(){})}}
async function doLogin(){var n=$('u_n').value.trim().replace(/\s+/g,' '),p=$('u_p').value.trim(),er=$('u_m');
 if(n.length<2){er.textContent='اكتب اسمك (حرفين على الأقل)';return}if(normPhone(p).length<8){er.textContent='اكتب رقم هاتف صحيح';return}if(isReservedName(n)){er.textContent='الاسم ده محجوز لصاحب الموقع أو إدارة الموقع، اختار اسم تاني';return}
 er.textContent='جاري التسجيل...';ls('me',JSON.stringify({n:n,p:p}));await checkBan();if(blocked){closeM();applyLock();return}
 try{if(S.pub&&S.logTopic)await sendSealed({t:'reg',n:n,p:p,u:uid(),ts:Date.now()})}catch(e){}
 closeM();updUser();msg('أهلاً '+n+' ',1)}
function contactModal(){if(blocked)return;var m=me()||{};modal('<h3 style="margin-top:24px">'+ico('chat')+' التواصل مع المطور</h3>'+thread()+'<div class="f"><input id="c_n" placeholder="اسمك" maxlength="30" value="'+esc(m.n)+'"><input id="c_p" dir="ltr" inputmode="tel" placeholder="رقم واتساب للرد عليك (اختياري)" maxlength="16" value="'+esc(m.p)+'"><textarea id="c_m" rows="5" maxlength="400" placeholder="اكتب رسالتك هنا..."></textarea><div class="msg" id="c_e"></div><button class="btn" data-csend>إرسال الرسالة</button></div><small style="color:var(--mut)">رسالتك بتتشفّر ولا يقرؤها غير إدارة الموقع.</small>')}
async function sendContact(){var n=$('c_n').value.trim(),c=$('c_p').value.trim(),m=$('c_m').value.trim(),er=$('c_e');
 if(n.length<2){er.textContent='اكتب اسمك';return}if(m.length<3){er.textContent='اكتب رسالتك';return}
 if(Date.now()-(+ls('lastmsg')||0)<30000){er.textContent='انتظر نصف دقيقة قبل إرسال رسالة أخرى';return}
 er.textContent='جاري الإرسال...';
 try{await sendSealed({t:'msg',n:n,c:c,m:m,u:uid(),ts:Date.now()});ls('lastmsg',Date.now());var ca=chatL();ca.push({id:'u'+Date.now(),w:'u',m:m,ts:Date.now()});chatSave(ca);closeM();msg('تم إرسال رسالتك — هنرد عليك قريبًا',1)}catch(e){er.textContent=ae(e)}}

/* ---------- lock screens (maintenance / banned / loading) ---------- */
function applyLock(){var L=$('lock');
 if(blocked){L.innerHTML='<div class="lk"><div class="lki">'+ico('ban')+'</div><h2>تم حظرك من هذا الموقع</h2><p>تواصل مع إدارة الموقع لو كان ذلك بالخطأ.</p></div>';L.classList.remove('hidden');return}
 if(S.maint.on&&!isAdm){L.innerHTML='<div class="lk"><div class="lki">'+ico('wrench')+'</div><h2>'+esc(S.cfg.name)+'</h2><p>'+esc(S.maint.msg)+'</p></div>';L.classList.remove('hidden');return}
 L.classList.add('hidden');L.innerHTML=''}
function hideLdg(){var l=$('ldg');if(l)l.classList.add('hidden')}
var taps=[];$('lock').addEventListener('click',function(){if(blocked||!S.maint.on)return;var n=Date.now();taps=taps.filter(function(x){return n-x<5000});taps.push(n);if(taps.length>=5){taps=[];login(true)}});

/* ---------- public render ---------- */
function fav(i){return (ls('fav')||'').split(',').indexOf(i)>-1}
/* ---------- اسم المطور + سجل التحميل في المتصفح ده ---------- */
/* اسم المطور: devName لو موجود، وإلا الجزء اللي قبل @ من الإيميل — الإيميل الكامل مايظهرش أبدًا */
function devNameOf(x){var n=String((x&&x.devName)||'').trim();if(n)return n;var e=String((x&&x.dev)||'').trim();if(e&&e.indexOf('@')>0)return e.split('@')[0];return ''}
/* سجل التحميل: {appId:{v,u,t}} — الموقع مش عارف مين نصّب إيه، فالإشارة الوحيدة هي تحميل من المتصفح ده */
function dlRecAll(){try{var o=JSON.parse(ls('dlrec')||'{}');return (o&&typeof o==='object'&&!Array.isArray(o))?o:{}}catch(e){return {}}}
function dlRecMark(id){var x=S.apps.find(function(a){return a.id===id});if(!x)return;var o=dlRecAll();o[id]={v:String(x.ver||''),u:String(x.url||''),t:Date.now()};try{ls('dlrec',JSON.stringify(o))}catch(e){}}
function dlRecOf(id){return dlRecAll()[id]||null}
/* «فيه تحديث» = التطبيق اتغيّر بعد ما نزّلناه من المتصفح ده (إصدار مختلف أو ملف أحدث) */
function dlNewer(x){if(!x||!x.id)return false;var r=dlRecOf(x.id);if(!r)return false;var up=+(x.updAt||0)||0;if(r.t&&up&&up>r.t)return true;var v=String(x.ver||''),rv=String(r.v||'');return !!(v&&rv&&v!==rv)}
/* اسم الحزمة (package) اتغيّر في التحديث الأخير = مش تحديث، تطبيق منفصل */
function pkgFlip(x){return !!(x&&x.id&&PKGF&&PKGF[x.id])}
var UPDB='display:inline-block;background:linear-gradient(135deg,#f6c453,#d99a1f);color:#1a1205;font-size:.68rem;font-weight:800;border-radius:99px;padding:1px 9px;margin-inline-start:6px;vertical-align:middle;white-space:nowrap';
function thumb(x){var i=(x.shots&&x.shots[0])||x.icon;return i?'style="background-image:url('+esc(im(i))+')"':''}
function appCard(x){var r=agg(x.id),d=dlc(x.id),pubA=can('pub'),ic=x.icon||(x.shots&&x.shots[0]);
 var sn=soon(x),pm=!!ls('pre_me_'+x.id);
 var tags=((dlNewer(x)&&!pkgFlip(x))?'<span style="'+UPDB+'">'+ico('refresh')+' في تحديث جديد</span>':'')+(sn?'<span class="badge soon">'+ico('clock')+' قريبًا</span>':'')+(x.feat?'<span class="badge feat">'+ico('star')+' مميز</span>':'')+(x.paid?'<span class="badge paid">'+ico('diamond')+' '+esc(x.price||'مدفوع')+'</span>':'')+'<span class="atag">'+esc(x.cat)+'</span>'+(szOf(x)?'<span class="atag">'+esc(szOf(x))+'</span>':'')+(x.ver?'<span class="atag">v'+esc(x.ver)+'</span>':'');
 return '<div class="card"><div class="acard"><div class="acard-h" data-app="'+x.id+'" role="button" tabindex="0">'+
 '<span class="aicon"'+(ic?' style="background-image:url('+esc(im(ic))+')"':'')+'>'+(ic?'':''+ico('apps')+'')+'</span>'+
 '<div class="acard-t"><h3>'+esc(x.name)+'</h3><div class="adev">'+esc(devNameOf(x)||String(S.cfg.author||'').trim())+'</div>'+
 '<div class="arate">'+(sn?'<span data-pren="'+x.id+'">'+preLbl(preN(x.id))+'</span><span class="adot">·</span><span data-cd="'+x.rel+'">'+relTxt(x.rel)+'</span>':stars(r.avg)+' <b>'+(r.c?r.avg.toFixed(1):'—')+'</b><span class="adot">·</span><span>'+(d?d+' تحميل':'جديد')+'</span>')+'</div>'+
 '<div class="atags">'+tags+'</div></div></div>'+
 '<p class="ex">'+esc((x.desc||'').slice(0,120))+'</p>'+
 '<div class="acard-f">'+(sn?'<button class="install soon'+(pm?' on':'')+'" data-pre="'+x.id+'"'+(pm?' disabled':'')+'>'+(pm?ico('check')+' مسجل مسبقًا':ico('bell')+' سجّل مسبقًا')+'</button>':'<button class="install" data-app="'+x.id+'">'+ico('dl')+' تحميل</button>')+'<button class="favb'+(fav(x.id)?' on':'')+'" data-fav="'+x.id+'" title="المفضلة" aria-label="المفضلة">'+ico('heart')+'</button></div>'+
 (pubA?'<div class="adm"><button data-edit="'+x.id+'">'+ico('pencil')+' تعديل</button><button class="d" data-del="a:'+x.id+'">'+ico('trash')+' حذف</button></div>':'')+
 '</div></div>'}
function secApps(sc){var a;if(sc.kind==='cat')a=S.apps.filter(function(x){return x.cat===sc.cat});else if(sc.kind==='feat')a=S.apps.filter(function(x){return x.feat});else if(sc.kind==='new')a=S.apps.slice().sort(function(x,y){return y.date-x.date});else if(sc.kind==='top')a=S.apps.slice().sort(function(x,y){return agg(y.id).avg-agg(x.id).avg});else a=(sc.ids||[]).map(function(i){return S.apps.find(function(x){return x.id===i})}).filter(Boolean);return a}
function tile(x){var i=x.icon||(x.shots&&x.shots[0]);return '<div class="tl" data-app="'+x.id+'"><span class="tli" '+(i?'style="background-image:url('+esc(im(i))+')"':'')+'>'+(i?'':''+ico('apps')+'')+'</span><b>'+esc(x.name)+'</b><small>'+esc((x.desc||'').slice(0,90))+'</small></div>'}
function secHTML(sc){var a=secApps(sc);if(!a.length)return '';return '<div class="sc"><div class="sch" data-sec="'+sc.id+'"><span class="secimg" style="background-image:'+catArt(sc.cat)+'"><svg class="ic" width="24" height="24" aria-hidden="true" focusable="false"><use href="#i-'+(sc.cat?catIcon(sc.cat):'apps')+'"/></svg></span><h2>'+esc(sc.title)+'</h2><span class="chev">'+ico('chevron')+'</span></div><div class="row">'+a.slice(0,sc.kind==='manual'?40:12).map(tile).join('')+'</div></div>'}
function grid(list){return list.length?'<div class="grid">'+list.map(appCard).join('')+'</div>':'<div class="empty">لا توجد تطبيقات مطابقة.</div>'}
function sideHTML(){var h='';
 if(S.chan.length)h+='<div class="sb"><h3>'+ico('mega')+' تابعنا على</h3>'+S.chan.map(function(c){return '<a class="ch" href="'+esc(url(c.url))+'" target="_blank" rel="noopener" style="--c:'+esc(chColor(c))+'"><span class="chi">'+chIcon(c)+'</span><span class="cht"><b>'+esc(c.name)+'</b><small>'+esc(c.desc)+'</small></span><span class="go">‹</span></a>'}).join('')+'</div>';
 var al=S.adlinks.filter(function(a){return a.on!==false&&url(a.url)});
 if(al.length)h+='<div class="sb"><h3>'+ico('flame')+' إعلانات</h3>'+al.map(function(a){return '<a class="al" href="'+esc(url(a.url))+'" target="_blank" rel="noopener sponsored">'+(a.img?'<img src="'+esc(im(a.img))+'" alt="'+esc(a.text||'إعلان')+'" loading="lazy" decoding="async">':'')+'<span>'+esc(a.text)+'</span><em>إعلان</em></a>'}).join('')+'</div>';
 h+='<div class="sb"><h3>'+ico('apps')+' التصنيفات</h3><div class="chips" style="flex-wrap:wrap">'+['الكل'].concat(S.cfg.cats).map(function(k){return '<span class="chip'+(k===cat?' on':'')+'" data-cat="'+esc(k)+'">'+esc(k)+'</span>'}).join('')+'</div></div>';
 var rc=S.apps.slice(0,5);if(rc.length)h+='<div class="sb"><h3>'+ico('sparkle')+' أحدث التطبيقات</h3>'+rc.map(function(x){return '<div class="mini" data-app="'+x.id+'"><i '+thumb(x)+'>'+((x.icon||(x.shots&&x.shots[0]))?'':''+ico('apps')+'')+'</i><span>'+esc(x.name)+'</span></div>'}).join('')+'</div>';
 return h}
function route(){
 var c=S.cfg,t=c.t;document.documentElement.dataset.th=c.theme;document.title=c.name;
 var _bn=c.banner?im(c.banner):'';
 $('banner').innerHTML='<div class="hero"><div class="hero-in"><span class="hero-badge">متجر تطبيقات وألعاب</span><h1>'+esc(c.name)+'</h1><p>'+esc(c.sub)+'</p><div class="hero-btns"><button class="install big" data-cat="الكل">تصفح التطبيقات</button><a class="btn ghost" href="about.html">مين بوده المكسيكي؟</a></div></div>'+(_bn?'<div class="hero-art"><img src="'+esc(_bn)+'" alt="بانر '+esc(c.name)+'" loading="lazy" decoding="async"><img class="hero-logo" src="logo-boda.webp" alt="شعار '+esc(c.name)+'" width="92" height="92" decoding="async"></div>':'')+'</div>';
 $('banner').style.backgroundImage='';
 $('soc').innerHTML=S.chan.slice(0,6).map(function(x){return '<a href="'+esc(url(x.url))+'" target="_blank" rel="noopener" title="'+esc(x.name)+'" style="--c:'+esc(chColor(x))+'">'+chIcon(x)+'</a>'}).join('');
 var tk=S.ticker.filter(function(x){return !x.exp||x.exp>Date.now()}),tx=tk.map(function(x){return x.text}).join(' · ');
 $('tkw').innerHTML=tk.length?'<div class="tk"><div><span style="animation-duration:'+Math.max(14,Math.round(tx.length*0.28)+10)+'s">'+esc(tx)+'</span></div><b>'+ico('bell')+'</b></div>':'';
 $('home').textContent=lbl(t.home);$('q').placeholder=lbl(t.search)||'ابحث عن تطبيق أو لعبة...';$('foot').textContent=lbl(t.foot)||('© '+new Date().getFullYear()+' '+c.name);
 if($('foot')&&!$('foot').querySelector('.pv')){var pv=document.createElement('div');pv.className='pv';pv.style.cssText='margin-top:8px;font-size:.72rem;line-height:1.8;opacity:.9';pv.textContent='الخصوصية: بنجمع عدد الزيارات، وبنسجل هاش مملّح لعنوان IP (مش العنوان نفسه) لمكافحة الإساءة، واسمك ورقمك لو سجلت. والتعليقات بتتخزن مع حساب جوجل بتاعك. مش بنبيع بياناتك ولا بنشاركها مع حد غير خدمات التشغيل (ipify لمعرفة الـ IP، وntfy لتوصيل الرسائل). ولو عايز بياناتك تتشال، كلّمنا من «تواصل مع المطور».';$('foot').appendChild(pv)}
 var sc=secId?S.sections.find(function(x){return x.id===secId}):null;if(secId&&!sc)secId='';
 var h='';
 if(!S.apps.length){$('main').innerHTML='<div class="skel" aria-hidden="true"><div class="sk sk-hero"></div><div class="sk sk-h"></div><div class="sk-row"><div class="sk sk-t"></div><div class="sk sk-t"></div><div class="sk sk-t"></div><div class="sk sk-t"></div><div class="sk sk-t"></div><div class="sk sk-t"></div></div><div class="sk sk-h"></div><div class="sk-grid"><div class="sk sk-c"></div><div class="sk sk-c"></div><div class="sk sk-c"></div><div class="sk sk-c"></div></div></div>';$('side').innerHTML='';$('dr').innerHTML='';updUser();applyLock();return}
 if(sc){h+=ad('top')+'<div class="sec"><h2>'+esc(sc.title)+'</h2><button class="btn ol" data-back style="margin-bottom:8px">رجوع '+ico('chevron')+'</button></div>'+grid(secApps(sc))+ad('bot')}
 else{
 var list=S.apps.filter(function(x){return (cat==='الكل'||(cat==='⭐ المفضلة'?fav(x.id):x.cat===cat))&&(!q||(x.name+' '+x.desc).toLowerCase().indexOf(q)>-1)});
 list.sort(function(a,b){return sort==='rate'?agg(b.id).avg-agg(a.id).avg:sort==='dl'?dlc(b.id)-dlc(a.id):b.date-a.date});
 var posts=S.posts.filter(function(p){return !q||(p.title+p.body).toLowerCase().indexOf(q)>-1});
 if(!q&&cat==='الكل')h+=catCards(c);
 h+='<div class="sortrow">'+[['new','الأحدث'],['rate','الأعلى تقييمًا'],['dl','الأكثر تحميلًا']].map(function(o){return '<button class="chip'+(sort===o[0]?' on':'')+'" data-sort="'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div>';
 if(!q&&cat==='الكل')h+=soonRail();
 h+='<div class="chips">'+['الكل','⭐ المفضلة'].concat(c.cats).map(function(k){return '<span class="chip'+(k===cat?' on':'')+'" data-cat="'+esc(k)+'">'+chipIcon(k)+chipLabel(k)+'</span>'}).join('')+'</div>'+ad('top');
 if(!q&&cat==='الكل')h+=S.sections.map(secHTML).join('');
 h+='<div class="sec" data-appssec><h2>'+esc(t.apps)+' <small style="color:var(--mut);font-size:.85rem">('+list.length+(list.length!==S.apps.length?' من '+S.apps.length:'')+')</small></h2></div>';
 h+=(cat!=='الكل'||q?'<div style="margin-bottom:12px"><button class="btn ol" data-showall>عرض كل التطبيقات ('+S.apps.length+')</button></div>':'')+grid(list)+ad('mid');
 if(posts.length)h+='<div class="sec"><h2>'+esc(t.posts)+'</h2></div><div class="grid">'+posts.map(function(p){return '<div class="card"><div class="th" '+(p.img?'style="background-image:url('+esc(im(p.img))+')"':'')+'>'+(p.img?'':''+ico('pencil')+'')+'<span class="pill">'+esc(p.cat||'شرح')+'</span></div><div class="cb"><h3>'+esc(p.title)+'</h3><div class="meta"><span>'+ico('calendar')+' '+fd(p.date)+'</span></div><p class="ex">'+esc(String(p.body||'').slice(0,110))+'</p><div class="act"><button class="btn w" data-post="'+p.id+'">اقرأ المزيد »</button></div></div></div>'}).join('')+'</div>';
 h+=ad('bot')}
 $('main').innerHTML=h;var sd=sideHTML();$('side').innerHTML=sd;$('dr').innerHTML='<button class="x" data-dc style="left:auto;right:auto;position:static;margin-bottom:10px">'+ico('x')+'</button>'+sd;
 fillCodes();updUser();applyLock();
}
function modal(h){var m=$('modal');m.innerHTML='<div class="box"><button class="x" data-close>'+ico('x')+'</button>'+h+'</div>';m.classList.remove('hidden');fillCodes();if(cur&&$('cms'))cmRender()}
function closeM(){clearInterval(timer);cur=null;$('modal').classList.add('hidden');$('modal').innerHTML='';try{if(/^#app=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
function drawer(o){$('dr').classList.toggle('open',o);$('ov').classList.toggle('hidden',!o)}
function siteBase(){var p=location.pathname.replace(/[^\/]*$/,'');return location.origin+p}
function appURL(i){return siteBase()+'app/'+encodeURIComponent(i)+'/'}
function shareApp(i){var a=S.apps.find(function(x){return x.id===i});if(!a)return;var U=appURL(i),tx='تطبيق «'+a.name+'» على '+S.cfg.name+' — افتحه وحمّله من هنا:';var fb=function(){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(tx+'\n'+U).then(function(){msg('تم نسخ لينك التطبيق ',1)}).catch(function(){prompt('انسخ اللينك:',U)})}else prompt('انسخ اللينك:',U)};if(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)&&navigator.share){try{navigator.share({title:a.name,text:tx,url:U}).then(function(){},fb);return}catch(e){}}fb()}
document.addEventListener('click',function(e){var b=e.target&&e.target.closest?e.target.closest('[data-share-app]'):null;if(b){e.preventDefault();shareApp(b.getAttribute('data-share-app'))}},true);
function openHashApp(){var m=String(location.hash||'').match(/^#app=([^&]+)/);if(!m)return;var id=decodeURIComponent(m[1]);if(!S.apps.some(function(a){return a.id===id}))return;openApp(id)}
window.addEventListener('hashchange',function(){if(/^#app=/.test(location.hash))openHashApp()});
function openApp(i){var x=S.apps.find(function(a){return a.id===i});if(!x)return;cur=i;try{history.replaceState(null,'','#app='+encodeURIComponent(i))}catch(e){}var rh=ratingHTML(i),yt=ytId(x.yt);
 modal('<div style="display:flex;gap:12px;align-items:center;margin-top:14px">'+(x.icon?'<img src="'+esc(im(x.icon))+'" alt="'+esc(x.name)+'" width="72" height="72" style="border-radius:16px;object-fit:cover">':'<span style="font-size:3rem">'+ico('apps')+'</span>')+'<div><h2 style="margin:0">'+esc(x.name)+'</h2>'+(devNameOf(x)?'<div style="color:var(--mut);font-size:.8rem;margin-top:2px">المطور: '+esc(devNameOf(x))+'</div>':'')+'<div id="rsum">'+rh.sum+'</div></div></div>'+
 '<div class="info"><div>'+ico('tag')+' '+esc(x.cat)+'</div><div><span class="sz">'+DL+esc(szOf(x)||'—')+'</span></div><div>'+ico('tag')+' '+esc(x.ver||'—')+'</div>'+(soon(x)?'<div>'+ico('calendar')+' '+fd(x.rel)+'</div>':'')+'</div>'+(soon(x)?'<div id="dl" class="dlsoon">'+soonBox(x)+'</div>':'')+'<button class="btn ol" data-share-app="'+esc(i)+'" style="width:100%;margin:6px 0 10px">'+ico('link')+' مشاركة التطبيق</button>'+
 (x.shots&&x.shots.length?'<div class="shots">'+x.shots.map(function(s,k){return '<img src="'+esc(im(s))+'" alt="'+esc(x.name)+' — لقطة شاشة '+(k+1)+'" loading="lazy" decoding="async" data-shot="'+i+'|'+k+'">'}).join('')+'</div>':'')+
 (yt?'<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/'+yt+'" loading="lazy" allowfullscreen allow="encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" title="شرح التطبيق"></iframe></div>':'')+
 '<p style="white-space:pre-wrap">'+esc(x.desc)+'</p>'+ad('mid')+
 (soon(x)?'':updNote(x)+'<div id="dl">'+dlCard(x)+'</div>')+similarHTML(i)+
 '<div id="rbox" style="margin:14px 0;text-align:center">'+rh.box+'</div><div id="cms"></div>'+
 '<div class="act"><button class="btn ol" data-fav="'+i+'">'+ico('heart',fav(i)?'on':'')+' '+(fav(i)?'في المفضلة':'أضف للمفضلة')+'</button><button class="btn ol" data-share="'+esc(x.name)+'">'+ico('link')+' مشاركة</button></div>'+
 (can('pub')?'<div class="act" style="margin-top:10px"><button class="btn ol" data-edit="'+i+'">'+ico('pencil')+' تعديل التطبيق</button><button class="btn dg" data-del="a:'+i+'">'+ico('trash')+' حذف</button></div>':''))}
/* ---------- premium download experience (black & gold) ---------- */
(function(){try{var st=document.createElement('style');st.id='dlxcss';st.textContent='.ic.on{fill:currentColor}#rbox .stars{letter-spacing:4px}#rbox .stars i{display:inline-block;padding:2px 2px;transition:transform .12s ease}#rbox .stars i .ic{width:30px;height:30px;color:#9a9384;transition:color .12s ease,transform .12s ease}#rbox .stars i .ic.on{color:#f5c451}#rbox .stars i:hover .ic{color:#f5c451;transform:scale(1.12)}#rbox>div:first-child{font-weight:700;color:var(--tx);margin-bottom:6px}.dlx{position:relative;margin:10px 0 4px;padding:14px;border-radius:18px;overflow:hidden;background:linear-gradient(180deg,#171512,#0c0b0a 70%);border:1px solid rgba(226,178,64,.38);box-shadow:0 10px 30px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.05)}.dlx:before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(130% 90% at 50% -10%,rgba(245,196,81,.16),transparent 62%)}.dlx-h{display:flex;align-items:center;gap:10px;margin-bottom:12px;position:relative}.dlx-i{width:40px;height:40px;flex:0 0 40px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,rgba(245,196,81,.18),rgba(245,196,81,.06));border:1px solid rgba(245,196,81,.34);color:#f5c451}.dlx-i .ic{width:21px;height:21px}.dlx-h b{display:block;font-size:1.02rem;color:#f8f4ea;letter-spacing:.2px}.dlx-h small{display:block;color:#b8ae9c;font-size:.78rem;margin-top:2px}.dlx-btn{position:relative;width:100%;border:0;cursor:pointer;border-radius:14px;padding:15px 18px;font-weight:800;font-size:1.04rem;font-family:inherit;color:#1b1407;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:9px;background:linear-gradient(135deg,#ffe08a,#eab52f 52%,#c9961a);box-shadow:0 10px 26px rgba(224,172,46,.30),inset 0 1px 0 rgba(255,255,255,.5);transition:transform .12s ease,box-shadow .2s ease;letter-spacing:.2px}.dlx-btn:hover{box-shadow:0 12px 30px rgba(224,172,46,.42),inset 0 1px 0 rgba(255,255,255,.55)}.dlx-btn:active{transform:scale(.985)}.dlx-btn .ic{width:20px;height:20px}.dlx-btn.ol{background:rgba(255,255,255,.05);color:#f0d99a;border:1px solid rgba(226,178,64,.4);box-shadow:none;font-size:.92rem;padding:12px}.dlx-m{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:11px;position:relative}.dlx-m span{display:inline-flex;align-items:center;gap:4px;font-size:.73rem;color:#d6ccb8;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08);border-radius:99px;padding:4px 10px}.dlx-m span .ic{width:13px;height:13px;color:#f5c451}.dlx-bar{position:relative;height:8px;border-radius:99px;background:rgba(255,255,255,.09);overflow:hidden;margin:14px 0 8px}.dlx-bar b{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#ffe08a,#eab52f);box-shadow:0 0 12px rgba(234,181,47,.6);transition:width 15s linear}.dlx-p{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:.76rem;color:#b8ae9c;position:relative}.dlx-p b{color:#f5c451;font-size:.85rem}.dlx-ok{display:flex;align-items:center;justify-content:center;gap:7px;color:#7fe0a4;font-weight:800;font-size:.95rem;margin:2px 0 12px;position:relative}.dlx-ok .ic{width:19px;height:19px}.dlx-note{margin-top:10px;text-align:center;font-size:.74rem;color:#9d9484;position:relative}.dlx-note a{color:#f5c451}.dlx-done .dlx-ok{margin-bottom:10px}';document.head.appendChild(st)}catch(e){}})();
function updNote(x){
 var r=dlRecOf(x.id);if(!dlNewer(x)||pkgFlip(x))return '';
 var had=r&&r.v?('الإصدار '+r.v):'نسخة أقدم';
 return '<div id="dlupd" style="margin:12px 0 0;border:1px solid rgba(246,196,83,.45);background:rgba(246,196,83,.10);border-radius:16px;padding:11px 13px;display:flex;gap:9px;align-items:flex-start">'+
  '<span style="flex:none;color:#f6c453">'+ico('refresh')+'</span>'+
  '<span style="min-width:0"><b style="display:block;font-size:.9rem">فيه إصدار جديد'+(x.ver?' · v'+esc(x.ver):'')+'</b>'+
  '<small style="display:block;color:var(--mut);font-size:.76rem;margin-top:3px;line-height:1.6">انت نزّلت '+esc(had)+' من المتصفح ده. التحميل اللي تحت بيجيب النسخة الجديدة.</small></span></div>'
}
function dlSz(x){return szOf(x)||x.size||''}
function pkgNote(x){if(!pkgFlip(x))return '';return '<div style="margin:11px 0 0;border:1px solid rgba(246,196,83,.45);background:rgba(246,196,83,.10);border-radius:14px;padding:10px 12px;display:flex;gap:8px;align-items:flex-start;color:#f2e7cf;font-size:.82rem;line-height:1.75"><span style="flex:none;color:#f6c453">'+ico('shield')+'</span><span style="min-width:0"><b style="color:#f6c453">الإصدار '+esc(v0(x))+' بيتثبّت كتطبيق منفصل</b>، مش تحديث للنسخة القديمة'+(x.prevVer?' ('+esc(x.prevVer)+')':'')+'. بيانات النسخة القديمة مش بتتنقل، فسيبها متثبتة لحد ما تنقل اللي محتاجه.</span></div>'}
function v0(x){return (x&&x.ver)||'الجديد'}
function dlCard(x){var s=dlSz(x),v=x.ver||'';
 return '<div class="dlx"><div class="dlx-h"><span class="dlx-i">'+ico('dl')+'</span><div><b>تحميل التطبيق</b><small>'+esc(x.name)+' · ملف APK آمن</small></div></div>'
 +'<button class="dlx-btn" data-dl="'+esc(x.id)+'">'+ico('dl')+' تحميل الآن</button>'
 +pkgNote(x)
 +'<div class="dlx-m">'+(v?'<span>'+ico('tag')+' الإصدار '+esc(v)+'</span>':'')+(s?'<span>'+ico('save')+' '+esc(s)+'</span>':'')+'<span>'+ico('shield')+' فحص مبدئي</span><span>'+ico('bolt')+' رابط مباشر</span></div></div>'}
function startDl(i){var x=S.apps.find(function(a){return a.id===i});if(!x)return;var u=url(x.url),s=dlSz(x),v=x.ver||'',n=15;
 var d=$('dl');if(!d)return;
 d.innerHTML=ad('top')+'<div class="dlx"><div class="dlx-h"><span class="dlx-i">'+ico('bolt')+'</span><div><b>جاري تجهيز رابط التحميل</b><small>'+esc(x.name)+(v?' · الإصدار '+esc(v):'')+(s?' · '+esc(s):'')+'</small></div></div>'
  +'<div class="dlx-bar"><b id="pb"></b></div><div class="dlx-p"><span id="dlxmsg">جاري التحقق من الملف…</span><b id="cd">15</b></div></div>';
 fillCodes();requestAnimationFrame(function(){var p=$('pb');if(p)p.style.width='100%'});
 var msgs=['جاري التحقق من الملف…','فحص الملف والتأكد إنه سليم…','تجهيز رابط تحميل مباشر…','اللمسات الأخيرة…'];
 clearInterval(timer);timer=setInterval(function(){n--;var c=$('cd');if(c)c.textContent=Math.max(0,n);var m=$('dlxmsg');if(m){m.textContent=msgs[Math.min(msgs.length-1,Math.floor((15-n)/4))]}
  if(n<=0){clearInterval(timer);var box=$('dl');if(!box)return;
   box.innerHTML=u?'<div class="dlx"><div class="dlx-ok">'+ico('check')+' التحميل جاهز</div><a class="dlx-btn" data-dlgo="'+esc(i)+'" href="'+esc(u)+'" target="_blank" rel="noopener" download>'+ico('dl')+' تحميل الآن'+(s?' · '+esc(s):'')+'</a>'
    +'<div class="dlx-m">'+(v?'<span>'+ico('tag')+' الإصدار '+esc(v)+'</span>':'')+'<span>'+ico('shield')+' فحص مبدئي</span><span>'+ico('bolt')+' رابط مباشر</span></div>'
    +'<div class="dlx-note">لو التحميل ما بدأش، <a href="'+esc(u)+'" target="_blank" rel="noopener">اضغط هنا</a></div></div>'
   :'<div class="dlx"><div class="dlx-ok" style="color:#ffb0b0">'+ico('warn')+' رابط التحميل غير متاح حاليًا</div></div>'}},1000)}
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('[data-dlgo]'):null;if(!a)return;var id=a.getAttribute('data-dlgo');
 setTimeout(function(){var box=$('dl');if(!box)return;var x=S.apps.find(function(z){return z.id===id});
  box.innerHTML='<div class="dlx dlx-done"><div class="dlx-ok">'+ico('check')+' تم بدء التحميل</div>'
   +'<div class="dlx-m">'+(x?'<span>'+esc(x.name)+'</span>':'')+(x&&x.ver?'<span>'+ico('tag')+' الإصدار '+esc(x.ver)+'</span>':'')+(x&&dlSz(x)?'<span>'+ico('save')+' '+esc(dlSz(x))+'</span>':'')+'</div>'
   +'<button class="dlx-btn ol" data-dl="'+esc(id)+'">'+ico('refresh')+' تحميل مرة أخرى</button></div>'},1200)},true);

function openPost(i){var p=S.posts.find(function(a){return a.id===i});if(!p)return;modal((p.img?'<img src="'+esc(im(p.img))+'" alt="'+esc(p.title)+'" style="width:100%;border-radius:12px;margin-top:20px">':'')+'<h2>'+esc(p.title)+'</h2><div class="meta">'+ico('calendar')+' '+fd(p.date)+'</div><p style="white-space:pre-wrap">'+esc(p.body)+'</p>'+ad('mid'))}

/* ---------- admin: logs / users / messages ---------- */
var LOG=[],USERS=[],MSGS=[],VIS=[],SEEN={},cfn=null,PEND=0;
try{LOG=JSON.parse(ls('log')||'[]');USERS=JSON.parse(ls('users')||'[]');MSGS=JSON.parse(ls('msgs')||'[]');VIS=JSON.parse(ls('vis')||'[]');(JSON.parse(ls('seen')||'[]')).forEach(function(k){SEEN[k]=1})}catch(e){}
if(!PRIVK){zKeyFetch().then(function(k){if(k&&!PRIVK){setPrivKey(k);if(isAdm)renderAdmin()}})}
function unseen(){var z=+ls('logseen')||0;return LOG.filter(function(x){return x.time>z}).length}
function unread(){return MSGS.filter(function(x){return !x.read}).length}
function persist(){ls('vis',JSON.stringify(VIS.slice(0,2000)));ls('log',JSON.stringify(LOG));ls('users',JSON.stringify(USERS));ls('msgs',JSON.stringify(MSGS));ls('seen',JSON.stringify(Object.keys(SEEN).slice(-2000)))}
async function upUser(o,tm){var k=normPhone(o.p)+'|'+o.u,u=USERS.find(function(x){return x.k===k});if(!u){USERS.push({k:k,n:o.n,p:o.p,u:o.u,t:tm,l:tm,hp:await ph('p:'+normPhone(o.p)),hu:await ph('u:'+o.u)})}else{u.n=o.n;u.l=Math.max(u.l,tm)}}
var FBANS={};
function fbBanDoc(uid,on,until,lbl){return new Promise(function(res,rej){if(!uid)return rej(new Error('no-uid'));if(!window.firebase||!firebase.firestore)return rej(new Error('no-firestore'));var db=firebase.firestore();var p=on?db.collection('bans').doc(uid).set({lbl:lbl||'***',t:Date.now(),by:'panel',until:until||0}):db.collection('bans').doc(uid).delete();p.then(function(){res(true)},function(e){rej(e||new Error('denied'))})})}
function fbBanLoad(){if(!window.firebase||!firebase.firestore)return;firebase.firestore().collection('bans').get().then(function(q){FBANS={};q.forEach(function(d){FBANS[d.id]=d.data()||{}});guPaint()},function(){})}
function isBanU(u){return S.bans.some(function(b){return (b.hp&&b.hp===u.hp)||(b.hu&&b.hu===u.hu)})}
/* ---------- local archive: every sealed envelope, kept even without the key ---------- */
var ZDB=null,ZARCH={},ZARCHRDY=false,ZPEND=0;
function zDBOpen(){return new Promise(function(res){try{if(ZDB)return res(ZDB);if(!window.indexedDB)return res(null);var q=indexedDB.open('boda-arch',1);q.onupgradeneeded=function(e){var d=e.target.result;if(!d.objectStoreNames.contains('env'))d.createObjectStore('env',{keyPath:'id'});if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv')};q.onsuccess=function(){ZDB=q.result;res(ZDB)};q.onerror=function(){res(null)};q.onblocked=function(){res(null)}}catch(e){res(null)}})}
function zArchAll(){if(ZARCHRDY)return Promise.resolve(ZARCH);return zDBOpen().then(function(d){if(!d){try{(JSON.parse(ls('arch')||'[]')||[]).forEach(function(r){ZARCH[r.id]=r})}catch(e){}ZARCHRDY=true;return ZARCH}
 return new Promise(function(res){try{var r=d.transaction('env','readonly').objectStore('env').getAll();r.onsuccess=function(){(r.result||[]).forEach(function(x){ZARCH[x.id]=x});ZARCHRDY=true;res(ZARCH)};r.onerror=function(){ZARCHRDY=true;res(ZARCH)}}catch(e){ZARCHRDY=true;res(ZARCH)}})})}
function zArchPut(id,time,raw){if(!id||ZARCH[id])return;ZARCH[id]={id:id,time:time,raw:raw};
 zDBOpen().then(function(d){if(!d){try{var a=JSON.parse(ls('arch')||'[]');a.push(ZARCH[id]);ls('arch',JSON.stringify(a.slice(-1500)))}catch(e){}return}
 try{var t=d.transaction('env','readwrite');t.objectStore('env').put(ZARCH[id])}catch(e){}})}
function zKeyStore(k){zDBOpen().then(function(d){if(!d)return;try{d.transaction('kv','readwrite').objectStore('kv').put(k,'rsa_priv')}catch(e){}})}
function zKeyDrop(){PRIVK=null;try{zDBOpen().then(function(d){if(!d)return;try{d.transaction('kv','readwrite').objectStore('kv').delete('rsa_priv')}catch(e){}})}catch(e){}}
function zKeyFetch(){return zDBOpen().then(function(d){if(!d)return null;return new Promise(function(res){try{var r=d.transaction('kv','readonly').objectStore('kv').get('rsa_priv');r.onsuccess=function(){res(r.result||null)};r.onerror=function(){res(null)}}catch(e){res(null)}})})}
async function zEnvApply(id,tm,o,old){var r=null;
 if(!o||!o.t)return null;
 if(o.t==='reg'){await upUser(o,tm);r='reg'}
 else if(o.t==='vis'){await upVis(o,tm);r='vis'}
 else if(o.t==='msg'){if(o.m&&o.u&&typeof o.m==='string'&&o.m.length<=4000&&(old||!o.ts||Math.abs(Date.now()-+o.ts)<86400000)&&!MSGS.some(function(x){return x.u===o.u&&x.m===o.m&&Math.abs(x.time-tm)<600000})&&MSGS.filter(function(x){return x.u===o.u&&x.time>Date.now()-300000}).length<8){MSGS.unshift({id:id,time:tm,n:String(o.n||''),c:String(o.c||''),m:String(o.m),u:String(o.u),k:String(o.k||''),read:false});r='msg'}}
 return r}
async function zArchSync(){await zArchAll();var ks=Object.keys(ZARCH),got=0,pend=0;
 for(var i=0;i<ks.length;i++){var r=ZARCH[ks[i]];if(!r||SEEN[r.id])continue;var o;try{o=await openSeal(r.raw)}catch(e){o=undefined}
  if(o===null){pend++;continue}if(!o)continue;SEEN[r.id]=1;var rr=await zEnvApply(r.id,r.time,o,true);if(rr)got++}
 ZPEND=pend;if(got){MSGS.sort(function(a,b){return b.time-a.time});persist()}return got}
function zExport(){var ms=MSGS.slice().sort(function(a,b){return a.time-b.time}).map(function(x){return {id:x.id,time:new Date(x.time).toISOString(),name:x.n,phone:x.c,text:x.m,read:!!x.read}});
 var d={site:(S.cfg||{}).name||'',exported:new Date().toISOString(),count:ms.length,envelopes:Object.keys(ZARCH).length,messages:ms};
 var b=new Blob([JSON.stringify(d,null,1)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');
 a.href=u;a.download='boda-messages-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();
 setTimeout(function(){try{URL.revokeObjectURL(u);a.remove()}catch(e){}},2000);msg('تم تجهيز ملف الرسائل ',1)}
async function pollLog(){if(!S.logTopic||!isAdm)return;
 try{await zArchSync()}catch(e){}
 try{var _b=apiBase();if(!_b||!ADM_TOK)return;var r=await fetch(_b.replace(/\/$/,'')+'/log',{method:'POST',cache:'no-store',headers:{'content-type':'application/json','Authorization':'Bearer '+ADM_TOK},body:JSON.stringify({since:'24h'})});if(!r.ok)return;var tx=await r.text(),n=0,nm=0,nu=0,nv=0,pend=0,L=tx.split('\n');
 for(var i=0;i<L.length;i++){var l=L[i].trim();if(!l)continue;var j;try{j=JSON.parse(l)}catch(e){continue}
 if(j.event!=='message'||!j.id||SEEN[j.id])continue;var m=String(j.message||''),tm=(j.time||0)*1000;
 if(m.indexOf('E1:')===0){var o;try{o=await openSeal(m)}catch(e){o=undefined}
 zArchPut(j.id,tm,m);
 if(o===null){continue}SEEN[j.id]=1;if(!o)continue;var rr=await zEnvApply(j.id,tm,o,false);
 if(rr==='reg')nu++;else if(rr==='vis')nv++;else if(rr==='msg')nm++
 }else{SEEN[j.id]=1;var o2;if(j.srv===1){try{o2=JSON.parse(m)}catch(e){o2=undefined}}if(o2&&typeof o2==='object'){zArchPut(j.id,tm,m);var rr3=await zEnvApply(j.id,tm,o2,false);if(rr3==='reg')nu++;else if(rr3==='vis')nv++;else if(rr3==='msg')nm++}else{LOG.push({id:j.id,time:tm,msg:m});n++}}}
 await zArchSync();PEND=ZPEND;
 if(n||nm||nu||nv){LOG.sort(function(a,b){return b.time-a.time});LOG=LOG.slice(0,500);MSGS.sort(function(a,b){return b.time-a.time});MSGS=MSGS.slice(0,1500);USERS.sort(function(a,b){return b.l-a.l});USERS=USERS.slice(0,1000);persist()}
 var free=!(document.activeElement&&$('admin').contains(document.activeElement));
 if(tab==='log')ls('logseen',Date.now());
 var tl={log:' السجل'+((tab!=='log'&&unseen())?' ('+unseen()+')':''),msgs:' الرسائل'+(unread()?' ('+unread()+')':'')};
 Object.keys(tl).forEach(function(k){var b=$('tab_'+k);if(b)b.textContent=tl[k]});
 if((n||nm||nu||nv)&&free&&(tab==='log'||tab==='msgs'||tab==='users'||tab==='vis'))renderAdmin();
 if(nm)msg(' وصلتك رسالة جديدة من '+MSGS[0].n,1);else if(nu)msg(' مستخدم جديد سجّل في الموقع',1);else if(n&&tab!=='log'&&unseen())msg(' '+LOG[0].msg,1)
 }catch(e){}}
function askConfirm(t,f){cfn=f;modal('<h3 style="margin-top:24px">تأكيد</h3><p>'+esc(t)+'</p><div class="act"><button class="btn dg" data-yes>نعم</button><button class="btn ol" data-no>إلغاء</button></div>')}

/* ---------- admin: messaging + saving ---------- */
var tt=null;
function msg(t,ok){var m=$('am');if(m){m.textContent=t;m.className='msg'+(ok?' ok':'')}var o=$('toast');o.className='toast'+(ok?' ok':'');o.textContent=(ok?'':' ')+t;clearTimeout(tt);tt=setTimeout(function(){o.classList.add('hidden')},ok?4500:12000)}
function gh(){try{return JSON.parse(ls('gh')||'null')}catch(e){return null}}
function tokOf(g){return String(g.token).replace(/[^\x21-\x7E]/g,'')}
function b64(t){return btoa(Array.from(new TextEncoder().encode(t),function(b){return String.fromCharCode(b)}).join(''))}
function errAr(s){return {401:'الرمز (Token) غير صحيح أو منتهي، أنشئ رمزًا جديدًا',403:'الرمز ليس له صلاحية الكتابة، فعّل Contents: قراءة وكتابة',404:'المستودع غير موجود، راجع اسم المستخدم/المستودع',413:'الملف كبير جدًا',422:'تعذّر حفظ الملف، أعد المحاولة'}[s]||('تعذّر الاتصال بـ GitHub (رمز '+s+')')}
function ae(e){var m=e&&e.message;return(m&&/[\u0600-\u06FF]/.test(m))?m:'حدث خطأ غير متوقع، صوّر الرسالة وابعتها للمطوّر — تفاصيل: '+((e&&(e.name+': '+e.message))||e)}
function pubErr(s){return {400:'السيرفر رفض المسار أو البيانات (استخدم حروف إنجليزي وأرقام في اسم الملف)',401:'انتهت جلسة المدير — سجّل دخول تاني',403:'الجلسة دي مش مصرح لها بالنشر',413:'الملف كبير جدًا',429:'محاولات كتير، استنى دقيقة وجرب',503:'مفتاح النشر مش متظبط على السيرفر'}[s]||('تعذّر النشر (رمز '+s+')')}
/* بيعمل توكن نشر من جلسة جوجل الحالية — عشان الموافقة تشتغل من غير أي خطوة زيادة */
async function admToken(force){
 if(ADM_TOK&&!force)return ADM_TOK;
 try{ if(window.MSAuth&&MSAuth.refreshAdmin) await MSAuth.refreshAdmin(); }catch(e){}
 return ADM_TOK;
}
async function srvPost(route,payload){
 var base=apiBase();if(!base)throw {message:'النشر محتاج بوابة السيرفر (cfg.apiBase)'};
 await admToken(false);
 if(!ADM_TOK)throw {message:'سجّل دخول المدير الأول عشان تنشر',needAuth:true};
 var call=function(){return fetch(base.replace(/\/$/,'')+'/'+route,{method:'POST',cache:'no-store',headers:{'content-type':'application/json','Authorization':'Bearer '+ADM_TOK},body:JSON.stringify(payload)})};
 var r;try{r=await call()}
 catch(e){throw {message:'تعذّر الوصول للسيرفر: تأكد من الإنترنت'}}
 if(r.status===401){                                  /* التوكن انتهى: بنجدّده ونحاول تاني مرة واحدة */
  await admToken(true);
  if(ADM_TOK){ try{ r=await call() }catch(e){ throw {message:'تعذّر الوصول للسيرفر: تأكد من الإنترنت'} } }
 }
 if(!r.ok)throw {message:pubErr(r.status),needAuth:r.status===401};
 return true;
}
async function pubData(txt,message){return srvPost('publish',{path:'data.json',content:txt,message:message||'update data'})}
async function pubFile(path,b64s,message){return srvPost('upload',{path:path,b64:b64s,message:message||('upload '+path)})}
async function ghPut(path,content,message){if(path==='data.json')return pubData(content,message);return pubFile(path,content,message)}
function fj(u,h){return fetch(u,{cache:'no-cache',headers:h||{}}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
function remoteData(){return fj('https://api.github.com/repos/'+GHREPO+'/contents/data.json?ref=main&t='+Date.now(),{Accept:'application/vnd.github.raw+json'})}
/* حماية النشر: بنقرا أحدث نسخة من الموقع الأول، وبعدين بندمج تعديلات التاب الحالي معاها بالـid
   بدل ما نستبدل data.json كله — كده تاب قديم مستحيل يمسح شغل مدير تاني */
async function liveData(){
 var d=null;try{d=await remoteData()}catch(e){}
 if(!d||!d.ver){try{var r=await fetch('data.json?t='+Date.now(),{cache:'no-store'});if(r&&r.ok)d=await r.json()}catch(e){}}
 return (d&&d.ver)?d:null;
}
function _cl(o){return JSON.parse(JSON.stringify(o))}
function _idArr(a){if(!Array.isArray(a))return false;for(var i=0;i<a.length;i++){var x=a[i];if(!x||typeof x!=='object'||x.id===undefined||x.id===null||x.id==='')return false}return true}
function _idx(a,id){for(var i=0;i<a.length;i++){if(a[i]&&a[i].id===id)return i}return -1}
function mergeArr(live,local,base){
 var res=[];
 live.forEach(function(x){if(_idx(local,x.id)<0&&_idx(base,x.id)>-1)return;var i=_idx(local,x.id);res.push(_cl(i>-1?local[i]:x))});
 local.forEach(function(x,idx){
  if(_idx(live,x.id)>-1)return;
  if(_idx(base,x.id)>-1)return;
  var at=res.length;
  for(var j=idx+1;j<local.length;j++){var p=_idx(res,local[j].id);if(p>-1){at=p;break}}
  res.splice(at,0,_cl(x));
 });
 return res;
}
function mergeLive(live,local,base){
 var out=_cl(live||{}),ks={};
 Object.keys(local||{}).forEach(function(k){ks[k]=1});
 Object.keys(out).forEach(function(k){ks[k]=1});
 Object.keys(ks).forEach(function(k){
  if(k==='ver')return;
  var L=out[k],M=local[k],B=base?base[k]:undefined;
  if(Array.isArray(L)&&Array.isArray(M)&&_idArr(L)&&_idArr(M)){var _ma=mergeArr(L,M,_idArr(B)?B:[]);if(k==='apps'&&Array.isArray(local.rm)&&local.rm.length){var _rm={};local.rm.forEach(function(x){_rm[x]=1});_ma=_ma.filter(function(x){return !_rm[x.id]})}out[k]=_ma;return}if((k==='rm'||k==='rmUp')&&Array.isArray(M)){var _u={};(Array.isArray(L)?L:[]).concat(M).forEach(function(x){_u[x]=1});out[k]=Object.keys(_u).slice(-200);return}
  if(M===undefined){if(B!==undefined)delete out[k];return}
  if(JSON.stringify(M)===JSON.stringify(B))return;
  out[k]=_cl(M);
 });
 return out;
}
var saving=false,lastErr='';
async function save(silent){if(saving){if(!silent)msg('جاري النشر، انتظر قليلًا...',1);return false}saving=true;if(!silent)msg('جاري النشر...',1);var _cj=(S.ed&&S.ed.js)||'',_ch='',_prev=(S.ed&&S.ed.jsHash)||'',_needCust=false,_needClear=false;try{_ch=await ph('h:'+_cj)}catch(e){}_needCust=!!_cj&&_ch!==_prev;_needClear=!_cj&&!!_prev;
 try{var rd=await liveData();
 if(!rd||!rd.ver)throw {message:'تعذّر قراءة أحدث نسخة من الموقع — اتوقف النشر لحد ما نتأكد إن البيانات حديثة'};
 var _chg=rd.ver!==baseVer;
 if(_needCust&&!custPreview(_cj)){throw {message:'اتلغى النشر: كود custom.js متغير ومحتاج تأكيد'}}
 var _m=mergeLive(rd,S,BASE);
 if(!_m.logTopic)_m.logTopic=S.logTopic||('bm-'+rnd());
 _m.ver=Date.now();await pubData(JSON.stringify(_m,null,1),'update data');
 S=_m;BASE=_cl(_m);
 if(_needCust||_needClear){try{await srvPost('publish',{path:'custom.js',content:(_cj||'/* no custom code */'),message:'custom js'});if(S.ed){S.ed.jsHash=_ch}alog('نشر custom.js (بصمة '+(String(_ch).slice(0,10)||'-')+')');try{await pubData(JSON.stringify(S,null,1),'update data')}catch(e){}}catch(e){}}
 baseVer=S.ver;ls('bk',JSON.stringify(S));route();if(!silent){renderAdmin();msg(_chg?'تم النشر بعد دمج تعديلاتك مع نسخة أحدث من الموقع ':'تم النشر يا مدير ',1)}return true}
 catch(e){lastErr=ae(e);if(!silent)msg(lastErr);return false}finally{saving=false}}
async function commit(mut,clearF,silent){var snap=JSON.stringify(S),sf=F;mut();if(clearF)F=null;var ok=await save(silent);if(!ok){S=ensure(JSON.parse(snap));F=sf;route();if(!silent){renderAdmin();msg(lastErr)}}return ok}
function syncStats(silent){var st=JSON.parse(JSON.stringify(S.stats||{})),ch=false;S.apps.forEach(function(x){var r=RT[x.id],o=st[x.id]||{n:0,s:0,dl:0};if(r&&r.live&&(r.n>o.n||(r.dl||0)>(o.dl||0))){st[x.id]={n:Math.max(r.n,o.n),s:r.n>=o.n?r.s:o.s,dl:Math.max(r.dl||0,o.dl||0)};ch=true}});
 if(ch)return commit(function(){S.stats=st},false,silent);if(!silent)msg('الإحصاءات محدثة بالفعل ',1);return Promise.resolve(true)}
function toB64(f){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(',')[1])};r.onerror=rej;r.readAsDataURL(f)})}
async function up(file){var name=id()+'-'+file.name.replace(/[^\w.\-]+/g,'_');await pubFile('uploads/'+name,await toB64(file),'upload '+name);PV['uploads/'+name]=URL.createObjectURL(file);return 'uploads/'+name}
function pick(acc,multi,cb){if(!need('pub'))return;var i=document.createElement('input');i.type='file';i.accept=acc;i.multiple=!!multi;i.onchange=async function(){msg('جاري الرفع...',1);try{var o=[];for(var k=0;k<i.files.length;k++)o.push(await up(i.files[k]));cb(o);msg('تم رفع الملف يا مدير — اضغط زر النشر لإتمام العملية',1)}catch(e){msg(ae(e))}};i.click()}
async function testGh(){var base=apiBase();if(!base){msg('مفيش بوابة سيرفر متظبطة في الإعدادات');return}if(!ADM_TOK){msg('سجّل دخول المدير الأول');return}msg('جاري اختبار النشر...',1);
 try{var r=await fetch(base.replace(/\/$/,'')+'/ping',{method:'POST',cache:'no-store',headers:{'content-type':'application/json','Authorization':'Bearer '+ADM_TOK},body:'{}'});
 if(r.status===401){msg('انتهت جلسة المدير، سجّل دخول تاني');return}
 if(!r.ok){msg('فشل الاختبار (رمز '+r.status+')');return}
 var j=await r.json();
 if(!j||!j.gh){msg('السيرفر مفيهوش مفتاح نشر — لازم يتظبط من إعدادات السيرفر');return}
 if(j.read&&j.read!==200){msg('جيت هاب رفض القراءة بالمفتاح اللي على السيرفر (رمز '+j.read+')');return}
 msg('النشر شغال عبر السيرفر يا مدير — مفيش أي توكن على المتصفح',1)
 }catch(e){msg('تعذّر الوصول للسيرفر: تأكد من الإنترنت')}}
function fld(i,p,v,x){return '<input id="'+i+'" placeholder="'+p+'" value="'+esc(v)+'" '+(x||'')+'>'}
function catOpts(v){return S.cfg.cats.map(function(k){return '<option'+(v===k?' selected':'')+'>'+esc(k)+'</option>'}).join('')}
function grab(){if(!$('f_name'))return;F=F||{shots:[]};['name','cat','ver','size','url','desc','yt','dl','rn','ra'].forEach(function(k){var e=$('f_'+k);if(e)F[k]=e.value});F.feat=$('f_feat').checked;var rl=$('f_rel');if(rl){var rv=rl.value?new Date(rl.value).getTime():0;F.rel=isNaN(rv)?0:rv}}
function grabCh(){document.querySelectorAll('[data-cf]').forEach(function(e){var c=S.chan[+e.dataset.ci];if(c)c[e.dataset.cf]=e.value})}
function grabPost(){if($('p_t')){F=F||{};F.title=$('p_t').value;F.body=$('p_b').value;F.cat=$('p_c').value}}
function grabAl(){if($('al_t')){F=F||{};F.text=$('al_t').value;F.url=$('al_u').value}}
function grabSec(){if($('sec_t')){F=F||{};F.title=$('sec_t').value;F.kind=$('sec_k').value;if($('sec_c'))F.cat=$('sec_c').value;if(F.kind==='manual'){F.ids=[];document.querySelectorAll('[data-sid]').forEach(function(e){if(e.checked)F.ids.push(e.dataset.sid)})}}}
function grabAll(){grab();grabCh();grabPost();grabAl();grabSec()}

/* ---------- لوحة التحكم: بحث وفلاتر وأزرار سريعة ---------- */
var TABIC={wheel:'gift',apps:'apps',sec:'clipboard',msgs:'chat',users:'users',gusers:'users',vis:'eye',cmt:'chat',log:'clock',posts:'book',tk:'mega',ads:'money',ch:'globe',th:'palette',media:'image',maint:'wrench',adm:'shield',ed:'pencil',bc:'send',launch:'rocket',bot:'robot',pg:'file',paid:'diamond',link:'link',set:'gear'};
var AQ='',AF='all',ADT=null;
(function(){var st=document.createElement('style');st.id='zsoon';st.textContent=''
+'#lb.lb{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.94);display:flex;align-items:center;justify-content:center;padding:16px}'
+'#lb img{max-width:100%;max-height:86vh;border-radius:12px;object-fit:contain}'
+'#lb .lbb{position:absolute;top:14px;right:14px;background:#0009;border:0;color:#fff;border-radius:50%;width:44px;height:44px;display:flex;align-items:center;justify-content:center}'
+'#lb .lbn{position:absolute;top:50%;transform:translateY(-50%);background:#0009;border:0;color:#fff;border-radius:50%;width:44px;height:44px;display:flex;align-items:center;justify-content:center}'
+'#lb .lbn.prev{right:12px;transform:translateY(-50%) scaleX(-1)}#lb .lbn.next{left:12px}'
+'#lb .lbc{position:absolute;bottom:18px;left:0;right:0;text-align:center;color:#fff;font-size:.9rem}'
+'.shots img{cursor:zoom-in}'
+'.badge.soon{background:linear-gradient(135deg,#0ea5e9,#2563eb);color:#fff}'
+'.install.soon{background:linear-gradient(135deg,#0ea5e9,#2563eb);color:#fff}'
+'.install.on{background:var(--card);color:var(--tx);border:1px solid var(--bd)}'
+'.soon-tl{position:relative}.tlbadge{position:absolute;top:6px;right:6px;background:#2563eb;color:#fff;font-size:.62rem;padding:2px 7px;border-radius:9px;font-weight:700}'
+'.soon-tl small.cd{color:#38bdf8;font-weight:700}'
+'.soonrail .sch h2{color:var(--tx)}'
+'.sortrow{display:flex;gap:8px;overflow-x:auto;padding:2px 0 10px;scrollbar-width:none}.sortrow::-webkit-scrollbar{display:none}'
+'.soonbox{text-align:center;border:1px solid var(--bd);border-radius:16px;padding:14px;background:var(--card)}'
+'.soonbox .soonb{color:#38bdf8;font-weight:700;margin-bottom:6px}'
+'.soonbox .bigcd{font-size:1.7rem;font-weight:800;letter-spacing:.5px;margin:4px 0 2px}'
+'.soonbox .soonpre{color:var(--mut);margin-bottom:12px;font-size:.9rem}'
+'.soonbox .install.big{width:100%}'+'.dlsoon{margin:12px 0}';document.head.appendChild(st)})();
(function(){var st=document.createElement('style');st.id='zadm';st.textContent='#admin .zh{display:block;background:linear-gradient(135deg,rgba(245,179,1,.16),rgba(217,119,6,.05));border:1px solid rgba(245,179,1,.38);border-radius:18px;padding:16px;margin-bottom:14px}#admin .zh h3{margin:0 0 4px;font-size:1.15rem;display:flex;align-items:center;gap:8px}#admin .zht{display:flex;align-items:center;gap:8px;font-size:1.2rem;font-weight:800;margin-bottom:6px}#admin .zht .ic{width:22px;height:22px}#admin .zh h3 .ic{fill:#f5b301}#admin .zh .zr{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:.8rem;color:var(--mut);margin-bottom:12px}#admin .zfab{position:fixed;bottom:80px;left:14px;right:14px;z-index:75;display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;border:0;border-radius:16px;background:linear-gradient(135deg,#f5b301,#d97706);color:#1a1205;font:inherit;font-weight:800;font-size:1rem;box-shadow:0 10px 26px rgba(0,0,0,.5);cursor:pointer}#admin .zfab .ic{fill:#1a1205;width:20px;height:20px}#admin.full{padding-bottom:110px}#admin .zst{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}#admin .zst div{background:rgba(0,0,0,.24);border:1px solid var(--bd);border-radius:12px;padding:8px 4px;text-align:center;line-height:1.25;font-size:.66rem;color:var(--mut)}#admin .zst b{display:block;font-size:1.05rem;color:#f5b301;font-weight:800;margin-bottom:1px}#admin .zst .ic{width:14px;height:14px;fill:#f5b301;vertical-align:-2px}#admin .zact{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#admin .zact .btn{flex:1 1 45%;justify-content:center;min-height:42px;font-size:.85rem;padding:8px 10px}#admin .zchip .ic{width:16px;height:16px;margin-inline-end:4px;vertical-align:-3px}#admin .znb{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;border:0;border-radius:14px;background:linear-gradient(135deg,#f5b301,#d97706);color:#1a1205;font:inherit;font-weight:800;font-size:1rem;cursor:pointer;margin-bottom:14px;box-shadow:0 6px 18px rgba(245,179,1,.22)}#admin .znb .ic{fill:#1a1205;width:20px;height:20px}#admin .afq{display:flex;align-items:center;gap:8px;background:var(--soft);border:1px solid var(--bd);border-radius:12px;padding:0 12px;margin-bottom:10px}#admin .afq .ic{fill:var(--mut);width:18px;height:18px;flex:none}#admin .afq input{flex:1;border:0;background:none;color:var(--tx);font:inherit;font-size:.95rem;padding:12px 0;outline:0;min-width:0}#admin .afchips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}#admin .afc{font:inherit;font-size:.78rem;font-weight:700;padding:8px 12px;border-radius:99px;border:1px solid var(--bd);background:var(--card);color:var(--tx);cursor:pointer;min-height:36px}#admin .afc.on{background:linear-gradient(135deg,#f5b301,#d97706);border-color:transparent;color:#1a1205}#admin .afn{font-size:.74rem;color:var(--mut);margin-bottom:4px}#admin .ait{display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid var(--bd);padding:10px 0;flex-wrap:wrap}#admin .alnk{background:none;border:0;color:var(--tx);font:inherit;font-weight:700;display:inline-flex;align-items:center;gap:10px;cursor:pointer;padding:0;text-align:start;min-height:44px}#admin .alnk img{width:42px;height:42px;border-radius:12px;object-fit:cover;flex:none}#admin .alnk .ic{fill:#f5b301;width:30px;height:30px}#admin .aitm{display:block;font-size:.72rem;color:var(--mut);font-weight:600;margin-top:3px}#admin .aitm .ic{width:13px;height:13px;fill:var(--mut);vertical-align:-2px}#admin .aa{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}#admin .aa .btn{min-width:44px;min-height:44px;padding:0 10px;display:inline-flex;align-items:center;justify-content:center}#admin .aa .ic{width:18px;height:18px}#admin .aa .btn.dg{color:#f87171;border-color:rgba(248,113,113,.45)}#admin .zsave{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#admin .zsave .btn{flex:1 1 140px;justify-content:center;min-height:46px}#admin .zdraft{border:1px dashed rgba(245,179,1,.55);background:rgba(245,179,1,.07);border-radius:14px;padding:12px;margin-bottom:12px}#admin .zdraft b{display:flex;align-items:center;gap:8px;margin-bottom:4px}#admin .zdraft b .ic{fill:#f5b301}#admin .zdraft .zact{margin-top:10px}';document.head.appendChild(st)})();
function aInc(x){return !x.icon||!x.desc||!x.url||!x.cat}
function aFlags(x){var f=' ';if(x.feat)f+='feat ';if(x.paid)f+='paid ';if(soon(x))f+='soon ';if(aInc(x))f+='inc ';return f}
function aFilter(){var q=(AQ||'').trim().toLowerCase(),rows=document.querySelectorAll('#admin .ait'),n=0;for(var i=0;i<rows.length;i++){var r=rows[i],fl=r.getAttribute('data-flags')||'',ok=true;if(q&&(r.getAttribute('data-an')||'').indexOf(q)<0)ok=false;if(ok&&AF==='feat'&&fl.indexOf('feat')<0)ok=false;if(ok&&AF==='paid'&&fl.indexOf('paid')<0)ok=false;if(ok&&AF==='inc'&&fl.indexOf('inc')<0)ok=false;if(ok&&AF==='soon'&&fl.indexOf('soon')<0)ok=false;r.style.display=ok?'':'none';if(ok)n++}var e=$('aqn');if(e)e.textContent=n}
function admApps(){
 var f=F;if(f&&!f.shots)f.shots=[];
 var dr=null;try{dr=JSON.parse(ls('adraft')||'null')}catch(e){dr=null}
 var h='';
 if(!f&&dr&&dr.name)h+='<div class="zdraft"><b>'+ico('save')+' عندك مسودة غير محفوظة</b><div class="afn">تطبيق «'+esc(dr.name)+'» اتكتب ومسجلش.</div><div class="zact"><button class="btn" data-dresume>استكمال المسودة</button><button class="btn ol" data-dclear>حذف المسودة</button></div></div>';
 if(!f)h+='<button class="zfab" data-newapp>'+ico('plus')+' إضافة تطبيق جديد</button>';
 else h+='<div class="pn"><h3>'+(f.id?'تعديل تطبيق':''+ico('plus')+' إضافة تطبيق')+'</h3><div class="f">'+fld('f_name','اسم التطبيق',f.name)+'<select id="f_cat">'+catOpts(f.cat)+'</select>'+fld('f_ver','الإصدار',f.ver)+fld('f_size','الحجم مثل 85 ميجابايت',f.size)+fld('f_dl','عدد التحميلات (يدوي، فاضي = الحقيقي)',ovv(f,'dl'),'type="number" min="0"')+fld('f_rn','عدد التقييمات (يدوي)',ovv(f,'n'),'type="number" min="0"')+fld('f_ra','متوسط التقييم 1-5 (يدوي)',ovv(f,'avg'),'type="number" min="1" max="5" step="0.1"')+'<textarea id="f_desc" rows="4" placeholder="الوصف">'+esc(f.desc)+'</textarea>'+
 '<div class="it"><span>الأيقونة '+(f.icon?'<img src="'+esc(im(f.icon))+'" alt="أيقونة التطبيق">':'')+'</span><button class="btn ol" data-up="icon">'+ico('camera')+' من المعرض</button></div>'+
 '<div class="it"><span>لقطات الشاشة</span><button class="btn ol" data-up="shots">'+ico('image')+' إضافة</button></div><div class="thumbs">'+f.shots.map(function(s,k){return '<img src="'+esc(im(s))+'" alt="لقطة شاشة '+(k+1)+'" data-rs="'+k+'" title="اضغط للحذف">'}).join('')+'</div>'+
 fld('f_yt','رابط فيديو الشرح على يوتيوب (اختياري)',f.yt,'dir="ltr"')+fld('f_url','رابط التحميل https://...',f.url,'dir="ltr"')+'<button class="btn ol" data-up="file">'+ico('folder')+' رفع ملف التطبيق من الجهاز</button>'+fld('f_rel','تاريخ ووقت النشر المجدول (فاضي = نشر فوري)',relVal(f.rel),'type="datetime-local"')+'<label><input type="checkbox" id="f_feat"'+(f.feat?' checked':'')+' style="width:auto"> تطبيق مميز '+ico('star')+'</label><div class="zsave"><button class="btn" data-save-app>'+ico('save')+' نشر التطبيق</button>'+'<button class="btn ol" data-cancel>'+ico('x')+' إلغاء</button></div>'+'</div></div>';
 var list=S.apps.map(function(x){var fl=aFlags(x);return '<div class="it ait" data-an="'+esc((x.name||'').toLowerCase())+'" data-flags="'+fl+'">'+'<button class="alnk" data-viewapp="'+x.id+'">'+(x.icon?'<img src="'+esc(im(x.icon))+'" alt="'+esc(x.name)+'">':ico('apps'))+'<span>'+esc(x.name)+'<small class="aitm">'+ico('dl')+' '+dlc(x.id)+' · '+ico('star')+' '+agg(x.id).avg.toFixed(1)+(x.paid?' · '+ico('diamond')+' مدفوع':'')+(soon(x)?' · '+ico('clock')+' مجدول '+fd(x.rel)+' · <span data-pren="'+x.id+'">'+preLbl(preN(x.id))+'</span>':'')+(aInc(x)?' · '+ico('warn')+' ناقص بيانات':'')+'</small></span></button>'+'<span class="aa"><button class="btn ol'+(x.feat?' on':'')+'" data-feat="'+x.id+'" title="تمييز" aria-label="تمييز">'+ico('star')+'</button>'+'<button class="btn ol" data-dup="'+x.id+'" title="نسخ" aria-label="نسخ التطبيق">'+ico('clipboard')+'</button>'+'<button class="btn ol" data-edit="'+x.id+'">'+ico('pencil')+' تعديل</button>'+'<button class="btn dg" data-del="a:'+x.id+'" title="حذف" aria-label="حذف">'+ico('trash')+'</button></span></div>'}).join('');h+='<div class="pn"><h3>'+ico('apps')+' التطبيقات ('+S.apps.length+')</h3>'+'<div class="afq">'+ico('search')+'<input id="aq" value="'+esc(AQ)+'" placeholder="ابحث باسم التطبيق..." aria-label="بحث في التطبيقات" autocomplete="off"></div>'+'<div class="afchips">'+[['all','الكل',S.apps.length],['feat','مميزة',S.apps.filter(function(x){return x.feat}).length],['paid','مدفوعة',S.apps.filter(function(x){return x.paid}).length],['soon','مجدولة',S.apps.filter(soon).length],['inc','ناقصة بيانات',S.apps.filter(aInc).length]].map(function(c){return '<button class="afc'+(AF===c[0]?' on':'')+'" data-aflt="'+c[0]+'">'+esc(c[1])+' ('+c[2]+')</button>'}).join('')+'</div>'+'<div class="afn"><span id="aqn">'+S.apps.length+'</span> تطبيق ظاهر</div>'+list+'</div>';
 return h
}
document.addEventListener('input',function(e){var t=e.target;if(!t||!t.id)return;if(t.id==='aq'){AQ=t.value;aFilter();return}if(t.id==='gu_q'){guPaint();return}if(tab==='apps'&&t.closest&&t.closest('#admin')){clearTimeout(ADT);ADT=setTimeout(function(){try{if($('f_name')&&$('f_name').value.trim()){grab();ls('adraft',JSON.stringify(F||{}))}}catch(x){}},700)}},true);
/* ---------- حسابات جوجل (Firestore) ---------- */
var GU=[];
function guTab(){
 var h='<div class="pn"><h3>'+ico('users')+' حسابات جوجل المسجّلة</h3><small style="color:var(--mut);font-size:.75rem;display:block;margin-bottom:10px">دي الحسابات اللي سجّلت دخول بجوجل على الموقع. البيانات بتتقرأ من قاعدة بيانات المتجر، وقواعد Firestore بتمنع أي حساب غير حسابك الأدمن من قراءتها.</small><div class="f" style="display:flex;gap:8px;align-items:center"><input id="gu_q" placeholder="ابحث بالاسم أو الإيميل" style="flex:1" autocomplete="off"><button class="btn ol" data-gu-reload style="white-space:nowrap">'+ico('refresh')+' تحديث</button></div><div class="pn" style="margin-top:10px"><h3>'+ico('shield')+' المدراء</h3>'+(function(){var rows=[['dshdljfs@gmail.com','جوجل · أدمن كامل'],['bod01276461885@gmail.com','جوجل · أدمن كامل']];(S.admins||[]).forEach(function(x){var n=0;try{n=Object.keys(x.perms||{}).filter(function(k){return x.perms[k]}).length}catch(e){}rows.push([x.name||x.id,'كلمة سر · '+n+' صلاحية'])});return rows.map(function(r){return '<div class="it"><span><b>'+esc(r[0])+'</b><br><small style="color:var(--mut)">'+esc(r[1])+'</small></span></div>'}).join('')})()+'</div><div id="gu_list"><div class="empty">جاري التحميل…</div></div></div>';
 setTimeout(guLoad,40);
 return h;
}
function guPaint(){
 var box=$('gu_list');if(!box)return;
 var q=(($('gu_q')&&$('gu_q').value)||'').trim().toLowerCase();
 var L=(GU||[]).filter(function(u){return !q||((u.name||'')+' '+(u.email||'')).toLowerCase().indexOf(q)>-1});
 if(!L.length){box.innerHTML='<div class="empty">لا توجد حسابات مطابقة</div>';return}
 box.innerHTML='<div class="pn"><h3>العدد ('+L.length+')</h3>'+L.map(function(u){
  var ini=(u.name||u.email||'؟').charAt(0).toUpperCase();
  return '<div class="it"><span style="display:flex;align-items:center;gap:10px;min-width:0">'+
   (u.photo?'<img src="'+esc(u.photo)+'" alt="" referrerpolicy="no-referrer" style="width:38px;height:38px;border-radius:50%;object-fit:cover;flex:none">':'<span style="width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--a,#9b3fc4);color:#fff;font-weight:700;flex:none">'+esc(ini)+'</span>')+
   '<span style="min-width:0"><b>'+esc(u.name||'بدون اسم')+'</b><br><small dir="ltr" style="color:var(--mut);word-break:break-all">'+esc(u.email||'-')+'</small><br><small style="color:var(--mut)">سجّل: '+(u.created?new Date(u.created).toLocaleDateString('ar-EG'):'-')+' · آخر دخول: '+(u.lastLogin?new Date(u.lastLogin).toLocaleString('ar-EG'):'-')+' · المفضلة: '+(u.fav||0)+'</small></span></span>'+
   (FBANS[u.uid]?'<b style="color:var(--dng);flex:none">'+ico('ban')+'محظور</b>':'')+'<button class="btn '+(FBANS[u.uid]?'ol':'dg')+'" style="padding:5px 12px;flex:none" data-gu-'+(FBANS[u.uid]?'unban':'ban')+'="'+esc(u.uid)+'">'+(FBANS[u.uid]?'فك الحظر':'حظر')+'</button><button class="btn dg" style="padding:5px 12px;flex:none" data-gu-del="'+esc(u.uid)+'">حذف</button></div>'}).join('')+'</div>';
}
function guLoad(){
 var box=$('gu_list');if(!box)return;
 if(!(window.MSAuth&&MSAuth.listUsers)){box.innerHTML='<div class="empty">تسجيل الدخول بجوجل مش متاح على الجهاز ده.</div>';return}
 if(!MSAuth.isAdmin||!MSAuth.isAdmin()){box.innerHTML='<div class="empty">سجّل دخولك بحساب الأدمن في جوجل الأول عشان تشوف القائمة.</div>';return}
 box.innerHTML='<div class="empty">جاري التحميل…</div>';
 MSAuth.listUsers().then(function(L){GU=L||[];guPaint();fbBanLoad()},function(e){box.innerHTML='<div class="empty">تعذّر التحميل: '+esc((e&&(e.code||e.message))||'')+'</div>'});
}
/* ---------- admin panel ---------- */
var PERMS=[['pub','نشر وتعديل التطبيقات والمحتوى'],['ban','حظر المستخدمين'],['msg','استلام الرسائل والسجل'],['mnt','وضع الصيانة']];
function renderAdmin(){
 var b=$('admin');if(!isAdm){b.classList.add('hidden');$('aback').classList.add('hidden');return}if(admHide){b.classList.add('hidden');$('aback').classList.remove('hidden');return}$('aback').classList.add('hidden');b.classList.remove('hidden');b.classList.add('full');
 var T=[['wheel',' عجلة الحظ','pub'],['apps',' التطبيقات','pub'],['dev',' طلبات المطورين','pub'],['sec',' الأقسام','pub'],['msgs',' الرسائل','msg'],['users',' المستخدمون','ban'],['gusers',' حسابات جوجل','gm'],['vis',' الزوار والحظر','ban'],['cmt',' إدارة التعليقات','ban'],['log',' السجل','msg'],['posts',' المقالات','pub'],['tk',' الشريط','pub'],['ads',' الإعلانات','pub'],['ch',' القنوات','set'],['th',' الثيمات','set'],['media',' الصور','pub'],['maint',' الصيانة','mnt'],['adm',' المدراء','own'],['ed',' محرر الموقع','pub'],['bc',' بث رسائل','pub'],['launch',' الإطلاق والإشعارات','pub'],['bot',' الروبوت','pub'],['pg',' الصفحات','pub'],['paid',' المدفوعة','pub'],['link',' الربط',''],['set',' الإعدادات','set']].filter(function(t){var A=adm();return (!t[2]||can(t[2]))&&!(A&&A.perms&&A.perms['t_'+t[0]]===0)});
 if(!T.some(function(t){return t[0]===tab}))tab=T[0]?T[0][0]:'link';
 var who=role==='owner'?'<span class="zbadge">'+ico('crown')+' المالك</span> '+esc(S.cfg.ownerName||'المدير الرئيسي'):(adm()?zBadge(adm())+' '+esc(adm().name):'');
 var h='<div class="zh"><div class="zht">'+ico('crown')+' لوحة التحكم</div><div class="zr">'+who+' · '+esc(S.cfg.name||'')+'</div><div class="zst"><div><b id="st_o">…</b>متصل</div><div><b id="st_d">…</b>زيارات اليوم</div><div><b id="st_v">…</b>إجمالي الزيارات</div><div><b id="st_u">…</b>زوار فريدون</div><div><b>'+S.apps.length+'</b>'+ico('apps')+' تطبيقات</div><div><b>'+S.apps.reduce(function(s,x){return s+dlc(x.id)},0)+'</b>'+ico('dl')+' تحميلات</div><div><b>'+USERS.length+'</b>مستخدمون</div></div><div class="zact"><button class="btn ol" data-stats>'+ico('refresh')+' تحديث الأرقام</button><button class="btn ol" data-sync>'+ico('star')+' مزامنة التقييمات</button></div><small style="color:var(--mut);font-size:.72rem;display:block;margin-top:8px">الأرقام تقريبية وتأتي من خدمة عدّاد مجانية</small></div><div class="tabs">'+T.map(function(t){var bd=t[0]==='log'&&tab!=='log'&&unseen()?' ('+unseen()+')':(t[0]==='dev'&&tab!=='dev'&&window.DEVPEND?' ('+window.DEVPEND+')':(t[0]==='msgs'&&unread()?' ('+unread()+')':''));return '<button class="chip zchip'+(tab===t[0]?' on':'')+'" id="tab_'+t[0]+'" data-tab="'+t[0]+'">'+(TABIC[t[0]]?ico(TABIC[t[0]]):'')+t[1]+bd+'</button>'}).join('')+'<button class="chip" data-admhide>'+ico('home')+' الموقع</button><button class="chip" data-out>خروج</button></div>';
 if(tab==='apps')h+=admApps();
 if(tab==='sec'){var sc=F||{kind:'manual',ids:[]};
 h+='<div class="pn"><h3>'+(sc.id?'تعديل قسم':''+ico('apps')+' قسم جديد (شكل أبتودون)')+'</h3><div class="f">'+fld('sec_t','عنوان القسم مثل: ألعاب مميزة',sc.title)+'<select id="sec_k">'+[['manual','اختيار التطبيقات يدويًا'],['cat','تصنيف معين'],['new','أحدث التطبيقات'],['top','الأعلى تقييمًا'],['feat','التطبيقات المميزة']].map(function(k){return '<option value="'+k[0]+'"'+(sc.kind===k[0]?' selected':'')+'>'+k[1]+'</option>'}).join('')+'</select>'+(sc.kind==='cat'?'<select id="sec_c">'+catOpts(sc.cat)+'</select>':'')+(sc.kind==='manual'?'<div class="pick">'+(S.apps.map(function(x){return '<label class="it" style="justify-content:flex-start;gap:10px"><input type="checkbox" data-sid="'+x.id+'" style="width:auto"'+((sc.ids||[]).indexOf(x.id)>-1?' checked':'')+'> '+esc(x.name)+'</label>'}).join('')||'<div class="empty">أضف تطبيقات أولًا</div>')+'</div>':'')+'<button class="btn" data-save-sec>حفظ القسم</button>'+(sc.id?'<button class="btn ol" data-cancel>إلغاء</button>':'')+'</div></div><div class="pn"><h3>الأقسام</h3>'+(S.sections.map(function(x,i){return '<div class="it"><span>'+esc(x.title)+'</span><span><button class="btn ol" style="padding:5px 10px" data-sec-up="'+i+'">'+ico('up')+'</button> <button class="btn ol" style="padding:5px 10px" data-sec-dn="'+i+'">'+ico('down')+'</button> <button class="btn ol" style="padding:5px 10px" data-sec-edit="'+x.id+'">تعديل</button> <button class="btn dg" data-del="s:'+x.id+'">حذف</button></span></div>'}).join('')||'<div class="empty">لا توجد أقسام</div>')+'</div>'}
 if(tab==='msgs'){
 h+='<div class="pn"><h3>'+ico('chat')+' رسائل المستخدمين</h3><div class="act" style="margin:10px 0;flex-wrap:wrap"><button class="btn ol" data-msg-export>'+ico('save')+' حفظ نسخة من كل الرسائل</button><small style="color:var(--mut)">محفوظ على الجهاز: '+MSGS.length+' رسالة'+(Object.keys(ZARCH).length?' · أرشيف '+Object.keys(ZARCH).length+' مغلف':'')+'</small></div>'+(!S.pub?'<div class="msg">خدمة الرسائل غير مفعّلة. المدير الرئيسي يفعّلها من تبويب المستخدمون.</div>':(!PRIVK?'<div class="msg">'+ico('key')+' هذا الجهاز مش معاه مفتاح الاستلام، فالرسائل المشفّرة مش بتتقرأ.'+(PEND?' في '+PEND+' رسالة محفوظة في الأرشيف على جهازك مستنية المفتاح.':'')+' استورد المفتاح من تبويب المستخدمون وبيفتح الأرشيف كله.</div><div class="act" style="margin:8px 0"><button class="btn" data-msg-keygo>'+ico('key')+' استيراد مفتاح الاستلام</button></div>':'<small style="color:var(--mut)">الرسائل بتتشفّر عند المستخدم وبتتفك على جهازك.</small><div class="act" style="margin:10px 0"><button class="btn ol" data-log-poll>تحديث الآن</button></div>'))+
 (MSGS.length?MSGS.map(function(x){var w=digits(x.c).length>=8;return '<div class="lg"><b>'+esc(x.n)+(x.read?'':' '+ico('sparkle')+'')+'</b>'+(x.c?' <span dir="ltr" style="color:var(--mut)">'+esc(x.c)+'</span>':'')+'<p style="white-space:pre-wrap;margin:6px 0">'+esc(x.m)+'</p><small style="color:var(--mut)">'+new Date(x.time).toLocaleString('ar-EG')+'</small><div class="act" style="margin-top:8px;flex-wrap:wrap"><button class="btn" style="padding:5px 12px" data-msg-reply="'+x.id+'">'+ico('reply')+' رد داخل الموقع</button>'+(w?'<a class="btn ol" style="padding:5px 12px" target="_blank" rel="noopener" href="https://wa.me/'+waNum(x.c)+'">رد واتساب</a>':'')+(x.read?'':'<button class="btn ol" style="padding:5px 12px" data-msg-read="'+x.id+'">تمت القراءة</button>')+(can('ban')?'<button class="btn dg" data-msg-ban="'+x.id+'">حظر المرسل</button>':'')+'<button class="btn dg" data-msg-del="'+x.id+'">حذف</button></div></div>'}).join(''):'<div class="empty">لا توجد رسائل بعد</div>')+'</div>'}
 if(tab==='users'){var keyOk=!!PRIVK;
 h+='<div class="pn"><h3>'+ico('users')+' المستخدمون المسجّلون</h3>'+(!S.pub?'<div class="empty" style="padding:12px 0">تسجيل المستخدمين واستلام الرسائل غير مفعّل.</div>'+(can('own')?'<button class="btn" data-reg-on>تفعيل التسجيل والرسائل</button>':'<small>المدير الرئيسي هو من يفعّل الخدمة.</small>'):(!keyOk?'<div class="msg">هذا الجهاز لا يملك مفتاح الاستلام، استورده من الأسفل لرؤية الأسماء والأرقام.'+(PEND?' (بانتظار المفتاح: '+PEND+')':'')+'</div>':'<small style="color:var(--mut)">البيانات بتتشفّر عند المستخدم وبتتفك على جهازك فقط.</small>'))+
 (can('own')?'<label style="display:block;margin:10px 0"><input type="checkbox" id="u_req" style="width:auto"'+(S.cfg.reqLogin?' checked':'')+'> إجبار تسجيل الدخول قبل التحميل والتقييم</label><button class="btn ol" data-reqlogin-save>حفظ</button>':'')+'</div>'+
 '<div class="pn"><h3>القائمة ('+USERS.length+')</h3>'+(USERS.length?USERS.map(function(u){var bn=isBanU(u);return '<div class="it"><span><b>'+esc(u.n)+'</b> <span dir="ltr">'+esc(u.p)+'</span><br><small style="color:var(--mut)">آخر ظهور: '+new Date(u.l).toLocaleString('ar-EG')+'</small>'+(bn?' <b style="color:var(--dng)">'+ico('ban')+' محظور</b>':'')+'</span><button class="btn '+(bn?'ol':'dg')+'" style="padding:5px 12px" data-'+(bn?'unban-u':'ban-u')+'="'+esc(u.k)+'">'+(bn?'فك الحظر':'حظر')+'</button></div>'}).join(''):'<div class="empty">لا يوجد مستخدمون بعد</div>')+'</div>'+
 '<div class="pn"><h3>'+ico('ban')+' حظر باسم أو رقم</h3><div class="f">'+fld('b_v','اكتب اسم المستخدم أو رقم هاتفه','')+'<button class="btn dg" data-ban-m>حظر</button><small style="color:var(--mut)">حظر الاسم يمنع أي شخص بنفس الاسم، فاستخدم الرقم لما تقدر.</small></div>'+(S.bans.length?S.bans.map(function(x){return '<div class="it"><span>'+esc(x.lbl)+'</span><button class="btn ol" style="padding:5px 12px" data-unban="'+x.id+'">فك</button></div>'}).join(''):'')+'</div>'+
 '<div class="pn"><h3>'+ico('key')+' مفتاح الاستلام</h3><small style="color:var(--mut)">المفتاح بيفك تشفير الرسائل والمستخدمين. المدير الرئيسي يعطيه للمدراء بشكل خاص، وهم يلصقونه هنا.</small><textarea id="k_txt" rows="3" dir="ltr" style="margin-top:8px" placeholder="الصق مفتاح الاستلام هنا"></textarea><div class="act" style="margin-top:8px">'+(can('own')?'<button class="btn ol" data-key-show>عرض مفتاحي</button>':'')+'<button class="btn" data-key-import>استيراد المفتاح</button></div>'+(PRIVK?'<div style="margin-top:14px;border-top:1px solid var(--bd);padding-top:10px"><button class="btn ol" data-key-copy>'+ico('clipboard')+' نسخ مفتاح الاستقبال</button><textarea id="k_out" rows="5" dir="ltr" readonly placeholder="المفتاح هيظهر هنا لما تدوس نسخ مفتاح الاستقبال" style="margin-top:8px;font-size:11px;width:100%;box-sizing:border-box;word-break:break-all"></textarea><small style="color:var(--mut)">ده مفتاح الاستقبال بتاع المتجر، وهو اللي بيفك تشفير رسائل المتجر. أي حد معاه المفتاح ده يقدر يقرا رسائل المتجر كلها، فخليه عندك ومتبعتوش لحد غير مدراء بتثق فيهم.</small></div>':'')+'</div>'}
 if(tab==='gusers')h+=guTab();
 if(tab==='dev'&&window.BodaDevAdmin)h+=BodaDevAdmin.render();
 if(tab==='vis')h+=visTab();
 if(tab==='cmt')h+=cmTab();
 if(tab==='log'){
 h+='<div class="pn"><h3>'+ico('bell')+' سجل الأحداث</h3>'+(S.logTopic?'<small style="color:var(--mut)">كل تقييم أو تنزيل جديد بيظهر هنا، ويتحدّث كل 30 ثانية وانت فاتح اللوحة، والسجل بيتحفظ على جهازك.</small><div class="act" style="margin:10px 0"><button class="btn ol" data-log-poll>تحديث الآن</button><button class="btn dg" data-log-clear>مسح السجل</button></div>'+(LOG.length?LOG.map(function(x){return '<div class="lg"><span>'+esc(x.msg)+'<br><small style="color:var(--mut)">'+new Date(x.time).toLocaleString('ar-EG')+'</small></span></div>'}).join(''):'<div class="empty">لا توجد أحداث بعد</div>'):'<div class="empty" style="padding:14px 0">السجل غير مفعّل بعد.</div><button class="btn" data-log-on>تفعيل السجل</button>')+'</div>'+
 (S.logTopic&&can('own')?'<div class="pn"><h3>'+ico('phone')+' إشعارات على الموبايل (اختياري)</h3><small style="color:var(--mut)">نزّل تطبيق ntfy واشترك في الاسم ده عشان توصلك رسالة حتى والموقع مقفول. الرسائل بتبقى متاحة 12 ساعة تقريبًا على الخدمة، فافتح اللوحة مرة كل يوم عشان يتسجّل كل شيء.</small><input readonly dir="ltr" value="'+esc(S.logTopic)+'" style="margin-top:8px"></div>':'')}
 if(tab==='posts'){var p=F||{};
 h+='<div class="pn"><h3>'+(p.id?'تعديل مقال':''+ico('pencil')+' مقال / شرح')+'</h3><div class="f">'+fld('p_t','العنوان',p.title)+'<select id="p_c">'+catOpts(p.cat)+'</select><textarea id="p_b" rows="6" placeholder="نص الشرح">'+esc(p.body)+'</textarea><div class="it"><span>صورة مصغرة '+(p.img?'<img src="'+esc(im(p.img))+'" alt="'+esc(p.title)+'">':'')+'</span><button class="btn ol" data-up="pimg">'+ico('camera')+' اختيار</button></div><button class="btn" data-save-post>نشر المقال</button>'+(p.id?'<button class="btn ol" data-cancel>إلغاء التعديل</button>':'')+'</div></div><div class="pn"><h3>المقالات</h3>'+S.posts.map(function(x){return '<div class="it"><span>'+esc(x.title)+'</span><span><button class="btn ol" style="padding:5px 12px" data-pedit="'+x.id+'">تعديل</button> <button class="btn dg" data-del="p:'+x.id+'">حذف</button></span></div>'}).join('')+'</div>'}
 if(tab==='tk'){
 h+='<div class="pn"><h3>'+ico('file')+' شريط الأخبار المتحرك</h3>'+((function(){var A=S.ticker.filter(function(x){return !x.exp||x.exp>Date.now()});return A.length?'<small style="color:#22c55e">'+ico('check')+' الشريط ظاهر عند الزوار ('+A.length+')</small>':'<small style="color:#f59e0b">'+ico('warn')+' الشريط مش ظاهر عند الزوار — كل الأخبار منتهية أو مفيش أخبار. أضف خبر من غير تاريخ، أو اضغط «تنشيط» تحت.</small>'})())+'<div class="f"><textarea id="t_txt" rows="2" placeholder="اكتب الخبر اللي هيظهر للزوار"></textarea><label>ينتهي في (اختياري، لو فاضي يفضل ظاهر)</label><input id="t_exp" type="datetime-local"><button class="btn" data-add-tk>إضافة ونشر</button></div></div><div class="pn"><h3>الأخبار</h3>'+(S.ticker.map(function(x){var ex=x.exp?(x.exp>Date.now()?'ينتهي: '+new Date(x.exp).toLocaleString('ar-EG'):'منتهي'):'بدون انتهاء';return '<div class="it"><span>'+esc(x.text)+'<br><small style="color:var(--mut)">'+ex+'</small></span><span class="act" style="display:flex;gap:6px">'+((!x.exp||x.exp>Date.now())?'':'<button class="btn ol" data-tk-on="'+x.id+'">تنشيط</button>')+'<button class="btn dg" data-del="t:'+x.id+'">حذف</button></span></div>'}).join('')||'<div class="empty">لا توجد أخبار</div>')+'</div>'}
 if(tab==='ads'){
 h+='<div class="pn"><h3>'+ico('money')+' أماكن الإعلانات</h3><small style="color:var(--mut)">بانر (صورة + رابط) أو الصق كود إعلان جاهز مثل AdSense.</small>'+[['top','أعلى الصفحة وأثناء العد التنازلي'],['mid','وسط الصفحة وداخل التطبيق'],['bot','أسفل الصفحة']].map(function(s){var a=S.ads[s[0]]||{};return '<div class="f" style="border-top:1px solid var(--bd);padding-top:10px;margin-top:10px"><b>'+s[1]+'</b><label><input type="checkbox" data-adon="'+s[0]+'" style="width:auto"'+(a.on?' checked':'')+'> مفعّل</label><input data-adt="'+s[0]+'" placeholder="نص الإعلان" value="'+esc(a.text)+'"><input data-adl="'+s[0]+'" dir="ltr" placeholder="رابط الإعلان" value="'+esc(a.link)+'"><textarea data-adc="'+s[0]+'" dir="ltr" rows="2" placeholder="أو كود إعلان جاهز">'+esc(a.code)+'</textarea><div class="it"><span>'+(a.img?'<img src="'+esc(im(a.img))+'" alt="صورة البانر">':'صورة البانر')+'</span><button class="btn ol" data-up="ad:'+s[0]+'">'+ico('camera')+' رفع</button></div></div>'}).join('')+'<button class="btn" style="margin-top:12px" data-save-ads>حفظ ونشر</button></div>';
 var al=F||{};h+='<div class="pn"><h3>'+ico('flame')+' روابط إعلانية (الشريط الجانبي)</h3><div class="f">'+fld('al_t','نص الإعلان',al.text)+fld('al_u','رابط الإعلان (يتحوّل له الزائر عند الضغط)',al.url,'dir="ltr"')+'<div class="it"><span>صورة '+(al.img?'<img src="'+esc(im(al.img))+'" alt="'+esc(al.text||'صورة الإعلان')+'">':'(اختياري)')+'</span><button class="btn ol" data-up="alimg">'+ico('camera')+' رفع</button></div><button class="btn" data-add-al>إضافة ونشر</button></div>'+S.adlinks.map(function(x){return '<div class="it"><span>'+(x.img?'<img src="'+esc(im(x.img))+'" alt="'+esc(x.text||'صورة الإعلان')+'"> ':'')+esc(x.text)+'</span><button class="btn dg" data-del="l:'+x.id+'">حذف</button></div>'}).join('')+'</div>'}
 if(tab==='ch'){
 h+='<div class="pn"><h3>'+ico('mega')+' القنوات والروابط</h3>'+S.chan.map(function(c,i){return '<div class="f" style="border-top:1px solid var(--bd);padding-top:10px;margin-top:10px"><div class="it" style="border:0;padding:0"><span class="chi" style="--c:'+esc(chColor(c))+'">'+chIcon(c)+'</span><button class="btn dg" data-chdel="'+i+'">حذف</button></div><input data-cf="name" data-ci="'+i+'" placeholder="الاسم" value="'+esc(c.name)+'"><input data-cf="desc" data-ci="'+i+'" placeholder="الوصف" value="'+esc(c.desc)+'"><input data-cf="url" data-ci="'+i+'" dir="ltr" placeholder="الرابط" value="'+esc(c.url)+'"><select data-cf="kind" data-ci="'+i+'">'+[['wa','واتساب'],['tt','تيك توك'],['fb','فيسبوك'],['link','رابط عام']].map(function(k){return '<option value="'+k[0]+'"'+(c.kind===k[0]?' selected':'')+'>'+k[1]+'</option>'}).join('')+'</select><input data-cf="color" data-ci="'+i+'" type="color" value="'+(/^#[0-9a-f]{6}$/i.test(c.color||'')?c.color:'#9b3fc4')+'"><div class="act"><button class="btn ol" data-up="ci:'+i+'">'+ico('camera')+' أيقونة مخصصة</button>'+(c.icon?'<button class="btn dg" data-chnoicon="'+i+'">إزالة الأيقونة</button>':'')+'</div></div>'}).join('')+'<div class="act" style="margin-top:12px"><button class="btn ol" data-chadd>'+ico('plus')+' قناة جديدة</button><button class="btn" data-save-ch>حفظ ونشر</button></div></div>'}
 if(tab==='th'){
 h+='<div class="pn"><h3>'+ico('palette')+' ثيم الموقع</h3><div class="sw">'+THEMES.map(function(t){return '<button data-th="'+t.id+'" class="'+(S.cfg.theme===t.id?'on':'')+'"><i style="background:'+t.g+'"></i><span>'+t.n+'</span></button>'}).join('')+'</div><button class="btn" style="margin-top:12px" data-save-th>حفظ الثيم ونشر</button></div>'}
 if(tab==='media'){
 h+='<div class="pn"><h3>'+ico('image')+' صور الموقع</h3><button class="btn" data-up="gal">رفع صور من المعرض</button><div class="thumbs" style="margin-top:10px">'+S.gallery.map(function(g,k){return '<img src="'+esc(im(g))+'" alt="صورة من معرض الموقع" data-gdel="'+k+'" title="اضغط للحذف">'}).join('')+'</div><small style="color:var(--mut)">اضغط على الصورة لحذفها.</small></div>'}
 if(tab==='maint'){
 h+='<div class="pn"><h3>'+ico('wrench')+' وضع الصيانة</h3><div class="f"><label><input type="checkbox" id="m_on" style="width:auto"'+(S.maint.on?' checked':'')+'> تفعيل وضع الصيانة (الموقع يتقفل عند الزوار)</label><textarea id="m_msg" rows="3" placeholder="رسالة الصيانة">'+esc(S.maint.msg)+'</textarea><button class="btn" data-maint-save>حفظ ونشر</button><small style="color:var(--mut)">وقت الصيانة: اضغط 5 مرات على الشاشة، وأدخل كلمة السر، وبعدها افتح الموقع للجميع أو ادخل كمدير فقط.</small></div></div>'}
 if(tab==='adm'){
 h+=PWNWARN+'<div class="pn"><h3>'+ico('shield')+' إضافة مدير</h3><div class="f">'+fld('a_n','اسم المدير','')+'<input id="a_p" type="password" dir="ltr" placeholder="كلمة سر (14 حرف على الأقل)">'+PERMS.map(function(p){return '<label><input type="checkbox" data-np="'+p[0]+'" style="width:auto"'+(p[0]!=='mnt'?' checked':'')+'> '+p[1]+'</label>'}).join('')+'<button class="btn" data-adm-add>إضافة المدير</button><small style="color:var(--mut)">أعطِ المدير اسمه وكلمة سره بشكل خاص. ولكي ينشر فعليًا لازم تضيفه Collaborator في GitHub وينشئ رمزه الخاص ويربطه من تبويب الربط، ولازم تبعتله مفتاح الاستلام عشان يقرأ الرسائل. الصلاحيات هنا تنظّم الواجهة، والحماية الحقيقية هي صلاحية GitHub والمفتاح.</small></div></div>'+
 '<div class="pn"><h3>المدراء ('+S.admins.length+')</h3>'+(S.admins.map(function(a){return '<div class="f" style="border-top:1px solid var(--bd);padding-top:10px;margin-top:10px"><b>'+esc(a.name)+'</b>'+PERMS.map(function(p){return '<label><input type="checkbox" data-ap="'+a.id+':'+p[0]+'" style="width:auto"'+((a.perms[p[0]]||(p[0].indexOf('t_')===0&&a.perms[p[0]]===undefined))?' checked':'')+'> '+p[1]+'</label>'}).join('')+'<div class="act"><button class="btn ol" data-adm-save>حفظ الصلاحيات</button><button class="btn dg" data-del="m:'+a.id+'">حذف المدير</button></div></div>'}).join('')||'<div class="empty">لا يوجد مدراء إضافيون</div>')+'</div>'}
 if(tab==='link'){
 h+='<div class="pn"><h3>'+ico('link')+' النشر على GitHub</h3><div class="f"><small style="color:var(--mut)">النشر بقى من السيرفر: مفتاح جيت هاب ومفتاح الاستلام محفوظين في بوابة السيرفر بس، ومفيش أي مفتاح بيتخزن في المتصفح. المستودع: <b dir="ltr">'+esc(GHREPO)+'</b></small><div class="act"><button class="btn" data-test-gh>'+ico('flask')+' اختبار النشر</button></div></div></div>'}
 if(tab==='set'){var c=S.cfg,t=c.t;
 h+='<div class="pn"><h3>'+ico('gear')+' إعدادات الموقع</h3><div class="f">'+fld('s_n','اسم الموقع',c.name)+fld('s_s','الشعار الفرعي',c.sub)+fld('s_a','اسم الناشر',c.author)+fld('s_c','التصنيفات مفصولة بفاصلة',c.cats.join('،'))+fld('x_home','نص زر الرئيسية',t.home)+fld('x_search','نص خانة البحث',t.search)+fld('x_apps','عنوان قسم التطبيقات',t.apps)+fld('x_posts','عنوان قسم المقالات',t.posts)+fld('x_foot','نص أسفل الموقع (فاضي = تلقائي)',t.foot)+'<div class="act"><button class="btn ol" data-up="banner">'+ico('camera')+' صورة البانر</button>'+(c.banner?'<button class="btn dg" data-nobanner>إزالة</button>':'')+'</div><button class="btn" data-save-set>حفظ ونشر</button></div></div>'+
 '<div class="pn"><h3>'+ico('save')+' نسخة احتياطية</h3><div class="act"><button class="btn ol" data-export>تصدير</button><button class="btn ol" data-import>استيراد</button></div></div>'}
 b.innerHTML=h+'<div class="msg" id="am"></div>';loadStats();aFilter()}
function adminClick(t){var d=t.dataset;if(window.BodaDevAdmin&&BodaDevAdmin.click(d))return;if(admExtra(d))return;
 if(d.tab){grabAll();F=null;tab=d.tab;if(tab==='log')ls('logseen',Date.now());if(tab==='log'||tab==='msgs'||tab==='users'||tab==='vis')pollLog().then(function(){if(tab==='msgs'||tab==='users')renderAdmin()});if(tab==='cmt')fetchCm(true).then(renderAdmin);renderAdmin();return}
 if(d.out!==undefined){role=null;isAdm=false;try{sessionStorage.removeItem('adm');sessionStorage.removeItem('sess');sessionStorage.removeItem('admk')}catch(e){}try{zKeyDrop()}catch(e){}route();renderAdmin();return}
 if(d.stats!==undefined){loadStats();return}
 if(d.sync!==undefined){if(need('pub'))syncStats(false);return}
 if(d.th){if(!need('set'))return;S.cfg.theme=d.th;document.documentElement.dataset.th=d.th;renderAdmin();return}
 if(d.cancel!==undefined){F=null;try{localStorage.removeItem('adraft')}catch(e){}renderAdmin();return}
 if(d.logOn!==undefined){if(need('msg'))commit(function(){});return}
 if(d.logPoll!==undefined){pollLog().then(function(){renderAdmin();msg('تم التحديث ',1)});return}
 if(d.logClear!==undefined){LOG=[];persist();ls('logseen',Date.now());renderAdmin();return}
 if(d.up){var k=d.up;grabAll();
 if(k==='icon')pick('image/*',0,function(o){F=F||{shots:[]};F.icon=o[0];renderAdmin()});
 if(k==='shots')pick('image/*',1,function(o){F=F||{shots:[]};F.shots=F.shots.concat(o);renderAdmin()});
 if(k==='file')pick('*/*',0,function(o){F=F||{shots:[]};F.url=o[0];renderAdmin()});
 if(k==='pimg'||k==='alimg')pick('image/*',0,function(o){F=F||{};F.img=o[0];renderAdmin()});
 if(k==='gal')pick('image/*',1,function(o){commit(function(){S.gallery=S.gallery.concat(o)})});
 if(k==='banner'&&need('set'))pick('image/*',0,function(o){commit(function(){S.cfg.banner=o[0]})});
 if(k.indexOf('ad:')===0){var sl=k.slice(3);pick('image/*',0,function(o){S.ads[sl]=S.ads[sl]||{};S.ads[sl].img=o[0];renderAdmin()})}
 if(k.indexOf('ci:')===0){var ci=+k.slice(3);pick('image/*',0,function(o){S.chan[ci].icon=o[0];renderAdmin()})}
 return}
 if(d.rs){grab();F.shots.splice(+d.rs,1);renderAdmin();return}
 if(d.gdel){if(need('pub'))commit(function(){S.gallery.splice(+d.gdel,1)});return}
 if(d.edit){if(!need('pub'))return;var ap=S.apps.find(function(a){return a.id===d.edit});if(!ap){msg('التطبيق غير موجود');return}F=JSON.parse(JSON.stringify(ap));F.shots=F.shots||[];tab='apps';renderAdmin();$('admin').scrollIntoView();msg('عدّل البيانات ثم اضغط نشر التطبيق',1);return}
 if(d.pedit){if(!need('pub'))return;var po=S.posts.find(function(a){return a.id===d.pedit});if(!po){msg('المقال غير موجود');return}F=JSON.parse(JSON.stringify(po));tab='posts';renderAdmin();$('admin').scrollIntoView();return}
 if(d.secEdit){var so=S.sections.find(function(a){return a.id===d.secEdit});if(!so)return;F=JSON.parse(JSON.stringify(so));renderAdmin();return}
 if(d.secUp!==undefined||d.secDn!==undefined){if(!need('pub'))return;var si=+(d.secUp!==undefined?d.secUp:d.secDn),sj=d.secUp!==undefined?si-1:si+1;if(sj<0||sj>=S.sections.length)return;commit(function(){var a=S.sections;var x=a[si];a[si]=a[sj];a[sj]=x});return}
 if(d.del){var p=d.del.split(':'),mp={a:'apps',p:'posts',t:'ticker',l:'adlinks',s:'sections',m:'admins'},m=mp[p[0]];if(!m)return;if(!need(p[0]==='m'?'own':'pub'))return;var it=S[m].find(function(a){return a.id===p[1]});if(!it){msg('العنصر غير موجود');return}
 askConfirm('هل تريد حذف «'+(it.name||it.title||it.text)+'» ؟',function(){commit(function(){S[m]=S[m].filter(function(a){return a.id!==p[1]});if(m==='apps'){var _srcA=(S.apps.filter(function(x){return x.id===p[1]})[0]||{}).src||'';S.rm=(S.rm||[]).filter(function(x){return x!==p[1]}).concat([p[1]]).slice(-200);if(_srcA){S.rmUp=(S.rmUp||[]).filter(function(x){return x!==_srcA}).concat([_srcA]).slice(-200)}}}).then(function(ok){if(ok){msg(p[0]==='m'?'تم حذف المدير نهائيًا ':'تم الحذف ',1);if(p[0]==='m')renderAdmin()}})});return}
 if(d.saveApp!==undefined){if(!need('pub'))return;grab();F=F||{shots:[]};if(!F.name||!F.name.trim()){msg('اكتب اسم التطبيق');return}if(F.url&&!url(F.url)){msg('رابط التحميل غير صحيح');return}if(F.yt&&!ytId(F.yt)){msg('رابط يوتيوب غير صحيح');return}
 var ed=F.id,fa=JSON.parse(JSON.stringify(F));fa.name=fa.name.trim();fa.url=url(fa.url);fa.shots=fa.shots||[];
 commit(function(){if(ed){S.apps=S.apps.map(function(a){return a.id===ed?Object.assign({},a,fa):a})}else{fa.id=id();fa.date=Date.now();S.apps.unshift(fa)}setOv(ed||fa.id,fa);cat='الكل';q='';secId='';$('q').value=''},true).then(function(ok){if(ok){try{localStorage.removeItem('adraft')}catch(e){}}});return}
 if(d.saveSec!==undefined){if(!need('pub'))return;grabSec();if(!F||!F.title||!F.title.trim()){msg('اكتب عنوان القسم');return}var fs=JSON.parse(JSON.stringify(F));fs.title=fs.title.trim();fs.kind=fs.kind||'manual';fs.ids=fs.ids||[];if(fs.kind==='manual'&&!fs.ids.length){msg('اختر تطبيقًا واحدًا على الأقل');return}if(fs.kind==='cat'&&!fs.cat)fs.cat=S.cfg.cats[0]||'';
 commit(function(){if(fs.id){S.sections=S.sections.map(function(a){return a.id===fs.id?fs:a})}else{fs.id=id();S.sections.push(fs)}},true);return}
 if(d.savePost!==undefined){if(!need('pub'))return;grabPost();if(!F||!F.title){msg('اكتب عنوان المقال');return}var fp=JSON.parse(JSON.stringify(F));fp.body=fp.body||'';fp.cat=fp.cat||S.cfg.cats[0]||'شرح';
 commit(function(){if(fp.id){S.posts=S.posts.map(function(a){return a.id===fp.id?Object.assign({},a,fp):a})}else{fp.id=id();fp.date=Date.now();S.posts.unshift(fp)}},true);return}
 if(d.tkOn){if(!need('pub'))return;commit(function(){var t=S.ticker.filter(function(x){return x.id===d.tkOn})[0];if(t)t.exp=0}).then(function(ok){if(ok){msg('تم تنشيط الخبر — هيظهر في الشريط ',1);renderAdmin()}});return}
 if(d.addTk!==undefined){if(!need('pub'))return;var tx=$('t_txt').value.trim();if(!tx){msg('اكتب نص الخبر');return}var ex=$('t_exp').value,ext=ex?new Date(ex).getTime():0;if(ext&&ext<=Date.now()){msg('التاريخ اللي اخترته عدّى، فالشريط مش هيظهر. سيبه فاضي عشان يفضل ظاهر، أو اختر تاريخ جاي');return}commit(function(){S.ticker.unshift({id:id(),text:tx,exp:ext})}).then(function(ok){if(ok)msg('تم نشر الخبر — هيظهر في الشريط فوق ',1)});return}
 if(d.addAl!==undefined){if(!need('pub'))return;grabAl();if(!F||!F.text||!url(F.url)){msg('اكتب نص الإعلان ورابطًا صحيحًا');return}var fl=F;commit(function(){S.adlinks.unshift({id:id(),text:fl.text,url:url(fl.url),img:fl.img||'',on:true})},true);return}
 if(d.saveAds!==undefined){if(!need('pub'))return;commit(function(){document.querySelectorAll('[data-adon]').forEach(function(e){var k=e.dataset.adon;S.ads[k]=S.ads[k]||{};S.ads[k].on=e.checked});document.querySelectorAll('[data-adt]').forEach(function(e){S.ads[e.dataset.adt].text=e.value});document.querySelectorAll('[data-adl]').forEach(function(e){S.ads[e.dataset.adl].link=e.value});document.querySelectorAll('[data-adc]').forEach(function(e){S.ads[e.dataset.adc].code=e.value})});return}
 if(d.chadd!==undefined){grabCh();S.chan.push({id:id(),name:'قناة جديدة',desc:'',url:'',kind:'link'});renderAdmin();return}
 if(d.chdel!==undefined){grabCh();askConfirm('حذف هذه القناة؟',function(){S.chan.splice(+d.chdel,1);renderAdmin()});return}
 if(d.chnoicon!==undefined){grabCh();S.chan[+d.chnoicon].icon='';renderAdmin();return}
 if(d.saveCh!==undefined){if(need('set'))commit(function(){grabCh()});return}
 if(d.saveTh!==undefined){if(need('set'))commit(function(){});return}
 if(d.nobanner!==undefined){if(need('set'))commit(function(){S.cfg.banner=''});return}
 if(d.maintSave!==undefined){if(!need('mnt'))return;var mo=$('m_on').checked,mm=$('m_msg').value.trim()||DEF.maint.msg;commit(function(){S.maint={on:mo,msg:mm}});return}
 if(d.regOn!==undefined){if(!need('own'))return;msg('مفتاح الاستلام بقى على السيرفر — تغييره مش من هنا',1);return}
 if(d.reqloginSave!==undefined){if(!need('own'))return;var rq=$('u_req').checked;commit(function(){S.cfg.reqLogin=rq});return}
 if(d.keyCopy!==undefined){if(!isAdm)return true;var kc=PRIVK;if(!kc){msg('لا يوجد مفتاح استقبال على هذا الجهاز');return true}var ko=$('k_out');if(ko){ko.value=kc;try{ko.focus();ko.select()}catch(e){}}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(kc).then(function(){msg('تم نسخ مفتاح الاستقبال ',1)}).catch(function(){msg('تعذّر النسخ التلقائي، المفتاح ظاهر في الخانة فوق — اختره وانسخه بيدك')})}else{msg('تعذّر النسخ التلقائي، المفتاح ظاهر في الخانة فوق — اختره وانسخه بيدك')}return true}
if(d.keyShow!==undefined){if(!need('own'))return;var kv=PRIVK;if(!kv){msg('لا يوجد مفتاح على هذا الجهاز');return}$('k_txt').value=kv;msg('انسخ المفتاح وأرسله للمدراء بشكل خاص فقط ',1);return}
 if(d.keyImport!==undefined){var kt=$('k_txt').value.trim();try{var kj=JSON.parse(kt);if(!kj.d||!kj.n)throw 0;setPrivKey(kt);msg('تم استيراد مفتاح الاستلام ',1);zArchSync().then(function(){return pollLog()}).then(function(){renderAdmin()})}catch(e){msg('المفتاح غير صالح')}return}
 if(d.banU||d.unbanU){if(!need('ban'))return;var uu=USERS.find(function(x){return x.k===(d.banU||d.unbanU)});if(!uu)return;
 if(d.banU){var bsl=rnd();ph('p:'+normPhone(uu.p||''),bsl).then(function(bh){commit(function(){S.bans.push({id:id(),lbl:' '+String(uu.n).charAt(0)+'*** (…'+digits(uu.p).slice(-3)+')',hp:bh,s:bsl,hu:uu.hu,t:Date.now()})})});return}
 else{commit(function(){S.bans=S.bans.filter(function(b){return !((b.hp&&b.hp===uu.hp)||(b.hu&&b.hu===uu.hu))})})}return}
 if(d.banM!==undefined){if(!need('ban'))return;var bv=$('b_v').value.trim();if(!bv){msg('اكتب الاسم أو الرقم');return}
 var isP=digits(bv).length>=8&&digits(bv).length>=bv.replace(/\s/g,'').length-3;
 var bsl2=rnd();(isP?ph('p:'+normPhone(bv),bsl2):ph('n:'+normName(bv),bsl2)).then(function(hh){var e={id:id(),t:Date.now(),s:bsl2};if(isP){e.hp=hh;e.lbl=' …'+digits(bv).slice(-3)}else{e.hn=hh;e.lbl=' '+bv.charAt(0)+'***'}return commit(function(){S.bans.push(e)})});return}
 if(d.unban){if(need('ban'))commit(function(){S.bans=S.bans.filter(function(b){return b.id!==d.unban});alog('إلغاء حظر')});return}
 if(d.msgExport!==undefined){zExport();return true}
 if(d.msgKeygo!==undefined){tab='users';renderAdmin();var kk=$('k_txt');if(kk){try{kk.focus()}catch(e){}}return true}
 if(d.msgRead){var mr=MSGS.find(function(x){return x.id===d.msgRead});if(mr){mr.read=true;persist();renderAdmin()}return}
 if(d.msgDel){MSGS=MSGS.filter(function(x){return x.id!==d.msgDel});persist();renderAdmin();return}
 if(d.msgBan){if(!need('ban'))return;var mb=MSGS.find(function(x){return x.id===d.msgBan});if(!mb)return;
 var mbs=rnd();Promise.all([ph('u:'+mb.u),digits(mb.c).length>=8?ph('p:'+normPhone(mb.c),mbs):Promise.resolve('')]).then(function(hs){var e={id:id(),lbl:' '+String(mb.n).charAt(0)+'***',hu:hs[0],t:Date.now()};if(hs[1]){e.hp=hs[1];e.s=mbs}return commit(function(){S.bans.push(e)})});return}
 if(d.admAdd!==undefined){if(!need('own'))return;var an=$('a_n').value.trim(),apw=$('a_p').value;if(an.length<2){msg('اكتب اسم المدير');return}var pe=pwCheck(apw);if(pe){msg(pe);return}
 if(S.admins.some(function(x){return normName(x.name)===normName(an)})){msg('الاسم مستخدم بالفعل');return}
 var np={};document.querySelectorAll('[data-np]').forEach(function(e){np[e.dataset.np]=e.checked?1:0});var salt=rnd();
 ph('a:'+apw,salt).then(function(hh){return commit(function(){S.admins.push({id:id(),name:an,salt:salt,h:hh,perms:np,t:Date.now()})})});return}
 if(d.admSave!==undefined){if(!need('own'))return;commit(function(){document.querySelectorAll('[data-ap]').forEach(function(e){var pp=e.dataset.ap.split(':'),a=S.admins.find(function(x){return x.id===pp[0]});if(a)a.perms[pp[1]]=e.checked?1:0})});return}
 if(d.saveGh!==undefined){try{localStorage.removeItem('gh')}catch(e){}msg('الربط بقى على السيرفر — مفيش توكن بيتحفظ في المتصفح خلاص',1);return}
 if(d.testGh!==undefined){testGh();return}
 if(d.saveSet!==undefined){if(!need('set'))return;commit(function(){var c=S.cfg;c.name=$('s_n').value;c.sub=$('s_s').value;c.author=$('s_a').value;c.cats=$('s_c').value.split(/[,،]/).map(function(x){return x.trim()}).filter(Boolean);c.t={home:$('x_home').value,search:$('x_search').value,apps:$('x_apps').value,posts:$('x_posts').value,foot:$('x_foot').value}});return}
 if(d.export!==undefined){if(!need('set'))return;var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));a.download='نسخة_احتياطية.json';a.click();return}
 if(d.import!==undefined){if(!need('set'))return;var inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.onchange=function(){var r=new FileReader();r.onload=function(){var o;try{o=JSON.parse(r.result)}catch(e){msg('ملف غير صالح');return}commit(function(){S=ensure(o)})};r.readAsText(inp.files[0])};inp.click()}
}

/* ---------- login ---------- */
function login(mf){modal('<h3 style="margin-top:24px">'+ico('lock')+' دخول الإدارة</h3><div class="f"><p class="msg">الدخول بقى بحساب جوجل بس. استخدم حسابك الأدمن من زر الحساب فوق.</p><button class="btn" data-gologin>'+ico('user')+' الدخول بجوجل</button></div>');var gb=document.querySelector('[data-gologin]');if(gb)gb.onclick=function(){try{closeM()}catch(e){}if(window.MSAuth&&MSAuth.openAccount){MSAuth.openAccount('',function(){if(doorIsAdmin()){role='owner';isAdm=true;renderAdmin()}else{userModal()}})}else{alert('الدخول بجوجل مش متاح على الجهاز ده')}};return;

 var go=async function(){var r=await tryLogin($('ln').value,$('pw').value);if(!r){$('pm').textContent='بيانات الدخول غير صحيحة';return}if(apiBase()){try{await workerAuth($('ln').value,$('pw').value)}catch(e){}}setRole(r);
 if(mf&&S.maint.on){modal('<h3 style="margin-top:24px">تم التحقق '+ico('check')+'</h3><div class="f"><button class="btn" data-open-all>'+ico('globe')+' فتح الموقع للجميع</button><button class="btn ol" data-open-adm>'+ico('eye')+' دخول كمدير فقط</button></div>');return}
 closeM();route();renderAdmin();pollLog();$('admin').scrollIntoView()};
}

/* ---------- v2: visitors / IP bans / comments / chat ---------- */
var admHide=false,IPV='',VQ='',VS=1,VIPU=null,LIVEC=[],cmT=0,CMN=5,CST=0,REPS=[],CMQ='',CMF={st:'all',s:''};
function ovv(f,k){var o=f.id&&(S.ov||{})[f.id],fk={dl:'dl',n:'rn',avg:'ra'}[k];return f[fk]!==undefined?f[fk]:(o?o[k]:'')}
function setOv(aid,fa){var has=['dl','rn','ra'].some(function(k){return fa[k]!==undefined&&fa[k]!==''&&fa[k]!==null});S.ov=S.ov||{};
 if(!has){delete S.ov[aid];return}var c=stat(aid),f=function(v,d){return(v===undefined||v===''||v===null)?d:+v};
 S.ov[aid]={dl:f(fa.dl,c.dl),n:f(fa.rn,c.n),avg:Math.min(5,Math.max(0,f(fa.ra,c.n?c.s/c.n:0)))};
 S.apps.forEach(function(a){if(a.id===aid){delete a.dl;delete a.rn;delete a.ra}})}
function alog(x){S.alog=(S.alog||[]).concat({t:Date.now(),by:role==='owner'?'المدير الرئيسي':(adm()?adm().name:''),x:x}).slice(-300)}
function getIp(){var c=new AbortController(),t=setTimeout(function(){c.abort()},4000);return fetch('https://api.ipify.org?format=json',{signal:c.signal}).then(function(r){return r.json()}).then(function(j){clearTimeout(t);return String(j.ip||'')}).catch(function(){return ''})}
async function visPing(){try{if(sessionStorage.getItem('vp')||!S.pub||!S.logTopic)return;sessionStorage.setItem('vp','1')}catch(e){return}var _hi='';try{if(IPV)_hi=await ph('i:'+IPV)}catch(e){}sendSealed({t:'vis',u:uid(),n:(me()||{}).n||'',hi:_hi,ts:Date.now()}).catch(function(){})}
async function upVis(o,tm){var v=VIS.find(function(x){return x.u===o.u});if(!v){v={u:o.u,n:o.n||'',f:tm,l:tm,c:0,hu:await ph('u:'+o.u),hi:o.hi||''};VIS.push(v)}
 v.c++;v.l=Math.max(v.l,tm);if(o.n)v.n=o.n;if(o.hi&&o.hi!==v.hi)v.hi=o.hi;VIS.sort(function(a,b){return b.l-a.l})}
function live(b){return !b.until||b.until>Date.now()}
function visBan(v){return S.bans.some(function(b){return b.hu&&b.hu===v.hu&&live(b)})}
function maskIp(ip){return /^\d+\.\d+\./.test(ip)?ip.replace(/^(\d+\.\d+)\..*/,'$1.x.x'):String(ip).slice(0,4)+'…'}
/* chat (visitor side) */
function chatL(){try{return JSON.parse(ls('chat')||'[]')}catch(e){return[]}}
function chatSave(a){ls('chat',JSON.stringify(a.slice(-100)))}
async function pollRep(){if(!S.logTopic||blocked)return;try{var _rb=apiBase();if(!_rb)return;var r=await fetch(_rb.replace(/\/$/,'')+'/rep',{method:'POST',cache:'no-store',headers:{'content-type':'application/json'},body:JSON.stringify({u:uid()})});if(!r.ok)return;var a=chatL(),n=0,last='',seen=a.map(function(x){return x.id}),ck=ls('ck'),L=(await r.text()).split('\n');
 for(var i=0;i<L.length;i++){var l=L[i];if(!l||!l.trim())continue;var j;try{j=JSON.parse(l)}catch(e){continue}if(j.event!=='message'||!j.id||seen.indexOf(j.id)>-1)continue;var x;try{x=JSON.parse(j.message)}catch(e){continue}if(!x||typeof x.e!=='string'||x.e.indexOf('C1:')!==0||!ck)continue;var d;try{d=await openSym(ck,x.e)}catch(e){continue}var mm=String((d&&d.m)||'');if(!mm)continue;a.push({id:j.id,w:'a',m:mm,ts:(j.time||0)*1000,nw:1});n++;last=mm}
 if(n){chatSave(a);$('fab').classList.add('nw');msg(' ردّ جديد: '+last.slice(0,60),1)}}catch(e){}}
function thread(){var a=chatL();a.forEach(function(x){delete x.nw});chatSave(a);$('fab').classList.remove('nw');
 return a.length?'<div style="max-height:220px;overflow:auto;margin:10px 0">'+a.map(function(x){return '<div class="rp'+(x.w==='u'?' me':'')+'">'+esc(x.m)+'<br><small>'+new Date(x.ts).toLocaleString('ar-EG')+'</small></div>'}).join('')+'</div>':''}
async function zReply(u,txt){if(!S.logTopic)throw {message:'فعّل السجل أولًا'};var mq=null;MSGS.forEach(function(x){if(x.u===u)mq=x});var k=mq&&mq.k;if(!k)throw {message:'المستخدم ده مش بعت رسالة جديدة بعد التحديث، فمفيش مفتاح يتشفّر بيه الرد. اطلب منه يبعت رسالة جديدة الأول.'};var body=JSON.stringify({e:await sealSym(k,{m:txt})});var okRep=await sendRep(u,body);if(!okRep)throw {message:'تعذّر إرسال الرد'};try{if(window.__msPush&&__msPush.reply)__msPush.reply(u)}catch(e){}return true}
function replyTo(u,n){if(!S.logTopic){msg('فعّل السجل أولًا');return}modal('<h3 style="margin-top:24px">'+ico('reply')+' الرد على '+esc(n||'مستخدم')+'</h3><div class="f"><textarea id="r_t" rows="4" maxlength="500" placeholder="اكتب ردك، يوصل للمستخدم كإشعار وفي الشات"></textarea><button class="btn" data-reply-send="'+esc(u)+'">إرسال الرد</button></div>')}
/* comments */
function topicC(){return S.logTopic?S.logTopic+'-c':''}
function postC(r){var b=JSON.stringify(r);if(b.length>3000)return Promise.resolve(false);if(window.MSAuth&&MSAuth.cmAdd){return MSAuth.cmAdd(r).then(function(){return true}).catch(function(){return false})}return ntfySend(topicC(),b)}
async function fetchCm(f){if(!window.MSAuth||!MSAuth.cmList)return;if(!f&&Date.now()-cmT<45000)return;cmT=Date.now();
 try{var docs=await MSAuth.cmList();var o=[],rp=[];(docs||[]).forEach(function(v){var x={k:v.k,u:v.u,n:v.n,g:v.g,s:v.s,x:v.x,ts:v.ts,cid:v.cid||v.__id,v:v.v};if(x.k==='r')rp.push(x);else if(x.k==='c'||x.k==='d')o.push(x)});LIVEC=o;REPS=rp}catch(e){}}
function allCm(){var m={};(S.cm||[]).concat(LIVEC).forEach(function(x){var k=x.u+'_'+x.g;if(!m[k]||x.ts>=m[k].ts)m[k]=x});return Object.keys(m).map(function(k){var x=Object.assign({},m[k]);x.cid=k;return x}).filter(function(x){return x.k!=='d'}).sort(function(a,b){return b.ts-a.ts})}
function hidOf(c){return (S.cmHid||[]).find(function(h){return h.c===c})}
function starsPick(v){var h='';for(var i=1;i<=5;i++)h+='<i data-cs="'+i+'">'+(i<=v?ico('star','on'):ico('star','off'))+'</i>';return h}
async function cmRender(){var g=cur;if(!$('cms'))return;await fetchCm();if(cur!==g||!$('cms'))return;
 var L=allCm().filter(function(x){return x.g===g&&!hidOf(x.cid)}),m=me(),my=m&&L.find(function(x){return x.u===uid()});if(!CST&&my)CST=my.s;
 var sm=L.length?L.reduce(function(a,x){return a+x.s},0)/L.length:0,h='<h3>'+ico('star')+' التقييمات والتعليقات</h3><div><span class="stars">'+stars(sm)+'</span> <small>'+(L.length?sm.toFixed(1)+' · '+L.length+' تعليق':'لا تعليقات بعد')+'</small></div>';
 h+=m?'<div class="f" style="margin:10px 0"><div class="stars" id="cst">'+starsPick(CST)+'</div><textarea id="cm_t" rows="3" maxlength="300" placeholder="اكتب تعليقك...">'+esc(my?my.x:'')+'</textarea><div class="act"><button class="btn w" data-cm-send>'+(my?'تعديل تعليقي':'نشر التعليق')+'</button>'+(my?'<button class="btn dg" data-cm-del>حذف</button>':'')+'</div></div>':'<p><button class="btn ol" data-user>سجّل دخولك لتكتب تعليقًا</button></p>';
 h+=L.slice(0,CMN).map(function(x){return '<div class="cm"><b>'+esc(x.n)+'</b>'+(x.v?'':VISBADGE)+' <span class="stars">'+stars(x.s)+'</span><br>'+esc(x.x)+'<br><small>'+fd(x.ts)+'</small>'+(x.u!==uid()?' <small data-cm-rep="'+esc(x.cid)+'" style="color:var(--dng);cursor:pointer">'+ico('flag')+' إبلاغ</small>':'')+'</div>'}).join('');
 if(L.length>CMN)h+='<button class="btn ol" data-cm-more>عرض المزيد</button>';$('cms').innerHTML=h}
async function sendCm(){if(!gate())return;var t=$('cm_t').value.trim(),m=me();if(!m)return;if(!CST){msg('اختر عدد النجوم');return}if(t.length<2){msg('اكتب تعليقًا');return}
 if(!topicC()){msg('التعليقات غير مفعّلة حاليًا');return}if(Date.now()-(+ls('lastcm')||0)<20000){msg('انتظر قليلًا قبل تعليق آخر');return}
 var r={k:'c',g:cur,u:uid(),n:isReservedName(m.n)?'زائر':m.n,s:CST,x:t,ts:Date.now()};if(!await postC(r)){msg('تعذّر الإرسال');return}ls('lastcm',Date.now());LIVEC.push(r);if(!mine(cur))rate(cur,CST);cmRender();msg('تم نشر تعليقك ',1)}
async function syncCm(silent){await fetchCm(true);return}
/* admin tabs */
function vipList(){var L=S.bans.filter(function(b){return b.hi});return '<div class="pn"><h3>'+ico('ban')+' عناوين IP المحظورة ('+L.length+')</h3>'+(L.map(function(b){return '<div class="it"><span>'+esc(b.lbl)+(live(b)?'':' (منتهي)')+'<br><small style="color:var(--mut)">السبب: '+esc(b.why||'-')+' · من '+new Date(b.t).toLocaleString('ar-EG')+' إلى '+(b.until?new Date(b.until).toLocaleString('ar-EG'):'دائم')+'</small></span><button class="btn ol" style="padding:5px 12px" data-unban="'+b.id+'">إلغاء الحظر</button></div>'}).join('')||'<div class="empty">لا يوجد</div>')+'</div>'}
function logBox(){return '<div class="pn"><h3>'+ico('clipboard')+' السجل الإداري</h3>'+((S.alog||[]).slice(-25).reverse().map(function(x){return '<div class="lg"><small>'+new Date(x.t).toLocaleString('ar-EG')+' · '+esc(x.by)+'</small><br>'+esc(x.x)+'</div>'}).join('')||'<div class="empty">فارغ</div>')+'</div>'}
function visTab(){var qq=(VQ||'').toLowerCase(),C=allCm();
 var L=VIS.filter(function(v){return !qq||(v.u+' '+(v.n||'')+' '+(v.hi||'')).toLowerCase().indexOf(qq)>-1}).sort(function(a,b){return VS*(b.l-a.l)});
 return '<div class="pn"><h3>'+ico('globe')+' المستخدمون والزوار ('+VIS.length+')</h3>'+(!S.pub?'<div class="msg">فعّل التسجيل من تبويب المستخدمون أولًا.</div>':'')+'<small style="color:var(--mut)">الموقع بيحسب هاش للـ IP في المتصفح وبس هو اللي بيتبعت ويتخزن، والعنوان الخام مش بيتسجل. الحظر هنا يطبَّق في المتصفح (الموقع بدون خادم)، فهو يمنع المستخدم العادي وليس حماية مطلقة.</small><div class="act" style="margin:10px 0"><input id="v_q" placeholder="بحث باسم / معرّف / IP" value="'+esc(VQ)+'" style="flex:1;padding:8px;border-radius:10px;border:1px solid var(--bd);background:var(--soft)"><button class="btn ol" style="padding:6px 12px" data-vsearch>بحث</button><button class="btn ol" style="padding:6px 12px" data-vsort>'+(VS>0?'الأحدث '+ico('down')+'':'الأقدم '+ico('up')+'')+'</button></div>'+
 (L.map(function(v){var n=C.filter(function(x){return x.u===v.u}).length,bu=visBan(v);return '<div class="lg"><b>'+esc(v.n||'زائر')+'</b> <small dir="ltr">'+esc(v.u.slice(0,8))+'</small> '+(bu?'<b style="color:var(--dng)">'+ico('ban')+' محظور</b>':'<span style="color:#16a34a">● نشط</span>')+'<br><small dir="ltr">IP: '+(v.hi?'محجوب':'غير متاح')+'</small><br><small style="color:var(--mut)">أول زيارة: '+new Date(v.f).toLocaleString('ar-EG')+' · آخر: '+new Date(v.l).toLocaleString('ar-EG')+' · الزيارات: '+v.c+' · التعليقات والتقييمات: '+n+'</small><div class="act" style="margin-top:6px;flex-wrap:wrap"><button class="btn ol" style="padding:5px 10px" data-vdet="'+v.u+'">تفاصيل</button><button class="btn ol" style="padding:5px 10px" data-vreply="'+v.u+'">'+ico('reply')+' رد</button>'+(v.hi?'<button class="btn dg" data-vip="'+v.u+'">حظر IP</button>':'')+'<button class="btn dg" data-vacc="'+v.u+'">'+(bu?'فك حظر الحساب':'حظر الحساب')+'</button></div></div>'}).join('')||'<div class="empty">لا يوجد زوار مسجّلون بعد</div>')+'</div>'+vipList()+logBox()}
function cmTab(){var qq=(CMQ||'').toLowerCase(),ap=function(g){var a=S.apps.find(function(x){return x.id===g});return a?a.name:g},rn=function(c){return REPS.filter(function(r){return r.c===c}).length};
 var L=allCm().filter(function(x){var hd=hidOf(x.cid),st=CMF.st;return (!hd||!hd.d)&&(st==='all'||(st==='hid'&&hd)||(st==='vis'&&!hd)||(st==='rep'&&rn(x.cid)))&&(!CMF.s||x.s===+CMF.s)&&(!qq||(x.x+' '+x.n+' '+ap(x.g)).toLowerCase().indexOf(qq)>-1)});
 var o=function(v,l,c){return '<option value="'+v+'"'+(c===v?' selected':'')+'>'+l+'</option>'};
 return '<div class="pn"><h3>'+ico('star')+' إدارة التعليقات ('+L.length+')</h3><div class="f"><input id="cm_q" placeholder="بحث في التعليق أو اللعبة" value="'+esc(CMQ)+'"><select id="cm_st">'+o('all','كل الحالات',CMF.st)+o('vis','ظاهر',CMF.st)+o('hid','مخفي',CMF.st)+o('rep','عليه بلاغات',CMF.st)+'</select><select id="cm_s">'+o('','كل التقييمات',CMF.s)+[5,4,3,2,1].map(function(k){return o(String(k),k+' نجوم',CMF.s)}).join('')+'</select><button class="btn ol" data-cm-flt>تطبيق</button></div>'+
 (L.map(function(x){var hd=hidOf(x.cid),r=rn(x.cid);return '<div class="lg"><b>'+esc(ap(x.g))+'</b> · '+esc(x.n)+' <small dir="ltr">'+esc(x.u.slice(0,8))+'</small> <span class="stars">'+stars(x.s)+'</span>'+(hd?' <b style="color:var(--dng)">مخفي</b>':'')+(r?' <b style="color:#f59e0b">'+ico('flag')+' '+r+'</b>':'')+'<p style="margin:6px 0">'+esc(x.x)+'</p><small style="color:var(--mut)">'+new Date(x.ts).toLocaleString('ar-EG')+(hd?' · السبب: '+esc(hd.r||'-'):'')+'</small><div class="act" style="margin-top:6px">'+(hd?'<button class="btn ol" style="padding:5px 12px" data-ad-show="'+esc(x.cid)+'">إعادة نشر</button>':'<button class="btn ol" style="padding:5px 12px" data-ad-hide="'+esc(x.cid)+'">إخفاء</button>')+'<button class="btn dg" data-ad-del="'+esc(x.cid)+'">حذف</button></div></div>'}).join('')||'<div class="empty">لا توجد تعليقات</div>')+'</div>'+logBox()}
function admExtra(d){var v;
 if(d.newapp!==undefined){F={shots:[]};renderAdmin();return true}
 if(d.aflt){AF=d.aflt;document.querySelectorAll('[data-aflt]').forEach(function(e){e.classList.toggle('on',e.getAttribute('data-aflt')===AF)});aFilter();return true}
 if(d.feat){if(!need('pub'))return true;var fap=S.apps.find(function(a){return a.id===d.feat});if(!fap)return true;commit(function(){fap.feat=!fap.feat},false,true).then(function(ok){renderAdmin();if(ok)msg(fap.feat?'التطبيق بقى مميز':'شلنا التمييز',1)});return true}
 if(d.dup){if(!need('pub'))return true;var dap=S.apps.find(function(a){return a.id===d.dup});if(!dap)return true;grabAll();var cp=JSON.parse(JSON.stringify(dap));cp.id=id();cp.name=(dap.name||'')+' (نسخة)';cp.date=Date.now();commit(function(){S.apps.unshift(cp)},true).then(function(ok){renderAdmin();if(ok)msg('اتعملت نسخة — عدّلها واحفظ',1)});return true}
 if(d.viewapp){admHide=true;renderAdmin();openApp(d.viewapp);return true}
 if(d.dresume!==undefined){var dv=null;try{dv=JSON.parse(ls('adraft')||'null')}catch(e){dv=null}if(dv){Object.keys(dv).forEach(function(k){if(typeof dv[k]==='string'&&/^(blob:|data:)/.test(dv[k]))dv[k]=''});if(!dv.shots)dv.shots=[];F=dv;renderAdmin();msg('رجّعنا المسودة — كمّل واحفظ',1)}return true}
 if(d.dclear!==undefined){try{localStorage.removeItem('adraft')}catch(e){}F=null;renderAdmin();return true}
 if(d.admhide!==undefined){admHide=true;renderAdmin();return true}
 if(d.vsearch!==undefined){VQ=$('v_q').value;renderAdmin();return true}
 if(d.vsort!==undefined){VS=-VS;renderAdmin();return true}
 if(d.guReload!==undefined){guLoad();return true}
 if(d.guBan){if(!can('gm'))return true;var gb=(GU||[]).filter(function(x){return x.uid===d.guBan})[0]||{};fbBanDoc(d.guBan,true,0,' '+String(gb.name||gb.email||'?').charAt(0)+'***').then(function(){FBANS[d.guBan]={until:0};guPaint();msg('اتحظر من التعليقات',1)},function(e){msg('تعذّر الحظر: '+((e&&(e.code||e.message))||'صلاحيات مرفوضة'))});return true}
 if(d.guUnban){if(!can('gm'))return true;fbBanDoc(d.guUnban,false).then(function(){delete FBANS[d.guUnban];guPaint();msg('اتفك الحظر',1)},function(e){msg('تعذّر فك الحظر: '+((e&&(e.code||e.message))||'صلاحيات مرفوضة'))});return true}
 if(d.guDel){if(!can('gm'))return true;var gx=(GU||[]).filter(function(x){return x.uid===d.guDel})[0]||{};askConfirm('حذف بيانات '+(gx.name||gx.email||'المستخدم')+' من الموقع؟ حساب جوجل نفسه مش بيتأثر.',function(){MSAuth.delUser(d.guDel).then(function(){GU=GU.filter(function(x){return x.uid!==d.guDel});guPaint();msg('اتحذفت بياناته',1)},function(){msg('تعذّر الحذف')})});return true}
 if(d.vdet){v=VIS.find(function(x){return x.u===d.vdet});if(!v)return true;var C=allCm().filter(function(x){return x.u===v.u});modal('<h3 style="margin-top:24px">'+esc(v.n||'زائر')+'</h3><small dir="ltr">'+esc(v.u)+'</small><p>الألعاب التي تفاعل معها وتعليقاته:</p>'+(C.map(function(x){var a=S.apps.find(function(y){return y.id===x.g});return '<div class="cm"><b>'+esc(a?a.name:x.g)+'</b> <span class="stars">'+stars(x.s)+'</span><br>'+esc(x.x)+'</div>'}).join('')||'<div class="empty">لا نشاط</div>'));return true}
 if(d.vreply){v=VIS.find(function(x){return x.u===d.vreply});replyTo(d.vreply,v&&v.n);return true}
 if(d.msgReply){var mm=MSGS.find(function(x){return x.id===d.msgReply});if(mm)replyTo(mm.u,mm.n);return true}
 if(d.vip){if(!need('ban'))return true;VIPU=VIS.find(function(x){return x.u===d.vip});if(!VIPU)return true;modal('<h3 style="margin-top:24px">'+ico('ban')+' حظر IP: <span dir="ltr">'+esc(VIPU.hi?VIPU.hi.slice(0,10)+'...':'-')+'</span></h3><div class="f"><input id="b_r" placeholder="سبب الحظر"><select id="b_d"><option value="3600000">ساعة</option><option value="86400000">يوم</option><option value="604800000">أسبوع</option><option value="2592000000">شهر</option><option value="0">دائم</option></select><button class="btn dg" data-ipban-go>تأكيد الحظر</button><small style="color:var(--mut)">قد يشترك عدة مستخدمين في نفس الـIP، فيُفضّل حظر الحساب أيضًا.</small></div>');return true}
 if(d.vacc){if(!need('ban'))return true;v=VIS.find(function(x){return x.u===d.vacc});if(!v)return true;var on=visBan(v);commit(function(){if(on)S.bans=S.bans.filter(function(b){return b.hu!==v.hu});else S.bans.push({id:id(),lbl:' '+v.u.slice(0,6),hu:v.hu,t:Date.now(),until:0,why:'حظر حساب'});alog((on?'فك حظر حساب ':'حظر حساب ')+v.u.slice(0,6))});return true}
 if(d.cmFlt!==undefined){CMQ=$('cm_q').value;CMF.st=$('cm_st').value;CMF.s=$('cm_s').value;renderAdmin();return true}
 if(d.adHide){if(!need('ban'))return true;var rs=prompt('سبب الإخفاء؟');if(rs===null)return true;commit(function(){S.cmHid=S.cmHid.filter(function(h){return h.c!==d.adHide});S.cmHid.push({c:d.adHide,r:rs,d:0,t:Date.now()});alog('إخفاء تعليق ('+(rs||'-')+')')});return true}
 if(d.adShow){if(!need('ban'))return true;commit(function(){S.cmHid=S.cmHid.filter(function(h){return h.c!==d.adShow});alog('إعادة نشر تعليق')});return true}
 if(d.adDel){if(!need('ban'))return true;askConfirm('حذف التعليق نهائيًا؟',function(){commit(function(){S.cmHid=S.cmHid.filter(function(h){return h.c!==d.adDel});S.cmHid.push({c:d.adDel,r:'حذف',d:1,t:Date.now()});alog('حذف تعليق')})});return true}
 return false}
function mainExtra(d){
 if(d.admshow!==undefined){admHide=false;renderAdmin();return true}
 if(d.cs){CST=+d.cs;if($('cst'))$('cst').innerHTML=starsPick(CST);return true}
 if(d.cmMore!==undefined){CMN+=5;cmRender();return true}
 if(d.cmSend!==undefined){sendCm();return true}
 if(d.cmDel!==undefined){var r={k:'d',g:cur,u:uid(),ts:Date.now()};postC(r);LIVEC.push(r);CST=0;cmRender();return true}
 if(d.cmRep){postC({k:'r',c:d.cmRep,u:uid(),ts:Date.now()});msg('تم إرسال البلاغ ',1);return true}
 if(d.replySend){var t=($('r_t')||{}).value;t=String(t||'').trim();if(!t)return true;var u=d.replySend,nm=(MSGS.find(function(x){return x.u===u})||{}).n||'';
 zReply(u,t).then(function(){closeM();msg('تم إرسال الرد ',1)}).catch(function(e){msg((e&&e.message)||'تعذّر إرسال الرد')});return true}
 if(d.ipbanGo!==undefined){if(!need('ban')||!VIPU)return true;var ms=+$('b_d').value,why=$('b_r').value.trim(),v=VIPU;closeM();
 commit(function(){S.bans.push({id:id(),hi:v.hi,lbl:' '+(v.hi||'').slice(0,8),why:why,t:Date.now(),until:ms?Date.now()+ms:0});alog('حظر IP '+(v.hi||'').slice(0,8)+' ('+(why||'-')+')')});return true}
 return false}

/* ---------- v3: site editor / pages / paid apps / chat / embeds ---------- */
var zEd=false,zCur={},zPF={},zChatApp='',zChatT=null;
function EDs(){S.ed=S.ed||{};S.ed.ov=S.ed.ov||[];S.ed.css=S.ed.css||'';S.ed.js=S.ed.js||'';return S.ed}
function PGs(){S.pages=S.pages||[];return S.pages}
function zFind(i){return S.apps.find(function(x){return x.id===i})}
function szOf(x){var e=x?SZ[x.id]:null;var b=e?(typeof e==='number'?e:(+e.b||0)):0;return b>0?zSize(b):''}
function zSize(b){return b>=1073741824?(b/1073741824).toFixed(2)+' جيجابايت':b>=1048576?(b/1048576).toFixed(1)+' ميجابايت':Math.max(1,Math.ceil(b/1024))+' كيلوبايت'}
[['apps','التطبيقات'],['sec','الأقسام'],['msgs','الرسائل'],['users','المستخدمون'],['vis','الزوار'],['cmt','التعليقات'],['log','السجل'],['posts','المقالات'],['tk','الشريط'],['ads','الإعلانات'],['ch','القنوات'],['th','الثيمات'],['media','الصور'],['ed','محرر الموقع'],['pg','الصفحات'],['paid','المدفوعة'],['bc','بث الرسائل'],['bot','الروبوت'],['launch','الإطلاق والإشعارات']].forEach(function(p){PERMS.push(['t_'+p[0],' تبويب '+p[1]])});
(function(){var s=document.createElement('style');s.textContent='.zbar{position:fixed;bottom:84px;left:50%;transform:translateX(-50%);z-index:99;background:#111;color:#fff;border-radius:99px;padding:8px 16px;display:flex;gap:10px;align-items:center;box-shadow:0 6px 18px #0007;font-size:.9rem}.zbar button{background:#16a34a;color:#fff;border:0;border-radius:99px;padding:6px 14px;cursor:pointer}'+
'#zpg{position:fixed;inset:0;z-index:96;background:var(--bg);overflow:auto}#zpg iframe{width:100%;height:100vh;border:0;display:block;background:#fff}#modal{z-index:98!important}.toast{z-index:99!important}.zx{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);left:10px;z-index:97;background:#000a!important;color:#fff}'+
'.zrail{background:linear-gradient(135deg,#17120a,#3a2a08);border:1px solid #f59e0b66;border-radius:18px;padding:14px;margin-bottom:18px;color:#fff3d6}.zrail h2{margin:0 0 10px;font-size:1.25rem;color:#fbbf24}.zrow{display:flex;gap:12px;overflow-x:auto;padding-bottom:6px}.zpc{flex:0 0 190px;background:#ffffff0d;border:1px solid #f59e0b55;border-radius:16px;padding:12px;text-align:center;cursor:pointer}.zpc i{display:grid;place-items:center;width:84px;height:84px;margin:0 auto 8px;border-radius:22px;background:#0006 center/cover;font-style:normal;font-size:2.2rem}.zpc b{display:block}.zpc em{display:inline-block;margin:6px 0;background:linear-gradient(90deg,#fbbf24,#d97706);color:#1a1205;border-radius:99px;padding:1px 12px;font-style:normal;font-weight:800}'+
'.zpb{border:1px solid #f59e0b;background:linear-gradient(135deg,#17120a,#3a2a08);color:#fff3d6;border-radius:14px;padding:12px;text-align:center;display:grid;gap:8px}.zpb .btn{background:linear-gradient(90deg,#fbbf24,#d97706);color:#1a1205}'+
'#zchat,#zachat{position:fixed;inset:0;z-index:97;display:flex;flex-direction:column;background:#0b141a;color:#e9edef}.zh{display:flex;align-items:center;gap:10px;background:#202c33;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 10px}.zh button{background:none;border:0;color:#e9edef;font-size:1.6rem;cursor:pointer}.zav{width:40px;height:40px;border-radius:50%;background:#f59e0b;display:grid;place-items:center}.zh small{display:block;color:#8696a0}.zm{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:6px;background:#0b141a}.zb{max-width:80%;padding:7px 10px;border-radius:10px;background:#202c33;white-space:pre-wrap;word-break:break-word;align-self:flex-start}.zb.me{background:#005c4b;align-self:flex-end}.zb.sy{align-self:center;background:#182229;color:#8696a0;font-size:.8rem}.zb small{display:block;color:#ffffff88;font-size:.7rem;margin-top:2px}.zin{display:flex;gap:8px;padding:8px 10px calc(env(safe-area-inset-bottom,0px) + 8px);background:#202c33}.zin textarea{flex:1;background:#2a3942;color:#e9edef;border:0;border-radius:20px;padding:10px 14px;resize:none;max-height:100px}.zin button{width:44px;height:44px;border-radius:50%;border:0;background:#00a884;color:#fff;font-size:1.2rem;cursor:pointer}';document.head.appendChild(s)})();
function zKey(el){var p=[];while(el&&el!==document.body){if(el.id){p.unshift('#'+el.id);break}var i=1,s=el;while((s=s.previousElementSibling))i++;p.unshift(el.tagName.toLowerCase()+':nth-child('+i+')');el=el.parentElement}if(p[0]&&p[0].charAt(0)!=='#')p.unshift('body');return p.join('>')}
var zRan=false;
function zEss(el){return ['admin','modal','toast','fab','aback','lock','ldg','dr','ov','main'].some(function(i){var e=$(i);return e&&(el===e||el.contains(e))})}
function zApply(){var E=EDs(),st=$('edcss');if(!st){st=document.createElement('style');st.id='edcss';document.head.appendChild(st)}st.textContent=E.css;
 E.ov.forEach(function(o){var el;try{el=document.querySelector(o.k)}catch(e){}if(!el||el.closest('#admin')||zEss(el))return;try{if(o.h)el.style.display='none';if(o.t!==undefined&&!el.children.length)el.textContent=o.t;if(o.i){if(el.tagName==='IMG'){el.src=im(o.i);if(o.t)el.alt=o.t}else el.style.backgroundImage='url('+im(o.i)+')'}if(o.ic){var tx=(el.textContent||'').replace(/^[\s\p{Extended_Pictographic}\uFE0F\u200D]+/u,'');el.innerHTML='<img src="'+esc(im(o.ic))+'" alt="" style="height:1.3em;width:1.3em;object-fit:cover;vertical-align:middle;border-radius:6px">'+(tx?' '+esc(tx):'')}}catch(e){console.error('ov',e)}});
 (E.mv||[]).forEach(function(m){var a,b;try{a=document.querySelector(m.k);b=document.querySelector(m.to)}catch(e){}if(!a||!b||a===b||a.contains(b)||a.closest('#admin')||zEss(a)||b.closest('#admin,#modal'))return;try{if(m.p==='in')b.appendChild(a);else if(b!==document.body&&b.parentElement)b.insertAdjacentElement(m.p==='before'?'beforebegin':'afterend',a)}catch(e){console.error('mv',e)}});
 if(!zRan&&E.js){zRan=true;loadCustom()}}
function zPaid(){var A=S.apps.filter(function(x){return x.paid});if(!A.length||secId||q||cat!=='الكل')return;var m=$('main');if(!m)return;
 var _ch=m.querySelector('.chips');(_ch||m).insertAdjacentHTML(_ch?'afterend':'afterbegin','<div class="zrail"><h2>'+ico('diamond')+' تطبيقات مميزة بمقابل</h2><div class="zrow">'+A.map(function(x){var i=x.icon||(x.shots&&x.shots[0]);return '<div class="zpc" data-app="'+x.id+'"><i '+(i?'style="background-image:url('+esc(im(i))+')"':'')+'>'+(i?'':''+ico('diamond')+'')+'</i><b>'+esc(x.name)+'</b><em>'+esc(x.price||'مدفوع')+'</em><div><small>بموافقة المطوّر</small></div></div>'}).join('')+'</div></div>')}
var _rt=route;var zSafe=/[?&]safe=1/.test(location.search);
route=function(){var all=S.apps;try{_rt();[zKickChk,zHome,zPaid,zLaunch,zApply,zBcShow].forEach(function(f){if(zSafe&&(f===zApply||f===zBcShow))return;try{f()}catch(e){console.error('hook',e)}})}finally{S.apps=all}};
var _sh=sideHTML;sideHTML=function(){var h=_sh(),P=PGs().filter(function(p){return p.menu});if(P.length)h+='<div class="sb"><h3>'+ico('file')+' صفحات</h3>'+P.map(function(p){return '<a class="ch" data-z-pg="'+p.id+'" style="--c:var(--a);cursor:pointer"><span class="cht"><b>'+esc(p.title)+'</b></span><span class="go">‹</span></a>'}).join('')+'</div>';return h};
var _ac=appCard;appCard=function(x){var h=_ac(x);return x.paid?h.replace('<div class="card">','<div class="card" style="border-color:#f59e0b;box-shadow:0 0 0 1px #f59e0b55">').replace('<span class="pill">','<span class="pill" style="background:linear-gradient(90deg,#fbbf24,#d97706);color:#1a1205">'+ico('diamond')+' '+esc(x.price||'مدفوع')+' · '):h};
var _oa=openApp;openApp=function(i){_oa(i);var x=zFind(i),d=$('dl');if(!x||!x.paid||!d)return;var g=url(ls('gr_'+i)||'');d.innerHTML='<div class="zpb"><b>'+ico('diamond')+' تطبيق مدفوع — '+esc(x.price||'')+'</b><small>التحميل بعد موافقة المطوّر</small>'+(g?'<a class="btn" href="'+esc(g)+'" target="_blank" rel="noopener">'+ico('dl')+' تحميل (تمت الموافقة)</a>':'<button class="btn" data-z-buy="'+i+'">'+ico('chat')+' تواصل مع المطوّر للشراء</button>')+'</div>'};
function zEmbed(u){u=url(u);if(!u)return '';var y=ytId(u),e=esc(u);if(y)return '<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/'+y+'" allowfullscreen loading="lazy"></iframe></div>';if(/\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(u))return '<img src="'+e+'" alt="صورة مضمّنة" style="width:100%;border-radius:12px;margin:8px 0">';if(/\.(mp4|webm|ogg)(\?|$)/i.test(u))return '<video src="'+e+'" controls style="width:100%;border-radius:12px;margin:8px 0"></video>';return '<div class="vid" style="aspect-ratio:auto;height:70vh;background:#fff"><iframe src="'+e+'" sandbox="allow-scripts allow-same-origin allow-popups allow-forms" loading="lazy"></iframe></div><a class="btn ol" href="'+e+'" target="_blank" rel="noopener">فتح الرابط '+ico('external')+'</a> <small style="color:var(--mut)">بعض المواقع تمنع عرضها داخل الصفحة</small>'}
var _op=openPost;openPost=function(i){_op(i);var b=document.querySelector('#modal .box');if(b)b.innerHTML=b.innerHTML.replace(/\[embed:\s*([^\]\s]+)\s*\]/g,function(m,u){return zEmbed(u.replace(/&amp;/g,'&'))||m})};
function zOpenPg(i){var p=PGs().find(function(x){return x.id===i});if(!p)return;var v=$('zpg');if(!v){v=document.createElement('div');v.id='zpg';document.body.appendChild(v)}v.innerHTML='<button class="x zx" data-z-pgx>'+ico('x')+'</button>';
 if((p.html||'').trim()){var f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts allow-popups allow-forms');f.srcdoc=p.html;if((p.apps||[]).length)f.style.height='55vh';v.appendChild(f)}
 var A=(p.apps||[]).map(zFind).filter(Boolean);if(A.length){var d=document.createElement('div');d.className='wrap';d.innerHTML='<div class="grid">'+A.map(appCard).join('')+'</div>';v.appendChild(d)}drawer(false)}
/* chat */
function zGrants(){chatL().forEach(function(x){if(x.w==='a'&&x.m.indexOf('✅GRANT|')===0){var p=x.m.split('|');if(url(p[2]))ls('gr_'+p[1],p[2])}})}
var _pr=pollRep;pollRep=async function(){var r=await _pr();zGrants();return r};
function zChat(i){if(blocked)return;if(!me()){userModal('سجّل دخولك أولًا للتواصل مع المطوّر');return}closeM();zChatApp=i;var v=$('zchat');if(!v){v=document.createElement('div');v.id='zchat';document.body.appendChild(v)}
 v.innerHTML='<div class="zh"><button data-z-cx>›</button><span class="zav">'+ico('diamond')+'</span><div><b>المطوّر</b><small>'+esc((zFind(i)||{}).name||'الدعم والتواصل')+'</small></div></div><div class="zm" id="zmsgs"></div><div class="zin"><textarea id="zt" rows="1" placeholder="اكتب رسالة"></textarea><button data-z-send>'+ico('chevron')+'</button></div>';
 zDraw();pollRep().then(zDraw);clearInterval(zChatT);zChatT=setInterval(function(){if(!document.hidden)pollRep().then(zDraw)},20000)}
function zDraw(){var b=$('zmsgs');if(!b)return;zGrants();var L=chatL();b.innerHTML=(L.length?'':'<div class="zb sy">ابدأ المحادثة، المطوّر هيرد عليك هنا</div>')+L.map(function(x){var g=x.w==='a'&&x.m.indexOf(''+ico('check')+'GRANT|')===0;return '<div class="zb '+(g?'sy':x.w==='u'?'me':'')+'">'+(g?''+ico('check')+' تمت الموافقة على طلبك — زر التحميل ظهر في صفحة التطبيق':(x.w==='a'?'<div class="zbadge">'+ico('crown')+' المطوّر</div><br>':'')+esc(x.m.replace(/\[#\w+\]/,'')))+'<small>'+new Date(x.ts).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})+'</small></div>'}).join('');b.scrollTop=b.scrollHeight}
async function zSend(){var t=$('zt'),m=t.value.trim();if(!m)return;var u=me(),a=zFind(zChatApp),tag=zChatApp?'[#'+zChatApp+']':'',first=!!zChatApp&&!chatL().some(function(x){return x.w==='u'&&x.m.indexOf(tag)>-1}),body=first?' طلب شراء «'+(a?a.name:'')+'» '+(a&&a.price?'('+a.price+') ':'')+tag+'\n'+m:m;t.value='';
 try{await sendSealed({t:'msg',n:u.n,c:u.p,m:body,u:uid(),k:ckGet(),ts:Date.now()});var L=chatL();L.push({id:'u'+Date.now(),w:'u',m:body,ts:Date.now()});chatSave(L);zDraw()}catch(e){msg(ae(e))}}
/* app tools (fetch info / upload with auto info / paid) */
function zAppTools(){return zPrevPanel(F||{})}
function zEdTab(){var E=EDs();return '<div class="pn"><h3>'+ico('wrench')+' محرر الموقع</h3><small style="color:var(--mut)">شغّل وضع التحرير ثم اضغط على أي نص أو صورة أو أيقونة في الموقع لتعديلها أو استبدالها أو إخفائها.</small><button class="btn" style="width:100%;margin-top:8px" data-z-edon>'+ico('pencil')+' تشغيل وضع التحرير</button></div><div class="pn"><h3>'+ico('palette')+' CSS مخصص</h3><div class="f"><textarea id="ze_css" rows="6" dir="ltr" placeholder=".banner{...}">'+esc(E.css)+'</textarea><button class="btn" data-z-csave>حفظ ونشر</button></div></div>'+
 (can('own')?'<div class="pn"><h3>'+ico('gear')+' أكواد التحديث (JavaScript)</h3><small style="color:var(--mut)">تشتغل تلقائيًا عند كل زائر. أي تعديل هنا يتحدّث في الموقع بعد النشر بدون لمس الملف.</small><div class="f"><textarea id="ze_js" rows="7" dir="ltr">'+esc(E.js)+'</textarea><button class="btn" data-z-jsave>حفظ ونشر</button></div></div>':'')+
 '<div class="pn"><small style="color:var(--mut)">لو الموقع باظ بسبب تعديل: افتح الموقع بإضافة <b dir="ltr">?safe=1</b> في آخر الرابط لإيقاف كل التعديلات مؤقتًا، ثم احذفها من هنا.</small><button class="btn dg" style="width:100%;margin-top:8px" data-z-edall>'+ico('sparkle')+' حذف كل تعديلات المحرر (نص/نقل/إخفاء/CSS/JS)</button></div><div class="pn"><h3>'+ico('updown')+' العناصر المنقولة ('+(E.mv||[]).length+')</h3>'+((E.mv||[]).map(function(m,k){return '<div class="it"><span dir="ltr" style="font-size:.75rem">'+esc(m.k.slice(-30))+' '+ico('arrowleft')+' '+m.p+'</span><button class="btn dg" data-z-mvdel="'+k+'">إلغاء</button></div>'}).join('')||'<div class="empty" style="padding:10px">لا يوجد</div>')+'</div><div class="pn"><h3>العناصر المعدّلة ('+E.ov.length+')</h3>'+(E.ov.map(function(o,k){return '<div class="it"><span dir="ltr" style="font-size:.75rem">'+esc(o.k.slice(-40))+(o.h?' · مخفي':'')+'</span><button class="btn dg" data-z-edel="'+k+'">حذف</button></div>'}).join('')||'<div class="empty" style="padding:10px">لا يوجد</div>')+'</div>'}
function zPgTab(){var p=zPF,P=PGs();return '<div class="pn"><h3>'+(p.id?'تعديل صفحة':''+ico('file')+' صفحة كاملة جديدة')+'</h3><div class="f"><input id="zp_t" placeholder="عنوان الصفحة" value="'+esc(p.title||'')+'"><textarea id="zp_h" rows="10" dir="ltr" placeholder="كود HTML + CSS + JS للصفحة (تصميمك بإيدك)">'+esc(p.html||'<!doctype html><html lang="ar" dir="rtl"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font-family:sans-serif;background:#111;color:#fff;display:grid;place-items:center;min-height:100vh}</style><h1>صفحتي</h1>')+'</textarea><small>أضف تطبيقات للصفحة (مدفوعة أو مجانية). لصفحة تطبيقات فقط امسح كود HTML:</small><div class="pick">'+S.apps.map(function(x){return '<label style="display:block"><input type="checkbox" data-zpa="'+x.id+'" style="width:auto"'+((p.apps||[]).indexOf(x.id)>-1?' checked':'')+'> '+(x.paid?''+ico('diamond')+' ':'')+esc(x.name)+'</label>'}).join('')+'</div><label><input type="checkbox" id="zp_m" style="width:auto"'+(p.menu!==false?' checked':'')+'> إظهارها في القائمة الجانبية</label><button class="btn" data-z-pg-save>نشر الصفحة</button>'+(p.id?'<button class="btn ol" data-z-pg-new>إلغاء</button>':'')+'</div></div><div class="pn"><h3>الصفحات ('+P.length+')</h3>'+(P.map(function(x){return '<div class="it"><span>'+ico('file')+' '+esc(x.title)+'</span><span><button class="btn ol" data-z-pg="'+x.id+'">'+ico('eye')+'</button> <button class="btn ol" data-z-pg-edit="'+x.id+'">'+ico('pencil')+'</button> <button class="btn dg" data-z-pg-del="'+x.id+'">'+ico('trash')+'</button></span></div>'}).join('')||'<div class="empty" style="padding:10px">لا توجد صفحات</div>')+'</div>'}
function zPaidTab(){var A=S.apps.filter(function(x){return x.paid}),R=MSGS.filter(function(x){return /\[#\w+\]/.test(x.m)});return '<div class="pn"><h3>'+ico('diamond')+' التطبيقات المدفوعة ('+A.length+')</h3>'+(A.map(function(x){return '<div class="it"><span>'+esc(x.name)+' <small style="color:var(--mut)">'+esc(x.price||'')+(x.sp?' · '+ico('lock')+'':' · '+ico('warn')+' بدون رابط')+'</small></span><button class="btn ol" data-edit="'+x.id+'">'+ico('pencil')+'</button></div>'}).join('')||'<div class="empty" style="padding:10px">فعّل خيار «مدفوع» من تبويب التطبيقات</div>')+'</div><div class="pn"><h3>'+ico('cart')+' طلبات الشراء ('+R.length+')</h3>'+(R.map(function(x){var a=zFind((x.m.match(/\[#(\w+)\]/)||[])[1]);return '<div class="lg"><b>'+esc(x.n)+'</b> <span dir="ltr" style="color:var(--mut)">'+esc(x.c)+'</span> · '+esc(a?a.name:'')+'<p style="white-space:pre-wrap">'+esc(x.m.replace(/\[#\w+\]/,''))+'</p><div class="act"><button class="btn" data-z-ok="'+x.id+'">'+ico('check')+' موافقة وإرسال رابط التحميل</button><button class="btn ol" data-z-ach="'+x.u+'">'+ico('chat')+' فتح الشات</button></div></div>'}).join('')||'<div class="empty" style="padding:10px">لا توجد طلبات</div>')+'</div>'}
var _ra=renderAdmin;renderAdmin=function(){_ra();var b=$('admin');if(!isAdm||admHide||!b||b.classList.contains('hidden'))return;var h=tab==='wheel'?zWheelTab():tab==='ed'?zEdTab():tab==='pg'?zPgTab():tab==='paid'?zPaidTab():tab==='msgs'?zConvTab():tab==='adm'?zSecTab():tab==='bc'?zBcTab():tab==='launch'?zLaunchTab():tab==='bot'?zBotTab():tab==='apps'?zAppTools():tab==='posts'?'<div class="pn"><button class="btn ol" data-z-posts>'+ico('pencil')+' إضافة 12 مقالًا في البرمجة</button><br><small style="color:var(--mut)">'+ico('link')+' لعرض فيديو أو صفحة أو أي رابط داخل المقال اكتب في النص: [embed:الرابط]</small></div>':'';var tb=b.querySelector('.tabs');if(h&&tb)tb.insertAdjacentHTML('afterend',h)};
function zWheelTab(){setTimeout(function(){var s=document.getElementById('wheel-admin-slot');if(s&&window.WheelAdmin)WheelAdmin.render(s);},150);return '<div id="wheel-admin-slot"></div>';}

var _rb=renderAdmin;renderAdmin=function(){var ad=$('admin'),sy=ad?ad.scrollTop:0,wy=window.scrollY,t0=document.querySelector('#admin .tabs'),sl=t0?t0.scrollLeft:0;_rb();var back=function(){var a2=$('admin');if(a2&&sy)a2.scrollTop=sy;if(wy)window.scrollTo(0,wy);var t2=document.querySelector('#admin .tabs');if(t2){t2.scrollLeft=sl;var on=t2.querySelector('.chip.on');if(on)on.scrollIntoView({block:'nearest',inline:'nearest'})}};back();requestAnimationFrame(back)};
function zBar(on){var b=$('zedbar');if(!on){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='zedbar';b.className='zbar';b.innerHTML=''+ico('pencil')+' وضع التحرير: اضغط أي عنصر <button data-z-eoff>'+ico('check')+' إنهاء</button>';document.body.appendChild(b)}}
var zMv=null,zTg=null;
window.addEventListener('click',function(e){if(!zEd)return;var t=e.target;if(t.closest('#admin,#modal,#zedbar,.toast'))return;e.preventDefault();e.stopPropagation();
 if(zMv){var to=zKey(t);if(to===zMv){msg('اختر مكانًا آخر');return}zTg=to;modal('<h3 style="margin-top:24px">'+ico('updown')+' مكان النقل</h3><div class="f"><button class="btn" data-z-mvgo="before">قبل هذا العنصر</button><button class="btn" data-z-mvgo="after">بعد هذا العنصر</button><button class="btn ol" data-z-mvgo="in">داخل هذا العنصر</button><button class="btn dg" data-z-mvx>إلغاء</button></div>');return}
 if(zEss(t)){msg('هذا عنصر أساسي في الموقع، اضغط على عنصر أصغر داخله');return}
 var leaf=!t.children.length&&(t.textContent||'').trim()!=='',img=t.tagName==='IMG'||/url\(/.test(getComputedStyle(t).backgroundImage),k=zKey(t),o=EDs().ov.find(function(x){return x.k===k})||{},c=t.closest('.card,.sc,.tl,.mini,.zpc'),ai='',si='',pi='',dd=function(n,a){var e=n&&n.querySelector('['+a+']');return e?e.getAttribute(a):''};
 if(c){if(c.classList.contains('sc'))si=dd(c,'data-sec');else{ai=c.getAttribute('data-app')||dd(c,'data-app');pi=ai?'':dd(c,'data-post')}}
 zCur={k:k,ic:o.ic,ai:ai,si:si,pi:pi};
 modal('<h3 style="margin-top:24px">'+ico('pencil')+' تعديل العنصر</h3><div class="f">'+(leaf?'<textarea id="ze_t" rows="3">'+esc(o.t!==undefined?o.t:t.textContent)+'</textarea><button class="btn ol" data-z-eic>'+ico('camera')+' استبدال الإيموجي/الأيقونة بصورة من الجهاز'+(o.ic?' '+ico('check')+'':'')+'</button>':'')+(img?'<input id="ze_i" dir="ltr" placeholder="رابط صورة جديدة" value="'+esc(o.i||'')+'"><button class="btn ol" data-z-eup>'+ico('camera')+' رفع صورة</button>':'')+'<label><input type="checkbox" id="ze_h" style="width:auto"'+(o.h?' checked':'')+'> إخفاء العنصر</label><button class="btn" data-z-esave>حفظ ونشر</button><button class="btn ol" data-z-emv>'+ico('updown')+' نقل لمكان آخر</button><button class="btn dg" data-z-ereset>إرجاع الأصل</button>'+(ai||si||pi?'<button class="btn dg" data-z-delit>'+ico('trash')+' حذف '+(si?'القسم':ai?'التطبيق':'المقال')+' نهائيًا من الموقع</button>':'')+'</div>')},true);
var zAU='',zAT=null;
function ACH(){try{return JSON.parse(ls('ach')||'{}')}catch(e){return {}}}
function zConvs(){var m={};MSGS.forEach(function(x){if(!x.u)return;var c=m[x.u]=m[x.u]||{u:x.u,n:x.n,c:x.c,t:0,un:0,l:''};if(x.time>=c.t){c.t=x.time;c.l=x.m;c.n=x.n;c.c=x.c}if(!x.read)c.un++});return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.t-a.t})}
function zConvTab(){var C=zConvs();return '<div class="pn"><h3>'+ico('chat')+' المحادثات ('+C.length+')</h3>'+(C.map(function(c){return '<div class="it"><span><b>'+esc(c.n)+'</b>'+(c.un?' '+ico('sparkle')+' '+c.un:'')+'<br><small style="color:var(--mut)">'+esc(String(c.l).replace(/\[#\w+\]/,'').slice(0,50))+'</small></span><button class="btn" data-z-ach="'+c.u+'">فتح الشات</button></div>'}).join('')||'<div class="empty" style="padding:10px">لا توجد محادثات</div>')+'</div>'}
function zAChat(u){if(!need('msg'))return;zAU=u;var C=zConvs().find(function(x){return x.u===u})||{n:'مستخدم',c:''},v=$('zachat');if(!v){v=document.createElement('div');v.id='zachat';document.body.appendChild(v)}
 v.innerHTML='<div class="zh"><button data-z-acx>›</button><span class="zav">'+ico('user')+'</span><div><b>'+esc(C.n)+'</b><small dir="ltr">'+esc(C.c||'')+'</small></div></div><div class="zm" id="zamsgs"></div><div class="zin"><textarea id="zat" rows="1" placeholder="اكتب ردك"></textarea><button data-z-asend>'+ico('chevron')+'</button></div>';
 zADraw();clearInterval(zAT);pollLog().then(zADraw);zAT=setInterval(function(){if(!document.hidden)pollLog().then(zADraw)},20000)}
function zADraw(){var b=$('zamsgs');if(!b)return;var u=zAU,ch=0;MSGS.forEach(function(x){if(x.u===u&&!x.read){x.read=true;ch=1}});if(ch)persist();
 var L=MSGS.filter(function(x){return x.u===u}).map(function(x){return {w:'u',m:String(x.m),ts:x.time,id:x.id}}).concat((ACH()[u]||[]).map(function(x){return {w:'a',m:x.m,ts:x.ts}})).sort(function(a,b){return a.ts-b.ts});
 b.innerHTML=L.map(function(x){var buy=x.w==='u'&&/\[#\w+\]/.test(x.m);return '<div class="zb '+(x.w==='a'?'me':'')+'">'+esc(x.m.replace(/\[#\w+\]/,''))+(buy?'<br><button class="btn" style="padding:4px 12px;margin-top:6px" data-z-ok="'+x.id+'">'+ico('check')+' موافقة وإرسال رابط التحميل</button>':'')+'<small>'+new Date(x.ts).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})+'</small></div>'}).join('')||'<div class="zb sy">لا رسائل</div>';b.scrollTop=b.scrollHeight}
async function zASend(){var t=$('zat'),m=t.value.trim();if(!m||!S.logTopic)return;t.value='';try{await zReply(zAU,m);var A=ACH();(A[zAU]=A[zAU]||[]).push({m:m,ts:Date.now()});ls('ach',JSON.stringify(A));zADraw()}catch(e){msg('تعذّر إرسال الرد')}}
function zNotify(x){if(zAU&&$('zachat')){zADraw();return}var b=$('zmb');if(b)b.remove();b=document.createElement('div');b.id='zmb';b.className='zbar';b.style.bottom='80px';b.innerHTML=''+ico('chat')+' رسالة جديدة من '+esc(x.n)+' <button data-z-ach="'+x.u+'">فتح الشات</button>';document.body.appendChild(b);setTimeout(function(){if(b.parentNode)b.remove()},15000)}
var _pl=pollLog;pollLog=async function(){var n=MSGS.length;await _pl();if(isAdm&&MSGS.length>n&&MSGS[0]&&MSGS[0].u&&Date.now()-MSGS[0].time<600000)zNotify(MSGS[0])};
/* v5 */
var _sr=setRole;setRole=function(r){_sr(r);try{var a=r!=='owner'&&S.admins.find(function(x){return x.id===r.id});sessionStorage.setItem('admk',a?(a.kv||0):0)}catch(e){}};
function zKickChk(){if(!role||role==='owner'||!S.ver)return;var a=adm(),k=null;try{k=sessionStorage.getItem('admk')}catch(e){}if(a&&k===null){try{sessionStorage.setItem('admk',a.kv||0)}catch(e){}return}if(!a||(a.kv||0)!==+k){role=null;isAdm=false;try{sessionStorage.removeItem('adm');sessionStorage.removeItem('admk');sessionStorage.removeItem('sess')}catch(e){}try{zKeyDrop()}catch(e){}route();renderAdmin();msg('تم إخراجك من لوحة التحكم')}}
setInterval(function(){if(role&&role!=='owner'){fj((RAW||'')+'data.json?t='+Date.now()).then(function(d){if(d&&d.admins){S.admins=d.admins;zKickChk()}})}},60000);
function zHome(){if(S.cfg.bigHome||secId||q||cat!=='الكل')return;var se=document.querySelector('[data-appssec]');if(!se)return;var g=se.nextElementSibling;while(g&&!g.classList.contains('grid')&&!g.classList.contains('empty'))g=g.nextElementSibling;
 var h=S.cfg.cats.filter(function(k){return S.apps.some(function(a){return a.cat===k})}).map(function(k){return secHTML({id:'zc',title:k,kind:'cat',cat:k}).replace('data-sec="zc"','data-cat="'+esc(k)+'"')}).join('');se.insertAdjacentHTML('beforebegin',h);se.remove()}
function zTile(o){var i=o.icon||(o.shots&&o.shots[0]);return '<div class="tl"><span class="tli" '+(i?'style="background-image:url('+esc(im(i))+')"':'')+'>'+(i?'':''+ico('apps')+'')+'</span><b>'+esc(o.name||'اسم التطبيق')+'</b><small>'+esc(o.desc||'وصف التطبيق')+'</small></div>'}
function zPrevPanel(f){return '<div class="pn"><h3>'+ico('eye')+' معاينة قبل النشر</h3><small style="color:var(--mut)">هكذا سيظهر التطبيق داخل قسم تصنيفه في الصفحة الرئيسية.</small><div class="row" id="zprev" style="justify-content:flex-start;margin-top:8px">'+zTile(f)+'</div><label style="display:block;margin-top:10px"><input type="checkbox" id="zhs" data-z-hs style="width:auto"'+(S.cfg.bigHome?'':' checked')+'> عرض التطبيقات في الصفحة الرئيسية كأقسام فقط (بدون الكروت الكبيرة)</label></div>'}
function zPrevUp(){var p=$('zprev');if(!p)return;var f=F||{};p.innerHTML=zTile({name:($('f_name')||{}).value,desc:($('f_desc')||{}).value,icon:f.icon,shots:f.shots})}
document.addEventListener('input',function(e){var k=e.target.id;if(k&&k.indexOf('f_')===0)zPrevUp()});
function zSecTab(){if(!can('own'))return '';return '<div class="pn"><h3>'+ico('key')+' كلمة سر لوحة التحكم (المدير الرئيسي)</h3><div class="f"><input id="zo_c" type="password" dir="ltr" placeholder="كلمة السر الحالية"><input id="zo_n" type="password" dir="ltr" placeholder="كلمة السر الجديدة (14 حرف على الأقل)"><input id="zo_n2" type="password" dir="ltr" placeholder="تأكيد كلمة السر الجديدة"><button class="btn" data-z-opw>تغيير كلمة السر</button><input id="zo_name" placeholder="الاسم المعروض للمدير الرئيسي في اللوحة" value="'+esc(S.cfg.ownerName||'')+'"><button class="btn ol" data-z-oname>حفظ الاسم</button></div></div><div class="pn"><h3>'+ico('lock')+' كلمات سر المدراء وإخراجهم</h3>'+(S.admins.map(function(a){return '<div class="f" style="border-top:1px solid var(--bd);padding-top:10px;margin-top:10px"><b>'+esc(a.name)+'</b> '+zBadge(a)+'<input id="zap_'+a.id+'" type="password" dir="ltr" placeholder="كلمة سر جديدة (14 حرف على الأقل)"><div class="act"><button class="btn" data-z-apw="'+a.id+'">'+ico('key')+' تغيير كلمة السر</button><button class="btn ol" data-z-agold="'+a.id+'">'+(a.gold?'إلغاء الترقية':''+ico('star')+' ترقية (شارة ذهبية)')+'</button><button class="btn dg" data-z-akick="'+a.id+'">'+ico('door')+' تسجيل خروجه من الأجهزة</button><button class="btn dg" data-del="m:'+a.id+'">'+ico('trash')+' حذف المدير</button><small style="color:var(--mut);display:block;margin-top:6px">«تسجيل خروجه» يطلّعه من الأجهزة بس ويفضل في القائمة. «حذف المدير» يشيله من الموقع نهائيًا.</small></div></div>'}).join('')||'<div class="empty" style="padding:10px">لا يوجد مدراء</div>')+'</div>'}
function zIcoD(d){return 'https://www.google.com/s2/favicons?domain='+d+'&sz=128'}
/* v6 */
var ZP=[
["ما هي لغة البرمجة وكيف تختار أولى لغاتك؟","لغة البرمجة هي وسيلة نكتب بها تعليمات يفهمها الحاسوب. لا توجد لغة «أفضل» للجميع؛ الاختيار يعتمد على هدفك. إن أردت بناء مواقع فابدأ بـ HTML وCSS وJavaScript، وإن أردت التعلّم السهل وتحليل البيانات فPython خيار ممتاز، وللتطبيقات الأندرويد Kotlin أو Java، وللألعاب C# مع Unity. نصيحتي: اختر لغة واحدة والتزم بها ثلاثة أشهر قبل أن تقفز لغيرها، فالمفاهيم الأساسية تنتقل معك من لغة لأخرى."],
["المتغيرات وأنواع البيانات: أول خطوة في أي لغة","المتغير هو صندوق صغير نخزّن فيه قيمة باسم نختاره، مثل age = 20. أشهر الأنواع: الأرقام، والنصوص، والقيم المنطقية (صح/خطأ)، والقوائم. فهم النوع مهم لأن الحاسوب يتعامل مع الرقم 5 غير النص «5». اختر أسماء واضحة للمتغيرات، فالكود يُقرأ أكثر مما يُكتب، واسم مثل userName أفضل بكثير من x."],
["الشروط والحلقات: كيف يفكّر البرنامج","الشرط (if) يجعل البرنامج يختار بين طريقين حسب حالة معيّنة، مثل: إذا كان المستخدم مسجّلًا اعرض له حسابه وإلا اطلب منه الدخول. أما الحلقة (for/while) فتكرّر عملًا عدة مرات دون كتابته من جديد، مثل عرض كل التطبيقات في قائمة. هذان المفهومان مع المتغيرات يكفيان لبناء كثير من البرامج الصغيرة."],
["الدوال: اكتب الكود مرة واحدة واستخدمه كثيرًا","الدالة (Function) كتلة كود لها اسم، تأخذ مدخلات وتعيد نتيجة. بدل أن تنسخ الكود نفسه في عشرة أماكن، تكتبه مرة وتستدعيه باسمه. هذا يقلّل الأخطاء ويسهّل التعديل: غيّر الدالة مرة واحدة فيتحدّث كل مكان يستخدمها. القاعدة الذهبية: الدالة الجيدة تؤدي مهمة واحدة واضحة."],
["أول صفحة ويب: HTML وCSS ببساطة","HTML يحدّد هيكل الصفحة: العناوين والفقرات والصور والروابط. وCSS يحدّد الشكل: الألوان والخطوط والمسافات والتخطيط. ابدأ بملف index.html فيه عنوان وفقرة وصورة، ثم أضف ملف style.css لتلوينها. جرّب تغيير قيمة واحدة وشاهد النتيجة في المتصفح مباشرة؛ هذه أسرع طريقة للفهم."],
["JavaScript: اجعل صفحتك تتفاعل","JavaScript هي لغة المتصفح التي تضيف الحياة للصفحات: أزرار تستجيب للضغط، وقوائم تتغيّر، ونماذج تُفحص قبل الإرسال. الفكرة الأساسية هي «الأحداث»: تختار عنصرًا، وتقول له عند الضغط نفّذ هذه الدالة. تعلّمها بعد أن تتقن HTML وCSS، وابنِ مشاريع صغيرة مثل عدّاد أو قائمة مهام."],
["Python للمبتدئين: لماذا هي مناسبة للبداية","Python لغة مقروءة قريبة من الإنجليزية، فتركّز على التفكير لا على القواعد المعقدة. تُستخدم في الأتمتة وتحليل البيانات والذكاء الاصطناعي ومواقع الويب. ابدأ بسكربتات صغيرة تحلّ مشكلة حقيقية في يومك، مثل إعادة تسمية مئات الملفات دفعة واحدة، فالمشاريع المفيدة تُبقيك متحمسًا."],
["Git: لماذا يحتاجه كل مبرمج","Git نظام يحفظ تاريخ مشروعك. كل «commit» لقطة يمكنك الرجوع إليها إن أفسدت شيئًا. ومع GitHub تحتفظ بنسخة على الإنترنت وتعمل مع غيرك دون أن تدوسوا على عمل بعضكم. تعلّم الأوامر الأساسية: init وadd وcommit وpush وpull، وستوفّر على نفسك كثيرًا من الضياع."],
["أساسيات الأمان: كلمات السر وحماية البيانات","لا تخزّن كلمات السر كنص صريح أبدًا؛ تُخزَّن كبصمة مشفّرة (Hash) مع قيمة عشوائية (Salt). لا تضع مفاتيح الـ API أو الرموز السرية داخل كود يراه الجميع. وتحقّق دائمًا من مدخلات المستخدم قبل استخدامها، فمعظم الاختراقات تبدأ من مدخل لم يُفحص."],
["كيف تتعلم البرمجة بسرعة دون ملل","اجعل التعلّم عمليًا: بعد كل درس ابنِ شيئًا صغيرًا. خصّص ساعة يوميًا بدل ست ساعات يوم الجمعة. اقرأ أخطاءك بهدوء فالرسالة غالبًا تخبرك بالحل. وابحث عن المشكلة قبل أن تسأل، ثم اسأل بوضوح. بعد شهرين من الانتظام ستندهش مما تستطيع بناءه."],
["الواجهة الأمامية والخلفية: ما الفرق؟","الواجهة الأمامية (Front-end) هي ما يراه المستخدم ويتفاعل معه: الأزرار والألوان والنماذج. الواجهة الخلفية (Back-end) هي ما يعمل خلف الكواليس: الخادم وقاعدة البيانات والمنطق وتسجيل الدخول. المطوّر الذي يتقن الاثنين يُسمّى Full-stack. ابدأ بما يعجبك، ثم وسّع معرفتك تدريجيًا."],
["تصحيح الأخطاء: المهارة التي تصنع المحترف","الخطأ ليس فشلًا بل معلومة. اقرأ رسالة الخطأ من أولها، وحدّد السطر المذكور، ثم اطبع قيم المتغيرات (console.log أو print) لتعرف أين انحرف البرنامج عن توقعك. قسّم المشكلة وجرّب كل جزء وحده. وأحيانًا تكفي استراحة خمس دقائق لتجد الحل الذي كان أمامك."]
];
var ZPA=`جي تي إيه سان أندرياس|com.rockstargames.gtasa|rockstargames.com
جي تي إيه 3|com.rockstargames.gta3|rockstargames.com
جي تي إيه فايس سيتي|com.rockstargames.gtavc|rockstargames.com
بولي|com.rockstargames.bully|rockstargames.com
ماكس باين|com.rockstar.maxpayne|rockstargames.com
ليمبو|com.playdead.limbo.full|playdead.com
إنسايد|com.playdead.inside|playdead.com
ديد سيلز|com.playdigious.deadcells.mobile|playdigious.com
فايف نايتس آت فريدي|com.scottgames.fnaf|scottgames.com
فايف نايتس آت فريدي 2|com.scottgames.fnaf2|scottgames.com
ذا روم|com.fireproofstudios.theroom|fireproofstudios.com
دونت ستارف بوكيت|com.kleientertainment.doNotStarvePocket|klei.com
باور أمب (النسخة الكاملة)|com.maxmpz.audioplayer.unlock|powerampapp.com
تاسكر|net.dinglisch.android.taskerm|tasker.joaoapps.com
نوفا لانشر برايم|com.teslacoilsw.launcher.prime|novalauncher.com
سوليد إكسبلورر|pl.solidexplorer2|neatbytes.com
كيه دبليو جي تي برو|org.kustom.widget.pro|kustom.rocks
إف إل ستوديو موبايل|com.imageline.FLM|image-line.com
مونيومنت فالي 2|com.ustwo.monumentvalley2|monumentvalleygame.com
ماشينيريوم|air.com.amanitadesign.Machinarium|amanita-design.net`;
var zBL=[' جاهز. اكتب «مساعدة» لقائمة الأوامر.'];
function zSeenAdd(i){var a=[];try{a=JSON.parse(ls('bcs')||'[]')}catch(e){}a.push(i);ls('bcs',JSON.stringify(a.slice(-60)))}
function zBcSend(to,text){return commit(function(){S.bc=S.bc||[];var b={id:id(),to:to,text:text,ts:Date.now()};S.bc.unshift(b);S.bc=S.bc.slice(0,30);})}
function zBcShow(){if(!S.ver)return;var B=S.bc||[],seen=[];try{seen=JSON.parse(ls('bcs')||'[]')}catch(e){}var n=B.filter(function(b){return seen.indexOf(b.id)<0&&(b.to==='users'||(b.to==='admins'&&isAdm&&role))});if(!n.length)return;n.forEach(function(b){seen.push(b.id);if(b.to==='users'){var L=chatL();L.push({id:'b'+b.id,w:'a',m:b.text,ts:b.ts});chatSave(L)}});ls('bcs',JSON.stringify(seen.slice(-60)));modal('<h3 style="margin-top:24px">'+ico('mega')+' رسالة من الإدارة</h3><p style="white-space:pre-wrap">'+esc(n.map(function(x){return x.text}).join('\n\n'))+'</p>')}
function zBcTab(){var B=S.bc||[];return '<div class="pn"><h3>'+ico('mega')+' بث رسالة</h3><div class="f"><textarea id="zb_t" rows="4" placeholder="نص الرسالة"></textarea><button class="btn" data-z-bc="admins">'+ico('send')+' إرسال لجميع المدراء</button><button class="btn" data-z-bc="users">'+ico('mega')+' إرسال لجميع المستخدمين</button><small style="color:var(--mut)">«لجميع المستخدمين» تظهر لكل زائر أول ما يفتح الموقع (وفي شات الإدارة)، و«لجميع المدراء» تظهر للمدراء بس. الرسالة بتظهر لك انت كمان بعد تحديث الصفحة عشان تتأكد إنها وصلت — أو اضغط «معاينة» تحت.</small></div></div><div class="pn"><h3>الرسائل المرسلة ('+B.length+')</h3>'+(B.map(function(b){return '<div class="it"><span>'+(b.to==='admins'?ico('shield')+' للمدراء':ico('users')+' للمستخدمين')+' · <small style="color:var(--mut)">'+fd(b.ts)+'</small><br>'+esc(b.text.slice(0,60))+'</span><span class="act" style="display:flex;gap:6px"><button class="btn ol" data-z-bcprev="'+b.id+'">معاينة</button><button class="btn dg" data-z-bcdel="'+b.id+'">حذف</button></span></div>'}).join('')||'<div class="empty" style="padding:10px">لا يوجد</div>')+'</div>'}
function zBotTab(){return '<div class="pn"><h3>'+ico('robot')+' روبوت الأوامر</h3><small style="color:var(--mut)">اكتب أمرًا وينفّذه كأنك أنت. هو روبوت أوامر بصيغ محددة وليس ذكاءً اصطناعيًا حرًّا.</small><div class="f"><div id="zbl" style="max-height:260px;overflow:auto;border:1px solid var(--bd);border-radius:10px;padding:8px;white-space:pre-wrap">'+esc(zBL.join('\n'))+'</div><textarea id="zbi" rows="2" placeholder="مثال: انشر تطبيق واتساب | https://example.com | تطبيقات"></textarea><button class="btn" data-z-bot>▶ تنفيذ</button></div></div>'}
async function zBot(t){var m,hs='',ok;
 if(/^مساعدة/.test(t))return 'الأوامر:\n• انشر تطبيق الاسم | الرابط | التصنيف | وصف\n• احذف تطبيق الاسم\n• اضف مقال العنوان | النص\n• احذف مقال العنوان\n• ارسل للمدراء النص\n• ارسل للمستخدمين النص\n• غير اسم الموقع الاسم\n• غير الثيم الاسم\n• عدد التطبيقات';
 if(m=t.match(/^انشر تطبيق\s+([\s\S]+)/)){var p=m[1].split('|').map(function(x){return x.trim()}),u=url(p[1]||'');if(!p[0]||!u)return 'الصيغة: انشر تطبيق الاسم | الرابط | التصنيف | وصف';try{hs=new URL(u).hostname}catch(e){}ok=await commit(function(){S.apps.unshift({id:id(),name:p[0],cat:p[2]||S.cfg.cats[0]||'تطبيقات',ver:'',size:'',url:u,desc:p[3]||'',shots:[],icon:hs?zIcoD(hs):'',date:Date.now()})});return ok?' تم نشر «'+p[0]+'»':'تعذّر النشر'}
 if(m=t.match(/^احذف تطبيق\s+(.+)/)){var nm=m[1].trim(),c=S.apps.filter(function(a){return a.name===nm}).length;if(!c)return 'ما لقيت تطبيقًا بهذا الاسم بالظبط';ok=await commit(function(){S.apps=S.apps.filter(function(a){return a.name!==nm})});return ok?' تم حذف '+c:'تعذّر الحذف'}
 if(m=t.match(/^اضف مقال\s+([\s\S]+)/)){var q2=m[1].split('|').map(function(x){return x.trim()});if(!q2[0]||!q2[1])return 'الصيغة: اضف مقال العنوان | النص';ok=await commit(function(){S.posts.unshift({id:id(),title:q2[0],cat:S.cfg.cats[0]||'شرح',body:q2[1],img:'',date:Date.now()})});return ok?' تم نشر المقال':'تعذّر النشر'}
 if(m=t.match(/^احذف مقال\s+(.+)/)){var pt=m[1].trim(),c2=S.posts.filter(function(a){return a.title===pt}).length;if(!c2)return 'ما لقيت مقالًا بهذا العنوان';ok=await commit(function(){S.posts=S.posts.filter(function(a){return a.title!==pt})});return ok?' تم الحذف':'تعذّر الحذف'}
 if(m=t.match(/^ارسل للمدراء\s+([\s\S]+)/)){ok=await zBcSend('admins',m[1].trim());return ok?' أُرسلت لجميع المدراء':'تعذّر الإرسال'}
 if(m=t.match(/^ارسل للمستخدمين\s+([\s\S]+)/)){ok=await zBcSend('users',m[1].trim());return ok?' أُرسلت لجميع المستخدمين':'تعذّر الإرسال'}
 if(m=t.match(/^غير اسم الموقع\s+(.+)/)){var nn=m[1].trim();ok=await commit(function(){S.cfg.name=nn});return ok?' تم تغيير الاسم':'تعذّر التغيير'}
 if(m=t.match(/^غير الثيم\s+(.+)/)){var th=THEMES.find(function(x){return x.id===m[1].trim()||x.n.indexOf(m[1].trim())>-1});if(!th)return 'الثيمات: '+THEMES.map(function(x){return x.id+' ('+x.n+')'}).join('، ');ok=await commit(function(){S.cfg.theme=th.id});return ok?' تم تغيير الثيم إلى '+th.n:'تعذّر التغيير'}
 if(/^عدد التطبيقات/.test(t))return 'عدد التطبيقات: '+S.apps.length+' · المقالات: '+S.posts.length;
 return 'ما فهمت الأمر. اكتب «مساعدة».'}
function zSW(o,w){return function(){try{return w.apply(this,arguments)}catch(e){console.error('wrap',e);return o.apply(this,arguments)}}}
sideHTML=zSW(_sh,sideHTML);appCard=zSW(_ac,appCard);openApp=zSW(_oa,openApp);openPost=zSW(_op,openPost);pollRep=zSW(_pr,pollRep);pollLog=zSW(_pl,pollLog);renderAdmin=zSW(_ra,renderAdmin);
/* v7: installable app (PWA) */
var zInst=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();zInst=e});
window.addEventListener('appinstalled',function(){zInst=null});
try{if('serviceWorker' in navigator&&location.protocol!=='file:'){var _hadCtrl=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(function(rg){try{rg.update()}catch(e){};setInterval(function(){try{rg.update()}catch(e){}},120000)}).catch(function(){});navigator.serviceWorker.addEventListener('controllerchange',function(){if(!_hadCtrl)return;try{if(sessionStorage.getItem('swReloaded'))return;sessionStorage.setItem('swReloaded','1');location.reload()}catch(e){}});}}catch(e){}
var _sh2=sideHTML;sideHTML=function(){var h=_sh2(),sa=false;try{sa=matchMedia('(display-mode: standalone)').matches}catch(e){}return sa?h:h+'<div class="sb"><a class="ch" data-z-inst style="--c:var(--a);cursor:pointer"><span class="cht"><b>'+ico('phone')+' ثبّت التطبيق على موبايلك</b></span><span class="go">‹</span></a></div>'};
/* v8: themes, launch countdown, push via ntfy */
(function(){var st=document.createElement('style');st.textContent=`@keyframes zshine{0%{background-position:0 50%}100%{background-position:250% 50%}}@keyframes zin{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}@keyframes zglow{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 22px 2px var(--a)}}@keyframes zbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes zbg{0%{background-position:0 0}100%{background-position:300% 300%}}
:root[data-th^="z"] body{background:radial-gradient(900px 500px at 15% -10%,color-mix(in srgb,var(--a) 22%,transparent),transparent),radial-gradient(800px 500px at 100% 110%,color-mix(in srgb,var(--a) 18%,transparent),var(--bg));background-attachment:fixed}
:root[data-th^="z"] .card,:root[data-th^="z"] .tl,:root[data-th^="z"] .sc,:root[data-th^="z"] .pn{animation:zin .6s both}
:root[data-th^="z"] .card,:root[data-th^="z"] .tl{transition:transform .25s,box-shadow .25s}
:root[data-th^="z"] .card:hover,:root[data-th^="z"] .tl:hover{transform:translateY(-4px);box-shadow:0 10px 28px color-mix(in srgb,var(--a) 35%,transparent)}
:root[data-th^="z"] .btn:not(.ol):not(.dg){background:var(--g);background-size:250% 100%;animation:zshine 4s linear infinite}
:root[data-th^="z"] .tli{animation:zbob 3.5s ease-in-out infinite}
:root[data-th^="z"] #fab{animation:zglow 2.4s infinite}
:root[data-th="zgold"] .btn:not(.ol):not(.dg){color:#1a1205}
:root[data-th="zgold"] h2{background:linear-gradient(90deg,#fde68a,#f59e0b,#fde68a);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:zshine 5s linear infinite}
.zbadge{display:inline-flex;align-items:center;gap:4px;padding:1px 10px;border-radius:99px;font-size:.78rem;font-weight:800;color:#2a1a02;background:linear-gradient(110deg,#b45309,#fbbf24,#fff3b0,#fbbf24,#b45309);background-size:250% 100%;animation:zshine 2.6s linear infinite;box-shadow:0 0 12px #f59e0b88}
.zbadge.pl{background:linear-gradient(110deg,#475569,#94a3b8,#cbd5e1);animation:none;box-shadow:none}
.zlv{position:relative;overflow:hidden;border-radius:20px;margin-bottom:18px;border:1px solid #f59e0b88;background:linear-gradient(160deg,#0d0a04,#241a06);color:#fff3d6;box-shadow:0 10px 40px #f59e0b33}
.zlv::before{content:"";position:absolute;inset:0;border-radius:20px;padding:2px;background:linear-gradient(120deg,#f59e0b,transparent,#fde68a,transparent,#f59e0b);background-size:300% 300%;animation:zbg 8s linear infinite;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}
.zli{height:190px;background:center/cover}.zlb{padding:16px;text-align:center}.zlb h2{margin:10px 0;color:#fbbf24}
.zlive{display:inline-block;background:#dc2626;color:#fff;border-radius:99px;padding:2px 14px;font-weight:800;animation:zglow 1.6s infinite}.zlv.done .zlive{background:#16a34a}
.zcd{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;direction:ltr;margin:10px 0}.zcd div{background:#ffffff10;border:1px solid #f59e0b55;border-radius:14px;padding:10px 4px}.zcd b{display:block;font-size:1.8rem;color:#fde68a;font-variant-numeric:tabular-nums}.zcd i{font-style:normal;font-size:.75rem;opacity:.8}`;document.head.appendChild(st)})();
THEMES.push({id:"zgold",n:"ذهبي فاخر متحرك ",g:"linear-gradient(90deg,#b45309,#fbbf24,#fff1a8)",a:"#f5b50a",bn:"linear-gradient(135deg,#3b2a08,#b45309,#fbbf24)",top:"#0a0803",d:"--bg:#0a0803;--card:#16110a;--tx:#fdf3d0;--mut:#c9b27a;--bd:#3a2c10;--soft:#1f170a"},
 {id:"zneon",n:"نيون سايبر ",g:"linear-gradient(90deg,#00e5ff,#ff2bd6)",a:"#00e5ff",bn:"linear-gradient(135deg,#1a0b3a,#00e5ff)",top:"#05030f",d:"--bg:#07040f;--card:#0f0a22;--tx:#eafcff;--mut:#8fb3d9;--bd:#2a1a55;--soft:#150d33"},
 {id:"zmid",n:"منتصف الليل ",g:"linear-gradient(90deg,#6366f1,#8b5cf6)",a:"#818cf8",bn:"linear-gradient(135deg,#1e1b4b,#6366f1)",top:"#05061a",d:"--bg:#070818;--card:#0e1030;--tx:#e8eaff;--mut:#9aa3c7;--bd:#232658;--soft:#14173d"},
 {id:"zmat",n:"ماتريكس أخضر ",g:"linear-gradient(90deg,#22c55e,#a3e635)",a:"#22c55e",bn:"linear-gradient(135deg,#052e16,#22c55e)",top:"#020a05",d:"--bg:#030a05;--card:#08140b;--tx:#d9ffe4;--mut:#7fb892;--bd:#14391f;--soft:#0b1d11"},
 {id:"zsnow",n:"ثلجي فاتح ",g:"linear-gradient(90deg,#38bdf8,#818cf8)",a:"#0ea5e9",bn:"linear-gradient(135deg,#0ea5e9,#818cf8)",top:"#0f172a",d:"--bg:#f4f8ff;--card:#fff;--tx:#0f172a;--mut:#64748b;--bd:#dbe6f5;--soft:#eaf1fb"});
$('thst').textContent=THEMES.map(function(t){return ':root[data-th="'+t.id+'"]{--g:'+t.g+';--a:'+t.a+';--bn:'+t.bn+';--top:'+t.top+';'+(t.d||'')+'}'}).join('\n');
function zBadge(a){return a&&a.gold?'<span class="zbadge">'+ico('crown')+' مدير مميز</span>':'<span class="zbadge pl">'+ico('shield')+' مدير</span>'}
function zPush(text,at){var t=S.cfg.newsTopic;if(!t)return;var h={Click:location.origin+location.pathname,Tags:'bell'};if(at)h.Delay=String(Math.floor(at/1000));ntfySend(t,text,h)}
function zAdmPush(text){var t=S.cfg.admTopic;if(!t)return;ntfySend(t,text,{Click:location.origin+location.pathname,Tags:'speech_balloon'})}
var _cm=commit;commit=async function(m,c){var b={};S.apps.forEach(function(a){b[a.id]=1});var ok=await _cm(m,c);if(ok){try{var n=S.apps.filter(function(a){return !b[a.id]&&(!a.rel||a.rel<=Date.now())});if(n.length&&n.length<=3)n.forEach(function(a){zPush(''+ico('sparkle')+' تطبيق جديد: '+a.name+(a.paid?' '+ico('diamond')+'':''))})}catch(e){}}return ok};
var _ss=sendSealed;sendSealed=async function(o){var r=await _ss(o);try{if(o&&o.t==='msg')zAdmPush(' رسالة جديدة من '+(o.n||'مستخدم'))}catch(e){}return r};
function zLaunch(){var L=S.launch;if(!L||!L.at||secId||q)return;var m=$('main');if(!m)return;var live=L.at>Date.now();if(!live&&Date.now()-L.at>6*3600000)return;var a=(S.apps||[]).find(function(x){return x.id===L.appId});
 m.insertAdjacentHTML('afterbegin','<div class="zlv'+(live?'':' done')+'" id="zlc" data-live="'+(live?1:0)+'">'+(L.img?'<div class="zli" style="background-image:url('+esc(im(L.img))+')"></div>':'')+'<div class="zlb"><span class="zlive">'+(live?'● بث مباشر':''+ico('party')+' نزل الآن')+'</span><h2>'+esc(L.title||'تطبيق جديد قريبًا')+'</h2>'+(live?'<div class="zcd"><div><b id="zd">00</b><i>يوم</i></div><div><b id="zh">00</b><i>ساعة</i></div><div><b id="zm">00</b><i>دقيقة</i></div><div><b id="zs">00</b><i>ثانية</i></div></div>':(a?'<button class="btn" data-app="'+a.id+'">فتح التطبيق '+ico('dl')+'</button>':''))+(L.msg?'<p>'+esc(L.msg)+'</p>':'')+'</div></div>');zTick()}
function zTick(){var c=$('zlc'),L=S.launch;if(!c||!L)return;var d=L.at-Date.now();if(d<=0){if(c.dataset.live==='1'){route();if(typeof renderAdmin==='function'&&isAdm)renderAdmin()}return}var p=function(n){return String(n).padStart(2,'0')},s=Math.floor(d/1000);var e;if(e=$('zd'))e.textContent=p(Math.floor(s/86400));if(e=$('zh'))e.textContent=p(Math.floor(s%86400/3600));if(e=$('zm'))e.textContent=p(Math.floor(s%3600/60));if(e=$('zs'))e.textContent=p(s%60)}
setInterval(function(){try{zTick()}catch(e){}},1000);
var zLImg='';
function zLaunchTab(){var L=S.launch||{},c=S.cfg,lt=function(t){return '<div class="f"><input readonly dir="ltr" value="'+esc(t)+'"><a class="btn ol" href="ntfy://ntfy.sh/'+esc(t)+'">فتح في تطبيق ntfy</a><a class="btn ol" href="https://ntfy.sh/'+esc(t)+'" target="_blank" rel="noopener">فتح في المتصفح</a></div>'};
 var nt=c.newsTopic?'<div class="pn"><h3>'+ico('bell')+' إشعارات المستخدمين (حتى لو التطبيق مقفول)</h3><small style="color:var(--mut)">يشتركون في هذا الموضوع من تطبيق ntfy المجاني (من القائمة الجانبية في الموقع يظهر لهم الشرح)، ويوصلهم إشعار عند نشر أي تطبيق وعند نزول التطبيق المجدول.</small>'+lt(c.newsTopic)+'<h3 style="margin-top:12px">'+ico('shield')+' إشعارات المدراء</h3><small style="color:var(--mut)">اشترك فيه أنت وباقي المدراء في ntfy ليوصلكم إشعار عند وصول رسالة جديدة. لا تشاركه مع المستخدمين.</small>'+lt(c.admTopic||'')+'</div>':'<div class="pn"><h3>'+ico('bell')+' الإشعارات</h3><small style="color:var(--mut)">فعّلها لإرسال إشعارات للمستخدمين وللمدراء حتى والتطبيق مقفول (عبر تطبيق ntfy المجاني).</small><button class="btn" style="width:100%;margin-top:8px" data-z-ntopic>'+ico('bell')+' تفعيل الإشعارات</button></div>';
 var ds=L.at?new Date(L.at-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16):'';
 return nt+'<div class="pn"><h3>'+ico('rocket')+' إطلاق مجدول بعدّاد</h3><div class="f"><input id="zl_t" placeholder="عنوان البث (مثال: نزول لعبة جديدة)" value="'+esc(L.title||'')+'"><textarea id="zl_m" rows="2" placeholder="نص قصير يظهر للجميع">'+esc(L.msg||'')+'</textarea><input id="zl_img" dir="ltr" placeholder="رابط صورة البث" value="'+esc(L.img||zLImg)+'"><button class="btn ol" data-z-limg>'+ico('camera')+' رفع صورة من الجهاز</button><label>وقت نزول التطبيق<input id="zl_at" type="datetime-local" value="'+ds+'"></label><select id="zl_app">'+S.apps.map(function(a){return '<option value="'+a.id+'"'+(a.id===L.appId?' selected':'')+'>'+esc(a.name)+'</option>'}).join('')+'</select><button class="btn" data-z-lsave>'+ico('rocket')+' بدء البث والعدّاد</button>'+(L.at?'<button class="btn dg" data-z-lcancel>'+ico('ban')+' إلغاء الإطلاق</button>':'')+'<small style="color:var(--mut)">التطبيق المختار يختفي من الموقع إلى أن ينتهي العدّاد ثم ينزل تلقائيًا. إشعار «نزل الآن» يُجدول مسبقًا ويصل حتى بدون فتح أي جهاز (بحد أقصى 3 أيام من وقت الجدولة).</small></div></div>'}
var _sh3=sideHTML;sideHTML=function(){return _sh3()+'<div class="sb"><a class="ch" data-z-notif style="--c:var(--a);cursor:pointer"><span class="cht"><b>'+ico('bell')+' إشعارات حتى والتطبيق مقفول</b></span><span class="go">‹</span></a></div>'};
var _me=mainExtra;mainExtra=function(d){var k;
 if(d.zEdon!==undefined){if(!need('pub'))return true;zEd=true;admHide=true;renderAdmin();zBar(1);return true}
 if(d.zEoff!==undefined){zEd=false;zBar(0);admHide=false;renderAdmin();return true}
 if(d.zEup!==undefined){pick('image/*',0,function(o){var e=$('ze_i');if(e)e.value=o[0]});return true}
 if(d.zEsave!==undefined){if(!need('pub'))return true;k=zCur.k;var tx=$('ze_t'),ii=$('ze_i'),v={k:k};if(tx)v.t=tx.value;if(zCur.ic)v.ic=zCur.ic;if(ii&&ii.value.trim())v.i=ii.value.trim();if($('ze_h').checked)v.h=1;closeM();commit(function(){var E=EDs();E.ov=E.ov.filter(function(x){return x.k!==k});E.ov.push(v)});return true}
 if(d.zEreset!==undefined){k=zCur.k;closeM();commit(function(){var E=EDs();E.ov=E.ov.filter(function(x){return x.k!==k})}).then(function(){route()});return true}
 if(d.zEdel!==undefined){if(need('pub'))commit(function(){EDs().ov.splice(+d.zEdel,1)}).then(function(){route();renderAdmin()});return true}
 if(d.zCsave!==undefined){if(!need('pub'))return true;var c=$('ze_css').value;commit(function(){EDs().css=c});return true}
 if(d.zJsave!==undefined){if(!need('own'))return true;var j=$('ze_js').value;commit(function(){EDs().js=j});msg('الكود يتفعّل عند الزوار بعد النشر وتحديث الصفحة',1);return true}
 if(d.zEic!==undefined){pick('image/*',0,function(o){zCur.ic=o[0];msg('تم رفع الصورة — اضغط حفظ ونشر',1)});return true}
 if(d.zEmv!==undefined){zMv=zCur.k;closeM();msg('اضغط على المكان الجديد في الموقع',1);return true}
 if(d.zMvx!==undefined){zMv=null;closeM();return true}
 if(d.zMvgo){var mk=zMv,mt=zTg,mp=d.zMvgo;zMv=null;closeM();commit(function(){var E=EDs();E.mv=E.mv||[];E.mv.push({k:mk,to:mt,p:mp})}).then(function(){route()});return true}
 if(d.zMvdel!==undefined){if(need('pub'))commit(function(){EDs().mv.splice(+d.zMvdel,1)}).then(function(){route();renderAdmin()});return true}
 if(d.zDelit!==undefined){var cz=zCur;if(!need('pub'))return true;askConfirm('حذف نهائي من الموقع؟',function(){commit(function(){if(cz.si)S.sections=S.sections.filter(function(x){return x.id!==cz.si});else if(cz.ai)S.apps=S.apps.filter(function(x){return x.id!==cz.ai});else if(cz.pi)S.posts=S.posts.filter(function(x){return x.id!==cz.pi})})});return true}
 if(d.zAch){zAChat(d.zAch);var mb=$('zmb');if(mb)mb.remove();return true}
 if(d.zAcx!==undefined){clearInterval(zAT);zAU='';var av=$('zachat');if(av)av.remove();return true}
 if(d.zAsend!==undefined){zASend();return true}
 if(d.zHs!==undefined){if(!need('pub'))return true;var on=$('zhs').checked;commit(function(){S.cfg.bigHome=!on}).then(function(){route()});return true}
 if(d.zOname!==undefined){if(!need('own'))return true;commit(function(){S.cfg.ownerName=$('zo_name').value.trim()}).then(function(){renderAdmin();msg('تم حفظ الاسم ',1)});return true}
 if(d.zOpw!==undefined){msg('تغيير كلمة السر بقى من السيرفر — مش من اللوحة',1);return true}  if(d.zApw){msg('كلمة سر المديرين بتتغير من السيرفر — مش من اللوحة',1);return true}  if(d.zAkick){if(!need('own'))return true;var kid=d.zAkick;commit(function(){var a=S.admins.find(function(x){return x.id===kid});if(a)a.kv=(a.kv||0)+1;alog('إخراج مدير من اللوحة')}).then(function(ok){if(ok)msg('تم إخراج المدير ',1)});return true}
 if(d.contact!==undefined){zChat('');return true}
 if(d.zBc){if(!need('msg'))return true;var bt=$('zb_t').value.trim();if(!bt){msg('اكتب نص الرسالة');return true}zBcSend(d.zBc,bt).then(function(ok){if(ok){renderAdmin();msg('تم الإرسال ',1)}});return true}
 if(d.zBcprev){var pb=(S.bc||[]).filter(function(b){return b.id===d.zBcprev})[0];if(pb)modal('<h3 style="margin-top:24px">'+ico('mega')+' معاينة الرسالة</h3><p style="white-space:pre-wrap">'+esc(pb.text)+'</p><small style="color:var(--mut)">'+(pb.to==='admins'?'هذه الرسالة تظهر للمدراء فقط':'هذه الرسالة تظهر لكل زائر يفتح الموقع')+'</small>');return true}
 if(d.zBcdel){if(need('msg'))commit(function(){S.bc=(S.bc||[]).filter(function(b){return b.id!==d.zBcdel})}).then(function(){renderAdmin()});return true}
 if(d.zBot!==undefined){var bi=$('zbi'),bx=bi.value.trim();if(!bx||!need('pub'))return true;bi.value='';zBL.push(' '+bx);zBot(bx).then(function(r){zBL.push(' '+r);var l=$('zbl');if(l){l.textContent=zBL.join('\n');l.scrollTop=l.scrollHeight}});return true}
 if(d.zPosts!==undefined){if(!need('pub'))return true;var pn=0;commit(function(){var t=Date.now(),c0=S.cfg.cats[0]||'شرح',hv={},A=[];S.posts.forEach(function(p){hv[p.title]=1});ZP.forEach(function(a,k){if(hv[a[0]])return;A.push({id:id(),title:a[0],cat:c0,body:a[1],img:'',date:t-k*86400000})});pn=A.length;S.posts=A.concat(S.posts)}).then(function(ok){if(ok){renderAdmin();msg('تمت إضافة '+pn+' مقالًا ',1)}});return true}
 if(d.zEdall!==undefined){if(!need('pub'))return true;askConfirm('حذف كل تعديلات المحرر؟',function(){commit(function(){S.ed={ov:[],mv:[],css:'',js:''}}).then(function(){route();renderAdmin()})});return true}
 if(d.zInst!==undefined){drawer(false);if(zInst){var ip=zInst;zInst=null;ip.prompt()}else modal('<h3 style="margin-top:24px">'+ico('phone')+' تثبيت التطبيق</h3><p>من قائمة المتصفح (⋮) اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». وعلى الآيفون: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».</p>');return true}
 if(d.zNotif!==undefined){drawer(false);
  var _ios=window.__msPush&&__msPush.isIOS&&__msPush.isIOS(),_sa=window.__msPush&&__msPush.standalone&&__msPush.standalone();
  var _txt='<p>إشعارات المتجر بقت Web Push حقيقي: بتوصل على التليفون والكمبيوتر حتى لو الموقع مقفول، من غير أي تطبيق تاني.</p>'
   +(_ios&&!_sa?'<p style="color:var(--wrn,#f59e0b)">على الآيفون والآيباد: لازم تضيف المتجر للشاشة الرئيسية الأول (زر المشاركة ← «إضافة إلى الشاشة الرئيسية») وتفتحه من الأيقونة، وبعدها الإشعارات تشتغل.</p>':'')
   +'<p><button class="btn" data-msu-bell>'+ico('bell')+' فعّل الإشعارات</button></p>'
   +'<small>لو الإشعارات مقفولة من إعدادات المتصفح، افتح إعدادات الموقع وخليها «سماح». التحديثات هتفضل ظاهرة جوه الموقع في كل الأحوال.</small>';
  modal('<h3 style="margin-top:24px">'+ico('bell')+' إشعارات حتى والتطبيق مقفول</h3>'+_txt);return true}
 if(d.zNtopic!==undefined){if(!need('pub'))return true;commit(function(){S.cfg.newsTopic=S.cfg.newsTopic||'bm-n-'+rnd()+rnd();S.cfg.admTopic=S.cfg.admTopic||'bm-a-'+rnd()+rnd()}).then(function(ok){if(ok){renderAdmin();msg('تم تفعيل الإشعارات ',1)}});return true}
 if(d.zLimg!==undefined){pick('image/*',0,function(o){zLImg=o[0];var e=$('zl_img');if(e)e.value=o[0]});return true}
 if(d.zLsave!==undefined){if(!need('pub'))return true;var tt=$('zl_t').value.trim(),at=new Date($('zl_at').value).getTime(),ai=$('zl_app').value;if(!tt||!at||at<=Date.now()||!ai){msg('اكتب العنوان واختر تطبيقًا ووقتًا قادمًا');return true}var Ln={title:tt,msg:$('zl_m').value.trim(),img:$('zl_img').value.trim(),at:at,appId:ai};
 commit(function(){S.launch=Ln;S.apps.forEach(function(a){if(a.rel&&a.id!==ai)delete a.rel});var a=S.apps.find(function(x){return x.id===ai});if(a)a.rel=at}).then(function(ok){if(ok){zPush(' بدأ العدّاد: '+tt);if(at-Date.now()<=259200000)zPush(' نزل الآن: '+tt,at);renderAdmin();route();msg('تم بدء البث ',1)}});return true}
 if(d.zLcancel!==undefined){if(!need('pub'))return true;commit(function(){S.launch=null;S.apps.forEach(function(a){delete a.rel})}).then(function(ok){if(ok){renderAdmin();route();msg('تم إلغاء الإطلاق (الإشعار المجدول مسبقًا قد يصل)',1)}});return true}
 if(d.zAgold){if(!need('own'))return true;var gid=d.zAgold;commit(function(){var a=S.admins.find(function(x){return x.id===gid});if(a)a.gold=!a.gold}).then(function(ok){if(ok)renderAdmin()});return true}
 if(d.zPg){zOpenPg(d.zPg);return true}
 if(d.zPgx!==undefined){var pv=$('zpg');if(pv)pv.remove();return true}
 if(d.zPgNew!==undefined){zPF={};renderAdmin();return true}
 if(d.zPgEdit){zPF=JSON.parse(JSON.stringify(PGs().find(function(x){return x.id===d.zPgEdit})||{}));renderAdmin();return true}
 if(d.zPgDel){var pid=d.zPgDel;if(need('pub'))askConfirm('حذف هذه الصفحة؟',function(){commit(function(){S.pages=PGs().filter(function(x){return x.id!==pid})})});return true}
 if(d.zPgSave!==undefined){if(!need('pub'))return true;var t=$('zp_t').value.trim(),h=$('zp_h').value;var pa=[];document.querySelectorAll('[data-zpa]').forEach(function(e){if(e.checked)pa.push(e.dataset.zpa)});if(!t||(!h.trim()&&!pa.length)){msg('اكتب عنوان الصفحة وكودًا أو اختر تطبيقات');return true}var n={id:zPF.id||id(),title:t,html:h,apps:pa,menu:$('zp_m').checked};zPF={};commit(function(){var P=PGs(),i=P.findIndex(function(x){return x.id===n.id});if(i>-1)P[i]=n;else P.push(n)});return true}
 if(d.zBuy){zChat(d.zBuy);return true}
 if(d.zCx!==undefined){clearInterval(zChatT);var cv=$('zchat');if(cv)cv.remove();return true}
 if(d.zSend!==undefined){zSend();return true}
 if(d.zOk){var mq=MSGS.find(function(x){return x.id===d.zOk});if(!mq)return true;var ai=(mq.m.match(/\[#(\w+)\]/)||[])[1],ap=zFind(ai);if(!ap||!ap.sp){msg('رابط التحميل الخاص غير محفوظ لهذا التطبيق');return true}if(!PRIVK){msg('محتاج مفتاح الاستلام على هذا الجهاز');return true}
 openSeal(ap.sp).then(function(o){if(!o||!url(o.u)){msg('تعذّر فك تشفير الرابط');return}return zReply(mq.u,'✅GRANT|'+ai+'|'+o.u).then(function(){msg('تمت الموافقة وأُرسل رابط التحميل للمشتري ',1)})}).catch(function(){msg('تعذّر الإرسال')});return true}
 try{return _me(d)}catch(e){console.error('extra',e);msg('خطأ: '+(e&&e.message));return true}};

/* ---------- events ---------- */
document.addEventListener('click',function(e){
 if(e.target===$('modal')){closeM();return}
 var t=e.target;while(t&&t!==document.body&&!(t.dataset&&Object.keys(t.dataset).length))t=t.parentNode;
 if(!t||t===document.body||t===document)return;var d=t.dataset;
 if(mainExtra(d))return;
 if(d.yes!==undefined){var cf=cfn;cfn=null;closeM();if(cf)cf();return}
 if(d.no!==undefined){cfn=null;closeM();return}
 if(d.openAdm!==undefined){closeM();route();renderAdmin();pollLog();$('admin').scrollIntoView();return}
 if(d.openAll!==undefined){closeM();route();renderAdmin();if(!can('mnt')){msg('ليس لديك صلاحية فتح الموقع، دخلت كمدير فقط');return}commit(function(){S.maint.on=false});return}
 if(d.user!==undefined){userModal();return}
 if(d.ulogin!==undefined){doLogin();return}
 if(d.ulogout!==undefined){try{localStorage.removeItem('me')}catch(x){}closeM();route();msg('تم تسجيل الخروج',1);return}
 if(d.contact!==undefined){contactModal();return}
 if(d.csend!==undefined){sendContact();return}
 if(d.sec){secId=d.sec;route();window.scrollTo(0,0);return}
 if(d.back!==undefined){secId='';route();return}
 if(d.showall!==undefined){cat='الكل';q='';secId='';$('q').value='';route();return}
 if(d.dlgo){dlEvent(d.dlgo);return}
 if(t.closest('#admin')||d.edit||d.pedit||d.del){if(!t.closest('#admin')){drawer(false);closeM()}adminClick(t);return}
 if(d.dc!==undefined){drawer(false);return}
 if(d.menu!==undefined){drawer(true);return}
 if(d.close!==undefined){closeM();return}
 if(d.theme!==undefined){var dk=document.documentElement.dataset.theme==='dark';document.documentElement.dataset.theme=dk?'light':'dark';closeM();return}
 if(d.fs){var s=parseInt(getComputedStyle(document.documentElement).getPropertyValue('--fs'))||16;document.documentElement.style.setProperty('--fs',Math.min(22,Math.max(13,s+(+d.fs)))+'px');return}
 if(d.gear!==undefined){settingsModal();return}
 if(d.cat){cat=d.cat;secId='';drawer(false);route();return}
 if(d.app){drawer(false);openApp(d.app);return}
 if(d.post){openPost(d.post);return}
 if(d.dl){if(gate())startDl(d.dl);return}
 if(d.pre!==undefined){preReg(d.pre);return}
 if(d.sort){sort=d.sort;route();return}
 if(d.shot){var sp=String(d.shot).split('|');lightbox(sp[0],+sp[1]||0);return}
 if(d.lbc!==undefined){lbClose();return}
 if(d.lbp!==undefined){lightbox(LBI,LBK-1);return}
 if(d.lbn!==undefined){lightbox(LBI,LBK+1);return}
 if(d.rate){rate(cur,+d.rate);return}
 if(d.fav){var f=(ls('fav')||'').split(',').filter(Boolean),i=f.indexOf(d.fav);if(i>-1)f.splice(i,1);else f.push(d.fav);ls('fav',f.join(','));route();if(cur)openApp(cur);return}
 if(d.share!==undefined){var _su=cur?appURL(cur):siteBase();if(navigator.share)navigator.share({title:d.share,url:_su}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(_su);return}
});
document.addEventListener('change',function(e){if(e.target.id==='so'){sort=e.target.value;route()}if(e.target.id==='sec_k'){grabSec();renderAdmin()}});
function doorNorm(s){return String(s||'').replace(/[\u200b-\u200d\ufeff\u064b-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/[ىي]/g,'ي').replace(/\s+/g,' ').trim().toLowerCase()}
function authRole(){try{if(!_sess)return;var M=window.MSAuth;if(!M||!M.refreshAdmin)return;M.refreshAdmin().then(function(j){if(j&&j.t){role='owner';isAdm=true;if($('admin'))renderAdmin()}}).catch(function(){})}catch(e){}}
var _arT=setInterval(function(){try{if(window.MSAuth&&MSAuth.ready&&MSAuth.ready()){clearInterval(_arT);authRole()}}catch(e){clearInterval(_arT)}},800);setTimeout(function(){try{clearInterval(_arT)}catch(e){}},20000);
function doorIsAdmin(){try{var M=window.MSAuth;if(!M||!M.signedIn||!M.signedIn())return false;if(M.isAdmin&&M.isAdmin())return true;var u=M.user&&M.user();var em=u&&u.email?String(u.email).toLowerCase():'';var L=(M.adminEmails||[]).map(function(x){return String(x).toLowerCase()});return !!em&&L.indexOf(em)>-1}catch(e){return false}}
function doorTry(el){var v=doorNorm(el.value||''),d=doorNorm(DOOR),bare=d.replace(/^ال/,'');var hit=!!(v&&(v===d||v===bare||v==='ال'+bare));if(hit&&doorIsAdmin()){el.value='';q='';try{route()}catch(e){}role='owner';isAdm=true;try{route()}catch(e){}if(!ADM_TOK&&window.MSAuth&&MSAuth.refreshAdmin){try{MSAuth.refreshAdmin()}catch(e){}}closeM();renderAdmin();try{pollLog()}catch(e){}var a=$('admin');if(a)a.scrollIntoView();return true}q=v;route();return false}
document.addEventListener('input',function(e){var t=e.target;if(t&&t.id==='q')doorTry(t)},true);
document.addEventListener('keydown',function(e){var t=e.target;if(t&&t.id==='q'&&(e.key==='Enter'||e.keyCode===13)){e.preventDefault();doorTry(t)}},true);
function settingsModal(){modal('<h3 style="margin-top:24px">'+ico('gear')+' الإعدادات</h3><div class="act"><button class="btn ol" data-theme>'+ico('moon')+' تبديل الوضع الداكن / الفاتح</button></div><p>حجم الخط:</p><div class="act"><button class="btn ol" data-fs="-1">أ-</button><button class="btn ol" data-fs="1">أ+</button></div>')}
var _gearBtn=$('gear');if(_gearBtn)_gearBtn.onclick=settingsModal;

/* ---------- data loading ---------- */
function custPreview(code){var L=String(code||'').split('\n').slice(0,20).join('\n');return window.confirm('كود custom.js بيتحمّل على كل صفحات الموقع. أول 20 سطر:\n\n'+L+'\n\nتنشر الكود ده؟')}
function loadCustom(){try{var id='cj-'+(S.ver||0);if(document.getElementById(id))return;var old=document.getElementById('cj');if(old&&old.parentNode)old.parentNode.removeChild(old);var sc=document.createElement('script');sc.id=id;sc.src='custom.js?v='+(S.ver||Date.now());sc.async=false;document.head.appendChild(sc)}catch(e){}}
async function loadData(){
 var d=null;
 try{if(role)d=await remoteData()}catch(e){}
 if(!d&&RAW)d=await fj(RAW+'data.json?t='+Date.now());
 if(!d)d=await fj('data.json');
 try{var _sz=await fj((RAW||'')+'sizes.json?t='+Date.now());if(_sz&&_sz.sizes)SZ=_sz.sizes}catch(e){}
 try{var _pf=await fj((RAW||'')+'pkg-flips.json?t='+Date.now());if(_pf&&typeof _pf==='object')PKGF=_pf}catch(e){}
 var l=null;try{l=JSON.parse(ls('bk')||'null')}catch(e){}
 if(l&&(!d||!d.ver))d=l;
 if(d&&d.apps){S=ensure(d);baseVer=S.ver||0;BASE=_cl(S);try{scrubBrowser()}catch(e){}try{loadCustom()}catch(e){}
 if(role&&role!=='owner'&&!adm()){role=null;isAdm=false;try{sessionStorage.removeItem('adm');sessionStorage.removeItem('sess')}catch(e){}try{zKeyDrop()}catch(e){}}}
 try{IPV=await getIp()}catch(e){}try{await checkBan()}catch(e){}
 route();loadRT();preLoad();if(!blocked){visPing();pollRep();if(chatL().some(function(x){return x.nw}))$('fab').classList.add('nw')}if(isAdm&&!F&&!$('admin').contains(document.activeElement))renderAdmin();if(isAdm)pollLog();try{openHashApp()}catch(e){}
 hideLdg()}
window.addEventListener('unhandledrejection',function(){msg('حدث خطأ غير متوقع، حاول مرة أخرى')});
/* ---------- إضافات المتجر: شوفته قريبًا + تطبيقات مشابهة + شارة جديد + اقتراح عشوائي + حالة بحث فاضية ---------- */
(function(){
 var RK='rv_'+NS;
 function rvGet(){try{var a=JSON.parse(ls(RK)||'[]');return a&&a.length?a:[]}catch(e){return []}}
 function rvSet(a){try{ls(RK,JSON.stringify(a))}catch(e){}}
 function rvAdd(i){var a=rvGet().filter(function(x){return x!==i});a.unshift(i);rvSet(a.slice(0,8))}
 function rvApps(){var m={};S.apps.forEach(function(a){m[a.id]=a});return rvGet().map(function(i){return m[i]}).filter(Boolean)}
 var css=document.createElement('style');
 css.textContent='.nw{display:inline-block;background:linear-gradient(135deg,#16a34a,#22c55e);color:#fff;font-size:.7rem;font-weight:700;border-radius:99px;padding:1px 9px;vertical-align:middle;margin-inline-start:6px}'+
 '.rvsec{margin:4px 0 16px}.rvh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px}.rvh h2{margin:0;font-size:1.3rem}'+
 '.rvx{border:1px solid var(--bd);background:var(--soft);color:var(--mut);border-radius:99px;padding:3px 12px;font-size:.8rem;cursor:pointer}'+
 '.rvrel{margin:16px 0 4px;border-top:1px solid var(--bd);padding-top:12px}.rvrel h3{margin:0 0 10px;font-size:1.05rem}'+
 '.rve{text-align:center;color:var(--mut);padding:6px 0 10px}.rve .btn{margin-top:10px}';
 document.head.appendChild(css);
 function relPaint(i){
 var x=null;S.apps.forEach(function(a){if(a.id===i)x=a});
 var box=document.querySelector('#modal .box');if(!x||!box||box.querySelector('.rvrel'))return;
 if(box.textContent.indexOf('تطبيقات مشابهة')>-1)return;
 var same=[],other=[];
 S.apps.forEach(function(a){if(a.id===i)return;(a.cat===x.cat?same:other).push(a)});
 other.sort(function(a,b){return (b.date||0)-(a.date||0)});
 var rel=same.concat(other).slice(0,6);if(rel.length<2)return;
 var h='<div class="rvrel"><h3>'+ico('eye')+' تطبيقات مشابهة</h3><div class="row">'+rel.map(tile).join('')+'</div></div>';
 var cms=box.querySelector('#cms');
 if(cms)cms.insertAdjacentHTML('beforebegin',h);else box.insertAdjacentHTML('beforeend',h);
 }
 function rvPaint(){
 var m=$('main');if(!m)return;
 var chips=m.querySelector('.chips');
 if(chips&&!chips.querySelector('[data-rvrand]'))chips.insertAdjacentHTML('beforeend','<span class="chip" data-rvrand>'+ico('dice')+' تطبيق عشوائي</span>');
 var old=document.getElementById('rvsec');if(old)old.remove();
 if(q||secId||cat!=='الكل')return;
 var A=rvApps();if(A.length<2)return;
 var h='<div class="rvsec" id="rvsec"><div class="rvh"><h2>'+ico('clock')+' شوفته قريبًا</h2><button class="rvx" data-rvclear>مسح</button></div><div class="row">'+A.map(tile).join('')+'</div></div>';
 if(chips)chips.insertAdjacentHTML('beforebegin',h);else m.insertAdjacentHTML('afterbegin',h);
 }
 var _rtx=route;route=function(){_rtx();try{rvPaint()}catch(e){console.error('rv',e)}};
 var _oax=openApp;openApp=function(i){try{rvAdd(i)}catch(e){}_oax(i);try{relPaint(i)}catch(e){console.error('rel',e)}};
 var _acx=appCard;appCard=function(x){var h=_acx(x);if(x&&x.date&&Date.now()-x.date<12096e5){var t='<h3>'+esc(x.name)+'</h3>';if(h.indexOf(t)>-1)h=h.replace(t,'<h3>'+esc(x.name)+' <span class="nw">جديد</span></h3>')}return h};
 var _tix=tile;tile=function(x){var h=_tix(x);if(x&&x.date&&Date.now()-x.date<12096e5){var t='<b>'+esc(x.name)+'</b>';if(h.indexOf(t)>-1)h=h.replace(t,'<b>'+esc(x.name)+' <span class="nw">جديد</span></b>')}return h};
 var _grx=grid;grid=function(list){if(!list||!list.length)return '<div class="empty"><div style="font-size:2rem">'+ico('search')+'</div><div>مفيش نتائج مطابقة'+(q?' لـ «'+esc(q)+'»':'')+'.</div><div class="rve"><button class="btn ol" data-showall>عرض كل التطبيقات</button></div></div>';return _grx(list)};
 document.addEventListener('click',function(e){
 var t=e.target;if(!t||!t.closest)return;
 var c=t.closest('[data-rvclear]');if(c){e.preventDefault();e.stopPropagation();rvSet([]);var s=document.getElementById('rvsec');if(s)s.remove();msg('تم مسح «شوفته قريبًا»',1);return}
 var r=t.closest('[data-rvrand]');if(r){e.preventDefault();e.stopPropagation();var A=S.apps.filter(function(x){return !x.rel||x.rel<=Date.now()});if(!A.length)return;openApp(A[Math.floor(Math.random()*A.length)].id);return}
 },true);
})();

renderAdmin();track();loadRT();loadData();setTimeout(hideLdg,7000);
setTimeout(function(){if(isAdm&&can('pub'))syncStats(true);if(isAdm&&can('ban'))syncCm(true)},12000);setInterval(function(){if(!document.hidden&&chatL().length)pollRep()},120000);
setInterval(function(){if(isAdm){if($('st_v'))loadStats();pollLog();if(can('ban'))syncCm(true)}},30000);
})();
