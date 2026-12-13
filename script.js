const products = [
  {id:1, title:'Разделочная доска', cat:'Готовка', note:'Бамбук · Для нарезки и сервировки', price:1290, file:'doska', color:'#f4eadd'},
  {id:2, title:'Керамический чайник', cat:'Посуда', note:'Керамика · 1 литр', price:2450, file:'pot', color:'#e4eee8'},
  {id:3, title:'Кухонные полотенца', cat:'Текстиль', note:'100% хлопок · Набор из 4 штук', price:590, file:'towels', color:'#e8edf3'}
];
const el = id => document.getElementById(id);
const money = x => x.toLocaleString('ru-RU')+' ₽';
const dialog = document.querySelector('dialog');
let category = 'Все', timer;
const cart = {};
try {
  const saved = JSON.parse(localStorage.getItem('shopiee:cart') || '{}');
  for(const p of products) if(Number.isSafeInteger(saved[p.id]) && saved[p.id]>0 && saved[p.id]<=99) cart[p.id]=saved[p.id];
} catch {}
function announce(text) {
  clearTimeout(timer);
  el('toast').textContent=text;
  timer=setTimeout(()=>el('toast').textContent='',1900);
}
function catalog(){
  const direction=el('sort').value;
  const list=products.filter(p=>category==='Все'||p.cat===category);
  if(direction!=='base')list.sort((a,b)=>(a.price-b.price)*(direction==='up'?1:-1));
  el('items').innerHTML=list.map(p=>`<article>
    <figure style="background:${p.color}"><picture>
      <source srcset="media/${p.file}.webp" type="image/webp"><img src="media/${p.file}.jpg" alt="${p.title}">
    </picture></figure><h3>${p.title}</h3><p>${p.note}</p>
    <div class="bar"><strong>${money(p.price)}</strong><button class="add" data-id="${p.id}" aria-label="В корзину — ${p.title}">+ В корзину</button></div></article>`).join('');
}
for(const label of ['Все',...new Set(products.map(p=>p.cat))]){
  const btn=document.createElement('button');
  btn.textContent=label;
  btn.setAttribute('aria-pressed',String(label===category));
  btn.onclick=()=>{
    category=label;
    for(const b of el('filters').children)b.setAttribute('aria-pressed',String(b===btn));
    catalog();
  };
  el('filters').append(btn);
}
function refresh(){
  const picked=products.filter(p=>cart[p.id]>0);
  el('count').textContent=picked.reduce((n,p)=>n+cart[p.id],0);
  el('lines').innerHTML=picked.map(p=>`<div class="bar line"><div>${p.title}<br><b>${money(p.price*cart[p.id])}</b></div>
    <div class="step"><button data-id="${p.id}" data-change="-1" aria-label="Уменьшить — ${p.title}">−</button>
    ${cart[p.id]}<button data-id="${p.id}" data-change="1" aria-label="Увеличить — ${p.title}" ${cart[p.id]>=99?'disabled':''}>+</button></div></div>`).join('') || 'Корзина пока пуста';
  el('sum').textContent=money(picked.reduce((n,p)=>n+cart[p.id]*p.price,0));
  el('order').disabled=!picked.length;
  try {localStorage.setItem('shopiee:cart',JSON.stringify(cart))} catch {}
}
el('sort').onchange=catalog;
el('items').onclick=e=>{
  const id=e.target.dataset.id;
  if(!id)return;
  if(cart[id]>=99)return announce('В корзине уже 99 штук');
  cart[id]=(cart[id]||0)+1;
  refresh(); announce('Добавлено в корзину');
};
el('bag').onclick=()=>dialog.showModal();
el('lines').onclick=e=>{
  const {id,change}=e.target.dataset;
  if(!id)return;
  cart[id]+=Number(change);refresh();
  const next=el('lines').querySelector(`[data-id="${id}"][data-change="${change}"]:not(:disabled)`);
  (next||el('close')).focus();
};
el('close').onclick=()=>dialog.close();
el('order').onclick=()=>{
  for(const p of products)delete cart[p.id];
  refresh();dialog.close();announce('Пробный заказ оформлен. Спасибо!');
};
catalog();refresh();
