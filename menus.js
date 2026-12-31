'use strict'
function menuButton(parent,text,fn){
 const b=document.createElement('button')
 b.textContent=text;b.onclick=fn;parent.append(b)
 return b
}
function menuImage(node,key){
 node.style.setProperty('--scene','url("'+menuArt[key]+'")')
}
function mainMenu(){
 if(shop.open||logbook.open||state!=='ready')return
 weather.open=false;stopStick();for(const k in keys)keys[k]=false
 shop.classList.remove('atlas','trip')
 shop.innerHTML=`<div class="pauseScreen">
 <div class="mast"><div><small>Gippsland reserve</small><b>FISH HUNT <em>2027</em></b></div>
 <div class="profile"><label>Player name<input type="text" maxlength="24"></label><strong></strong></div>
 <button autofocus id="resumePlay">▶ &nbsp; Resume</button></div>
 <div class="menuBar"><button>Explore</button><button id="menuControls">Controls</button><button id="updateGame">Check for update</button><button id="redeemGame">Redeem code</button><span></span></div><div id="updateStatus" role="status" hidden></div>
 <div class="destGrid"></div><div class="controlGuide" hidden></div>
 </div>`
 const root=shop.firstElementChild,grid=root.querySelector('.destGrid'),guide=root.querySelector('.controlGuide')
 menuImage(root,'trees')
 root.querySelector('#redeemGame').onclick=()=>{shop.close();redeemMenu()}
 const update=root.querySelector('#updateGame')
 update.onclick=()=>checkGameUpdate(update,root.querySelector('#updateStatus'))
 const [home,controls]=root.querySelectorAll('.menuBar button')
 const swap=on=>{
  guide.hidden=!on;grid.hidden=on
  home.setAttribute('aria-pressed',!on);controls.setAttribute('aria-pressed',on)
  shop.scrollTop=0
 }
 home.onclick=()=>swap(false);controls.onclick=()=>swap(true);swap(false)
 root.querySelector('#resumePlay').onclick=()=>shop.close()
 root.querySelector('.profile strong').textContent=currency(balance())
 root.querySelector('.menuBar span').textContent=(career?'Career':'Free Roam')+'   /   Day '+(1+Math.floor((t+2100)/7200))+'   /   '+clock.textContent
 const input=root.querySelector('input')
 input.value=trips.player;input.oninput=()=>{trips.player=input.value.trim()||'Angler';saveTrip()}
 function tile(img,title,subtitle,fn){
  const b=menuButton(grid,title,()=>{shop.close();fn()})
  b.dataset.info=subtitle;menuImage(b,img)
 }
 if(!inCoast)tile('map','Map · Fast travel',visited.size+(visited.size===1?' stop visited':' stops visited'),showMap)
 tile('jobs','Fishing jobs',trips.job&&!trips.job.done?'Job in progress':'Earn rewards',jobsMenu)
 if(!inCoast)tile('truck','Outdoors','Garage & wildlife',()=>openOutdoors())
 tile('gear','Tackle shop','Gear & outfits',()=>openShop())
 tile('journal','Field journal',catches.length+' catches',()=>openJournal(catches.length-1))
 tile('pack','Backpack','Equip & switch',backpack)
 tile('beach',inCoast?'Beach · Return to lakes':'Beach · Boats','Breakwater coast',worldsMenu)
 if(diving)tile('swim','Surface','Return to shore',toggleDive)
 if(!inCoast)tile('camp','My trip','Camp, settings & saves',openTrip)
 tile('trees','Career & home','Level '+anglerLevel()+' · Property',careerPanel)
 tile('camp','Save slots','New game & continue',()=>startScreen(false))
 controlGuide(guide)
 shop.showModal();shop.scrollTop=0
}
function controlGuide(panel){
 const bindings={
  'iPad touch':[
   ['Move','Drag the left stick to walk, steer or swim.',94,574],
   ['Look','Swipe over the scene to aim. Pinch with two fingers to zoom.',526,350],
   ['Cast & reel','Hold to cast. Release in the green zone. Tap to strike and reel in short pulls.',681,705],
   ['Run','Tap Run to move faster.',94,484],
   ['Stow','Put the rod away to drive or paddle.',308,705],
   ['Tackle','Browse fishing gear and customise your outfit.',430,705],
   ['Bait','Switch bait before you cast.',557,705],
   ['Camera','Switch between first and third person.',819,53],
   ['Swim','Stow your rod near water and tap the Swim prompt. Look up or down to change depth.',512,590],
   ['Map','Open Menu, then Map to travel to a visited stop.',956,442],
   ['Menu','Pause the game and open these controls.',956,525],
   ['Journal','Review species, catches, wildlife and statistics.',944,53],
   ['Jump','Jump while on foot, including while running.',94,436],
   ['My trip','Manage camping, options and save files.',956,445]
  ],
  Keyboard:[['W A S D','Move or steer'],['Shift','Run'],['J','Jump'],['Drag / arrows','Look around'],['Space / left click','Cast, strike and reel'],['F','Retrieve line'],['H','Stow or equip'],['V','Camera'],['U / B','Swim / lakebed'],['I / L','Backpack / light'],['E','Interact'],['M / G','Map / Outdoors'],['P / Esc','My trip / Menu']],
  Controller:[['Left stick','Walk or steer'],['Right stick','Look around'],['A','Cast, reel or select'],['B','Swim or back'],['X','Stow rod'],['Y','Camera'],['LB','Backpack'],['RB','Flashlight'],['D-pad','Move between buttons'],['Start','Menu'],['Left stick click','Jump']]
 }
 const tabs=document.createElement('div'),body=document.createElement('div')
 tabs.className='guideTabs';panel.append(tabs,body)
 for(const [label,items] of Object.entries(bindings)){
  const tab=menuButton(tabs,label,()=>{
   for(const b of tabs.children)b.setAttribute('aria-pressed',b===tab)
   if(label!=='iPad touch'){
    body.innerHTML='<div class="keyChart">'+items.map(([key,desc])=>'<div><kbd>'+key+'</kbd>'+desc+'</div>').join('')+'</div>';return
   }
   body.innerHTML='<div class="touchLayout"><div class="tablet"><img alt="iPad in landscape showing the fishing controls"></div><div class="touchNotes"><h2>Touch controls</h2><div></div><p aria-live="polite"></p></div></div>'
   const tablet=body.querySelector('.tablet'),list=body.querySelector('.touchNotes div')
   tablet.querySelector('img').src=menuArt.tablet
   items.forEach(([title,desc,a,b],i)=>{
    function select(){
     for(const node of body.querySelectorAll('button'))node.setAttribute('aria-pressed',node===dot||node===row)
     body.querySelector('p').textContent=desc
    }
    const dot=menuButton(tablet,i+1,select),row=menuButton(list,(i+1)+'  '+title,select)
    dot.setAttribute('aria-label',title);dot.style.left=(a-(title==='Map'||title==='Swim'?39:0))/10.24+'%';dot.style.top=b/7.68+'%'
    if(!i)select();else{row.setAttribute('aria-pressed',false);dot.setAttribute('aria-pressed',false)}
   })
  })
 }
 tabs.firstChild.click()
}
function arrangeTrip(){
 const find=id=>shop.querySelector(id)
 const title=find('h2'),intro=find('p'),campTitle=find('h3'),choices=find('.choiceRow')
 const board=document.createElement('div')
 board.className='tripBoard'
 board.innerHTML='<div class="guideTabs"></div><div class="tripPages"></div>'
 const tabs=board.firstChild,pages=board.lastChild
 const oldHint=find('#fxTrip').parentNode.nextElementSibling
 oldHint.remove()
 function page(name,key,img,...nodes){
  const pane=document.createElement('div')
  const b=menuButton(tabs,name,()=>{
   for(const p of pages.children)p.hidden=p!==pane
   for(const button of tabs.children)button.setAttribute('aria-pressed',button===b)
   shop.scrollTop=0
  })
  b.id=key
  pane.className='tripPage'
  const banner=document.createElement('div')
  banner.className='tripBanner';menuImage(banner,img);banner.textContent=name
  pane.append(banner,...nodes);pages.append(pane)
  return pane
 }
 const save=find('#saveNow'),mode=find('#swapTrip'),events=find('#competitions')
 find('#garageBtn').remove()
 title.textContent='My trip'
 shop.querySelector('small').textContent=(career?'Career':'Free Roam')+' / '+currency(balance())
 page('Overview','tripHome','trees',intro,save,mode,events)
 page('Camping','tripCamp','camp',campTitle,find('#campInfo'),choices,find('#restTrip'))
 const settings=page('Settings','tripSettings','gear',find('#tipsTrip').parentNode,find('#fxTrip').parentNode)
 const graphics=document.createElement('label')
 graphics.textContent='Graphics quality '
 const select=quality.cloneNode(true);select.removeAttribute('id');select.value=quality.value
 select.onchange=()=>{quality.value=select.value;quality.onchange()}
 graphics.append(select);settings.append(graphics)
 menuButton(settings,'Controls',()=>{shop.close();mainMenu();shop.querySelector('#menuControls').click()})
 page('Save files','tripFiles','pack',find('#transfers'))
 shop.append(board)
 const start=padNear(x,z)>=0||ride?.v.kind==='ute'?1:0
 tabs.children[start].click()
}

