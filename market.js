// Kings and Candles: the real market. Daily prices, dividends, splits and filings come from data/, built by scripts/update_data.py.
const HIST=160;
const COS=[
 {t:'SPY',n:'S&P 500 fund',s:'Whole market',idx:1,d:'SPY, a fund that holds about 500 of the largest US companies.'},
 {t:'AAPL',n:'Apple',s:'Technology',d:'iPhones, Macs and the services sold on them.'},
 {t:'MSFT',n:'Microsoft',s:'Technology',d:'Windows, Office and the Azure cloud.'},
 {t:'NVDA',n:'Nvidia',s:'Semiconductors',d:'Designs the chips behind much of today’s artificial intelligence.'},
 {t:'GOOGL',n:'Alphabet',s:'Internet',d:'Owner of Google Search, YouTube and Android.'},
 {t:'AMZN',n:'Amazon',s:'Online retail',d:'Online shopping and the AWS cloud.'},
 {t:'TSLA',n:'Tesla',s:'Cars',d:'Electric cars and batteries. Known for large price swings.'},
 {t:'NFLX',n:'Netflix',s:'Entertainment',d:'Streaming films and series by subscription.'},
 {t:'DIS',n:'Disney',s:'Entertainment',d:'Films, streaming, theme parks and sport.'},
 {t:'JPM',n:'JPMorgan Chase',s:'Banking',d:'The largest US bank by assets.'},
 {t:'MA',n:'Mastercard',s:'Payments',d:'Earns a small fee on card payments.'},
 {t:'KO',n:'Coca-Cola',s:'Consumer staples',d:'Soft drinks sold almost everywhere.'},
 {t:'WMT',n:'Walmart',s:'Consumer staples',d:'Groceries and general goods at low prices.'},
 {t:'COST',n:'Costco',s:'Consumer staples',d:'Warehouse stores paid for by memberships.'},
 {t:'MCD',n:'McDonald’s',s:'Restaurants',d:'Fast food, mostly run by franchise owners.'},
 {t:'JNJ',n:'Johnson & Johnson',s:'Health care',d:'Medicines and medical devices.'},
 {t:'ABBV',n:'AbbVie',s:'Health care',d:'Medicines, including Skyrizi and Rinvoq.'},
 {t:'CVX',n:'Chevron',s:'Energy',d:'Oil and gas. Moves with energy prices.'},
 {t:'CAT',n:'Caterpillar',s:'Industry',d:'Construction and mining machines.'},
 {t:'BA',n:'Boeing',s:'Aerospace',d:'Passenger jets and defence equipment.'},
 {t:'DAL',n:'Delta Air Lines',s:'Travel',d:'One of the largest US airlines.'}];
