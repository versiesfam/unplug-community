const T=THREE,$=id=>document.getElementById(id),stage=$('stage'),scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,4,-4,.1,100),r=new T.WebGLRenderer({alpha:true,antialias:true}),V=(...a)=>new T.Vector3(...a),pi=Math.PI,{sin,cos}=Math
stage.insertBefore(r.domElement,$("line"));cam.position.set(0,3.3,14);cam.lookAt(0,3.3,0)
function resize(){let w=stage.clientWidth,h=stage.clientHeight,y=Math.max(4.05,2.4*h/w),x=y*w/h;Object.assign(cam,{left:-x,right:x,top:y,bottom:-y});cam.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(w,h)}
resize();onresize=()=>{resize();r.render(scene,cam)}
scene.add(new T.HemisphereLight(0xfff6ef,0x9cbde5,1.65))
for(let [x,y,z,c,k] of [[4,7,5,0xffe3c4,2],[-3,5,-3,0x6adfff,5],[2,3,-4,0xffffff,3]]){let l=new T.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l)}
const skin=0xc47a53,hair=0x321b19,navy=0x092042,blue=0x63aff0,white=0xffffff,leather=0x914623
function put(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
function group(p,...a){return put(p,new T.Group(),...a)}
function mesh(p,g,c,...a){return put(p,new T.Mesh(g,c.isMaterial?c:new T.MeshStandardMaterial({color:c})),...a)}
const sphere=new T.SphereGeometry(1,36,24)
function egg(p,c,x,y,z,a,b,d){let o=mesh(p,sphere,c,x,y,z);o.scale.set(a,b,d);return o}
function tube(p,c,w,points){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),28,w,10),c)}
function segment(p,c,a,b){return mesh(p,new T.CylinderGeometry(b,a,1,24),c)}
function link(o,a,b){let v=b.clone().sub(a);o.position.lerpVectors(a,b,.5);o.scale.y=v.length();o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())}
let root=group(scene),body=group(root),head=group(body,0,1.52,.04),locks=[],eyes=[],arms=[],legs=[]
egg(body,blue,0,0,0,.64,.89,.39);egg(body,skin,0,.64,0,.24,.39,.23)
egg(body,navy,0,.595,0,.37,.085,.33)
egg(body,blue,0,-.78,0,.628,.41,.395)
mesh(body,new T.CylinderGeometry(.616,.605,.135,48),navy,0,-.62,0).scale.z=.67
mesh(body,new T.BoxGeometry(.23,.14,.055),0xc4d8ed,0,-.62,.415)
let cv=document.createElement('canvas');cv.width=512;cv.height=384;let ctx=cv.getContext('2d');ctx.textAlign='center';ctx.lineWidth=12;ctx.fillStyle='#081c40';ctx.strokeStyle='white'
for(let [s,y,f] of [['BULLS',146,126],['33',340,211]]){ctx.font='900 '+f+'px Arial';ctx.strokeText(s,256,y);ctx.fillText(s,256,y)}
let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
mesh(body,new T.PlaneGeometry(1.02,.765),new T.MeshBasicMaterial({map:tex,transparent:true}),0,.009,.402)
egg(head,hair,0,.08,-.26,1.05,1.14,.89)
egg(head,skin,0,0,0,.908,.974,.845)
egg(head,skin,0,-.16,.819,.104,.091,.09)
let mouth=group(head,0,-.399,.77)
egg(mouth,0x561528,0,0,0,.239,.113,.04);egg(mouth,white,0,.044,.026,.196,.048,.023);egg(mouth,0xff767a,0,-.060,.024,.127,.036,.02)
for(let s of [-1,1]){
let eye=group(head,s*.355,.023,.775);eye.rotation.y=s*.36
egg(eye,hair,0,.021,-.007,.238,.276,.083);egg(eye,white,0,0,0,.23,.258,.089)
let iris=group(eye)
egg(iris,0x652e15,0,0,.068,.164,.21,.055);egg(iris,0x180f17,0,.008,.102,.122,.165,.034)
egg(iris,white,-.05,.091,.135,.049,.052,.012);egg(iris,white,.065,-.04,.135,.019,.019,.01)
let brow=tube(head,hair,.037,[[s*.16,.36,.78],[s*.37,.421,.68],[s*.57,.344,.584]])
eyes.push({s,eye,iris,brow})
egg(head,skin,s*.87,-.15,0,.146,.217,.14);egg(head,white,s*.925,-.29,.088,.053,.053,.053)
let lock=group(head,s*.799,.53,-.1);locks.push(lock)
for(let j=0;j<4;j++){
let p=[[0,0,0],[s*.13,-.65,.25-j*.2],[s*.19,-1.29,.13-j*.18],[s*.05,-1.81,.19-j*.18],[s*.21,-2.18,.04-j*.17]]
tube(lock,j%2?0x41221a:hair,.171,p)
tube(lock,0x693921,.017,p.map(([x,y,z])=>[x+s*.06,y,z+.156]))
}
for(let j=0;j<5;j++)tube(head,j%2?0x45251d:hair,.152,[[-.18, .872,.397-j*.115],[s*.36,.907,.431-j*.12],[s*.764,.621,.4-j*.098],[s*.91,.046,.222-j*.139]])
let shoe=group(root)
egg(shoe,navy,0,.103,.111,.253,.082,.421);egg(shoe,white,0,.192,.099,.244,.154,.391)
for(let j=0;j<3;j++)egg(shoe,navy,0,.337-j*.013,.09+j*.082,.116,.014,.018)
legs.push({s,shoe,thigh:segment(root,blue,.282,.211),shin:segment(root,blue,.213,.152),knee:egg(root,blue,0,0,0,.214,.214,.214)})
let hand=group(root)
arms.push({s,hand,upper:segment(root,skin,.159,.119),sleeve:segment(root,blue,.212,.194),fore:segment(root,skin,.126,.096),joint:egg(root,skin,0,0,0,.128,.129,.129)})
if(s<0){egg(hand,skin,0,0,0,.175,.183,.147);for(let j=0;j<4;j++)egg(hand,skin,-.112+j*.075,.054,.108,.047,.096,.059);egg(hand,skin,.14,.06,.079,.076,.119,.078)}
}
let glove=arms[1].hand,mitt=group(glove)
egg(glove,leather,0,0,0,.352,.328,.191);egg(glove,0x4e2516,0,.074,.106,.254,.22,.112)
for(let j=0;j<4;j++){let x=j*.138-.112;egg(mitt,leather,x,.272,.007,.106,.312-j*.028,.119).rotation.z=-x;egg(mitt,hair,x*1.22,.451-j*.028,.11,.086,.021,.022)}
egg(glove,leather,-.276,.13,.088,.137,.276,.144).rotation.z=.51
let ball=group(root);egg(ball,0xf2ff28,0,0,0,.17,.17,.17)
for(let s of [-1,1])tube(ball,0xb33419,.008,Array.from({length:33},(_,j)=>{let a=j*pi/16,x=s*(.087+.031*cos(2*a)),d=Math.sqrt(.029-x*x);return [x,d*sin(a),d*cos(a)]}))
let shadow=egg(scene,new T.MeshBasicMaterial({color:0x010514,transparent:true,opacity:.5}),0,.05,0,1.24,.084,.3)
let bits=Array.from({length:65},(_,j)=>mesh(scene,new T.BoxGeometry(.066,.144,.015),[white,blue,0xffdf47][j%3]))
let start,said=false,voice=true
function draw(t){
const S=(a,b)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)},pulse=(a,b,c)=>S(a,b)-S(b,c)
let walk=S(0,1.8),stride=sin(walk*2*pi),jump=pulse(7.4,7.76,8.12),pump=pulse(7.17,7.72,8.09)+pulse(8,8.41,8.88),toss=S(1.94,2.39)-S(2.48,3.19),catching=S(2.5,3.41)-S(3.62,4.3),talk=S(4,4.3)-S(6.87,7.12),wink=pulse(8.33,8.46,8.69),air=S(2.34,2.52)-S(3.48,3.85)
let scale=.62+.38*walk,yy=3.12+.033*sin(3*t)+.098*Math.abs(stride)-.19*pulse(1.66,2,2.32)-.17*pulse(7,7.36,7.54)+.54*jump-.11*pulse(8,8.11,8.23)
root.scale.setScalar(scale);root.position.set(.08*stride,1.82*(1-walk),0);root.rotation.y=.35*(1-walk)+stride*.14
body.position.y=yy;body.rotation.z=-.049*stride+.038*pump
head.rotation.set(-.29*air+.07*sin(8*t)*talk,.15*sin(4*t)*talk-.14*toss,.081*sin(t*2)+.13*wink)
mouth.scale.y=.51+.43*pump+talk*(.54+.42*sin(t*27))
eyes.forEach(({s,eye,iris,brow},j)=>{eye.scale.y=1-.95*Math.max(pulse(1.61,1.7,1.8),pulse(3.64,3.73,3.82),pulse(6,6.1,6.18),s<0?wink:0)+.09*air;iris.position.y=.042*air;brow.position.y=.081*(air+pump)+.039*sin(t*6)*talk*s;locks[j].rotation.z=.064*stride+s*.15*jump+.024*sin(t*3)})
for(let {s,shoe,knee,thigh,shin} of legs){
let hip=V(s*.306,yy-.844,0),foot=V(s*.439,.232+.22*Math.max(0,s*stride)+.57*jump,.48*s*stride+.36*jump*s)
shoe.position.copy(foot).y-=.23;shoe.rotation.y=s*.19
let k=knee.position;k.lerpVectors(hip,foot,.5);k.z+=.12+.23*Math.max(0,s*stride)+.24*jump+.1*pump
link(thigh,hip,k);link(shin,k,foot)
}
let u=Math.min(1,Math.max(0,(t-2.4)/1.12))
for(let {s,hand,upper,sleeve,fore,joint} of arms){
let a=V(s*.525,yy+.38,.01),w=hand.position
w.set(s*.82,yy-.77,.31-.42*s*stride)
if(s<0){w.lerp(V(-1.28,yy+.38,.75),toss);w.lerp(V(-1.54+.12*sin(13*t),yy+.97,.48),talk);w.lerp(V(-1.47,yy+1.46,.56),pump)}
else w.lerp(V(1.15,yy+.32,.86),catching)
let mid=joint.position;mid.lerpVectors(a,w,.5);let bend=Math.sqrt(Math.max(.01,.71**2-a.distanceToSquared(w)/4))
mid.add(V(s*(w.y>a.y?.89:.55),-.75,-.47).cross(w.clone().sub(a)).cross(w.clone().sub(a)).normalize().multiplyScalar(-bend))
link(upper,a,mid);link(sleeve,a,a.clone().lerp(mid,.63));link(fore,mid,w)
}
mitt.rotation.x=.94*S(3.51,3.7)
let bp=ball.position
if(t<2.4)bp.copy(arms[0].hand.position).add(V(0,.215,.04))
else if(t<3.52)bp.set(-1.28+2.43*u,3.74+.06*u+11.6*u*(1-u),.79+.32*u)
else bp.copy(glove.position).add(V(0,.16-.08*S(3.52,3.7),.25))
ball.rotation.z=-12*u;shadow.position.y=root.position.y+.05;shadow.scale.x=scale*(1.24-.24*jump)
bits.forEach((o,j)=>{let f=(t-7.53-j%9*.035);o.visible=f>0&&f<2.2;o.position.set((j%2?1:-1)*(.65+(j%19)*.122*f),2.4+(6+j%11*.51)*f-5.8*f*f,-.9);o.rotation.set(j+f*5,j,f*7)})
$('card').style.transform='rotateY('+(-65*walk)+'deg) translateX('+(-90*walk)+'%)';$('card').style.opacity=1-S(.19,1.48);r.domElement.style.opacity=S(0,.64)
let caption=t>=4&&t<7.25?'Hi, I’m Ailani! Number 33 for the Bulls.':t>=7.25&&t<9.4?'Go Bulls!':''
if($('line').textContent!==caption)$('line').textContent=caption
if(t>=4&&!said&&voice&&'speechSynthesis' in window){said=true;let msg=new SpeechSynthesisUtterance('Hi, I’m Ailani! Number thirty three for the Bulls. Go Bulls!');msg.lang='en-ZA';msg.voice=speechSynthesis.getVoices().find(v=>/Zira|Samantha|Hazel|Natasha/.test(v.name))||null;msg.pitch=1.16;speechSynthesis.speak(msg)}
r.render(scene,cam)
}
function loop(now){let t=(now-start)/1000;draw(t);if(t<10)requestAnimationFrame(loop);else{start=null;$('go').textContent='↻ Replay'}}
function play(){window.speechSynthesis?.cancel();said=false;let active=start!=null;start=performance.now();$('go').textContent='↻ Restart';if(!active)requestAnimationFrame(loop)}
$('go').onclick=play;stage.onclick=play;$('sound').onclick=()=>{voice=!voice;if(!voice)window.speechSynthesis?.cancel();$('sound').textContent=voice?'Voice on':'Voice off'}
let query=new URLSearchParams(location.search)
if(query.has('frame')){voice=false;draw(+query.get('frame'))}else if(query.has('play'))play()

