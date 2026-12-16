// Optional accounts. Guests never contact Firebase: its code loads only when someone signs in, or already has.
// The save on the device is always the working copy. This file keeps one copy of it in the player's account.
const CFG=window.FIREBASE,KC=window.KC,$=s=>document.querySelector(s),SDK='https://www.gstatic.com/firebasejs/13.5.0/firebase-';
const MK='tk-cloud',EK='tk-email',NK='tk-nudge',home=new URL('./',location.href).href;
// meta: which account this device's game belongs to, the last version it shares with the account, and whether it has changed since
const meta=()=>{try{return JSON.parse(localStorage.getItem(MK))}catch(e){return null}};
const setMeta=m=>{try{m?localStorage.setItem(MK,JSON.stringify(m)):localStorage.removeItem(MK)}catch(e){}};
let F=null,loading=null,user=null,known=false,state='',changes=0,timer=0,chain=Promise.resolve(),clash=null,waiting=null,lastSync=0,wantDelete=false;
const esc=s=>String(s??'').replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const say=s=>{if(state===s)return;state=s;const e=$('#cs');if(e)e.textContent=text()};
const text=()=>({saved:'All progress is saved to your account.',saving:'Saving to your account…',offline:'Not backed up yet. It will save when you are back online.',clash:'Two different games found. Choose which one to keep.',newer:'Your account holds a game this device cannot open yet. Reload while online. Nothing has been overwritten.',out:'You have been signed out. Sign in again to keep backing up.',big:'This game is too large to back up. Copy your save code to keep it safe.',error:'Could not reach your account. It will try again.'}[state]||'Checking your account…');

const load=()=>loading??=(async()=>{
 const[a,u,f]=await Promise.all(['app','auth','firestore-lite'].map(x=>import(SDK+x+'.js')));
 const app=a.initializeApp(CFG),auth=u.getAuth(app),db=f.getFirestore(app);
 if(CFG.emulator){u.connectAuthEmulator(auth,CFG.emulator.auth,{disableWarnings:true});f.connectFirestoreEmulator(db,'127.0.0.1',CFG.emulator.firestore)}
 F={u,f,auth,db};
 await auth.authStateReady();
 u.onAuthStateChanged(auth,x=>{const was=user;user=x;known=true;if(x)sync();else if(meta())say('out');if(was?.uid!==x?.uid)KC.redraw()});
 return F})().catch(e=>{loading=null;throw e});

/* ---------- Syncing ---------- */
const ref=()=>F.f.doc(F.db,'saves',user.uid);
const pristine=s=>!s.xp&&!s.hist.length&&!Object.keys(s.done).length&&Object.values(s.mk).every(m=>!m||!Object.keys(m.pos).length);
const sync=()=>chain=chain.then(run).catch(e=>{console.warn('Cloud save:',e);say(navigator.onLine&&!/unavailable|network/.test(e.code||'')?'error':'offline');clearTimeout(timer);timer=setTimeout(sync,6e4)});
async function run(tries=0){
 if(!user||!KC.ok()||clash)return;clearTimeout(timer);lastSync=Date.now();
 const uid=user.uid,snap=await F.f.getDoc(ref());if(user?.uid!==uid)return;
 const remote=snap.exists()?snap.data():null,m=meta(),mine=m?.uid===uid;
 if(!remote){
  // A missing save after earlier syncs may mean the account was deleted on another device: check before writing it back.
  if(mine&&m.rev>0)try{await user.reload()}catch(e){if(/user-not-found|token-expired|user-disabled|invalid-user-token/.test(e.code)){setMeta(null);await F.u.signOut(F.auth);return}throw e}
  return push(uid,0,tries)}
 if(mine&&remote.rev===m.rev)return m.dirty?push(uid,remote.rev,tries):say('saved');
 if(remote.save===KC.text()){setMeta({uid,rev:remote.rev,dirty:false});return say('saved')}
 let s;try{s=JSON.parse(remote.save)}catch(e){}
 if(!KC.canOpen(s)){say('newer');return}
 clash={uid,rev:remote.rev,s,at:remote.updatedAt?.toDate?.()};
 if(mine?!m.dirty:pristine(KC.get()))return idle(()=>{
  // The player may have done something while a dialog was open
  const now=meta(),c=clash;if(!c)return;if(now?.uid===uid?now.dirty:!pristine(KC.get()))return ask();keep('account')});
 say('clash');idle(ask)}