const CO=Object.fromEntries(COS.map(c=>[c.t,c]));
const PLAY={live:Infinity,free:250,crown:90};
// Real periods that contain a sharp market fall
const STORMS=['2020-01-13','2022-03-28','2025-02-03'];
const pc=x=>(x<0?'fell ':'rose ')+Math.abs(x*100).toFixed(1)+'%';
// Saved as one entry so an interrupted visit can never leave half of one day's prices and half of another's.
const SAVED='tk-market',SAVEDKEY='data/saved.json';
const readSaved=async()=>{try{const r=await(await caches.open(SAVED)).match(SAVEDKEY);return r?await r.json():null}catch(e){return null}};
const writeSaved=async d=>{try{await(await caches.open(SAVED)).put(SAVEDKEY,new Response(JSON.stringify(d)))}catch(e){console.warn('Prices not saved for offline play',e)}};
const getData=async(f,ms)=>{const r=await fetch('data/'+f,{cache:'no-cache',signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error(f);return r.json()};
async function loadMarket(say){
 const old=await readSaved(),ms=old?12e3:6e4; // on a poor connection, fall back to the saved prices sooner
 try{
  const meta=await getData('meta.json',old?5e3:ms);
  if(old&&JSON.stringify(old.meta)===JSON.stringify(meta)&&Date.now()-old.at<7*864e5)return buildMarket(old.meta,old.co,old.ys);
  let k=0;const tick=x=>{say(++k,meta.years.length+1);return x};
  const[co,...ys]=await Promise.all([getData('company.json',ms).then(tick),...meta.years.map(y=>getData(y+'.json',ms).then(tick))]);
  if(ys.at(-1).days.at(-1)!==meta.last)throw Error('Price files are from different days');
  const m=buildMarket(meta,co,ys);await writeSaved({at:Date.now(),meta,co,ys});return m;
 }catch(e){if(!old)throw e;console.warn('Using saved prices:',e.message);return{...buildMarket(old.meta,old.co,old.ys),saved:true}}}
function buildMarket(meta,co,ys){
 const days=ys.flatMap(y=>y.days),idx=Object.fromEntries(days.map((d,i)=>[d,i])),bars={},earn={},div={},news=[];
 for(const{t,n}of COS){
  const B=bars[t]=ys.flatMap(y=>y.bars[t].map(([o,h,l,c,v])=>({o,h,l,c,v}))),R=earn[t]=(co.res[t]||[]).map(d=>idx[d]).filter(i=>i!=null),rs=new Set(R),D=div[t]={};
  for(const[d,a]of meta.divs[t]||[])if(idx[d]!=null){D[idx[d]]=a;news.push({i:idx[d],t,s:1,q:1,x:`${n} pays a dividend of $${a.toFixed(2)} a share to anyone who already held it`})}
  for(const[d,r]of meta.splits[t]||[])if(idx[d]!=null)news.push({i:idx[d],t,s:1,q:1,x:`${n} splits its shares ${r} for 1. Earlier prices are shown on the new share count`});
  for(let i=1;i<B.length;i++){const r=B[i].c/B[i-1].c-1;
   if(rs.has(i))news.push({i,t,s:r<0?-1:1,e:1,x:`${n} files results or guidance with the SEC. The stock ${pc(r)}`});
   else if(Math.abs(r)>=(t==='SPY'?.025:.06))news.push({i,t,s:r<0?-1:1,x:t==='SPY'?`The S&P 500 fund ${pc(r)} in one day`:`${n} ${pc(r)} in one day`})}}
 news.sort((a,b)=>a.i-b.i);
 const tr=[1];for(let i=1;i<days.length;i++)tr.push(tr[i-1]*(bars.SPY[i].c+(div.SPY[i]||0))/bars.SPY[i-1].c);
 return{days,idx,bars,earn,div,news,tr,splits:meta.splits,last:days.length-1,checked:meta.checked,
  // newest report already filed on day i: [filed, period end, 12-month EPS, revenue growth %, net margin %, liabilities/equity (-1: negative equity)]
  fund:(t,i)=>{let b=null;for(const f of co.fund[t]||[])if(f[0]<=days[i])b=f;return b&&{filed:b[0],eps:b[2],g:b[3],m:b[4],le:b[5],pe:b[2]>0?bars[t][i].c/b[2]:null}}}}
const sma=(b,i,n)=>{if(i<n-1)return null;let s=0;for(let k=i-n+1;k<=i;k++)s+=b[k].c;return s/n};
function rsi(b,i,n=14){if(i<n)return null;let u=0,d=0;for(let k=i-n+1;k<=i;k++){const x=b[k].c-b[k-1].c;x>0?u+=x:d-=x}return d?100-100/(1+u/d):100}
function atr(b,i,n=14){let s=0,c=0;for(let k=Math.max(1,i-n+1);k<=i;k++){s+=Math.max(b[k].h,b[k-1].c)-Math.min(b[k].l,b[k-1].c);c++}return s/c}
const avgVol=(b,i)=>{let s=0;for(let k=i-20;k<i;k++)s+=b[k].v;return s/20};
const hi=(b,i,n)=>{let h=0;for(let k=i-n;k<i;k++)h=Math.max(h,b[k].h);return h};
const lowest=(b,i,n)=>{let h=1e9;for(let k=i-n+1;k<=i;k++)h=Math.min(h,b[k].l);return h};
const uptrend=(b,i)=>b[i].c>sma(b,i,50)&&sma(b,i,50)>sma(b,i-10,50);
// Each rule: [label, passes]
const PLANS={
 pullback:{n:'Trend pullback',les:'s1',chk:(M,t,i)=>{const b=M.bars[t];return[['Above a rising 50-day average',uptrend(b,i)],['Dipped to the 20-day average within 3 days',[0,1,2].some(k=>b[i-k].l<=sma(b,i-k,20)*1.01)],['Buyers returned: closed above its open',b[i].c>b[i].o]]}},
 breakout:{n:'Breakout',les:'s2',chk:(M,t,i)=>{const b=M.bars[t],x=b[i];return[['Closed above the 20-day high',x.c>hi(b,i,20)],['Volume at least 1.3× its 20-day average',x.v>=1.3*avgVol(b,i)],['Closed in the top third of the day’s range',x.c>=x.h-(x.h-x.l)/3]]}},
 bounce:{n:'Oversold bounce',les:'s3',chk:(M,t,i)=>{const b=M.bars[t];return[['Above the 100-day average',b[i].c>sma(b,i,100)],['RSI below 40',rsi(b,i)<40]]}},
 value:{n:'Quality at a fair price',les:'s4',chk:(M,t,i)=>{const f=M.fund(t,i);return[['Profitable, with a P/E of 18 or less',!!f?.pe&&f.pe<=18],['Revenue growing 5% or more',!!f&&f.g>=5],['Liabilities no more than twice equity',!!f&&f.le!==null&&f.le>=0&&f.le<=2]]}},
 index:{n:'Index holding',les:'p3',chk:(M,t)=>[['This is the index fund',!!CO[t].idx]]}};
// Names the one setup a real chart shows on day i, or null when it shows none or several
function classify(M,t,i){const b=M.bars[t],c=b[i].c,s20=sma(b,i,20),s50=sma(b,i,50),o50=sma(b,i-10,50),ret=c/b[i-56].c-1,all=p=>PLANS[p].chk(M,t,i).every(x=>x[1]),k=[];
 let h=0,l=1e9;for(let j=i-42;j<i;j++){h=Math.max(h,b[j].h);l=Math.min(l,b[j].l)}const w=h/l-1;
 if(all('pullback')&&ret>.08&&hi(b,i-2,18)>c*1.025&&c/s50<1.15)k.push('pullback');
 if(w<.16&&c>h&&all('breakout'))k.push('breakout');
 if(c<s20&&s20<s50&&s50<o50*.985&&ret<-.1)k.push('downtrend');
 if(w<.12&&Math.abs(s50/o50-1)<.01&&Math.abs(ret)<.03&&c>l+(h-l)*.25&&c<l+(h-l)*.75)k.push('range');
 if(c/s50>1.18&&rsi(b,i)>70)k.push('extended');
 return k.length===1?k[0]:null}
if(typeof module!=='undefined')module.exports={buildMarket,classify,PLANS,COS,HIST,STORMS,atr,rsi};
