const broadcast=(()=>{
 let ac,bus,noise,enabled=false,spoken=false
 function clear(){
  if(spoken)window.speechSynthesis?.cancel()
  spoken=false
  if(!ac)return
  if(bus)bus.disconnect()
  bus=ac.createGain();bus.gain.value=.52
  const limiter=ac.createDynamicsCompressor()
  bus.connect(limiter).connect(ac.destination)
 }
 function toggle(){
  enabled=!enabled
  if(enabled){
   if(!ac&&window.AudioContext){
    ac=new AudioContext()
    noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate)
    let data=noise.getChannelData(0)
    for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
   }
   ac?.resume()
  }
  clear()
 }
 function sound(type,hz,end,delay,len,vol,attack=.008){
  if(!enabled||!ac)return
  const t=ac.currentTime+delay,g=ac.createGain(),isNoise=type==='noise'
  const src=isNoise?ac.createBufferSource():ac.createOscillator()
  const filter=isNoise?ac.createBiquadFilter():src
  if(isNoise){src.buffer=noise;filter.type='bandpass';filter.Q.value=.8;src.connect(filter)}
  else src.type=type
  filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(end,t+len)
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+len)
  filter.connect(g).connect(bus);src.start(t);src.stop(t+len+.01)
 }
 function speak(text,rate=1){
  if(!enabled||!window.speechSynthesis)return
  if(spoken)speechSynthesis.cancel()
  const msg=new SpeechSynthesisUtterance(text)
  const list=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en'))
  const v=list.find(v=>v.localService&&v.lang==='en-ZA')||list.find(v=>v.localService)||list[0]
  if(v)msg.voice=v
  msg.lang=v?.lang||'en-ZA';msg.rate=rate;msg.volume=.9;spoken=true;speechSynthesis.speak(msg)
 }
 function crowd(power,delay=0){
  sound('noise',690,1200,delay,2.8*power,.46*power,.21)
  sound('noise',1800,720,delay+.07,2.4*power,.29*power,.29)
  for(let j=0;j<25*power;j++){
   let d=delay+.1+Math.random()*1.2*power
   sound('noise',1600+Math.random()*1000,1050,d,.105,.12*power)
   if(j%4===0)sound('triangle',320+j*17,520+j*18,d,.72*power,.025,.22)
  }
 }
 function music(i){
  if(!enabled)return
  const beat=60/(104+i%6*5),root=110*2**((i*7%12)/12),scale=[0,3,5,7,10,12,15]
  for(let j=0;j<16;j++){
   let t=j*beat/2,f=root*2**(scale[(j*(i%3+1)+i+Math.floor(j/4))%7]/12)
   if(j%2===0){
    sound('sine',145,40,t,.29,.44)
    sound('triangle',f/2,f/2,t,.37,.24)
   }
   if(j%4===2)sound('noise',2000,740,t,.21,.22)
   sound('noise',8000,5600,t,.084,.085)
   if(j%4!==3)sound('triangle',f*2,f*2,t,.34,.116)
  }
  crowd(.75,beat*3)
 }
 function contact(k,n,first,rate){
  if(!enabled)return
  if(k<4){
   sound('noise',3600,660,0,.13,.85,.002)
   sound('triangle',930,350,0,.14,.55,.001)
   sound('sine',236,89,0,.19,.55)
   crowd([.62,.8,.94,1.3][k],.11)
  }else{
   sound('noise',680,240,0,.13,.5)
   sound('sine',158,48,0,.15,.33)
   if(k===4)crowd(.42,.14)
  }
  let words=[['Base hit!','A single!','Safe at first!'],['A double!','Two bases!'],['A triple!','Safe at third!'],['It’s gone! Home run for '+first+'!'],['Ball four!','Take first!'],['Strike three!','Strikeout!'],['Hit by pitch.']]
  if(rate>1)words=[['Single!'],['Double!'],['Triple!'],['Home run!'],['Walk!'],['Strikeout!'],['Hit by pitch.']]
  speak(words[k][(n-1)%words[k].length],rate>1?1.45:1.12)
 }
 return {clear,toggle,music,speak,contact,get on(){return enabled}}
})()
function lamps(c,ms,k){
 c.save()
 const burst=k===3&&ms>500?Math.sin(Math.min(1,(ms-500)/3650)*Math.PI):0
 for(const side of [1,-1]){
  c.save();c.translate(side===1?0:600,0);c.scale(side,1)
  c.strokeStyle='#638099';c.lineWidth=5;c.beginPath();c.moveTo(54,60);c.lineTo(54,155);c.stroke()
  const glow=c.createRadialGradient(56,52,8,56,52,100)
  glow.addColorStop(0,'#ecffff');glow.addColorStop(.27,'#79cfff99');glow.addColorStop(1,'#469eff00')
  c.fillStyle=glow;c.fillRect(0,0,160,156)
  c.translate(55,53);c.rotate(.26)
  c.fillStyle='#214667';c.fillRect(-38,-23,76,46)
  c.shadowColor='#a3efff';c.shadowBlur=15
  for(let x=-30;x<=30;x+=15)for(let y=-14;y<=14;y+=14){
   c.fillStyle='#f8ffff';c.beginPath();c.arc(x,y,5.5,0,7);c.fill()
  }
  c.shadowBlur=0;c.rotate(-.26)
  const cone=c.createLinearGradient(0,0,170,350)
  cone.addColorStop(0,'rgba(171,232,255,'+(.27+.29*burst)+')');cone.addColorStop(1,'#b5faff00')
  c.fillStyle=cone;c.beginPath();c.moveTo(-30,13);c.lineTo(30,13);c.lineTo(420-120*burst,342);c.lineTo(25+115*burst,411);c.fill()
  c.restore()
 }
 c.restore()
}
