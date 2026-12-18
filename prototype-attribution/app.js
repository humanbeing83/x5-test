// Данные демонстрационные. Наборы окон вложены; определения частот и дедупликация заказов требуют подтверждения.
const source=[
 {id:'321312',name:'Пятёрочка | Весенние предложения',client:'Марс',status:'Завершено',period:'01.04.2026–30.04.2026',ads:[
  {id:'321313',name:'Шоколад Mars | Баннер',impressions:180000,clicks:7200,spend:90000,first:0,last:0,storyClicks:0,clickOrders:[360,480,600],viewOrders:[270,360,450],clickValue:[216000,288000,360000],viewValue:[162000,216000,270000]},
  {id:'321314',name:'Сладкие моменты | Сторис',impressions:120000,clicks:4800,spend:60000,first:100000,last:62000,storyClicks:3500,clickOrders:[240,320,400],viewOrders:[180,240,300],clickValue:[144000,192000,240000],viewValue:[108000,144000,180000]}]},
 {id:'321420',name:'Перекрёсток | Выгодные покупки',client:'Danone',status:'Завершено',period:'01.03.2026–31.03.2026',ads:[
  {id:'321421',name:'Йогурты | Главная страница',impressions:220000,clicks:5500,spend:77000,first:0,last:0,storyClicks:0,clickOrders:[220,330,440],viewOrders:[330,440,550],clickValue:[132000,198000,264000],viewValue:[198000,264000,330000]},
  {id:'321422',name:'Завтраки | Сторис',impressions:80000,clicks:2400,spend:32000,first:68000,last:40000,storyClicks:1800,clickOrders:[96,144,192],viewOrders:[120,160,200],clickValue:[57600,86400,115200],viewValue:[72000,96000,120000]}]},
 {id:'321590',name:'Пятёрочка | Напитки к лету',client:'Добрый',status:'Активно',period:'01.06.2026–30.06.2026',ads:[
  {id:'321591',name:'Добрый | Баннер в каталоге',impressions:150000,clicks:4500,spend:45000,first:0,last:0,storyClicks:0,clickOrders:[180,270,360],viewOrders:[150,225,300],clickValue:[90000,135000,180000],viewValue:[75000,112500,150000]}]},
 {id:'321675',name:'Перекрёсток | Товары для дома',client:'Unilever',status:'Остановлено',period:'01.02.2026–28.02.2026',ads:[
  {id:'321676',name:'Уход за домом | Баннер',impressions:95000,clicks:1900,spend:28500,first:0,last:0,storyClicks:0,clickOrders:[57,76,95],viewOrders:[95,133,171],clickValue:[34200,45600,57000],viewValue:[57000,79800,102600]}]}
];
const sum=(items,key)=>items.reduce((n,i)=>n+(i[key]||0),0);
function aggregate(items){const r={};['impressions','clicks','spend','first','last','storyClicks'].forEach(k=>r[k]=sum(items,k));for(const k of ['clickOrders','viewOrders','clickValue','viewValue'])r[k]=[0,1,2].map(i=>items.reduce((n,x)=>n+x[k][i],0));return r}
const number=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n);
const rub=n=>n==null?'—':new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n)+' ₽';
const percent=n=>n==null?'—':new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n)+' %';
const ratio=(a,b)=>b?a/b:null;
const columns=[
 ['Показы',d=>number(d.impressions),'impressions'],['Клики',d=>number(d.clicks),'clicks'],['CTR',d=>percent(d.impressions?d.clicks/d.impressions*100:null),'ctr'],['CPM',d=>rub(d.impressions?d.spend/d.impressions*1000:null),'cpm'],['CPC',d=>rub(ratio(d.spend,d.clicks)),'cpc'],['Затраты',d=>rub(d.spend),'spend'],['Период',(_,r)=>r.period,'period'],['Клиент',(_,r)=>r.client,'client'],['Частота клика',()=> '—','frequencyClick'],['Частота показа',()=> '—','frequencyView'],['Показ первого слайда',d=>d.first?number(d.first):'—','first'],['Показ последнего слайда',d=>d.last?number(d.last):'—','last'],['Клики по кнопке на слайде',d=>d.storyClicks?number(d.storyClicks):'—','storyClicks']
];
for(const [metric,label] of [['orders','Заказы'],['cr','CR'],['cpa','CPA'],['value','Стоимость заказов'],['drr','ДРР']])for(const [type,title] of [['click','кликов'],['view','показов']])for(const [i,days] of [1,3,7].entries())columns.push([`${label} из ${title}, ${days} ${days===1?'день':days===3?'дня':'дней'}`,d=>{const o=d[type+'Orders'][i],v=d[type+'Value'][i],base=type==='click'?d.clicks:d.impressions;if(metric==='orders')return number(o);if(metric==='value')return rub(v);if(metric==='cr')return percent(base?o/base*100:null);if(metric==='cpa')return rub(ratio(d.spend,o));return percent(v?d.spend/v*100:null)},`${metric}-${type}-${days}`]);
const collapsedGroups = new Set(['orders','cpa','cr','value','drr'].flatMap(metric=>['click','view'].map(type=>metric+'-'+type)));
const selectedWindows = new Map();