async function push(uid,base,tries){
 const sent=KC.text(),n=changes;if(sent.length>=9e5)return say('big');say('saving');
 try{await F.f.runTransaction(F.db,async t=>{const d=await t.get(ref());if((d.exists()?d.data().rev:0)!==base)throw Object.assign(Error('moved'),{code:'moved'});
  t.set(ref(),{save:sent,rev:base+1,updatedAt:F.f.serverTimestamp()})})}
 catch(e){if((e.code==='moved'||e.code==='permission-denied')&&tries<2)return run(tries+1);throw e}
 if(user?.uid!==uid)return;const dirty=n!==changes;setMeta({uid,rev:base+1,dirty});if(dirty)later();say(dirty?'saving':'saved')}
const later=()=>{clearTimeout(timer);timer=setTimeout(()=>F?sync():start(),3000)};
// Never swap the game or interrupt while a lesson or message is open
const dlg=$('#dlg'),idle=f=>{if(dlg.open)waiting=f;else f()};
dlg.addEventListener('close',()=>setTimeout(()=>{if(waiting&&!dlg.open){const f=waiting;waiting=null;f()}},0));
const sum=s=>`${s.xp} XP, ${Object.keys(s.done).length} lessons finished, ${s.hist.length} trades closed`;
function ask(){if(!clash)return;KC.open(`<div class="col"><h2>Which game do you want to keep?</h2><p>This device and your account have different progress. The one you do not keep is erased.</p>
 <div class="opt"><button id="kd" data-a="keep:device"><b>Keep this device’s game</b><br>${sum(KC.get())}</button><button id="ka" data-a="keep:account"><b>Keep your account’s game</b><br>${sum(clash.s)}${clash.at?`, saved ${clash.at.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}`:''}</button></div>
 <div class="row"><button id="x" data-a="close">Decide later</button></div></div>`)}
function keep(which){const c=clash;if(!c||user?.uid!==c.uid)return;clash=null;
 if(which==='device')setMeta({uid:c.uid,rev:c.rev,dirty:true});else{setMeta({uid:c.uid,rev:c.rev,dirty:false});KC.put(c.s);KC.toast('Progress loaded from your account')}
 if(dlg.open)dlg.close();KC.redraw();sync()}

/* ---------- Signing in and out ---------- */
const G='<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const err=x=>{const e=$('#ce');if(e)e.textContent=x;else KC.toast(x)};
const why=e=>({'auth/popup-closed-by-user':'The Google window was closed before you finished.','auth/cancelled-popup-request':'','auth/popup-blocked':'Your browser blocked the Google window. Allow pop-ups for this site, then try again.','auth/invalid-email':'That email address does not look right.','auth/missing-email':'Enter your email address.','auth/invalid-action-code':'That link has expired or was already used. Ask for a new one.','auth/expired-action-code':'That link has expired. Ask for a new one.','auth/too-many-requests':'Too many tries. Wait a few minutes, then try again.','auth/quota-exceeded':'Too many emails have been sent today. Use Google, or try again tomorrow.','auth/network-request-failed':'You seem to be offline. Connect, then try again.'}[e.code]??'Something went wrong. Please try again.');
async function signin(){
 KC.open(`<div class="col"><h2>Keep your progress safe</h2><p>Sign in to back up your game and play it on any device. You can keep playing without an account.</p>
 <button id="gg" data-a="google" class="row" style="justify-content:center" disabled>${G} Sign in with Google</button>
 ${CFG.emailLinks?`<form class="col" id="ef"><label for="em">Or get a sign-in link by email<input id="em" type="email" autocomplete="email" required></label><button class="go" id="es" disabled>Email me a link</button></form>`:''}
 <p class="dn" id="ce" role="alert"></p><p class="mut">We store your email address and your game progress. Read the <a href="privacy.html" target="_blank" style="color:inherit">privacy policy</a>.</p><div class="row"><button id="x" data-a="close">Not now</button></div></div>`);
 if(CFG.emailLinks)$('#ef').onsubmit=e=>{e.preventDefault();mail($('#em').value.trim())};
 try{await load();for(const i of['gg','es'])if($('#'+i))$('#'+i).disabled=false}catch(e){err('Sign-in needs a connection. Check yours, then try again.')}}
