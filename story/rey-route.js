(function(){
'use strict';
const $=id=>document.getElementById(id),story=window.InfernaliaReyStory,nodes=story.nodes;
const slotId=new URLSearchParams(location.search).get('slot');
const portraits={'Рей':['updated_02.jpg','Лан Рей Ин'],'Сора':['updated_15.jpg','Сора Лан'],'Джун':['updated_08.png','Джун Ин Фаврис'],'Лиа':['updated_01.jpg','Лиа Фаврис']};
let slot,save,trail=[],cursor=0,storageOK=true;
function report(text,error=false){$('status').textContent=text;$('status').classList.toggle('error',error)}
function persist(manual=false){
 if(!slot)return false;
 const state={...save,storyTrail:trail.slice(),storyCursor:cursor};
 try{slot=InfernaliaSaves.write(slot.id,state,slot.rev,manual);save=slot.auto;storageOK=true;report((manual?'Ручная точка сохранена':'Автосохранение')+' · '+new Date(slot.updatedAt).toLocaleTimeString('ru-RU'));return true}
 catch(e){storageOK=false;report('Не сохранено: '+(e.message||'ошибка хранилища')+'. Не закрывайте страницу.',true);return false}
}
function validTrail(list){if(!Array.isArray(list)||list[0]!==story.start||list.length>Object.keys(nodes).length)return false;return list.every((id,i)=>nodes[id]&&(!i||nodes[list[i-1]].next===id||nodes[list[i-1]].choices?.some(c=>c.to===id)))}
function openNew(){
 try{const newSlot=InfernaliaSaves.create({characterId:'char-02',characterName:'Лан Рей Ин Фаврис',mode:'lore',storyId:story.id,storyTrail:[story.start],storyCursor:0,turns:[],index:0,startedAt:Date.now(),needsReply:false});location.href='rey.html?slot='+encodeURIComponent(newSlot.id)}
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
 $('prev').disabled=cursor===0;$('next').disabled=!node.next;$('next').hidden=!!(node.choices||node.ending);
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
 if(!(node.next===to||node.choices?.some(c=>c.to===to))||!nodes[to])return;
 if(trail[cursor+1]!==to){trail=trail.slice(0,cursor+1);trail.push(to)}cursor++;draw();persist()
}
function previous(){if(cursor>0){cursor--;draw();persist()}}
function showHistory(){const list=$('historyList');list.replaceChildren();for(let i=0;i<=cursor;i++){const node=nodes[trail[i]],li=element('li');li.append(element('strong',node.speaker+': '),document.createTextNode(node.text));const selected=node.choices?.find(c=>c.to===trail[i+1]);if(i<cursor&&selected)li.append(element('p','Выбор: '+selected.label,'muted'));list.append(li)}$('stage').hidden=true;$('history').hidden=false;$('closeHistory').focus()}
function init(){
 try{InfernaliaSaves.migrate();slot=InfernaliaSaves.get(slotId)}catch(e){report('Не удалось открыть хранилище.',true);return}
 if(!slot){location.replace('../saves/index.html');return}
 save=slot.auto;if(save.storyId!==story.id){location.replace('../story/index.html?slot='+encodeURIComponent(slot.id));return}
 if(!validTrail(save.storyTrail)){report('Сохранение не распознано. Откройте сохранения или начните новое прохождение.',true);return}
 trail=save.storyTrail.slice();cursor=Number.isInteger(save.storyCursor)?Math.max(0,Math.min(save.storyCursor,trail.length-1)):trail.length-1;
 $('prev').onclick=previous;$('next').onclick=()=>advance(nodes[trail[cursor]].next);$('saveButton').onclick=()=>persist(true);$('historyButton').onclick=showHistory;
 $('closeHistory').onclick=()=>{$('history').hidden=true;$('stage').hidden=false;$('historyButton').focus()};
 document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||!$('history').hidden||['BUTTON','A','INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowLeft'){e.preventDefault();previous()}else if(e.key==='ArrowRight'&&nodes[trail[cursor]].next){e.preventDefault();advance(nodes[trail[cursor]].next)}});
 window.addEventListener('beforeunload',e=>{if(!storageOK){e.preventDefault();e.returnValue=''}});
 draw();report('Восстановлено · прохождение без API')
}
init();
})();