const metricLabels = {orders:'Заказы',cpa:'CPA',cr:'CR',value:'Стоимость заказов',drr:'ДРР'};
function groupKey(key){const parts=key.split('-');return parts.length===3?parts[0]+'-'+parts[1]:null}
const catalogGroups=[
 {name:'Основные показатели',keys:['period','client','impressions','clicks','ctr','spend','cpm','cpc','frequencyView','frequencyClick']},
 {name:'Конверсии',keys:['orders','cpa','cr','value','drr'].flatMap(metric=>[metric+'-click',metric+'-view'])},
 {name:'Сторис',keys:['first','last','storyClicks']}
];
const catalogKeys=catalogGroups.flatMap(group=>group.keys);
const defaultSelection=['period','client','impressions','clicks','ctr','spend','cpm','cpc',...catalogGroups[1].keys,'frequencyView','frequencyClick'];
const storageKey='x5-column-settings-v1';
const addedColumnsFeedback={pending:new Set(),active:new Set(),highlightTimers:new Map()};
function feedbackKey(key){return groupKey(key)||key}
function feedbackClass(key){return addedColumnsFeedback.active.has(feedbackKey(key))?' newly-added':''}
function clearAddedColumnsFeedback(){
 for(const timer of addedColumnsFeedback.highlightTimers.values())clearTimeout(timer);
 addedColumnsFeedback.highlightTimers.clear();addedColumnsFeedback.pending.clear();addedColumnsFeedback.active.clear();
}
function highlightVisibleColumns(){
 if(!addedColumnsFeedback.pending.size)return;
 const scroller=document.querySelector('#scroller'),fixed=head.querySelector('.campaign-heading');
 if(!fixed)return;
 const viewport=scroller.getBoundingClientRect(),left=Math.max(viewport.left,fixed.getBoundingClientRect().right);
 for(const key of [...addedColumnsFeedback.pending]){
  const column=head.querySelector('[data-column-key="'+CSS.escape(key)+'"]');
  if(!column)continue;
  const rect=column.getBoundingClientRect();
  if(rect.right<=left||rect.left>=viewport.right)continue;
  addedColumnsFeedback.pending.delete(key);addedColumnsFeedback.active.add(key);
  document.querySelectorAll('[data-column-key="'+CSS.escape(key)+'"]').forEach(cell=>cell.classList.add('newly-added'));
  const timer=setTimeout(()=>{
   addedColumnsFeedback.active.delete(key);addedColumnsFeedback.highlightTimers.delete(key);
   document.querySelectorAll('[data-column-key="'+CSS.escape(key)+'"]').forEach(cell=>cell.classList.remove('newly-added'));
  },1180);
  addedColumnsFeedback.highlightTimers.set(key,timer);
 }
}
let selectedColumns=[...defaultSelection];
try { const saved=JSON.parse(localStorage.getItem(storageKey)); if(Array.isArray(saved)&&saved.every(key=>catalogKeys.includes(key))&&new Set(saved).size===saved.length)selectedColumns=saved; } catch (_) {}
function metricName(key){
 const [metric,type]=key.split('-');
 if(type)return metricLabels[metric]+' из '+(type==='click'?'кликов':'показов');
 return columns.find(column=>column[2]===key)?.[0]||key;
}
function metricTooltipTitle(key){
 const basic={ctr:'CTR — кликабельность',cpm:'CPM — стоимость 1 000 показов',cpc:'CPC — стоимость клика'};
 if(basic[key])return basic[key];
 const [metric,type]=key.split('-');
 const names={orders:'Заказы',cpa:'CPA — стоимость заказа',cr:'CR — конверсия в заказ',value:'Стоимость заказов',drr:'ДРР — доля рекламных расходов'};
 return names[metric]&&type?names[metric]+' из '+(type==='click'?'кликов':'показов'):null;
}
function metricExplanation(key){
 const basic={
  ctr:'Доля кликов от числа показов. Клики / показы × 100%',
  cpm:'Затраты / показы × 1 000',
  cpc:'Средняя стоимость клика. Затраты / клики'
 };
 if(basic[key])return basic[key];
 const [metric,type]=key.split('-');
 if(!type)return null;
 const contact=type==='click'?'клика по рекламе':'показа рекламы';
 const base=type==='click'?'кликов':'показов';
 const descriptions={
  orders:`Число заказов после ${contact}.`,
  cpa:`Расходы на один заказ после ${contact}. Затраты / число заказов.`,
  cr:`Доля заказов после ${contact}. Заказы / число ${base} × 100%.`,
  value:`Сумма заказов рекламируемых товаров после ${contact}.`,
  drr:`Доля расходов в стоимости заказов после ${contact}. Затраты / стоимость заказов × 100%.`
 };
 return descriptions[metric]?descriptions[metric]+' Окно атрибуции — 1, 3 или 7 дней. Его можно выбрать в таблице':null;
}
function displayColumns(){
 return selectedColumns.flatMap(key=>{
  if(!key.includes('-'))return [columns.find(column=>column[2]===key)];
  return columns.filter(column=>groupKey(column[2])===key&&(!collapsedGroups.has(key)||column[2].endsWith('-'+(selectedWindows.get(key)||7))));
 });
}
const columnWidths = new Map();
const expandedGroupWidths = new Map();
const defaultColumnWidths={campaign:337,period:130,client:130,impressions:130,clicks:130,ctr:130,spend:130,cpm:130,cpc:130,frequencyView:150,frequencyClick:150,first:170,last:170,storyClicks:170};
function defaultWidth(key,label){return defaultColumnWidths[key]||130}
function collapsedMinWidth(key){
 const group=groupKey(key);
 if(!group||!collapsedGroups.has(group))return 80;
 const [metric,type]=group.split('-');
 const title=metricLabels[metric]+' из '+(type==='click'?'кликов':'показов');
 const canvas=document.createElement('canvas');
 const context=canvas.getContext('2d');
 context.font=getComputedStyle(head.querySelector('.group-heading')||head).font;
 return Math.ceil(context.measureText(title).width+50);
}
function effectiveWidth(key,label){
 const group=groupKey(key);
 if(group&&!collapsedGroups.has(group))return (expandedGroupWidths.get(group)||390)/3;
 return Math.max(key==='campaign'?200:collapsedMinWidth(key),columnWidths.get(key)||defaultWidth(key,label));
}
function updateColumnWidths(){
 const table=head.closest('table');
 let colgroup=table.querySelector('colgroup');
 if(!colgroup){colgroup=document.createElement('colgroup');table.prepend(colgroup)}
 const cols=[['Кампания',null,'campaign'],...displayColumns()];
 colgroup.innerHTML=cols.map(([label,,key])=>`<col style="width:${effectiveWidth(key,label)}px">`).join('');
 table.style.width=cols.reduce((sum,[label,,key])=>sum+effectiveWidth(key,label),0)+'px';
 const campaignWidth=columnWidths.get('campaign')||337;
 table.style.setProperty('--campaign-width',campaignWidth+'px');
 document.querySelector('.table-shell').style.setProperty('--campaign-width',campaignWidth+'px');
}
function installColumnResizing(){
 head.querySelectorAll('[data-resize]').forEach(handle=>{
  handle.addEventListener('click',event=>event.stopPropagation());
  handle.addEventListener('dblclick',event=>{event.preventDefault();event.stopPropagation();columnWidths.delete(handle.dataset.resize);updateColumnWidths()});
  handle.addEventListener('pointerdown',event=>{
   event.preventDefault();event.stopPropagation();
   const key=handle.dataset.resize;
   const startX=event.clientX;
   const startWidth=handle.parentElement.getBoundingClientRect().width;
   handle.setPointerCapture(event.pointerId);
   const minWidth=key==='campaign'?200:collapsedMinWidth(key);
   const maxWidth=key==='campaign'?600:480;
   const move=e=>{columnWidths.set(key,Math.min(maxWidth,Math.max(minWidth,Math.round(startWidth+e.clientX-startX))));updateColumnWidths()};
   const finish=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',finish);handle.removeEventListener('pointercancel',finish)};
   handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);
  });
 });
 head.querySelectorAll('[data-resize-group]').forEach(handle=>{
  const highlight=active=>head.querySelectorAll('[data-resize-group]').forEach(item=>{if(item.dataset.resizeGroup===handle.dataset.resizeGroup)item.classList.toggle('resize-active',active)});
  handle.addEventListener('pointerenter',()=>highlight(true));
  handle.addEventListener('pointerleave',()=>highlight(false));
  handle.addEventListener('click',event=>event.stopPropagation());
  handle.addEventListener('dblclick',event=>{event.preventDefault();event.stopPropagation();expandedGroupWidths.delete(handle.dataset.resizeGroup);updateColumnWidths()});
  handle.addEventListener('pointerdown',event=>{
   event.preventDefault();event.stopPropagation();
   const group=handle.dataset.resizeGroup,startX=event.clientX,startWidth=expandedGroupWidths.get(group)||390;
   handle.setPointerCapture(event.pointerId);
   const move=e=>{expandedGroupWidths.set(group,Math.min(1440,Math.max(240,Math.round(startWidth+e.clientX-startX))));updateColumnWidths()};
   const finish=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',finish);handle.removeEventListener('pointercancel',finish)};
   handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);
  });
 });
}
const state={open:new Set(),selected:new Set(),sort:null,asc:true};
const head=document.querySelector('#head'),body=document.querySelector('#body'),search=document.querySelector('#search'),status=document.querySelector('#status'),client=document.querySelector('#client');
for(const c of [...new Set(source.map(x=>x.client))])client.add(new Option(c,c));
function updateSortIndicators(){head.querySelectorAll('[data-sort]').forEach(button=>{const active=button.dataset.sort===state.sort;button.closest('th').classList.toggle('sorted',active);button.closest('th').setAttribute('aria-sort',active?(state.asc?'ascending':'descending'):'none');button.querySelector('.sort').textContent=active?(state.asc?'↑':'↓'):'↕'})}
function renderHead(){
 const cols=displayColumns();
 const campaign='<th rowspan="2" class="campaign-heading"><label><input class="check" type="checkbox" id="selectAll" aria-label="Выбрать все кампании"></label> <button id="expandAll" aria-label="Раскрыть все кампании">›</button> Кампания<span class="resize-handle" data-resize="campaign" aria-hidden="true"></span></th>';
 const single=([label,,key])=>`<th rowspan="2" class="sortable${feedbackClass(key)}" data-column-key="${feedbackKey(key)}" aria-sort="none"><button data-sort="${key}">${label}<span class="sort">↕</span></button><span class="resize-handle" data-resize="${key}" aria-hidden="true"></span></th>`;
 const sub=([label,,key])=>`<th class="sortable subheading${feedbackClass(key)}" data-column-key="${feedbackKey(key)}" aria-sort="none"><button data-sort="${key}">${key.split('-')[2]} ${key.endsWith('-1')?'день':key.endsWith('-3')?'дня':'дней'}<span class="sort">↕</span></button>${collapsedGroups.has(groupKey(key))?`<button type="button" class="window-toggle" data-window-group="${groupKey(key)}" aria-label="Выбрать окно атрибуции: ${label}" aria-haspopup="menu" aria-expanded="false"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span class="resize-handle" data-resize="${key}" aria-hidden="true"></span>`:key.endsWith('-7')?`<span class="resize-handle" data-resize-group="${groupKey(key)}" aria-hidden="true"></span>`:''}</th>`;
 let top='',bottom='';
 for(let i=0;i<cols.length;){
  const group=groupKey(cols[i][2]);
  if(!group){top+=single(cols[i]);i++;continue}
  const groupCols=cols.filter(c=>groupKey(c[2])===group);
  const [metric,type]=group.split('-');
  const title=metricLabels[metric]+' из '+(type==='click'?'кликов':'показов');
  const closed=collapsedGroups.has(group);
  top+=`<th class="group-heading${feedbackClass(group)}" data-column-key="${group}" colspan="${groupCols.length}" scope="colgroup"><div class="group-heading-content"><div class="group-title-area"><span title="${title}">${title}</span></div><button class="group-toggle" data-group="${group}" aria-expanded="${!closed}" aria-label="${closed?'Развернуть':'Свернуть'} ${title}">${closed?'+':'−'}</button></div>${!closed?`<span class="resize-handle" data-resize-group="${group}" aria-hidden="true"></span>`:''}</th>`;
  bottom+=groupCols.map(sub).join('');
  i+=groupCols.length;
 }
 head.innerHTML='<tr class="heading-top">'+campaign+top+'</tr><tr class="heading-bottom">'+bottom+'</tr>';
 document.querySelector('#expandAll').onclick=()=>{state.open=state.open.size===source.length?new Set():new Set(source.map(x=>x.id));render()};
 document.querySelector('#selectAll').onchange=e=>{visible().forEach(x=>e.target.checked?state.selected.add(x.id):state.selected.delete(x.id));render()};
 head.querySelectorAll('.group-toggle').forEach(b=>b.onclick=()=>{closeWindowMenu();const group=b.dataset.group;if(collapsedGroups.has(group)){collapsedGroups.delete(group)}else{collapsedGroups.add(group);if(groupKey(state.sort||'')===group&&!state.sort.endsWith('-'+(selectedWindows.get(group)||7)))state.sort=null}renderHead();render();head.querySelector(`[data-group="${group}"]`)?.focus()});
 head.querySelectorAll('.window-toggle').forEach(button=>button.onclick=event=>{event.stopPropagation();openWindowMenu(button)});
 head.querySelectorAll('[data-sort]').forEach(b=>b.closest('th').onclick=()=>{const key=b.dataset.sort;if(state.sort!==key){state.sort=key;state.asc=false}else if(!state.asc){state.asc=true}else{state.sort=null}updateSortIndicators();render()});
 updateColumnWidths();installColumnResizing();updateSortIndicators();
}
let windowMenu=null;
function closeWindowMenu(){if(windowMenu){windowMenu.remove();windowMenu=null}document.querySelectorAll('.window-toggle[aria-expanded="true"]').forEach(b=>b.setAttribute('aria-expanded','false'))}
function openWindowMenu(button){
 const wasOpen=button.getAttribute('aria-expanded')==='true';closeWindowMenu();if(wasOpen)return;
 const group=button.dataset.windowGroup;
 windowMenu=document.createElement('div');windowMenu.className='window-menu';windowMenu.setAttribute('role','menu');
 for(const days of [1,3,7]){
  const item=document.createElement('button');item.type='button';item.setAttribute('role','menuitemradio');item.setAttribute('aria-checked',String((selectedWindows.get(group)||7)===days));
  item.textContent=days+' '+(days===1?'день':days===3?'дня':'дней');
  item.onclick=()=>{selectedWindows.set(group,days);if(groupKey(state.sort||'')===group)state.sort=null;closeWindowMenu();renderHead();render();head.querySelector(`[data-window-group="${group}"]`)?.focus()};
  windowMenu.append(item);
 }
 document.body.append(windowMenu);const rect=button.getBoundingClientRect();
 windowMenu.style.left=Math.max(8,Math.min(rect.left,window.innerWidth-156))+'px';windowMenu.style.top=(rect.bottom+4)+'px';button.setAttribute('aria-expanded','true');
}
document.addEventListener('click',event=>{if(windowMenu&&!windowMenu.contains(event.target)&&!event.target.closest('.window-toggle'))closeWindowMenu()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&windowMenu){const button=document.querySelector('.window-toggle[aria-expanded="true"]');closeWindowMenu();button?.focus()}});
document.querySelector('#scroller').addEventListener('scroll',()=>{closeWindowMenu();highlightVisibleColumns()});
window.addEventListener('resize',highlightVisibleColumns);
function compareRows(a,b){const col=columns.find(c=>c[2]===state.sort),get=row=>col[1](row.ads?aggregate(row.ads):row,row),av=get(a),bv=get(b);if(av==='—'||bv==='—')return av==='—'?(bv==='—'?0:1):-1;let result;if(state.sort==='period'){const date=s=>s.split('–')[0].split('.').reverse().join('');result=date(av).localeCompare(date(bv))}else if(state.sort==='client'){result=av.localeCompare(bv,'ru')}else{const parse=s=>Number(s.replace(/\s/g,'').replace(',','.').replace(/[^\d.\-]/g,''));result=parse(av)-parse(bv)}return result*(state.asc?1:-1)}
function visible(){let rows=source.filter(c=>{const q=search.value.trim().toLowerCase();return (!q||[c.name,c.id,...c.ads.flatMap(a=>[a.name,a.id])].some(s=>s.toLowerCase().includes(q)))&&(status.value==='all'||c.status===status.value)&&(client.value==='all'||c.client===client.value)});if(state.sort)rows.sort(compareRows);return rows}
function cells(data,row){return displayColumns().map(([label,fn,key])=>{const value=fn(data,row);return `<td class="${label.length>23?'wide ':''}${state.sort===key?'sorted':''}${feedbackClass(key)}" data-column-key="${feedbackKey(key)}">${value==='—'?'<span class="muted">—</span>':label==='Период'&&value.includes('–')?value.replace('–','–<br>'):value}</td>`}).join('')}
function rowHtml(c,data,isChild=false){const badge=c.status==='Завершено'?'finished':c.status==='Остановлено'?'stopped':'';return `<tr class="${isChild?'child':''}"><td><div class="campaign-cell"><input type="checkbox" class="check row-check" data-id="${c.id}" aria-label="Выбрать ${c.name}" ${state.selected.has(c.id)?'checked':''}>${isChild?'<span style="width:16px"></span>':`<button class="expand" data-id="${c.id}" aria-expanded="${state.open.has(c.id)}" aria-label="${state.open.has(c.id)?'Свернуть':'Раскрыть'} ${c.name}">›</button>`}<div class="row-text"><div class="name">${c.name}</div><div class="badges"><span class="badge ${badge}">${c.status}</span><span class="id">id: ${c.id}</span></div></div></div></td>${cells(data,c)}</tr>`}
function render(){const rows=visible(),all=aggregate(rows.flatMap(c=>c.ads)),noColumns=selectedColumns.length===0;let html=rows.length?`<tr class="total"><td>Итого</td>${cells(all,{period:'—',client:'—'})}</tr>`:'';for(const c of rows){html+=rowHtml(c,aggregate(c.ads));if(state.open.has(c.id)){let ads=c.ads.map(a=>({...a,client:c.client,status:c.status,period:c.period}));if(state.sort)ads.sort(compareRows);for(const a of ads)html+=rowHtml(a,a,true)}}body.innerHTML=html;document.querySelector('#empty-columns').hidden=!noColumns;document.querySelector('#empty').hidden=!!rows.length;body.querySelectorAll('.expand').forEach(b=>b.onclick=()=>{state.open.has(b.dataset.id)?state.open.delete(b.dataset.id):state.open.add(b.dataset.id);render()});body.querySelectorAll('.row-check').forEach(b=>b.onchange=()=>b.checked?state.selected.add(b.dataset.id):state.selected.delete(b.dataset.id));}
search.oninput=render;status.onchange=render;client.onchange=render;document.querySelector('#reset').onclick=()=>{search.value='';status.value='all';client.value='all';updateCampaignClear();render()};
const dialog=document.querySelector('#columns-dialog');
const catalog=document.querySelector('#metric-catalog');
const selectedList=document.querySelector('#selected-columns');
const metricSearch=document.querySelector('#metric-search');
const selectAllMetrics=document.querySelector('#select-all-metrics');
function setupSearchClear(input){
 const button=input.parentElement.querySelector('.search-clear');
 const update=()=>{button.hidden=!input.value};
 input.addEventListener('input',update);
 button.addEventListener('click',()=>{input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()});
 update();
 return update;
}
const updateCampaignClear=setupSearchClear(search);
const updateMetricClear=setupSearchClear(metricSearch);

