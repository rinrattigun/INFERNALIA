window.InfernaliaLoading=Object.freeze({
 show(label='Рождение новой судьбы…'){
  let el=document.getElementById('infernal-loading');
  if(!el){
   el=document.createElement('div');el.id='infernal-loading';el.className='infernal-loading';el.setAttribute('role','status');el.setAttribute('aria-live','polite');
   el.innerHTML=`<div class="infernal-loading-inner">
   <svg class="soul-birth" viewBox="0 0 100 120" aria-hidden="true">
   <defs><radialGradient id="infernal-soul-glow"><stop stop-color="#fce8b6"/><stop offset=".45" stop-color="#bf825b"/><stop offset="1" stop-color="#6f3545" stop-opacity="0"/></radialGradient></defs>
   <g class="ring"><circle cx="50" cy="60" r="36" stroke="#ad8961" stroke-width=".8" fill="none" stroke-dasharray="3 5"/><circle cx="50" cy="60" r="30" stroke="#ad8961" fill="none"/><path d="M50 24L81 78L19 78Z M50 96L19 42L81 42Z" stroke="#ad8961" fill="none" stroke-width=".8"/></g>
   <g class="orb"><circle cx="50" cy="60" r="26" fill="url(#infernal-soul-glow)"/></g>
   <g class="core"><path d="M50 37L61 60L50 83L39 60Z" fill="#e1ae76"/><path d="M50 43L55 60L50 77L45 60Z" fill="#ffefc8"/></g>
   </svg>
   <div class="infernal-loading-title">✦ INFERNALIA ✦</div><div class="infernal-loading-text"></div><div class="infernal-loading-note">Искра рождается во тьме</div></div>`;
   document.body.append(el);
  }
  el.querySelector('.infernal-loading-text').textContent=label;el.hidden=false;
 },
 hide(){const el=document.getElementById('infernal-loading');if(el)el.hidden=true}
});
