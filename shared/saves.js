(function(root){
'use strict';
const prefix='infernalia_v07_slot_',legacy='infernalia_demo_save';
const copy=x=>JSON.parse(JSON.stringify(x));
const read=k=>{const v=localStorage.getItem(k);return v===null?null:JSON.parse(v)};
const valid=id=>typeof id==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(id);
function get(id){if(!valid(id))return null;const v=read(prefix+id);return v&&v.id===id&&v.auto?v:null}
function put(slot){localStorage.setItem(prefix+slot.id,JSON.stringify(slot));return slot}
function clean(s){const result={};for(const k of ['characterId','characterName','mode','customId','custom','opening','startedAt','turns','index','draft','needsReply','showPortrait','animate','storyId','storyTrail','storyCursor'])if(s[k]!==undefined)result[k]=copy(s[k]);if(result.custom){result.custom=Object.fromEntries(['id','name','race','age','appearance','personality','bio','abilities'].filter(k=>typeof result.custom[k]==='string').map(k=>[k,result.custom[k]]))}return result}
function migrate(){let old;try{old=read(legacy)}catch{return}if(!old||!old.characterId)return;if(!get('legacy-v06')){const t=Number(old.startedAt)||Date.now();put({id:'legacy-v06',createdAt:t,updatedAt:t,manualAt:t,rev:1,auto:clean(old),manual:clean(old)})}localStorage.removeItem(legacy)}
function list(){migrate();const rows=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(prefix)){try{const v=get(k.slice(prefix.length));if(v)rows.push(v)}catch{}}}return rows.sort((a,b)=>b.updatedAt-a.updatedAt)}
function create(state){migrate();const id=crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);const t=Date.now();return put({id,createdAt:t,updatedAt:t,rev:1,auto:clean(state),manual:null,manualAt:null})}
function write(id,state,rev,manual=false){const slot=get(id);if(!slot)throw Error('Слот удалён.');if(slot.rev!==rev)throw Error('Слот изменён в другой вкладке. Откройте его заново.');slot.auto=clean(state);slot.updatedAt=Date.now();slot.rev++;if(manual){slot.manual=copy(slot.auto);slot.manualAt=slot.updatedAt}return put(slot)}
function remove(id){if(!valid(id))throw Error('Неверный слот');localStorage.removeItem(prefix+id)}
root.InfernaliaSaves=Object.freeze({list,get,create,write,remove,migrate});
})(window);