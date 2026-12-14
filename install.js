// Installing to the home screen, and starting the offline helper (sw.js)
{
const box=$('#inst'),btn=$('#add'),how=$('#how'),app=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
let ask=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;box.hidden=false;how.textContent='Opens from your home screen and works offline.'});
btn.onclick=async()=>{if(!ask)return;ask.prompt();await ask.userChoice;ask=null;box.hidden=true};
addEventListener('appinstalled',()=>{box.hidden=true;toast('Kings and Candles is installed')});
if(!app&&/iPhone|iPad/.test(navigator.userAgent)){box.hidden=false;btn.hidden=true;how.textContent='To install on iPhone or iPad: tap Share, then Add to Home Screen. The installed app keeps its own save, so copy your code from the Journal first.'}
if(app)navigator.storage?.persist?.().catch(()=>{});
// Off on "localhost" so edits show at once. Use 127.0.0.1 to test offline play.
if('serviceWorker'in navigator&&location.hostname!=='localhost')addEventListener('load',async()=>{try{
 const r=await navigator.serviceWorker.register('sw.js'),go=w=>w.postMessage('use');
 // This page already has all its scripts, so the new version can take over for the next visit.
 if(r.waiting)go(r.waiting);
 r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)go(w)})});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})});
}catch(e){console.warn('Offline play is not available',e)}});
}
