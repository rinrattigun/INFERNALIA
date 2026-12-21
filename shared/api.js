(function(root){
'use strict';
const origin='https://openrouter.ai',endpoint=origin+'/api/v1/chat/completions';
let secret='',model='',epoch=0;
const errors={400:'Неверные параметры или модель.',401:'Ключ не принят.',402:'Недостаточно средств.',403:'Доступ запрещён.',404:'Модель или приватный маршрут недоступны.',429:'Лимит запросов исчерпан.',503:'Провайдер временно недоступен.'};
async function request(url,key,opts={}){
const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),90000);
try{const r=await fetch(url,{method:opts.method||'GET',headers:{Authorization:'Bearer '+key,...(opts.body?{'Content-Type':'application/json'}:{})},...(opts.body?{body:JSON.stringify(opts.body)}:{}),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});
if(!r.ok)throw Error(errors[r.status]||'Ошибка API (HTTP '+r.status+').');try{return await r.json()}catch{throw Error('Некорректный ответ API.')}
}catch(e){if(e.name==='AbortError')throw Error('Время ожидания истекло. Запрос мог быть тарифицирован.');if(e instanceof TypeError)throw Error('Сетевой сбой или ограничения CORS.');throw e}finally{clearTimeout(timeout)}
}
function clear(){epoch++;secret='';model=''}
async function connect(key,chosen){clear();const ticket=epoch;key=String(key).trim();chosen=String(chosen).trim();if(!/^sk-or-[A-Za-z0-9_-]{10,}$/.test(key)||key.length>300)throw Error('Нужен отдельный ключ OpenRouter (sk-or-…).');if(!/^[A-Za-z0-9._:/-]{1,200}$/.test(chosen))throw Error('Укажите ID модели OpenRouter.');await request(origin+'/api/v1/key',key);if(ticket!==epoch)throw Error('Подключение отменено.');secret=key;model=chosen;return chosen}
async function generate(messages){if(!secret)throw Error('Подключите OpenRouter в настройках ИИ.');const ticket=epoch;const data=await request(endpoint,secret,{method:'POST',body:{model,messages,max_tokens:650,temperature:0.8,stream:false,provider:{data_collection:'deny',zdr:true}}});if(ticket!==epoch)throw Error('Подключение отключено.');const answer=data?.choices?.[0]?.message?.content;if(typeof answer!=='string'||!answer.trim())throw Error('Модель не вернула текст. Возможно, нет приватного маршрута.');return answer.trim()}
Object.defineProperty(root,'InfernaliaAI',{value:Object.freeze({connect,clear,generate,status:()=>({connected:!!secret,model})}),writable:false,configurable:false});
})(window);