async function google(){try{await F.u.signInWithPopup(F.auth,new F.u.GoogleAuthProvider());done()}catch(e){console.warn(e);err(why(e))}}
async function mail(to){const b=$('#es');b.disabled=true;try{await F.u.sendSignInLinkToEmail(F.auth,to,{url:home,handleCodeInApp:true});localStorage.setItem(EK,to);
 KC.open(`<div class="col"><h2>Check your email</h2><p>We sent a sign-in link to ${esc(to)}. Open it on this device, in this browser. If it is not there in a minute, look in spam.</p><div class="row"><button class="go" id="x" data-a="close">OK</button></div></div>`)}catch(e){console.warn(e);b.disabled=false;err(why(e))}}
async function finishLink(link,to){try{await F.u.signInWithEmailLink(F.auth,to,link);localStorage.removeItem(EK);history.replaceState(null,'',home+'#journal');done()}catch(e){console.warn(e);
 if(e.code==='auth/invalid-email'&&!$('#ce'))return askEmail(link);if(!$('#ce'))KC.open(`<div class="col"><h2>Sign-in did not work</h2><p>${why(e)}</p><div class="row"><button class="go" data-a="signin">Try again</button><button id="x" data-a="close">Close</button></div></div>`);else err(why(e))}}
function askEmail(link){KC.open('<div class="col"><h2>Confirm your email</h2><form class="col" id="ef"><label for="em">Type the address you asked for the link with<input id="em" type="email" autocomplete="email" required></label><button class="go">Sign in</button></form><p class="dn" id="ce" role="alert"></p></div>');
 $('#ef').onsubmit=e=>{e.preventDefault();finishLink(link,$('#em').value.trim())}}
function done(){user=F.auth.currentUser;known=true;if(wantDelete){wantDelete=false;return remove()}if(dlg.open)dlg.close();KC.toast('Signed in');KC.redraw()}
async function signout(){await sync();if(clash)return ask();const m=meta();if(m?.dirty||!user){if(!user){setMeta(null);return KC.redraw()}return KC.toast('Your latest progress is not backed up yet. Connect, then try again.')}
 KC.open('<div class="col"><h2>Sign out?</h2><p>Your progress stays safe in your account. This device starts a new guest game.</p><div class="row"><button class="go" id="so" data-a="signout2">Sign out</button><button id="x" data-a="close">Stay signed in</button></div></div>')}
async function signout2(){const m=meta();if(m?.dirty){dlg.close();return KC.toast('Your latest progress is not backed up yet. Try again in a moment.')}await F.u.signOut(F.auth);setMeta(null);KC.wipe();dlg.close();KC.redraw()}

/* ---------- Deleting an account ---------- */
function remove(){if(!user){wantDelete=true;return signin()}
 KC.open(`<div class="col"><h2>Delete your account?</h2><p>This permanently erases the account for ${esc(user.email)} and the progress saved in it. It cannot be undone. The game on this device stays here as a guest game.</p><p class="dn" id="ce" role="alert"></p><div class="row"><button class="sell" id="dz" data-a="remove2">Delete my account</button><button id="x" autofocus data-a="close">Keep my account</button></div></div>`)}
