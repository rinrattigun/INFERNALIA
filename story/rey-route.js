(function(){
'use strict';
const $=id=>document.getElementById(id),latest=window.InfernaliaReyStoryV2,legacy=window.InfernaliaReyStory;let story,nodes;
const params=new URLSearchParams(location.search),slotId=params.get('slot');
const portraits={'Рей':['updated_02.jpg','Лан Рей Ин'],'Сора':['updated_15.jpg','Сора Лан'],'Джун':['updated_08.png','Джун Ин Фаврис'],'Лиа':['updated_01.jpg','Лиа Фаврис']};
let slot,save,trail=[],cursor=0,storageOK=true;
function report(text,error=false){$('status').textContent=text;$('status').classList.toggle('error',error)}
function persist(manual=false){
 if(!slot)return false;
 const state={...save,storyTrail:trail.slice(),storyCursor:cursor};
 try{slot=InfernaliaSaves.write(slot.id,state,slot.rev,manual);save=slot.auto;storageOK=true;report((manual?'Ручная точка сохранена':'Автосохранение')+' · '+new Date(slot.updatedAt).toLocaleTimeString('ru-RU'));return true}
 catch(e){storageOK=false;report('Не сохранено: '+(e.message||'ошибка хранилища')+'. Не закрывайте страницу.',true);return false}
}
function score(list){const result={};for(const id of list){for(const [k,v] of Object.entries(nodes[id]?.effect||{}))result[k]=(result[k]||0)+v}return result}
function nextFor(node,list){
 if(!node)return null;
 if(!node.routes)return node.next||null;
 const totals=score(list);
 for(const rule of node.routes){
  if(rule.min&&!Object.entries(rule.min).every(([k,v])=>(totals[k]||0)>=v))continue;
  if(rule.compare&&(totals[rule.compare.left]||0)<(totals[rule.compare.right]||0)+(rule.compare.offset||0))continue;
  return rule.to
 }
 return null
}
function allowed(node,to,list){return !!nodes[to]&&(node.choices?node.choices.some(c=>c.to===to):nextFor(node,list)===to)}
function validTrail(list){if(!Array.isArray(list)||list[0]!==story.start||list.length>Object.keys(nodes).length)return false;return list.every((id,i)=>nodes[id]&&(!i||allowed(nodes[list[i-1]],id,list.slice(0,i))))}
function openNew(){
 try{const newSlot=InfernaliaSaves.create({characterId:'char-02',characterName:'Лан Рей Ин Фаврис',mode:'lore',storyId:latest.id,storyTrail:[latest.start],storyCursor:0,turns:[],index:0,startedAt:Date.now(),needsReply:false});location.replace('rey.html?v=10&slot='+encodeURIComponent(newSlot.id))}
 catch(e){report('Не удалось создать новый слот: '+(e.message||'ошибка хранилища'),true)}
}
function element(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
function draw(){
 const node=nodes[trail[cursor]];if(!node)return;
 $('location').textContent=node.scene;$('speaker').textContent=node.speaker;
 $('line').textContent=node.text;$('line').classList.remove('fade');void $('line').offsetWidth;$('line').classList.add('fade');
 const [file,name]=portraits[node.speaker]||portraits['Рей'];
 $('portrait').src='../characters/assets/'+file;$('portrait').alt=name;$('portraitName').textContent=name;
 $('portrait').onerror=()=>{$('portrait').hidden=true};$('portrait').onload=()=>{$('portrait').hidden=false};
 $('counter').textContent='Реплика '+(cursor+1);
 $('prev').disabled=cursor===0;$('next').disabled=!nextFor(node,trail.slice(0,cursor+1));$('next').hidden=!!(node.choices||node.ending);
 $('choices').replaceChildren();$('choices').hidden=!node.choices;
 if(node.choices)for(const choice of node.choices){
  const button=element('button',choice.label);button.type='button';if(trail[cursor+1]===choice.to)button.classList.add('selected');
  button.onclick=()=>advance(choice.to);$('choices').append(button)
 }
 $('ending').replaceChildren();$('ending').hidden=!node.ending;
 if(node.ending){
  const e=node.ending;$('ending').append(element('div',e.canon?'ОСНОВНАЯ ВЕТКА':'АЛЬТЕРНАТИВНЫЙ ФИНАЛ','badge'),element('h2',e.title),element('p',e.description));
  if(e.next)$('ending').append(element('p',e.next+' · продолжение в разработке','muted'));
  const replay=element('button','Начать заново');replay.type='button';replay.onclick=openNew;
  const menu=element('a','Вернуться в меню','back');menu.href='../menu.html';$('ending').append(replay,menu)
 }
}
function advance(to){
 const node=nodes[trail[cursor]];
 if(!allowed(node,to,trail.slice(0,cursor+1)))return;
 if(trail[cursor+1]!==to){trail=trail.slice(0,cursor+1);trail.push(to)}cursor++;draw();persist()
}
function previous(){if(cursor>0){cursor--;draw();persist()}}
function showHistory(){const list=$('historyList');list.replaceChildren();for(let i=0;i<=cursor;i++){const node=nodes[trail[i]],li=element('li');li.append(element('strong',node.speaker+': '),document.createTextNode(node.text));const selected=node.choices?.find(c=>c.to===trail[i+1]);if(i<cursor&&selected)li.append(element('p','Выбор: '+selected.label,'muted'));list.append(li)}$('stage').hidden=true;$('history').hidden=false;$('closeHistory').focus()}
function init(){
 if(!latest||!legacy){report('Не удалось загрузить сценарий. Обновите страницу.',true);return}
 if(params.get('new')==='1'&&!slotId){openNew();return}
 try{InfernaliaSaves.migrate();slot=InfernaliaSaves.get(slotId)}catch(e){report('Не удалось открыть хранилище.',true);return}
 if(!slot){location.replace('../saves/index.html?v=10');return}
 save=slot.auto;
 if(save.storyId===latest.id)story=latest;else if(save.storyId===legacy.id)story=legacy;
 else if(save.characterId==='char-02'&&save.mode==='lore'){
  $('rewriteButton').hidden=false;$('rewriteButton').onclick=openNew;$('line').textContent='Это сохранение старой демонстрации. Новая версия главы доступна отдельно, старые записи останутся в сохранениях.';report('Нажмите «Начать обновлённую главу».');return
 }else{location.replace('../story/index.html?v=10&slot='+encodeURIComponent(slot.id));return}
 nodes=story.nodes;
 if(story.id===legacy.id){$('rewriteButton').hidden=false;$('rewriteButton').onclick=openNew;}
 if(!validTrail(save.storyTrail)){report('Сохранение не распознано. Откройте сохранения или начните новое прохождение.',true);return}
 trail=save.storyTrail.slice();cursor=Number.isInteger(save.storyCursor)?Math.max(0,Math.min(save.storyCursor,trail.length-1)):trail.length-1;
 $('prev').onclick=previous;$('next').onclick=()=>advance(nextFor(nodes[trail[cursor]],trail.slice(0,cursor+1)));$('saveButton').onclick=()=>persist(true);$('historyButton').onclick=showHistory;
 $('closeHistory').onclick=()=>{$('history').hidden=true;$('stage').hidden=false;$('historyButton').focus()};
 document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||!$('history').hidden||['BUTTON','A','INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowLeft'){e.preventDefault();previous()}else if(e.key==='ArrowRight'&&nextFor(nodes[trail[cursor]],trail.slice(0,cursor+1))){e.preventDefault();advance(nextFor(nodes[trail[cursor]],trail.slice(0,cursor+1)))}});
 window.addEventListener('beforeunload',e=>{if(!storageOK){e.preventDefault();e.returnValue=''}});
 draw();report('Восстановлено · прохождение без API')
}
init();
})();
