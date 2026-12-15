const outcomes=['Singles','Doubles','Triples','Home runs','Walks','Strikeouts','Hit by pitch']
const calls=['Single','Double','Triple','Home run!','Ball four','Strike three','Hit by pitch']
const basesRun=[1,2,3,4,1,0,1]
const clips=a=>[20,21,22,23,27,31,28].flatMap((col,k)=>Array.from({length:+a[col]},(_,n)=>({k,n:n+1,total:+a[col]})))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let frame,timer,speed=1
function stop(){
 clearTimeout(timer);cancelAnimationFrame(frame)
 broadcast.clear()
}
$('detail').onclose=()=>{if(!$('detail').open)stop()}
$('close').onclick=()=>{stop();$('detail').close()}
function details(i){
 const a=season[i],name=names[i].replace(' *',''),first=name.split(' ')[0],events=clips(a)
 const innings=a.slice(0,9).map(Number),primary=pos[innings.indexOf(Math.max(...innings))]
 const long=['pitcher','catcher','first base','second base','third base','shortstop','left field','centre field','right field']
 const primaryName=long[pos.indexOf(primary)]
 const plural=(v,s)=>v+' '+s+(+v===1?'':'s')
 const highlight=!a[16]?'On the Bulls roster':a[23]?'A home run and '+plural(a[32]||0,'run')+' batted in':pitch[i]?plural(pitch[i][3],'strikeout')+' in the circle':+a[19]?plural(a[19],'hit')+' in '+plural(a[18],'at-bat'):+a[27]?plural(a[27],'walk')+' and '+plural(a[33]||0,'run')+' scored':plural(a[16],'game')+' for the Bulls'
 const intro='Now representing '+teamLabel+', '+(numbers[i]!=null?'number '+numbers[i]+', ':'')+name+'! '+highlight+' this season. Let’s hear it for '+first+'!'
 const asset=teamId===1&&({24:'caitlyn-24',33:'abygale-33',14:'zelmarie-14',7:'chante-7',37:'ella-mae-37',26:'elrike-26',80:'erika-80',13:'giselle-13',40:'ylanza-40',4:'mieke-4',91:'christine-91',35:'nia-ne-35',98:'nicola-98',12:'omphile-12',77:'micayla-77'})[numbers[i]]
 const art=asset?`<div class="demo33 playerArt"><img src="${asset}.png" alt="${name} cartoon"></div><button id="edition33">Show photo</button>`:`<div class="demo33 shared"><div class="headshot"><img src="portrait.png" alt="Ailani placeholder"></div><b>${numberTag(i)}</b><strong>${name.toUpperCase()}</strong></div><button id="edition33">Show cartoon</button><p class="fine" style="text-align:center">Ailani placeholder • ${teamLabel}</p>`
 function show(page,auto=false){
  stop()
  $('info').innerHTML='<nav>'+['Profile','Intro','Stats & replay'].map((s,j)=>'<button aria-current="'+(j===page)+'">'+s+'</button>').join('')+'<button id="soundtrack" aria-pressed="'+broadcast.on+'">'+(broadcast.on?'Sound on':'Sound off')+'</button></nav><div id="screen"></div>'
  document.querySelectorAll('#info nav button').forEach((btn,j)=>btn.onclick=()=>show(j))
  $('soundtrack').onclick=()=>{
   broadcast.toggle()
   $('soundtrack').textContent=broadcast.on?'Sound on':'Sound off'
   $('soundtrack').setAttribute('aria-pressed',broadcast.on)
   if(page===0)broadcast.music(i)
   if(page===1&&broadcast.on){broadcast.speak(intro,1.09);if($('hold')){clearTimeout(timer);timer=setTimeout(()=>show(2,true),10500)}}
  }
  $('detail').scrollTop=0
  if(page===2){replay();return}
  $('screen').innerHTML='<div class="feature"><div>'+art+'</div><div><small>'+teamLabel.toUpperCase()+' &nbsp; / &nbsp; 2026 '+numberTag(i)+'</small><h2>'+name+'</h2>'+(page===0?
  '<p>'+(innings.some(Boolean)?'Most innings at '+primaryName+' this season':'No defensive innings listed')+'</p><div class="chips">'+innings.map((n,j)=>n?'<span><b>'+pos[j]+'</b> · '+n+' IP</span>':'').join('')+'</div><p>'+(a[16]||'—')+' games &nbsp; • &nbsp; '+(a[17]||'—')+' plate appearances</p><p class="fine">Turn on sound for walk-up music, commentary and the Bulls crowd.</p>':
  '<blockquote>'+intro.replace(highlight,'<em>'+highlight+'</em>')+'</blockquote>')+
  '<div class="transport"><button class="primary" id="advance">'+(page?'Watch highlights':'Player intro')+' →</button>'+(auto?'<button id="hold">Pause</button>':'')+'</div></div></div>'
  if(numbers[i]==null&&page===0){
   $('edition33').parentNode.insertAdjacentHTML('beforeend','<form id="numberForm"><label>Jersey pending <input required pattern="[0-9]{1,2}" inputmode="numeric" aria-label="Jersey number" maxlength="2"></label><button>Save locally</button></form>')
   $('numberForm').onfocusin=()=>hold()
   $('numberForm').onsubmit=e=>{
    e.preventDefault()
    const v=e.target.querySelector('input').value
    try{localStorage.setItem('bulls-2026-'+teamId+'-'+names[i],v);location.href='?team='+teamId+'#field';location.reload()}catch{e.target.textContent='Browser storage unavailable'}
   }
  }
  $('advance').onclick=()=>show(page+1,auto)
  function hold(){broadcast.clear();clearTimeout(timer);$('hold')?.remove()}
  if($('hold'))$('hold').onclick=hold
  if(!page)broadcast.music(i)
  else broadcast.speak(intro,1.09)
  if(asset)$('edition33').onclick=()=>{
   hold()
   const image=document.querySelector('.playerArt img'),photo=image.src.endsWith('.png')
   image.src=asset+(photo?'.jpg':'.png')
   image.alt=name+(photo?' photo':' cartoon')
   $('edition33').textContent=photo?'Show cartoon':'Show photo'
  }
  else $('edition33').onclick=()=>{hold();const image=document.querySelector('.demo33 img'),toon=image.getAttribute('src')==='portrait.png';image.src=toon?'cartoon.png':'portrait.png';$('edition33').textContent=toon?'Show portrait':'Show cartoon'}
  if(auto)timer=setTimeout(()=>show(page+1,true),page?(broadcast.on?10500:6400):4600)
 }
 function replay(){
  const html=stats('Batting','G PA AB H 1B 2B 3B HR GDP SF SH BB HP SB CS K RBI R AVG SLG OB%',a.slice(16))+stats('Fielding','PO A E DP/TP AVG',a.slice(10,15))+(pitch[i]?stats('Pitching','IP Pitches BB K ER ERA',pitch[i]):'')+(catchers[i]?stats('Catching','ICT BF PB AVG',catchers[i]):'')
  if(!events.length){$('screen').innerHTML='<div id="box"><h2>'+name+' '+numberTag(i)+'</h2><p>No replayable batting outcomes in this report.</p>'+html+'</div>';return}
  $('screen').innerHTML='<div class="reel"><canvas id="park" width="1200" height="1080" role="img" aria-label="Animated batting outcomes on the Bulls diamond"></canvas><div><small>'+teamLabel.toUpperCase()+' • 2026</small><h2>'+name+(' '+numberTag(i))+'</h2><div id="call" aria-live="polite"></div><small id="counter"></small><progress id="progress" max="'+events.length+'"></progress><div id="score">'+outcomes.map((s,k)=>{let count=events.filter(e=>e.k===k).length;return '<button '+(count?'':'disabled')+'><strong>'+count+'</strong>'+s+'</button>'}).join('')+'</div><div class="transport"><button id="pause"></button><button id="again">↻ All</button><button id="rate">'+speed+'×</button><button id="numbers">Box score ↓</button></div><p class="fine">Choose a total to replay that category. Plays are grouped by result. Paths are illustrative and cover selected outcomes only.</p></div></div><details id="box"><summary>Full 2026 season statistics</summary>'+html+'<p>— indicates a blank report cell. Empty batting counts are shown as zero in the replay.</p></details>'
  $('numbers').onclick=()=>{$('box').open=true;$('box').scrollIntoView({block:'start'})}
  const buttons=[...document.querySelectorAll('#score button')]
  let queue,index,elapsed,last,playing,done,called
  const paint=makePark($('park'),first,String(numbers[i]??'B'))
  function announce(){
   called=false
   let {k,n,total}=queue[index]
   buttons.forEach((b,j)=>b.classList.toggle('current',j===k))
   $('call').textContent=calls[k]+' · '+n+' of '+total
   $('counter').textContent='PLAY '+(index+1)+' / '+queue.length+'   •   '+a[34]+' AVG'
  }
  function tick(now){
   elapsed+=Math.max(0,Math.min(100,now-last))*speed;last=now
   let e=queue[index],length=duration(e.k)
   if(elapsed>=length){
    if(index+1===queue.length){
     paint(e,1);playing=false;done=true;$('pause').textContent='Replay';$('progress').value=events.length
     $('call').textContent=queue===events?'Season recap':outcomes[e.k]+' complete'
     $('counter').textContent=(+a[19])+' HITS • '+(+a[32])+' RBI • '+(+a[33])+' RUNS';return
    }
    index++;elapsed=0;e=queue[index];length=duration(e.k);announce()
   }
   if(!called&&elapsed>=470){called=true;broadcast.contact(e.k,e.n,first,speed)}
   $('progress').value=events.length*(index+elapsed/length)/queue.length
   paint(e,elapsed/length);frame=requestAnimationFrame(tick)
  }
  function start(list,play=true){
   broadcast.clear();cancelAnimationFrame(frame);queue=list;index=elapsed=0;done=false;playing=play;last=performance.now()
   announce();$('pause').textContent=play?'Pause':'Play';$('progress').value=0
   paint(queue[0],play?0:1);if(play)frame=requestAnimationFrame(tick)
  }
  buttons.forEach((b,k)=>b.onclick=()=>start(events.filter(e=>e.k===k)))
  $('again').onclick=()=>start(events)
  $('rate').onclick=()=>{speed=speed===1?2:speed===2?.5:1;$('rate').textContent=speed+'×'}
  $('pause').onclick=()=>{
   if(done)return start(queue)
   playing=!playing;if(!playing)broadcast.clear();cancelAnimationFrame(frame);last=performance.now()
   $('pause').textContent=playing?'Pause':'Play';if(playing)frame=requestAnimationFrame(tick)
  }
  start(events,!reduced)
 }
 $('detail').showModal();show(0,!reduced)
}
function duration(k){return [1960,2570,3200,4150,2320,1770,2260][k]}
function makePark(canvas,first,jersey){
 const c=canvas.getContext('2d'),crest=document.querySelector('#home img'),gold='#ffe557',ink='#061932',ice='#97e8ff'
 c.scale(2,2)
 const bases=[[300,451],[498,292],[300,134],[102,292],[300,451]]
 function path(points,color,w=0){
  c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y))
  if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}else{c.fillStyle=color;c.fill()}
 }
 function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function label(txt,x,y,size,color='white'){c.fillStyle=color;c.font='900 '+size+'px Arial';c.textAlign='center';c.fillText(txt,x,y)}
 function mix(a,b,f){return a.map((v,j)=>v+(b[j]-v)*f)}
 function runAt(t){let j=Math.min(3,Math.floor(t));return mix(bases[j],bases[j+1],t-j)}
 function player(x,y,stride,swing,bat,dir){
  c.save();c.translate(x,y);c.scale(dir,1);c.lineCap='round'
  dot(0,-5,14,'#00162555')
  c.translate(0,-Math.abs(stride)*4)
  for(let s of [-1,1]){
   let foot=s*(6+11*stride)
   path([[s*5,-25],[foot,-5]],'#82c8ff',10);path([[foot,-4],[foot+6,-4]],'white',6)
   if(!bat)path([[s*12,-40],[s*(18-stride*6),-28+s*stride*10]],'#ce865c',8)
  }
  path([[-15,-47],[15,-47],[12,-21],[-12,-21]],'#a0d9ff');path([[-11,-23],[11,-23]],ink,4)
  c.save();c.scale(dir,1);label(jersey,0,-29,15,ink);c.restore()
  dot(-10,-53,10,'#43281e');dot(0,-57,14,'#cd855d');dot(6,-56,2,ink)
  path([[-15,-60],[-13,-69],[-6,-73],[7,-73],[15,-60]],'#69c5ff');path([[-14,-61],[20,-61]],ink,4)
  if(bat){
   c.save();c.translate(12,-35);c.rotate(-.97+2.52*swing)
   path([[0,0],[0,-52]],'#c7dded',5);path([[0,-29],[0,-55]],'white',9);c.restore()
   path([[-10,-40],[13,-35]],'#e89f72',7)
  }
  c.restore()
 }
 return function paint({k,n},t){
  c.clearRect(0,0,600,540)
  const clamp=x=>Math.max(0,Math.min(1,x)),ms=duration(k)*t,f=clamp((ms-600)/(duration(k)-1100)),steps=basesRun[k],p=f*steps,walk=k===4||k===6
  c.save();c.beginPath();c.moveTo(300,451);c.lineTo(0,207);c.quadraticCurveTo(300,-88,600,207);c.closePath();c.fillStyle='#14634e';c.fill();c.clip()
  for(let j=-5;j<10;j++)path([[j*90,0],[j*90+380,480]],'#1b7659',45)
  c.restore()
  path([[300,468],[69,291],[300,104],[531,291]],'#c68358')
  path([[300,397],[435,292],[300,187],[165,292]],'#16805c')
  path(bases,'#fff8df',4);path([[0,210],[300,451],[600,210]],'white',2)
  dot(300,292,45,'#ba7047');path([[283,299],[317,299]],'white',6)
  lamps(c,ms,k)
  let route=bases.slice(0,Math.floor(p)+1);route.push(runAt(p));path(route,gold,9)
  bases.slice(0,4).forEach(([x,y],j)=>{
   if((j&&p>=j)||(!j&&p>=4))dot(x,y,34,gold)
   path(j?[[x,y-28],[x+28,y],[x,y+28],[x-28,y]]:[[x-22,y-18],[x+22,y-18],[x+22,y+5],[x,y+22],[x-22,y+5]],'white')
   if(crest.naturalWidth)c.drawImage(crest,x-16,y-16,32,32)
  })
  const pitch=clamp(ms/470),flight=clamp((ms-470)/850),contact=k===6?[274,409]:k===4?[339,421]:[300,418]
  let ball=mix([300,292],contact,pitch)
  if(k<4&&ms>470){
   let end=[[500,168],[94,167],[407,91],[475,14]][k]
   if(n%2===0)end=[600-end[0],end[1]]
   function arc(q){let pt=mix(contact,end,q);pt[1]-=Math.sin(Math.PI*q)*74;return pt}
   ball=arc(flight)
   path(Array.from({length:20},(_,j)=>arc(flight*j/19)),'#fff5a5ad',3)
  }else if(k>=4&&ms>470)ball=mix(contact,k===6?[215,448]:[contact[0],479],clamp((ms-470)/340))
  let [x,y]=runAt(p)
  if(k===5){x=266-85*f;y=450+34*f}
  else x-=34*(1-clamp(p*4))
  player(x,y,f>0&&f<1?Math.sin(f*Math.PI* (steps||1)*(walk?12:8)):0,walk?0:clamp((ms-320)/210),ms<580,p>=1&&p<3?-1:1)
  if(ms<1450){dot(...ball,10,ink);dot(...ball,8,gold)}
  if(ms>470){
   const message=['1B','2B','3B','HOME RUN','BB','K','HBP'][k]
   dot(300,292,42,ink);label(message,300,300,k===3?13:26,k===5?'#ff9487':gold)
  }
  if(k===3&&t>.48){
   for(let j=0;j<80;j++){
    c.fillStyle=[gold,ice,'white','#00baff'][j%4]
    c.fillRect((j*79+25*Math.sin(t*14+j))%600,((t-.48)*1050-j*23%620),6,12)
   }
  }
  label(first.toUpperCase()+(jersey==='B'?'   /   BULLS':'   /   #'+jersey),300,33,21,ice)
  label(ms<470?'THE PITCH…':calls[k].toUpperCase(),300,523,25,k===5?'#ff9487':gold)
 }
}
if(teamId===1&&location.hash==='#abygale'){$('enter').click();details(0)}
if(teamId===1&&location.hash==='#broadcast'){
 $('enter').innerHTML='<img src="bulls.png" alt="Bulls Softball"><h1>ABYGALE #33</h1>▶ START BROADCAST WITH SOUND'
 $('enter').onclick=()=>{
  if(!broadcast.on)broadcast.toggle()
  document.body.classList.add('open');run();details(0)
 }
 $('home').onclick=()=>{location.hash='';location.reload()}
}