async function checkGameUpdate(button,status){
 status.hidden=false
 const workers=navigator.serviceWorker
 if(!workers){status.textContent='Updates are available from the online game site.';return}
 button.disabled=true
 status.textContent='Checking for an update…'
 try{
  const registration=await workers.getRegistration()
  if(!registration)throw Error('No installation')
  if(!registration.waiting)await registration.update()
  const worker=registration.installing||registration.waiting
  if(!worker){
   status.textContent='You’re up to date.'
   return
  }
  if(worker.state==='installing'){
   status.textContent='Downloading the new version…'
   await new Promise((resolve,reject)=>{
    worker.addEventListener('statechange',function installed(){
     if(worker.state==='installing')return
     worker.removeEventListener('statechange',installed)
     if(worker.state==='redundant')reject(Error('Download interrupted'))
     else resolve()
    })
   })
  }
  if(worker.state==='redundant')throw Error('Update replaced')
  status.textContent='Update ready. Save your progress and restart to play the new version.'
  button.textContent='Save & update'
  button.onclick=()=>{
   try{saveTrip()}catch{status.textContent='Could not save. Free up device storage and try again.';return}
   button.disabled=true
   status.textContent='Restarting…'
   if(worker===workers.controller||worker.state==='activated'){location.reload();return}
   const restart=()=>location.reload()
   workers.addEventListener('controllerchange',restart,{once:true})
   worker.postMessage('APPLY_UPDATE')
   setTimeout(()=>{
    workers.removeEventListener('controllerchange',restart)
    status.textContent='Progress saved. Close all game windows and reopen to finish updating.'
    button.disabled=false
   },15000)
  }
 }catch{
  status.textContent='Could not check for updates. Check your connection and try again.'
 }finally{button.disabled=false}
}

