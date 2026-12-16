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
  showExperiment(i)
}
buttons('#studies',studies.map(s=>s[0]),study)
$('.actions a[href="#video"]').onclick=()=>$('#reel').play()
$('#history').onclick=()=>select(4,true)
document.addEventListener('play',event=>{
  if(event.target.closest('#videoGrid'))return
  pauseGroup()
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
  $('#match').onclick=()=>{study(0);comparison(i);$('#comparison').open=true}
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

const demoReady=false
const chapters=[
  [0,'Overview','Watch selected films and meet Cuti Harness.'],
  [25,'Creation','Start with a brief in Video Studio, review the plan and follow the shots into the first cut.'],
  [55,'Revision','Change one scene, restore an earlier shot, rearrange the timeline and extend the same project.'],
  [115,'Method','Trace one edit through PlanDAG, VideoDAG and PlanPatch to see which tasks and assets change.'],
  [135,'Gallery','Explore more films and find the code for running Cuti Harness.']
]
const reel=$('#reel')
if(demoReady){
  reel.poster='assets/demo.jpg'
  reel.innerHTML='<track kind="captions" srclang="en" label="English" src="assets/demo.vtt" default>'
}else{
  reel.muted=true
  reel.setAttribute('aria-label','After the Rain preview')
}
$('#preview').hidden=demoReady
reel.src=demoReady?'assets/demo.mp4':'assets/demo-2-trailer.mp4'
const stamp=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
let activeChapter=-1
function chapter(i){
  if(i<0 || activeChapter===i)return
  activeChapter=i
  mark('#chapters',i)
  $('#chapterText').textContent=chapters[i][2]
}
buttons('#chapters',chapters.map(([t,title])=>stamp(t)+'\n'+title),i=>{
  chapter(i)
  if(demoReady){
    reel.currentTime=chapters[i][0]
    reel.play()
  }
})
if(demoReady)reel.ontimeupdate=()=>chapter(chapters.findLastIndex(([t])=>t<=reel.currentTime))
chapter(0)
function redirectOldDemo(){
  if(['#showreel','#walkthrough'].includes(location.hash))location.replace('#video')
}
addEventListener('hashchange',redirectOldDemo)
redirectOldDemo()
const multiCases=[
  {key:'timeline',title:'Shot order',metric:'TA',methods:['cuti','openmontage'],
   task:'Assemble four existing shots in order — tea, record, tea, record.',
   finding:'Cuti delivers all four shots. OpenMontage ends after a single tea shot. The archived execution records also confirm reuse of the original Cuti shots.',
   stops:[[2,'Tea 1'],[7,'Record 1'],[12,'Tea 2'],[17,'Record 2']]},
  {key:'coat',title:'Outfit recall',metric:'TA',methods:['cuti','openmontage'],
   task:'Turn 5 · Start with the yellow-coat walk, then reuse the earlier navy-coat shot of the subject looking up.',
   finding:'Cuti cuts from yellow to navy. OpenMontage delivers only a yellow-coat look-up shot and ends before the second shot.',
   stops:[[1,'Opening'],[4.5,'Before cut'],[8,'Second shot']]},
  {key:'vase',title:'Vase rotation',metric:'RS',methods:['cuti','videoweaver'],
   task:'Turn 3 · Rotate the vase in close-up while keeping its base on the table.',
   finding:'Watch the flower head. It turns from front-facing to nearly side-on in the Cuti shot while the base stays on the table. The change in VideoWeaver is smaller.'}
]
const longCases=[
  {key:'studio',title:'Home studio',metric:'BC',starts:[0,47],
   task:'Keep the same warm home studio, with acoustic panels, a recording desk and a patterned rug.',
   finding:'Look at the walls and floor. Cuti keeps the warm panels and patterned rug visible across the two excerpts. The later ViMax shot shows a white backdrop and large studio lights.'}
]
const metricNames={TA:'Timeline accuracy',RS:'Revision success',BC:'Background consistency',CC:'Character consistency'}
const methodNames={cuti:'Cuti Harness',openmontage:'OpenMontage',videoweaver:'VideoWeaver',movieagent:'MovieAgent',vimax:'ViMax'}
const grid=$('#videoGrid'), seek=$('#syncPosition'), playAll=$('#syncPlay')
let master,clips=[],playing=false,timer=0,limit=0
function pauseGroup(){
  playing=false
  cancelAnimationFrame(timer)
  clips.forEach(v=>v.pause())
  playAll.textContent='Play all'
}
function clock(t){
  seek.value=t
  clips.forEach(v=>v.closest('figure').classList.toggle('finished',t>=v.duration-.01 && v.duration<limit-.15))
  $('#syncClock').textContent=stamp(Math.floor(t))+' / '+stamp(Math.floor(limit))
}
function moveAll(t){
  if(!limit)return
  clips.forEach(v=>{
    v.currentTime=Math.min(t,v.duration)
    if(playing && t<v.duration && v.paused)v.play().catch(()=>{})
  })
  clock(Math.min(t,limit))
}
function tick(){
  if(!playing)return
  const t=master.currentTime
  if(t>=limit-.04 || master.ended){pauseGroup();clock(limit);return}
  for(const v of clips.filter(c=>c!==master && t<c.duration && !c.ended)){
    if(!v.seeking && Math.abs(v.currentTime-t)>.2)v.currentTime=t
  }
  clock(t)
  timer=requestAnimationFrame(tick)
}
function startGroup(){
  if(!limit || playing)return
  document.querySelectorAll('main video:not(#videoGrid video)').forEach(v=>v.pause())
  if(Number(seek.value)>=limit-.05)moveAll(0)
  playing=true
  playAll.textContent='Pause all'
  const group=clips
  Promise.all(group.filter(v=>v.duration>Number(seek.value)).map(v=>v.play())).catch(()=>{
    if(group===clips && playing){pauseGroup();$('#syncClock').textContent='Playback interrupted. Try again.'}
  })
  tick()
}
playAll.onclick=()=>playing?pauseGroup():startGroup()
$('#syncReset').onclick=()=>{pauseGroup();moveAll(0);startGroup()}
seek.oninput=()=>moveAll(Number(seek.value))
function showExperiment(i,task=0){
  pauseGroup()
  clips=[]
  grid.querySelectorAll('video').forEach(v=>{v.removeAttribute('src');v.load()})
  grid.replaceChildren()
  $('#comparison').hidden=i!==0
  $('#visual-results').hidden=i>1
  if(i>1)return
  const long=i===1
  const cases=long?longCases:multiCases
  const {key,task:brief,finding,metric,starts,stops,methods}=cases[task]
  $('#videoTasks').hidden=cases.length===1
  $('#videoTasks').replaceChildren()
  buttons('#videoTasks',cases.map(c=>c.title),j=>showExperiment(i,j))
  mark('#videoTasks',task)
  const benchmark=long?'ViMax-Bench · Home studio':'MultiTurnVideo-Bench'
  $('#metricLink').textContent=benchmark+' · '+metricNames[metric]+' ('+metric+')'
  const column=studies[i][2].split(' ').indexOf(metric)+1
  $('table').querySelectorAll('th,td').forEach(cell=>cell.classList.toggle('metric',cell.cellIndex===column))
  $('#taskPrompt').textContent=brief
  $('#videoFinding').textContent=finding
  const scope=starts?'Two six-second excerpts per method, aligned by time within each excerpt.':'Playback continues to the longest output. Shorter clips hold their final frame.'
  $('#videoProvenance').textContent='Selected GPT-6 Luna examples where Codex-based Cuti better satisfies the highlighted constraint. '+scope+' The table reports aggregate scores across the benchmark.'
  grid.className=starts?'excerptStudy':'longStudy'
  limit=0
  playAll.disabled=seek.disabled=$('#syncReset').disabled=true
  $('#syncClock').textContent='Loading…'
  seek.value=0
  $('#jumpTimes').replaceChildren()

  const points=stops||(starts?[[0,'Start'],[3.05,'Compare rooms'],[5.75,'End']]:[[0,'Start'],[2.5,'Middle'],[4.75,'End']])
  buttons('#jumpTimes',points.map(([t,label])=>label+' · '+(t%1?t+' s':stamp(t))),j=>moveAll(points[j][0]))
  const group=clips
  for(const id of methods||['cuti','vimax']){
    const method=methodNames[id]
    const row=document.createElement('article')
    row.innerHTML='<strong>'+method+'</strong>'
    grid.append(row)
    for(const part of starts||['']){
      const file='assets/'+key+(starts?part:'')+'-'+id+'.mp4'
      const label=starts?stamp(part)+' – '+stamp(part+6):'Delivered clip'
      const fig=document.createElement('figure')
      fig.innerHTML='<video muted playsinline preload="metadata" aria-label="'+method+' '+label+'"></video><a target="_blank" href="'+file+'">'+label+' ↗</a>'
      row.append(fig)
      const v=fig.querySelector('video')
      clips.push(v)
      v.onloadedmetadata=()=>{
        v.nextElementSibling.textContent=label+' · '+v.duration.toFixed(1)+' s ↗'
        if(group!==clips || !clips.every(c=>Number.isFinite(c.duration)))return
        master=clips.reduce((a,b)=>a.duration>=b.duration?a:b)
        limit=master.duration
        seek.max=limit
        playAll.disabled=seek.disabled=$('#syncReset').disabled=false
        clock(0)
      }
      v.onerror=()=>{if(group===clips){pauseGroup();$('#syncClock').textContent='Video unavailable'}}
      v.onclick=()=>playAll.click()
      v.src=file
    }
  }
}
study(0)

function openComparisonLink(){
  if(location.hash==='#comparison'){
    study(0)
    $('#comparison').open=true
    $('#comparison').scrollIntoView()
  }
}
addEventListener('hashchange',openComparisonLink)
openComparisonLink()
