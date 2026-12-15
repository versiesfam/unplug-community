const boardData={
 Batting:{
 rows:batting,
 columns:[['avg','AVG','Batting average',3],['slg','SLG','Slugging',3],['ops','OPS','On-base plus slugging',3],['tb','TB','Total bases'],['rc','RC','Runs Created',2],['obp','OBP','On-base percentage',3],['ab','AB','At-bats'],['h','H','Hits']],
 note:'No minimum at-bats. The lineup breaks AVG ties by more at-bats, then original roster order. Rankings use unrounded values.',
 method:'AVG = H / AB. Total bases = singles + 2 × doubles + 3 × triples + 4 × home runs. SLG = TB / AB. OBP = (H + BB + HBP) / (AB + BB + HBP + SF). OPS = OBP + SLG. Bill James’s basic Runs Created estimate is TB × (H + BB) / (AB + BB). It excludes baserunning. <a href="https://www.mlb.com/glossary/advanced-stats/runs-created" target="_blank" rel="noopener">Formula reference</a>.'
 },
 Fielding:{
 rows:season.map((r,i)=>{let [po,a,e,dp]=r.slice(10,14).map(Number),tc=po+a+e;return {i,po,a,e,dp,tc,fld:tc?(po+a)/tc:null,ip:r.slice(0,9).reduce((s,v)=>s+Number(v),0)}}),
 columns:[['fld','FLD','Fielding percentage',3],['po','PO','Putouts'],['a','A','Assists'],['tc','TC','Total chances'],['ip','INN','Innings'],['dp','DP/TP','Double / triple plays'],['e','E','Errors',0,true]],
 note:'FLD = (putouts + assists) / total chances. Players without a chance are unranked for FLD. Compare chances before judging tied percentages.'
 },
 Pitching:{
 rows:Object.entries(pitch).map(([i,[ip,pitches,bb,k,er,era]])=>({i:+i,ip,pitches,bb,k,er,era:era?+era:null,k7:ip?k*7/(Math.floor(ip)+Math.round((ip%1)*10)/3):null})),
 columns:[['era','ERA','Earned run average',3,true],['k','K','Strikeouts'],['ip','IP','Innings pitched'],['k7','K/7','Strikeouts per 7',2],['pitches','TP','Total pitches'],['bb','BB','Walks allowed',0,true],['er','ER','Earned runs',0,true]],
 note:'Pitching innings use .1 and .2 for one and two outs. ERA is earned runs per seven innings. Lower ERA is better. K/7 adjusts strikeouts for innings pitched.'
 },
 Catching:{
 rows:Object.entries(catchers).map(([i,[ict,bf,pb]])=>({i:+i,ict,bf,pb,rate:pb/bf})),
 columns:[['rate','PB/BF','Passed ball rate',3,true],['ict','ICT','Innings caught'],['bf','BF','Batters faced'],['pb','PB','Passed balls',0,true]],
 note:'Lower passed ball rate is better. PB/BF divides passed balls by batters faced. Catching innings come from the report’s catching section. Caught-stealing data was blank.'
 }
}
function drawBoard(category='Batting',key){
 const {rows,columns,note,method}=boardData[category]
 const active=columns.find(col=>col[0]===key)||columns[0]
 const sorted=([k,,,digits,low])=>[...rows].sort((a,b)=>a[k]==null?b[k]==null?0:1:b[k]==null?-1:(low?1:-1)*(a[k]-b[k])||a.i-b.i)
 const fmt=(r,[k,,,digits])=>r[k]==null?'—':r[k].toFixed(digits||0)
 const cards=columns.slice(0,category==='Batting'?5:4).map(col=>{
  const list=sorted(col),leader=list[0],ties=list.filter(r=>r[col[0]]===leader[col[0]])
  return '<button data-metric="'+col[0]+'" aria-pressed="'+(col===active)+'"><small>'+col[2]+'</small><strong>'+fmt(leader,col)+'</strong><span>'+ties.map(r=>names[r.i]).join(' · ')+'</span></button>'
 }).join('')
 const order=[active,...columns.filter(c=>c!==active)],k=active[0]
 let rank=0,last
 const table=sorted(active).map((r,j)=>{
  if(last!==r[k])rank=j+1
  last=r[k]
  return '<tr><td class="'+(rank===1?'top':'')+'">'+(last==null?'—':rank)+'</td><td class="person"><button data-player="'+r.i+'">'+names[r.i]+' '+numberTag(r.i)+'</button></td>'+order.map(c=>'<td class="'+(c===active?'selected':'')+'">'+fmt(r,c)+'</td>').join('')+'</tr>'
 }).join('')
 $('boards').innerHTML='<small>'+teamLabel.toUpperCase()+' &nbsp; / &nbsp; 2026 SEASON</small><h2>Leaderboards</h2><div class="categories">'+Object.keys(boardData).map(c=>'<button data-category="'+c+'" aria-pressed="'+(c===category)+'">'+c+'</button>').join('')+'</div><div class="leaders">'+cards+'</div><b>'+active[2]+' · '+(active[4]?'Lowest first':'Highest first')+'</b><p>'+note+' Select a column to rank by it or a player for highlights.</p><div class="scroll"><table><thead><tr><th>#</th><th class="person">Player</th>'+order.map(c=>'<th class="'+(c===active?'selected':'')+'"><button data-metric="'+c[0]+'" title="'+c[2]+'">'+c[1]+(c===active?(c[4]?' ↑':' ↓'):'')+'</button></th>').join('')+'</tr></thead><tbody>'+table+'</tbody></table></div>'+(method?'<details open><summary>How the numbers work</summary><p>'+method+'</p></details>':'')+'<p>'+teamLabel+' final stats 2026 • Current roster only. Equal values share rank. Blank counting cells are treated as zero.</p>'
}
$('boards').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {category,metric,player}=b.dataset
 if(player!=null)return details(+player)
 const current=document.querySelector('#boards [data-category][aria-pressed=true]').dataset.category
 drawBoard(category||current,metric)
}
function view(leaders){
 $('boards').hidden=!leaders
 $('fieldView').setAttribute('aria-pressed',!leaders)
 $('leaderView').setAttribute('aria-pressed',leaders)
 if(leaders)drawBoard()
 else run()
}
$('fieldView').onclick=()=>view(false)
$('leaderView').onclick=()=>view(true)
$('fieldView').setAttribute('aria-pressed',true)
if(location.hash==='#leaders'){document.body.classList.add('open');view(true)}