async function rewardDigest(value){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}
function rewardSlot(){
 const profiles=JSON.parse(localStorage.getItem('fh27-profiles')||'[]')
 return profiles.find(profile=>profile.id===saveId)?.name||'Original'
}
async function rewardError(code,player,slot){
 const phrase=code.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g,'')
 if(await rewardDigest(phrase)!=='b72fe2aded52cba4048779aacb8810545d27dd6a7741eecf983aec823a08b755')
  return 'Code not recognised. Check the spelling and digits.'
 for(const label of [player,slot]){
  const name=label.normalize('NFKC').toLowerCase().replace(/[\s\u200b-\u200f]/g,'')
  if(await rewardDigest(name)==='a79473bccc5f8bd087898349787eb1d2bf9a8cd6934b46394c75694ce5fd64ff')return ''
 }
 return 'Code recognised, but this player and save slot do not match. Check Menu → Save slots.'
}
function redeemMenu(){
 lifePanel('Redeem code','camp')
 shop.querySelector('button').onclick=()=>{shop.classList.remove('life');shop.close();mainMenu()}
 const form=document.createElement('form')
 form.id='rewardForm'
 form.innerHTML='<strong></strong><label for="rewardCode">Enter your one-time game code</label><input id="rewardCode" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="32" required autocapitalize="characters" placeholder="ENTER CODE"><button type="submit">Redeem</button><output role="status"></output>'
 shop.append(form)
 const input=form.querySelector('input'),submit=form.querySelector('button'),status=form.querySelector('output')
 const describe=()=>form.querySelector('strong').textContent=trips.player+' · Save '+rewardSlot()+' · '+(career?'Career':'Free Roam')+' · '+currency(balance())
 describe()
 const key=slotKey('fh27-reward-1')
 function used(){return trips.reward1||localStorage.getItem(key)}
 function finish(text){
  status.textContent=text
  input.disabled=submit.disabled=true
 }
 if(used())finish('This save has already redeemed the code.')
 form.onsubmit=async event=>{
  event.preventDefault()
  if(submit.disabled)return
  submit.disabled=true
  const player=trips.player,slot=rewardSlot(),before=balance()
  try{
   const problem=await rewardError(input.value,player,slot)
   if(!shop.open||!form.isConnected)return
   if(used())return finish('This save has already redeemed the code.')
   if(problem){status.textContent=problem;return}
   if(player!==trips.player||slot!==rewardSlot()||balance()!==before){
    status.textContent='Save changed. Reopen the menu and try again.'
    return
   }
   if(restoring||inCoast&&!localStorage.getItem(slotKey('fh27-trip')))throw Error('Save unavailable')
   const original=trips.prizes
   localStorage.setItem(key,'1')
   trips.prizes+=20000
   trips.reward1=true
   try{saveTrip()}catch(error){
    trips.prizes=original
    delete trips.reward1
    localStorage.removeItem(key)
    throw error
   }
   refreshKit();describe();input.value=''
   finish('$20,000 added. Saved balance '+currency(balance())+'.')
  }catch{
   status.textContent='Could not complete redemption. Check device storage and reopen the game.'
  }finally{submit.disabled=input.disabled}
 }
}
