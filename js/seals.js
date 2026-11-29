// ГОСТ 9833-73: tabulated selection, with no interpolation between sizes.
function sealNumber(v){return v===''?null:Number(String(v).replace(',','.'))}
function sealRange(r,group){const a=SEAL_SECTION_DEVIATIONS[r.d2][group-1];return {d1:r.d1==null?null:[r.d1+r.d1Lower,r.d1],d2:[r.d2+a[0],r.d2+a[1]]}}
function sealFilter(filters){return SEAL_RINGS.filter(r=>{
 if(filters.section&&r.d2!==+filters.section)return false;
 if(filters.status==='disputed'&&!r.issues.length)return false;
 if(filters.status==='confirmed'&&r.issues.length)return false;
 if(!filters.legacy&&r.notRecommended)return false;
 if(filters.q&&![r.code,...r.sourceCodes].some(code=>code.includes(filters.q.replace(/[–—\s]/g,'-').replace(/\./g,','))))return false;
 if(filters.d!=null&&r.d!==filters.d)return false;
 if(filters.D!=null&&r.D!==filters.D)return false;
 return true;
})}
function sealGroove(r,type,motion){if(type==='face')return motion==='static'?r.face:null;return r.radial[motion]||null}
function renderSeals(){
 const el=id=>document.getElementById(id),num=x=>x==null?'—':Number(x.toFixed(3)).toLocaleString('ru-RU'),src=(p,label)=>`<a href="assets/seals/source-${p}.png" target="_blank" rel="noopener">${label} · с. ${p-1} (PDF ${p})</a>`;
 const fit=(n,field)=>{const t=sealTolerance(n,field);if(!t)return '— требуется сверка';const signed=x=>x>0?'+'+num(x):x<0?'−'+num(-x):'0';return `<b>${num(n)} ${field}</b><span class="sealFitLimits">Отклонения: ${signed(t.upper)} / ${signed(t.lower)} мм<br>Пределы: ${num(t.min)}…${num(t.max)} мм</span>`};
 const diagram=(f,compact=false)=>{const m=SEAL_FIGURES[f];return `<figure class="sealFigure"><button type="button" class="sealImageButton" data-seal-image="assets/seals/figure-${f}.png" data-seal-caption="Оригинальный чертёж ${f} ГОСТ 9833-73" aria-label="Увеличить оригинальный чертёж ${f}"><img src="assets/seals/figure-${f}.png" width="${m.width}" height="${m.height}" alt="Оригинальный чертёж ${f} ГОСТ 9833-73" loading="lazy"/></button><figcaption>${compact?'Оригинальный чертёж '+f:`ГОСТ 9833-73 · черт. ${f} · ${src(m.page,'страница оригинала')}`}</figcaption></figure>`};
 if(el('seals').dataset.ready)return;
 el('seals').dataset.ready='true';
 el('sealSection').innerHTML='<option value="">Все сечения</option>'+SEAL_SECTIONS.map(s=>`<option value="${s}">d₂ = ${num(s)} мм</option>`).join('');
 el('sealCoverage').textContent=`Все ${SEAL_RINGS.length} строк основных таблиц ГОСТ 9833-73, 9 сечений. Канавки — по рекомендуемому приложению. Спорные поля отмечены отдельно и не участвуют в вычислениях.`;
 const issueHtml=r=>r.issues.length?`<details class="sealIssues"><summary>Требует сверки: ${r.issues.length} ${r.issues.length===1?'поле':'поля'}</summary><ul>${r.issues.map(i=>`<li>${i.text} ${src(i.page,'Оригинал')}</li>`).join('')}</ul></details>`:'';
 let selected=null,mode='rings',limit=40;
 function switchMode(v){mode=v;el('sealCatalogue').hidden=v!=='rings';el('sealGrooves').hidden=v!=='grooves';el('sealRingTab').classList.toggle('on',v==='rings');el('sealGrooveTab').classList.toggle('on',v==='grooves');if(v==='grooves')updateGroove();else el('sealGroup').options[0].disabled=false}
 function updateGroove(){
  const type=el('sealInstallation').value;
  const backupCount=Number(el('sealBackup').value||0);
  el('sealBackupInputs').hidden=!backupCount||type==='face';
  el('sealBackupSecond').hidden=backupCount!==2;
  const backupDiagram=()=>'<figure class="sealFigure"><button type="button" class="sealImageButton" data-seal-image="assets/seals/backup-installation.png" data-seal-caption="Оригинальный чертёж 2 — установка с защитными кольцами" aria-label="Увеличить схему с защитными кольцами"><img src="assets/seals/backup-installation.png" width="1040" height="510" alt="ГОСТ 9833-73, приложение, оригинальный чертёж 2 — установка с защитными кольцами" loading="lazy"/></button><figcaption>Оригинальный чертёж 2 · общая схема с защитными кольцами.</figcaption></figure>';
  const backupSource='<a href="assets/seals/backup-rules.png" target="_blank" rel="noopener">ГОСТ 9833-73, приложение, пп. 3.1–3.2 · с. 58 (PDF 59)</a>';
  const motion=el('sealMotion');const group=el('sealGroup');
  const staticOnly=type==='face'||(selected&&!selected.radial.dynamic);
  if(staticOnly)motion.value='static';
  motion.options[1].disabled=staticOnly;
  if(mode==='grooves'&&motion.value==='static')group.value='2';
  group.options[0].disabled=mode==='grooves'&&motion.value==='static';
  el('sealMotionHelp').textContent=type==='face'?'Торцевое уплотнение: неподвижное соединение.':selected&&!selected.radial.dynamic?'Для этого типоразмера таблица приводит только неподвижную установку.':'Подвижная и неподвижная установка имеют разные размеры канавки.';
  el('sealPressureControl').hidden=type==='face';
  el('sealFitResult').innerHTML='';
  if(selected&&type!=='face'){
   const f=sealMatingFit(type==='piston'?selected.D:selected.d,Number(el('sealPressure').value||5),motion.value);
   const precise=x=>Number(x.toFixed(6)).toLocaleString('ru-RU',{maximumFractionDigits:6});
   const range=(a,b)=>precise(a)+'…'+precise(b)+' мм';
   el('sealFitResult').innerHTML=f?`<h2>Посадка ${f.hole}/${f.shaft}</h2><p>${type==='piston'?'Поршень в цилиндре':'Шток в отверстии направляющей'} · номинальный диаметр ${num(f.nominal)} мм.</p><table class="dtable sealDimensions"><tbody><tr><td>${type==='piston'?'Цилиндр':'Отверстие направляющей'}</td><td>${fit(f.nominal,f.hole)}</td></tr><tr><td>${type==='piston'?'Поршень':'Шток'}</td><td>${fit(f.nominal,f.shaft)}</td></tr><tr><td>Диаметральный зазор</td><td>${range(f.min,f.max)}</td></tr><tr><td>Радиальный зазор (половина диаметрального)</td><td>${range(f.radialMin,f.radialMax)}</td></tr></tbody></table><details class="sealResultNotes"><summary>Источники и примечания</summary><p class="source">${src(24,'ГОСТ 9833-73, приложение, табл. 1 — выбор посадки')}. Отклонения: ГОСТ 25347-2013, <a href="https://files.stroyinf.ru/Data/569/56937.pdf#page=20" target="_blank" rel="noopener">табл. 6 — H</a>, <a href="https://files.stroyinf.ru/Data/569/56937.pdf#page=${f.rod.table===20?37:f.rod.table===21?38:39}" target="_blank" rel="noopener">табл. ${f.rod.table} — ${f.shaft}</a>.</p><p class="hint">Зазор рассчитан между сопряжёнными цилиндрическими поверхностями, не по размерам канавки. Радиальный зазор указан для соосных деталей. Выбор посадки не является проверкой допустимого давления для материала кольца.</p></details>`:'<p class="note">Посадка для этого диаметра требует сверки с таблицей ГОСТ.</p>';
  }
  if(!selected){el('sealGrooveResult').innerHTML='<p class="note">Выберите кольцо в справочнике и откройте его строку.</p>';return}
  const r=selected,g=sealGroove(r,type,motion.value),rg=sealRange(r,+group.value);
  el('sealRingDetail').innerHTML=`<h2>Кольцо ${r.code}</h2><p class="hint">ГОСТ 9833-73 · группа точности ${group.value}. Размеры свободного кольца и номиналы сопряжённых деталей.</p><table class="dtable sealDimensions"><tbody><tr><th>Свободный внутренний диаметр d₁</th><td>${num(r.d1)} мм</td></tr><tr><th>d₁ с допуском</th><td>${rg.d1?num(rg.d1[0])+'…'+num(rg.d1[1])+' мм':'— требуется сверка'}</td></tr><tr><th>Диаметр сечения d₂</th><td>${num(r.d2)} мм</td></tr><tr><th>d₂ с допуском</th><td>${num(rg.d2[0])}…${num(rg.d2[1])} мм</td></tr><tr><th>Шток d / цилиндр D</th><td>${num(r.d)} / ${num(r.D)} мм</td></tr></tbody></table><p class="source">${src(r.ringPage,'Размеры кольца — табл. '+r.ringTable)} · ${src(3,'Допуски сечения — табл. 1')}</p>${r.notRecommended?`<p class="note">Применять не рекомендуется: примечание к основной табл. ${r.ringTable}.</p>`:''}${issueHtml(r)}`;

  if(!g){el('sealGrooveResult').innerHTML=`<h2>${r.code}</h2><p class="note">${r.issues.some(i=>i.field==='face.code')?'Соответствие торцевой канавки не подтверждено: обозначения в таблицах расходятся.':'Для этого типоразмера торцевая канавка в таблицах ГОСТ не приведена.'}</p><details class="sealResultNotes"><summary>Источники и примечания</summary><p>${src([45,46,47,48,49,51,52,53,54][SEAL_SECTIONS.indexOf(r.d2)],'Таблицы торцевых канавок: проверьте оригинал')}</p></details>`;return}
  const backup=backupCount?sealBackupGroove(r,type,motion.value,backupCount,[el('sealBackupT1').value,el('sealBackupT2').value].slice(0,backupCount).map(sealNumber)):null;
  if(backup&&backup.error){el('sealGrooveResult').innerHTML=`<h2>Канавка с защитными кольцами</h2><p class="note">${backup.error}</p><p>Исходные размеры без защитных колец доступны при выборе «Без защитных колец».</p><details class="sealResultNotes"><summary>Источники и примечания</summary><p>${backupSource}</p></details>${backupDiagram()}`;return}
  const row=(a,b)=>`<tr><th scope="row">${a}</th><td>${b}</td></tr>`;
  let body='',figure=r.radial.figure;
  if(type==='face'){
   figure=r.face.figure;
   body=row('Внутренний диаметр канавки d₄',fit(g.d4,'h13'))+row('Наружный диаметр канавки D₂',fit(g.D2,'H11'))+row('Глубина по чертежу',num(g.depth)+'…'+num(g.depth+.1)+' мм (+0,1 / 0)')+row('Радиальная ширина (D₂ − d₄) / 2',g.D2==null||g.d4==null?'— требуется сверка':num((g.D2-g.d4)/2)+' мм · вычислено');
  }else{
   const [d3,D1,baseB]=g,b=backup?backup.width:baseB;
   body=(type==='piston'?row('Цилиндр D (номинал)',num(r.D)+' мм')+row('Дно наружной канавки d₃',fit(d3,'h9')):row('Шток d (номинал)',num(r.d)+' мм')+row('Дно внутренней канавки D₁',fit(D1,'H9')))+row(backup?'Ширина с защитными кольцами b′':'Ширина канавки b',fit(b,'H13'))+(backup?row('Табличная ширина без защиты b',num(baseB)+' мм')+row('Увеличение по п. 3.1',num(backup.addition)+' мм · сумма максимальных толщин'):'' )+row('Радиальная глубина '+(type==='piston'?'(D − d₃) / 2':'(D₁ − d) / 2'),(type==='piston'?d3:D1)==null?'— требуется сверка':num(type==='piston'?(r.D-d3)/2:(D1-r.d)/2)+' мм · вычислено')+row('Радиальное биение А относительно Б',num(r.radial.runout)+' мм');
  }
  el('sealGrooveResult').innerHTML=`<h2>Канавка для ${r.code}</h2><p>${type==='face'?'Торцевое уплотнение':type==='piston'?'Поршень · наружная канавка':'Шток · внутренняя канавка'} · ${motion.value==='static'?'неподвижное':'подвижное'} соединение · ${backup?'защитных колец: '+backup.count:'без защитных колец'}.</p><table class="dtable sealDimensions"><tbody>${body}</tbody></table><p>Кольцо, группа ${group.value}: свободный d₁ ${rg.d1?num(rg.d1[0])+'…'+num(rg.d1[1]):'— требует сверки'} мм; сечение d₂ ${num(rg.d2[0])}…${num(rg.d2[1])} мм.</p><details class="sealResultNotes"><summary>Источники и примечания</summary><p class="source">ГОСТ 9833-73, рекомендуемое приложение: ${src(g.page||r.radial.page,'табл. '+(g.table||r.radial.table))}; ${src(24,'табл. 1а — поля допусков')}.</p><p class="source">Численные отклонения: ГОСТ 25347-2013, <a href="https://files.stroyinf.ru/Data/569/56937.pdf#page=20" target="_blank" rel="noopener">табл. 6 — H</a> и <a href="https://files.stroyinf.ru/Data/569/56937.pdf#page=39" target="_blank" rel="noopener">табл. 22 — h</a>; ГОСТ 25346-2013, табл. 1. Размерный интервал выбирается по номиналу конкретного размера канавки; верхняя граница включается.</p><p class="hint">Назначение полей — по ГОСТ 9833-73, численные отклонения — по редакциям 2013 года с актуальными поправками. Глубина торцевой канавки сохраняет прямой допуск +0,1 / 0 с чертежа ГОСТ 9833-73. Посадка сопряжённых цилиндрических поверхностей приведена выше по давлению и виду соединения (табл. 1 приложения); для торцевой установки эта таблица не задаёт осевой зазор. Рассчитанная радиальная глубина приведена при номинальном размере сопряжённой детали.</p>${backup?`<p class="source">${backupSource}. b′ = b + ${backup.count===1?'t₁ max':'t₁ max + t₂ max'}; ширина вычислена, не взята из отдельной таблицы. Поле H13 — табл. 1а приложения, интервал допуска выбран по новой ширине.</p><p class="hint">${backup.count===1?'Одно защитное кольцо устанавливают со стороны, противоположной направлению давления.':'При двустороннем давлении защитные кольца устанавливают с обеих сторон уплотнительного кольца.'} По п. 3.2 для фторопластового кольца номинальные диаметры соответствуют ${type==='piston'?'D и d₃':'d и D₁'}; указанные там предельные отклонения относятся к инструменту. Толщину и допуски самого защитного кольца задаёт его документация. Для цельного фторопластового кольца п. 3.2 указывает толщину не менее 1 мм с нижним отклонением −0,1 мм; это не универсальная толщина для расчёта.</p><details><summary>Когда применять защитные кольца</summary><p>П. 3.1: при радиальном зазоре свыше 0,02 мм — в подвижных соединениях при давлении свыше 10 МПа; в неподвижных — свыше 20 МПа; при пульсирующем давлении — свыше 10 МПа; в неподвижных соединениях с резинами на основе кремнийорганических и фторсиликоновых каучуков — свыше 1 МПа. Допускается применение при меньших давлениях. Выбор не назначается автоматически по диапазону давления.</p></details>`:''}<p class="hint">Радиусы, уклоны и обозначения поверхностей — на оригинальном чертеже. Размеры со звёздочкой обеспечиваются инструментом. Это подбор табличного посадочного места; материал, рабочая среда и допустимое давление автоматически не выбираются.</p><p class="source">${src(SEAL_FIGURES[figure].page,'Источник размерного чертежа '+figure)}${backup?'; общая схема с защитными кольцами — черт. 2 приложения, с. 22 (PDF 23).':'.'}</p></details><div class="sealResultFigures">${backup?backupDiagram():''}${backup?'<p class="hint">Базовая канавка без защиты; новая ширина b′ — в расчёте выше.</p>':''}${diagram(figure,true)}</div>`;
 }
 function renderList(){
  const filters={q:el('sealSearch').value.trim(),section:el('sealSection').value,d:sealNumber(el('sealRod').value),D:sealNumber(el('sealCylinder').value),legacy:el('sealLegacy').checked,status:el('sealStatus').value};
  const list=sealFilter(filters),group=+el('sealGroup').value;
  const invalid=[filters.d,filters.D].some(v=>v!=null&&(!Number.isFinite(v)||v<=0));
  el('sealCount').textContent=invalid?'Введите положительные диаметры в миллиметрах.':`Найдено ${list.length} из ${SEAL_RINGS.length} типоразмеров.${!filters.legacy&&filters.section==='7.5'?' Включите показ не рекомендуемых типоразмеров: для сечения 7,5 мм ГОСТ содержит такое примечание.':''}`;
  el('sealMore').hidden=invalid||list.length<=limit;
  el('sealMore').textContent=`Показать ещё ${Math.min(40,Math.max(0,list.length-limit))}`;
  const heading='<div class="sealRowHead" aria-hidden="true"><span>Типоразмер</span><span>d₁, мм</span><span>d₂, мм</span><span class="sealExtra">Шток d</span><span class="sealExtra">Цилиндр D</span><span></span></div>';
  el('sealList').innerHTML=invalid?'':list.length?heading+list.slice(0,limit).map(r=>`<button class="sealRow" data-seal-code="${r.code}" aria-label="Открыть кольцо ${r.code}${r.issues.length?', есть спорные данные':''}${r.notRecommended?', не рекомендуется ГОСТ':''}"><span class="sealRowCode"><strong>${r.code}</strong>${r.issues.length||r.notRecommended?`<span class="sealRowFlags">${r.issues.length?'<span>Сверить</span>':''}${r.notRecommended?'<span>Не рек.</span>':''}</span>`:''}</span><span class="sealRowNumber" aria-label="Свободный диаметр d₁">${num(r.d1)}</span><span class="sealRowNumber" aria-label="Сечение d₂">${num(r.d2)}</span><span class="sealExtra sealRowNumber" aria-label="Шток d">${num(r.d)}</span><span class="sealExtra sealRowNumber" aria-label="Цилиндр D">${num(r.D)}</span><span class="sealRowArrow" aria-hidden="true">›</span></button>`).join(''):'<p class="note">Совпадений с выбранными фильтрами нет. Сбросьте фильтры или измените размер.</p>';

 }
 el('sealList').onclick=e=>{const b=e.target.closest('[data-seal-code]');if(!b)return;selected=SEAL_RINGS.find(r=>r.code===b.dataset.sealCode);el('sealSelected').textContent=selected.code;switchMode('grooves');el('sealGrooveTab').focus();scrollTo(0,0)};
 ['sealSearch','sealSection','sealRod','sealCylinder','sealLegacy','sealStatus'].forEach(id=>el(id).addEventListener('input',()=>{limit=40;renderList()}));
 ['sealBackupT1','sealBackupT2'].forEach(id=>el(id).addEventListener('input',updateGroove));
 el('sealMore').onclick=()=>{limit+=40;renderList()};
 el('sealGroup').onchange=()=>{renderList();if(mode==='grooves')updateGroove()};
 ['sealMotion','sealInstallation','sealPressure','sealBackup'].forEach(id=>el(id).onchange=()=>{updateGroove();renderList()});
 el('sealReset').onclick=()=>{['sealSearch','sealSection','sealRod','sealCylinder'].forEach(id=>el(id).value='');el('sealLegacy').checked=true;el('sealStatus').value='all';limit=40;renderList()};
 el('sealRingTab').onclick=()=>{switchMode('rings');renderList()};el('sealGrooveTab').onclick=()=>switchMode('grooves');
 el('sealRingFigure').innerHTML=diagram(1);
 renderList();updateGroove();
}