const metricTooltip=document.querySelector('#metric-tooltip');
let tooltipAnchor=null;
function setupScrollbar(scroller){
 const pane=scroller.parentElement;
 const track=pane.querySelector('.custom-scrollbar');
 const thumb=track.querySelector('.custom-scrollbar-thumb');
 function update(){
  const paneRect=pane.getBoundingClientRect(),scrollRect=scroller.getBoundingClientRect();
  const height=scroller.clientHeight,content=scroller.scrollHeight;
  track.style.top=(scrollRect.top-paneRect.top)+'px';
  track.style.height=height+'px';
  const overflow=content>height+1&&height>0;
  track.hidden=!overflow;
  if(!overflow)return;
  const thumbHeight=Math.min(height,Math.max(24,height*height/content));
  const range=content-height;
  thumb.style.height=thumbHeight+'px';
  thumb.style.transform=`translateY(${(height-thumbHeight)*scroller.scrollTop/range}px)`;
 }
 scroller.addEventListener('scroll',update,{passive:true});
 const resizeObserver=new ResizeObserver(update);resizeObserver.observe(scroller);resizeObserver.observe(pane);
 const mutationObserver=new MutationObserver(()=>requestAnimationFrame(update));mutationObserver.observe(scroller,{childList:true,subtree:true});
 thumb.addEventListener('pointerdown',event=>{
  if(event.button!==0)return;
  event.preventDefault();
  const startY=event.clientY,startScroll=scroller.scrollTop;
  const available=track.clientHeight-thumb.offsetHeight,scrollRange=scroller.scrollHeight-scroller.clientHeight;
  if(available<=0||scrollRange<=0)return;
  track.classList.add('is-dragging');thumb.setPointerCapture(event.pointerId);
  const move=e=>{scroller.scrollTop=startScroll+(e.clientY-startY)*scrollRange/available};
  const finish=()=>{track.classList.remove('is-dragging');thumb.removeEventListener('pointermove',move);thumb.removeEventListener('pointerup',finish);thumb.removeEventListener('pointercancel',finish)};
  thumb.addEventListener('pointermove',move);thumb.addEventListener('pointerup',finish);thumb.addEventListener('pointercancel',finish);
 });
 requestAnimationFrame(update);
}
setupScrollbar(catalog);setupScrollbar(selectedList);
let draftColumns=[];
let dragKey=null;
let dragPlaceholder=null;
let dragScrollFrame=null;
let dragPointerY=null;
const rowAnimations=new WeakMap();
function renderCatalog(){
 hideMetricTooltip();
 selectAllMetrics.checked=catalogKeys.every(key=>draftColumns.includes(key));
 selectAllMetrics.indeterminate=!selectAllMetrics.checked&&draftColumns.length>0;
 const query=metricSearch.value.trim().toLocaleLowerCase('ru');
 catalog.innerHTML='';
 let matches=0;
 for(const group of catalogGroups){
  const keys=group.keys.filter(key=>metricName(key).toLocaleLowerCase('ru').includes(query));
  if(!keys.length)continue;
  matches+=keys.length;
  const section=document.createElement('section');section.className='metric-group';
  const heading=document.createElement('label');heading.className='metric-group-heading';
  const check=document.createElement('input');check.type='checkbox';check.className='metric-check';check.dataset.group=group.name;check.checked=group.keys.every(key=>draftColumns.includes(key));check.indeterminate=!check.checked&&group.keys.some(key=>draftColumns.includes(key));check.setAttribute('aria-label','Выбрать группу '+group.name);
  check.onchange=()=>{const added=check.checked?group.keys.filter(key=>!draftColumns.includes(key)):[];if(check.checked)draftColumns.push(...added);else draftColumns=draftColumns.filter(key=>!group.keys.includes(key));refreshSelection(added)};
  const title=document.createElement('span');title.className='metric-group-title';title.textContent=group.name;
  heading.append(check,title);section.append(heading);
  for(const key of keys){
   const row=document.createElement('div');row.className='metric-option';
   const label=document.createElement('label');label.className='metric-option-label';
   const input=document.createElement('input');input.type='checkbox';input.className='metric-check';input.dataset.metric=key;input.checked=draftColumns.includes(key);input.onchange=()=>{if(input.checked)draftColumns.push(key);else draftColumns=draftColumns.filter(item=>item!==key);refreshSelection(input.checked?[key]:[])};
   const text=document.createElement('span');text.textContent=metricName(key);label.append(input,text);row.append(label);
   row.onclick=event=>{if(!event.target.closest('label, button'))input.click()};
   const explanation=metricExplanation(key);
   if(explanation){
    const info=document.createElement('button');info.type='button';info.className='metric-info';info.textContent='?';info.setAttribute('aria-label','О показателе '+metricName(key));
    info.addEventListener('mouseenter',()=>showMetricTooltip(info,key,explanation));
    info.addEventListener('mouseleave',()=>hideMetricTooltip(info));
    info.addEventListener('focus',()=>showMetricTooltip(info,key,explanation));
    info.addEventListener('blur',()=>hideMetricTooltip(info));
    info.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();if(tooltipAnchor===info)hideMetricTooltip(info);else showMetricTooltip(info,key,explanation)});
    row.append(info);
   }
   section.append(row);
  }
  catalog.append(section);
 }
 selectAllMetrics.closest('.select-all-metrics').hidden=matches===0;
 catalog.classList.toggle('is-empty',matches===0);
 if(!matches){
  const empty=document.createElement('div');empty.className='search-empty';empty.setAttribute('role','status');
  empty.innerHTML='<svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="17" cy="17" r="10" stroke="currentColor" stroke-width="2"/><path d="m24.5 24.5 8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Ничего не нашлось</span>';
  catalog.append(empty);
 }
}
function hideMetricTooltip(anchor){
 if(anchor&&tooltipAnchor!==anchor)return;
 if(tooltipAnchor)tooltipAnchor.removeAttribute('aria-describedby');
 tooltipAnchor=null;metricTooltip.hidden=true;
}
function showMetricTooltip(anchor,key,message){
 hideMetricTooltip();tooltipAnchor=anchor;
 const preventOrphans=text=>text.replace(/(^|\s)(в|во|с|со|к|ко|у|о|об|обо|из|за|на|по|от|до|для|без|при|под|над|и|а) +/giu,'$1$2 ');
 const heading=document.createElement('strong');heading.className='metric-tooltip-title';heading.textContent=preventOrphans(metricTooltipTitle(key));
 const description=document.createElement('span');description.className='metric-tooltip-description';description.textContent=preventOrphans(message);
 metricTooltip.replaceChildren(heading,description);metricTooltip.hidden=false;
 anchor.setAttribute('aria-describedby',metricTooltip.id);
 const rect=anchor.getBoundingClientRect(),dialogRect=dialog.getBoundingClientRect();
 const tip=metricTooltip.getBoundingClientRect(),gap=4;
 const x=rect.right+gap;
 const centeredY=rect.top+(rect.height-tip.height)/2;
 const y=Math.max(dialogRect.top+4,Math.min(centeredY,dialogRect.bottom-tip.height-4));
 metricTooltip.style.left=x+'px';metricTooltip.style.top=y+'px';
}
catalog.addEventListener('scroll',()=>hideMetricTooltip(),{passive:true});
window.addEventListener('resize',()=>hideMetricTooltip());
dialog.addEventListener('keydown',event=>{if(event.key==='Escape'&&tooltipAnchor){event.preventDefault();event.stopPropagation();hideMetricTooltip()}});
function moveColumn(from,to){if(from===to||from<0||to<0||to>=draftColumns.length)return;const [key]=draftColumns.splice(from,1);draftColumns.splice(to,0,key);renderSettings();selectedList.querySelector(`[data-key="${key}"] .drag-handle`)?.focus()}
function renderSelected(){
 selectedList.innerHTML='';
 selectedList.classList.toggle('is-empty',draftColumns.length===0);
 if(!draftColumns.length){
  const empty=document.createElement('div');empty.className='selected-empty';empty.setAttribute('role','status');
  empty.innerHTML='<svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M29 33V20c0-6.6-5.4-12-12-12H7m0 0 6-6M7 8l6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Выберите показатели слева</span>';
  selectedList.append(empty);return;
 }
 for(const key of draftColumns){
  const row=document.createElement('div');row.className='selected-column';row.dataset.key=key;row.draggable=true;
  row.ondragstart=event=>{
   dragKey=key;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',key);
   dragPlaceholder=document.createElement('div');dragPlaceholder.className='column-placeholder';dragPlaceholder.style.height=row.offsetHeight+'px';
   row.before(dragPlaceholder);requestAnimationFrame(()=>{if(dragKey===key)row.classList.add('dragging')});
  };
  row.ondragend=()=>{stopDragScroll();if(dragKey!==null){dragKey=null;dragPlaceholder=null;renderSelected()}};
  const handle=document.createElement('button');handle.type='button';handle.className='drag-handle';handle.textContent='⠿';handle.setAttribute('aria-label','Переместить '+metricName(key)+'; используйте Alt и стрелки вверх или вниз');handle.onkeydown=event=>{if(event.altKey&&(event.key==='ArrowUp'||event.key==='ArrowDown')){event.preventDefault();moveColumn(draftColumns.indexOf(key),draftColumns.indexOf(key)+(event.key==='ArrowUp'?-1:1))}};
  const label=document.createElement('span');label.className='selected-label';label.textContent=metricName(key);
  const remove=document.createElement('button');remove.type='button';remove.className='remove-column';remove.textContent='×';remove.setAttribute('aria-label','Убрать '+metricName(key));remove.onclick=()=>{draftColumns=draftColumns.filter(item=>item!==key);renderSettings()};row.append(handle,label,remove);selectedList.append(row);
 }
}
function placeDragPlaceholder(pointerY){
 if(!dragKey||!dragPlaceholder)return;
 const rows=[...selectedList.querySelectorAll('.selected-column:not(.dragging)')].filter(row=>row.dataset.key!==dragKey);
 const next=rows.find(row=>pointerY<row.getBoundingClientRect().top+row.offsetHeight/2);
 let currentNext=dragPlaceholder.nextElementSibling;
 if(currentNext?.dataset.key===dragKey)currentNext=currentNext.nextElementSibling;
 if(currentNext===next)return;
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const positions=reducedMotion?null:new Map(rows.map(row=>[row,row.getBoundingClientRect().top]));
 for(const row of rows)rowAnimations.get(row)?.cancel();
 selectedList.insertBefore(dragPlaceholder,next||null);
 if(positions)for(const row of rows){
  const delta=positions.get(row)-row.getBoundingClientRect().top;
  if(!delta)continue;
  const animation=row.animate([{transform:`translateY(${delta}px)`},{transform:'translateY(0)'}],{duration:180,easing:'cubic-bezier(.2, .7, .2, 1)'});
  rowAnimations.set(row,animation);
 }
}
function stopDragScroll(){
 if(dragScrollFrame!==null)cancelAnimationFrame(dragScrollFrame);
 dragScrollFrame=null;dragPointerY=null;
}
function autoScrollColumns(){
 dragScrollFrame=null;
 if(!dragKey||dragPointerY===null)return;
 const rect=selectedList.getBoundingClientRect();
 const edge=Math.min(100,rect.height/3);
 let speed=0;
 if(dragPointerY<rect.top+edge)speed=-Math.ceil(14*Math.min(1,(rect.top+edge-dragPointerY)/edge));
 else if(dragPointerY>rect.bottom-edge)speed=Math.ceil(14*Math.min(1,(dragPointerY-(rect.bottom-edge))/edge));
 if(!speed)return;
 const before=selectedList.scrollTop;
 selectedList.scrollTop+=speed;
 if(selectedList.scrollTop!==before){placeDragPlaceholder(dragPointerY);dragScrollFrame=requestAnimationFrame(autoScrollColumns)}
}
selectedList.addEventListener('dragover',event=>{
 if(!dragKey||!dragPlaceholder)return;
 event.preventDefault();event.dataTransfer.dropEffect='move';
 dragPointerY=event.clientY;
 placeDragPlaceholder(dragPointerY);
 if(dragScrollFrame===null)dragScrollFrame=requestAnimationFrame(autoScrollColumns);
});
selectedList.addEventListener('dragleave',event=>{
 if(!selectedList.contains(event.relatedTarget))stopDragScroll();
});
selectedList.addEventListener('drop',event=>{
 if(!dragKey||!dragPlaceholder)return;
 event.preventDefault();
 stopDragScroll();
 const key=dragKey;const rows=[...selectedList.children];
 const position=rows.slice(0,rows.indexOf(dragPlaceholder)).filter(row=>row.classList.contains('selected-column')&&row.dataset.key!==key).length;
 draftColumns=draftColumns.filter(item=>item!==key);draftColumns.splice(position,0,key);
 dragKey=null;dragPlaceholder=null;renderSettings();
 selectedList.querySelector(`[data-key="${key}"] .drag-handle`)?.focus();
});
function refreshSelection(added=[]){
 selectAllMetrics.checked=catalogKeys.every(key=>draftColumns.includes(key));
 selectAllMetrics.indeterminate=!selectAllMetrics.checked&&draftColumns.length>0;
 for(const check of catalog.querySelectorAll('[data-group]')){
  const group=catalogGroups.find(item=>item.name===check.dataset.group);
  check.checked=group.keys.every(key=>draftColumns.includes(key));
  check.indeterminate=!check.checked&&group.keys.some(key=>draftColumns.includes(key));
 }
 for(const check of catalog.querySelectorAll('[data-metric]'))check.checked=draftColumns.includes(check.dataset.metric);
 const scrollTop=selectedList.scrollTop;
 renderSelected();
 selectedList.scrollTop=scrollTop;
 if(added.length){
  const rows=added.map(key=>selectedList.querySelector('[data-key="'+CSS.escape(key)+'"]')).filter(Boolean);
  for(const row of rows)row.classList.add('just-added');
  if(rows.length){
   const listRect=selectedList.getBoundingClientRect();
   const firstRect=rows[0].getBoundingClientRect(),lastRect=rows[rows.length-1].getBoundingClientRect();
   const inset=16,available=selectedList.clientHeight-inset*2;
   let delta=0;
   if(lastRect.bottom-firstRect.top>available)delta=firstRect.top-listRect.top-inset;
   else if(lastRect.bottom>listRect.bottom-inset)delta=lastRect.bottom-(listRect.bottom-inset);
   else if(firstRect.top<listRect.top+inset)delta=firstRect.top-(listRect.top+inset);
   if(delta)selectedList.scrollTo({top:selectedList.scrollTop+delta,behavior:'smooth'});
  }
 }
}
function renderSettings(){renderCatalog();renderSelected()}
function closeSettings(){hideMetricTooltip();stopDragScroll();dialog.close();document.querySelector('#columns-settings').focus()}
document.querySelector('#columns-settings').onclick=()=>{draftColumns=[...selectedColumns];metricSearch.value='';updateMetricClear();renderSettings();dialog.showModal();metricSearch.focus()};
document.querySelector('#add-columns').onclick=()=>document.querySelector('#columns-settings').click();
metricSearch.oninput=renderCatalog;
selectAllMetrics.onchange=()=>{const added=selectAllMetrics.checked?catalogKeys.filter(key=>!draftColumns.includes(key)):[];if(selectAllMetrics.checked)draftColumns.push(...added);else draftColumns=[];refreshSelection(added)};
dialog.querySelector('.dialog-close').onclick=closeSettings;
dialog.querySelector('.dialog-cancel').onclick=closeSettings;
dialog.addEventListener('cancel',()=>setTimeout(()=>document.querySelector('#columns-settings').focus(),0));
dialog.addEventListener('click',event=>{if(event.target===dialog)closeSettings()});
dialog.querySelector('.dialog-reset').onclick=()=>{draftColumns=[...defaultSelection];renderSettings()};
const settingsToast=document.querySelector('#settings-toast');
let settingsToastTimer;
function showSettingsToast(){
 clearTimeout(settingsToastTimer);settingsToast.hidden=false;
 settingsToastTimer=setTimeout(()=>{settingsToast.hidden=true},4000);
}
dialog.querySelector('.dialog-apply').onclick=()=>{
 const previous=new Set(selectedColumns);
 const changed=selectedColumns.length!==draftColumns.length||selectedColumns.some((key,index)=>key!==draftColumns[index]);
 const added=draftColumns.filter(key=>!previous.has(key));
 clearAddedColumnsFeedback();
 selectedColumns=[...draftColumns];
 if(state.sort&&!displayColumns().some(column=>column[2]===state.sort))state.sort=null;
 try{localStorage.setItem(storageKey,JSON.stringify(selectedColumns))}catch(_){}
 closeSettings();
 if(added.length)addedColumnsFeedback.pending=new Set(added);
 renderHead();render();
 if(changed)showSettingsToast();
 if(!added.length)return;
 requestAnimationFrame(highlightVisibleColumns);
};
renderHead();render();
