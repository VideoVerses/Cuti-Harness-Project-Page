const $ = s => document.querySelector(s)
const header = $('header')
function toggle(open){
  header.classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',open)
}
$('#menu').onclick=()=>toggle(!header.classList.contains('open'))
header.querySelectorAll('a').forEach(a=>a.onclick=()=>toggle(false))
function scrollState(){
  header.classList.toggle('solid',scrollY>40)
  const sections=[...document.querySelectorAll('section')]
  const active=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.4).pop()
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+active?.id))
}
addEventListener('scroll',scrollState)
scrollState()
const scenes=[
 ['15 sec','A wave of glass','At blue hour, send a wave of liquid glass down a city avenue. Freeze it mid-twist as the camera moves toward it.'],
 ['30 sec','Pick up the pace','Extend the sequence to 30 seconds. Keep the shots continuous and make the movement faster.'],
 ['45 sec','Enter the angel','Continue for another 15 seconds and bring an angel into the scene.'],
 ['60 sec','Above the clouds','Start from the previous final frame. Follow the angel for another 15 seconds, then fly ahead to reveal heaven.'],
 ['3 min','Through the ages','Follow the angel through prehistoric, ancient, early modern and contemporary worlds. Export a three-minute cut.']
]
const src=i=>'assets/glass-tide-turn-'+(i+1)+'.mp4'
const cover=$('#cover'),clip=$('#clip')
let current=0
function select(i,auto){
  const resume=!cover.paused
  current=(i+5)%5
  const n=current+1
  if(cover.getAttribute('src')!==src(current))cover.src=src(current)
  if(resume)cover.play().catch(()=>{})
  $('#scene').textContent='Glass Tide · Turn 0'+n
  $('#count').textContent='0'+n+' / 05'
  clip.src=src(current)
  if(auto)clip.play().catch(()=>{})
  const [duration,title,brief]=scenes[current]
  $('#duration').textContent='Turn 0'+n+' · '+duration+' edit'
  $('#shot').textContent=title
  $('#prompt').textContent=brief
  $('#compare').hidden=!current
  mark('#turns',current)
}
function mark(id,i){
  $(id).querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
function buttons(id,labels,fn){
  labels.forEach((label,i)=>{
    const b=document.createElement('button')
    b.textContent=label
    b.onclick=()=>fn(i)
    $(id).append(b)
  })
}
buttons('#turns',scenes.map((_,i)=>'Turn 0'+(i+1)),i=>select(i,true))
select(0,false)
$('#prev').onclick=()=>select(current-1,false)
$('#next').onclick=()=>select(current+1,false)
cover.loop=true
$('#play').onclick=()=>cover.paused?cover.play():cover.pause()
cover.onplay=cover.onpause=()=>{
  $('#play').textContent=cover.paused?'▶':'Ⅱ'
  $('#play').setAttribute('aria-label',cover.paused?'Play background clip':'Pause background clip')
}
const dialog=$('dialog')
$('#compare').onclick=()=>{
  clip.pause()
  $('#pair').innerHTML=[current-1,current].map(i=>'<div>Turn 0'+(i+1)+' · '+scenes[i][1]+'<video controls muted playsinline src="'+src(i)+'"></video></div>').join('')
  dialog.showModal()
  $('#replay').click()
}
$('#replay').onclick=()=>document.querySelectorAll('#pair video').forEach(v=>{v.currentTime=0;v.play()})
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>$('#pair').replaceChildren()
const revision=['TS ReqSat RS CR TA RIA','Turn success · Requirement satisfaction · Revision success · Correct reuse · Timeline accuracy · Reference input accuracy']
const foundation='VideoWeaver–Foundation', evolved='VideoWeaver–Evolved', ours='Cuti Harness'
const studies=[
 ['Multi-turn revision','On MultiTurnVideo-Bench, Cuti Harness completed 80% of turns successfully, 14.74 percentage points above VideoWeaver–Evolved.',...revision,[
 [foundation,54.74,90.13,57.14,88.37,88.52,87.84],[evolved,65.26,93.11,67.35,98.84,96.72,100],['OpenMontage',40,70.09,26.53,56.98,50.82,72.56],[ours,80,96.64,77.55,100,98.36,100]]],
 ['Long-form generation','35 multi-shot stories from ViMax-Bench, evaluated with adapted LoCoT2V-Eval tools.','OA FGA CC BC WE HERD','Overall alignment · Fine-grained alignment · Character consistency · Background consistency · Warping-based frame consistency · Human expectation realization degree',[
 ['ViMax',81.23,42.42,46.55,99.32,98.55,93.24],['MovieAgent',50.14,34.22,9.91,99.17,98.38,82],[foundation,88.14,63.87,57.79,99.35,98.53,94.10],[evolved,85,61,58.63,99.34,98.56,92],[ours,90.66,67.97,64.39,99.35,98.62,95.43]]],
 ['Ablation','Removing either persistent dependencies or dynamic plan updates reduced revision success to 65.31%.',...revision,[
 ['Without persistent dependencies',68.42,93.58,65.31,91.86,91.80,95.12],['Without PlanPatch updates',72.63,94.8,65.31,98.84,93.44,99.39],[ours,80,96.64,77.55,100,98.36,100]]],
 ['Human evaluation','15 participants reviewed 12 cases covering 35 scored turns and 115 items per method.','IA IP ESC NC PT','Intent alignment · Multi-turn intent preservation · Edit scope control · Narrative clarity · Pacing and transition naturalness',[
 [evolved,4.21,4.53,4.5,4.32,3.6],['OpenMontage',4.13,4.4,4.42,4.14,3.58],[ours,4.22,4.58,4.56,4.5,3.69]]]
]
function study(i){
  const [name,caption,metrics,legend,rows]=studies[i]
  mark('#studies',i)
  $('#caption').textContent=caption
  $('#legend').textContent=(i===3?'Ratings from 1 to 5':'Scores × 100')+'. Higher is better. '+legend+'.'
  $('table').setAttribute('aria-label',name)
  $('table').innerHTML='<thead><tr><th>Method</th>'+metrics.split(' ').map(m=>'<th>'+m+' ↑</th>').join('')+'</tr></thead><tbody>'+rows.map(([method,...values])=>'<tr class="'+(method===ours?'best':'')+'"><th scope="row">'+method+'</th>'+values.map(v=>'<td>'+v.toFixed(2)+'</td>').join('')+'</tr>').join('')+'</tbody>'
}
buttons('#studies',studies.map(s=>s[0]),study)
study(0)
$('.actions a[href="#showreel"]').onclick=()=>$('#reel').play()
$('#history').onclick=()=>select(4,true)
document.addEventListener('play',event=>{
  if(event.target.closest('#pair'))return
  document.querySelectorAll('main video').forEach(v=>{if(v!==event.target)v.pause()})
},true)

// Groups of four embedded keyframes in the paper's two qualitative figures.
const examples=[
 ['Cup','Local revision','OpenMontage','Original · T2','Revision · T3','Change blue to red while keeping the cup’s shape.','A handle appeared.','The cup stayed handleless.'],
 ['Tea','Edit scope','VideoWeaver Evolved','Original · T2','Revision · T4','Keep the scene focused on tea.','A record appeared beside the tea.','Only the tea setting remained.'],
 ['Vase','Motion','VideoWeaver Evolved','0.25 s','4.75 s','Rotate the vase during the shot.','The vase barely turned.','The rotation is visible.'],
 ['Bouquet','Reference use','OpenMontage','Reference','Output','Use the bouquet reference for the new shot.','The required inputs were omitted.','The execution record confirms the reference inputs.'],
 ['Tea & record','Timeline','OpenMontage','First sample','Second sample','Alternate tea and record shots twice using historical footage.','Only tea was shown.','Both shots were reused in the requested order.'],
 ['Coats','Version reuse','OpenMontage','First sample','Second sample','Assemble the yellow coat shot followed by the navy version.','Both samples show yellow.','The sequence changes from yellow to navy.']
]
function frames(index,method){
  const row=examples[index]
  return '<div class="frames">'+[0,1].map(j=>{
    const file='assets/frame'+(index*4+method*2+j)+'.jpeg'
    return '<a href="'+file+'" target="_blank"><img loading="lazy" alt="'+row[0]+' '+row[3+j]+'" src="'+file+'">'+row[3+j]+' ↗</a>'
  }).join('')+'</div>'
}
function capability(i){
  mark('#skills',i)
  const row=examples[i]
  $('#skillView').innerHTML='<h3>'+row[5]+'</h3>'+frames(i,1)+'<p class="note">Cuti Harness · '+row[7]+'</p><a href="#comparison" id="match">Compare this example ↓</a>'
  $('#match').onclick=()=>comparison(i)
}
function comparison(i){
  mark('#cases',i)
  const row=examples[i]
  $('#caseView').innerHTML='<p>'+row[5]+'</p><div class="films">'+[0,1].map(m=>'<article><h3>'+(m?'Cuti Harness':row[2])+'</h3>'+frames(i,m)+'<p class="note">'+row[6+m]+'</p></article>').join('')+'</div>'
}
buttons('#skills',examples.map(x=>x[1]),capability)
buttons('#cases',examples.map(x=>x[0]),comparison)
capability(0)
comparison(0)

const walkthroughReady=false
const chapters=[
 [0,'Start a project','Launch Video Studio and open the creation page. Keep the same project open for all revisions.'],
 [15,'Describe the film','“Create a 10-second film at sunrise. Show a robot approaching a flower, then watering it. Use the same robot in both shots.”'],
 [40,'Review the first cut','Play both shots. Check the robot’s appearance and the order of the actions before requesting a change.'],
 [65,'Revise one shot','“Keep the first shot unchanged. In the second shot, move closer to the flower as the water lands.”'],
 [95,'Check and export','Compare the first shot with the original, then review the new close-up. Export the approved cut as an MP4 and play it back.']
]
const stamp=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
if(walkthroughReady){
  $('#recording').innerHTML='<video controls playsinline preload="metadata" poster="assets/walkthrough.jpg" src="assets/walkthrough.mp4"><track kind="captions" srclang="en" label="English" src="assets/walkthrough.vtt" default></video>'
}
const tutorial=$('#recording video')
function chapter(i){
  mark('#chapters',i)
  if(tutorial)return
  const [sec,title,body]=chapters[i]
  $('#stepTime').textContent=stamp(sec)+' · Step 0'+(i+1)
  $('#stepTitle').textContent=title
  $('#stepText').textContent=body
}
buttons('#chapters',chapters.map(([t,title])=>stamp(t)+'   '+title),i=>{
  chapter(i)
  if(tutorial){tutorial.currentTime=chapters[i][0];tutorial.play()}
})
if(tutorial)tutorial.ontimeupdate=()=>chapter(chapters.findLastIndex(([t])=>t<=tutorial.currentTime))
chapter(0)