async function remove2(){const b=$('#dz');b.disabled=true;try{
 // Firebase only deletes accounts that signed in recently, so confirm that before erasing anything
 if(Date.now()-Date.parse(user.metadata.lastSignInTime)>4*6e4){
  if(user.providerData.some(p=>p.providerId==='google.com'))await F.u.reauthenticateWithPopup(user,new F.u.GoogleAuthProvider());
  else{await F.u.sendSignInLinkToEmail(F.auth,user.email,{url:home+'?account=delete',handleCodeInApp:true});localStorage.setItem(EK,user.email);
   return KC.open(`<div class="col"><h2>Confirm it is you</h2><p>We sent a link to ${esc(user.email)}. Open it in this browser to finish deleting your account.</p><div class="row"><button class="go" id="x" data-a="close">OK</button></div></div>`)}}
 clearTimeout(timer);await chain;await F.f.deleteDoc(ref());const u=user;setMeta(null);await F.u.deleteUser(u);clash=null;dlg.close();KC.redraw();KC.toast('Your account has been deleted')
 }catch(e){console.warn(e);b.disabled=false;err(why(e))}}

/* ---------- What the game shows ---------- */
const panel=()=>{const m=meta();
 if(!m&&!user)return `<div class="pan col"><h2>Your account</h2><p>You are playing as a guest, so your progress is only on this device. Sign in to back it up.</p><div class="row"><button class="go" id="si" data-a="signin">Sign in</button></div></div>`;
 if(known&&!user)return `<div class="pan col"><h2>Your account</h2><p>${text()}</p><div class="row"><button class="go" id="si" data-a="signin">Sign in again</button><button id="sx" data-a="signout">Stay a guest</button></div></div>`;
 return `<div class="pan col"><h2>Your account</h2><p>${user?`Signed in as <b>${esc(user.email)}</b>. `:''}<span id="cs" role="status">${text()}</span></p><div class="row">${clash?'<button class="go" id="cc" data-a="clash">Choose a game</button>':''}${user?'<button id="sx" data-a="signout">Sign out</button><button id="rm" data-a="remove">Delete account</button>':''}</div></div>`};
const nudge=()=>{const s=KC.get(),e=$('#nudge');if(!e||!s)return;let off=0;try{off=+localStorage.getItem(NK)||0}catch(x){}e.hidden=!!(meta()||user||pristine(s)||Date.now()-off<7*864e5)};
const start=()=>load().catch(()=>say('offline'));
if(CFG){
 // saved by: 'auto' (prices moved on) does not count as the player changing something
 window.CLOUD={panel,drawn:nudge,changed:auto=>{const m=meta();if(!m||auto)return;changes++;if(!m.dirty){m.dirty=true;setMeta(m)}if(!clash)later()},lost:()=>{const m=meta();if(m)setMeta({...m,rev:-1,dirty:false})}};
 Object.assign(KC.ACT,{signin,google,signout,signout2,remove,remove2,clash:ask,keep,nolater:()=>{try{localStorage.setItem(NK,Date.now())}catch(e){}nudge()}});
 KC.ready.then(async()=>{KC.redraw();const q=new URLSearchParams(location.search);wantDelete=q.get('account')==='delete';
  if(q.get('mode')==='signIn'&&q.get('oobCode')){const link=location.href;try{await load();const to=localStorage.getItem(EK);to?finishLink(link,to):askEmail(link)}catch(e){KC.toast('Sign-in needs a connection. Open the link again when you are online.')}}
  else if(meta()||wantDelete){await start();if(wantDelete){history.replaceState(null,'',home+'#journal');if(user)wantDelete=false;remove()}else if(F)sync()}});
 const back=()=>{if(meta()||user)F?sync():start()};
 addEventListener('online',back);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(user&&meta()?.dirty)sync()}else if(Date.now()-lastSync>3e4)back()});
}
