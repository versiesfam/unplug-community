const $=id=>document.getElementById(id)
document.title=teamLabel+' • 2026'
document.querySelectorAll('h1').forEach(h=>h.textContent=teamLabel.toUpperCase())
$('views').insertAdjacentHTML('afterbegin',[1,2,3].map(n=>'<a class="teamLink" aria-current="'+(n===teamId)+'" href="?team='+n+'#field">Bulls '+n+'</a>').join(''))
const pos=['P','C','1B','2B','3B','SS','LF','CF','RF']
const slots=[[450,433],[541,722],[706,374],[562,299],[194,374],[338,299],[189,191],[450,105],[711,191]]
const batting=season.map((r,i)=>{
 const [ab,h,s,d,t,hr]=r.slice(18,24).map(Number),bb=+r[27],hp=+r[28],sf=+r[25]
 const tb=s+2*d+3*t+4*hr,obp=(h+bb+hp)/(ab+bb+hp+sf)
 return {i,ab,h,avg:ab?h/ab:null,slg:ab?tb/ab:null,obp:Number.isFinite(obp)?obp:null,ops:ab?obp+tb/ab:null,tb,rc:ab+bb?tb*(h+bb)/(ab+bb):null}
}).sort((a,b)=>(b.avg??-1)-(a.avg??-1)||b.ab-a.ab||a.i-b.i)
// Maximise documented innings across the nine defensive slots.
const memo=new Map()
function assign(j,used){
 if(memo.has(used))return memo.get(used)
 if(j===9)return {score:0,slots:[]}
 let best=null
 season[batting[j].i].slice(0,9).forEach((v,k)=>{
  if(used&(1<<k))return
  let points=+v||-100;let tail=assign(j+1,used|(1<<k))
  if(tail&&(!best||points+tail.score>best.score))best={score:points+tail.score,slots:[k,...tail.slots]}
 })
 memo.set(used,best);return best
}
const defence=assign(0,0).slots
const lineup=batting.map(({i},j)=>[i,defence[j]??-1])
function stats(title,keys,values){return '<small>'+title+'</small><div class="stats">'+keys.split(' ').map((k,j)=>'<div><small>'+k+'</small>'+(values[j]||'—')+'</div>').join('')+'</div>'}
$('team').innerHTML=stats('TSA CROSS OVER • RESERVE LADIES • TSHWANE','G PA AB H R RBI HR SB AVG SLG OB% FLD',totals)+'<p>Source · ' + teamLabel + ' final stats 2026. Asterisks are retained from the report.</p>'
$('team').insertAdjacentHTML('beforeend','<p>† Suggested position without recorded innings. #— means jersey number pending. Numbers come from the club’s 2026 roster.</p>')
const logo='<image href="bulls.png" x="-21" y="-21" width="42" height="42"/>'
$('bases').innerHTML=[[234,444],[450,261],[666,444],[450,658]].map(([x,y],i)=>'<g transform="translate('+x+' '+y+')"><path fill="white" stroke="#d6e3ed" stroke-width="3" d="'+(i===3?'M-30 -26H30V9L0 33L-30 9Z':'M0 -39L39 0L0 39L-39 0Z')+'"/>'+logo+'</g>').join('')
$('bench').innerHTML='<rect x="4" y="546" width="345" height="226" rx="18" fill="#092439" stroke="#4283a6" stroke-width="3"/><text x="176" y="575" text-anchor="middle" fill="#90eaff" font-size="19" font-weight="bold">BULLS • DUGOUT</text>'
$('rows').innerHTML='<div class="row"><b>#</b>Player<b>Pos</b>AVG</div>'
const athletes=lineup.map(([i,p],j)=>{
let k=j-9,cols=Math.ceil((names.length-9)/((names.length>15)?3:2)),[x,y]=p<0?[5+(k%cols+.5)*343/cols,(names.length>15?625:637)+Math.floor(k/cols)*(names.length>15?62:90)]:slots[p]
let row=document.createElement('button')
if(j===9)$('rows').insertAdjacentHTML('beforeend','<br><small>DUGOUT</small>')
row.className='row';row.innerHTML='<b>'+(p<0?'•':j+1)+'</b><span>'+names[i]+' <b>'+numberTag(i)+'</b>'+'</span><b>'+(pos[p]||'')+(p>=0&&!+season[i][p]?'†':'')+'</b>'+(season[i][34].replace(/^0/,'')||'—')
row.onclick=()=>details(i);$('rows').append(row)
let g=document.createElementNS('http://www.w3.org/2000/svg','g')
g.setAttribute('role','button');g.setAttribute('aria-label',names[i]);g.setAttribute('tabindex',0)
g.onclick=row.onclick;g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();details(i)}}
let label=p<0?names[i].split(' ')[0]+' '+numberTag(i):pos[p]+' • '+names[i].split(' ')[0],w=p<0?132:176
g.innerHTML='<title>'+names[i]+'</title><ellipse rx="24" ry="6" fill="#00182577"/><g stroke-linecap="round" stroke="#8ecff8" stroke-width="10"><path d="M-6 -17L-7 -3"/><path d="M6 -17L7 -3"/><path d="M-11 -35L-19 -22"/><path d="M11 -35L19 -22"/></g><rect x="-14" y="-42" width="28" height="28" rx="7" fill="#a5deff" stroke="#102849" stroke-width="3"/><circle cy="-51" r="13" fill="#d49367"/><path d="M-15 -52Q0 -82 15 -52H20" fill="#62bbfa" stroke="#071c38" stroke-width="5"/><text y="-22" text-anchor="middle" font-size="15" font-weight="900" fill="#041831">B</text><g class="tag"><rect x="'+(-w/2)+'" y="5" width="'+w+'" height="28" rx="10" fill="#041a31"/><text y="26" text-anchor="middle" font-weight="bold" font-size="'+(p<0?16:19)+'" fill="white">'+label+'</text></g>'
g.innerHTML=g.innerHTML.replace('>B</text>','>'+(numbers[i]??'B')+'</text>')
$('players').append(g)
return {g,row,x,y,p,j,limbs:g.querySelectorAll('g path'),tag:g.querySelector('.tag')}
})
let request
function run(){
cancelAnimationFrame(request)
let start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function tick(now){
let t=reduced?12:(now-start)/1000
$('note').textContent=t<2.8?teamLabel+' • Batting lineup':t<7?teamLabel+' take the field':'Select a player • View season stats'
athletes.forEach(({g,row,x,y,p,j,limbs,tag})=>{
row.style.opacity=t>j*.09?1:.08
let f=Math.min(1,Math.max(0,(t-2.8-j*.15)/(p<0?1.6:2.6))),u=f*f*(3-2*f),step=f===1?0:Math.sin(f*38)
g.style.visibility=f?'visible':'hidden'
g.setAttribute('transform','translate('+(450+(x-450)*u+(p<0?-43:24)*Math.sin(u*Math.PI))+' '+(807+(y-807)*u-5*Math.abs(step))+') scale('+(p<0?(names.length>15?.59:.8):1)+')')
limbs.forEach((l,k)=>l.setAttribute('transform','rotate('+step*(k===0||k===3?33:-33)+' 0 '+(k<2?-17:-35)+')'))
tag.style.opacity=Math.max(0,(f-.86)/.14)
})
if(t<7.1)request=requestAnimationFrame(tick)
}
tick(start)
}
$('enter').onclick=()=>{document.body.classList.add('open');run();$('play').focus({preventScroll:true})}
$('home').onclick=()=>{document.body.classList.remove('open');$('enter').focus()}
$('play').onclick=run
if(location.hash==='#field')$('enter').click()




