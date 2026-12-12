const toast=document.getElementById('toast');
const seed={activeBoxId:'li',boxes:[{id:'li',boxName:'李秀兰的药盒',name:'李秀兰',gender:'女',age:68,condition:'高血压长期管理',location:'客厅',device:'药盒 A-032',medicines:[{id:1,name:'厄贝沙坦片',slot:'A1',count:24,threshold:7,time:'08:00',dose:1,instruction:'早饭后',status:'complete'},{id:2,name:'阿托伐他汀钙片',slot:'B2',count:15,threshold:7,time:'12:30',dose:1,instruction:'午饭后',status:'complete'},{id:3,name:'氨氯地平片',slot:'C3',count:5,threshold:7,time:'20:00',dose:1,instruction:'睡前',status:'pending'}]},{id:'wang',boxName:'王建国的药盒',name:'王建国',gender:'男',age:72,condition:'糖尿病日常管理',location:'卧室',device:'药盒 B-118',medicines:[{id:11,name:'二甲双胍片',slot:'A2',count:18,threshold:8,time:'07:30',dose:2,instruction:'早饭后',status:'complete'},{id:12,name:'阿卡波糖片',slot:'B1',count:9,threshold:7,time:'12:00',dose:1,instruction:'随午餐',status:'pending'}]}]};
let state=JSON.parse(localStorage.getItem('yaoanxinFamilyState')||'null')||seed,editingBoxId=null;state.boxes.forEach(b=>b.medicines.forEach(m=>{m.dose||=1;m.time||='20:00';m.instruction||='按医嘱'}));
const box=()=>state.boxes.find(x=>x.id===state.activeBoxId)||state.boxes[0],save=()=>localStorage.setItem('yaoanxinFamilyState',JSON.stringify(state)),lows=b=>b.medicines.filter(m=>m.count<=m.threshold);function toastMsg(x){toast.textContent=x;toast.classList.add('show');clearTimeout(toastMsg.t);toastMsg.t=setTimeout(()=>toast.classList.remove('show'),3200)}function safe(x){return String(x).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function injectControls(){const doseRow=document.createElement('div');doseRow.className='form-row';doseRow.innerHTML='<label>每日服药时间<input id="medicineTime" required type="time" value="20:00"/></label><label>每次剂量（片/粒）<input id="medicineDose" required type="number" min="1" max="99" value="1"/></label>';medicineThreshold.closest('label').before(doseRow);const scan=document.createElement('section');scan.className='scan-panel';scan.innerHTML='<div class="scan-title"><span>▣</span><div><strong>扫描药品包装条形码</strong><small>对准包装条码拍摄；识别后请核对药名、时间和单次剂量。</small></div></div><button type="button" class="primary-button full scan-button" id="scanButton">打开相机 / 上传条码照片</button><input id="barcodeFile" type="file" accept="image/*" capture="environment" hidden/><p id="scanStatus" class="scan-status">扫码信息不会上传；剂量须按医生或药师确认。</p>';medicineForm.insertBefore(scan,medicineName.closest('label'));scanButton.onclick=()=>barcodeFile.click();barcodeFile.onchange=e=>scanCode(e.target.files[0]);const actions=document.createElement('div');actions.className='box-actions';actions.innerHTML='<button class="text-button" id="editBoxButton">编辑当前药盒</button><button class="danger-button" id="deleteBoxButton">删除药盒</button>';boxTabs.after(actions);editBoxButton.onclick=editBox;deleteBoxButton.onclick=deleteBox;const lowModal=document.createElement('div');lowModal.className='modal-backdrop';lowModal.id='lowModal';lowModal.hidden=true;lowModal.innerHTML='<div class="modal low-modal"><button class="modal-close" type="button" id="closeLowModal">×</button><p class="eyebrow">LOW STOCK ALERT</p><h2 id="lowModalTitle">药品余量不足</h2><p id="lowModalText"></p><a class="primary-button full" href="https://i.meituan.com/" target="_blank" rel="noopener">去美团买药 ↗</a></div>';document.body.appendChild(lowModal);closeLowModal.onclick=()=>lowModal.hidden=true;lowModal.onclick=e=>{if(e.target===lowModal)lowModal.hidden=true}}
async function scanCode(file){if(!file)return;scanStatus.textContent='正在识别条形码…';if(!('BarcodeDetector'in window)){scanStatus.textContent='当前浏览器不支持扫码。请使用手机 Chrome/Edge，并允许相机权限；也可手动填写。';return}try{const image=await createImageBitmap(file),detector=new BarcodeDetector({formats:['ean_13','ean_8','code_128','upc_a','upc_e']}),result=await detector.detect(image);if(!result.length){scanStatus.textContent='未识别到清晰条码，请靠近条码并在光线充足处重新拍摄。';return}const code=result[0].rawValue;medicineName.dataset.barcode=code;medicineName.placeholder=`已识别条码：${code}（请确认药名）`;scanStatus.textContent=`已识别条码 ${code}。${box().age>=65?'长者用药请再次核对医生/药师确认的时间和剂量。':'请根据处方确认时间和剂量。'}`}catch{scanStatus.textContent='扫码失败，请重新拍摄清晰的条码照片。'}}
function renderTabs(){boxTabs.querySelectorAll('.box-tab').forEach(x=>x.remove());state.boxes.forEach(b=>{const t=document.createElement('button');t.type='button';t.className=`box-tab ${b.id===state.activeBoxId?'active':''}`;t.innerHTML=`<span class="box-dot"></span><strong>${safe(b.boxName)}</strong><small>${safe(b.location)} · 在线</small>`;t.onclick=()=>{state.activeBoxId=b.id;save();render();toastMsg(`正在查看：${b.boxName}`)};boxTabs.insertBefore(t,openBoxModalSecondary)})}
function renderProfile(){const b=box(),p=[...b.medicines].sort((a,c)=>a.time.localeCompare(c.time)).find(m=>m.status==='pending')||b.medicines[0],done=b.medicines.filter(m=>m.status==='complete').length;personName.textContent=b.name;personInitial.textContent=b.name.charAt(0);personInfo.textContent=`${b.gender} · ${b.age} 岁 · ${b.condition}`;deviceId.textContent=b.device;nextDoseTime.textContent=p?`今天 ${p.time}`:'今日已完成';nextDoseInfo.textContent=p?`${p.name} · 自动出药 ${p.dose} 片 · ${p.slot} 格`:'请按医嘱继续管理';progressNumber.textContent=`${done}/${b.medicines.length}`;progressTitle.textContent=`今天已完成 ${done} 次用药`;progressText.textContent=p?`下一次为 ${p.time}，药盒将自动弹出 ${p.dose} 片${p.name}。`:'今日药品均已确认。'}
function renderSchedule(){const b=box();scheduleList.innerHTML=[...b.medicines].sort((a,c)=>a.time.localeCompare(c.time)).map((m,i)=>`<div class="medicine-row ${m.status==='complete'?'complete':'pending'}"><div class="time">${m.time}</div><div class="medicine-icon ${i%3===0?'blue':i%3===1?'mint':'amber'}">${i%3===0?'●':i%3===1?'◆':'▲'}</div><div class="medicine-detail"><strong>${safe(m.name)}</strong><span>每次 ${m.dose} 片 · ${safe(m.instruction)} · ${safe(m.slot)} 格</span></div><div class="state">${m.status==='complete'?'<span class="check">✓</span><strong>已确认</strong><small>已同步</small>':`<span class="waiting">◷</span><strong>待提醒</strong><small>将自动弹出 ${m.dose} 片</small>`}</div></div>`).join('')||'<p class="section-subline">这个药盒还没有药品，点击“添加药品”开始设置。</p>'}
function renderInventory(){const b=box(),l=lows(b);inventoryList.innerHTML=b.medicines.map(m=>{const isLow=m.count<=m.threshold,p=Math.min(100,Math.round(m.count/Math.max(m.threshold*3,1)*100));return `<div class="inventory-row"><span class="slot">${safe(m.slot)}</span><div class="medicine-name"><strong>${safe(m.name)}</strong><small>${m.time} · 每次 ${m.dose} 片 · 低库存提醒：${m.threshold} 片</small></div><div class="inventory-meta"><strong>${m.count} 片可用 ${isLow?'· 建议补货':'· 库存充足'}</strong><div class="stock-track"><span class="stock-fill ${isLow?'low':''}" style="width:${p}%"></span></div></div><div class="inventory-actions"><button class="edit-button" data-edit="${m.id}">编辑</button><a class="buy-link" href="https://i.meituan.com/" target="_blank" rel="noopener">买药↗</a></div></div>`}).join('')||'<p class="section-subline">暂无药品，请添加。</p>';lowCount.textContent=`${l.length} 项`;lowTitle.textContent=l.length?`${l[0].name}余量不足`:'当前库存充足';lowText.textContent=l.length?`「${b.name}」的药盒中，${l.map(m=>m.name).join('、')}达到提醒线，建议提前补充。`:`「${b.name}」的药品余量均高于提醒线。`;document.querySelectorAll('[data-edit]').forEach(x=>x.onclick=()=>editMedicine(Number(x.dataset.edit)))}
function render(){renderTabs();renderProfile();renderSchedule();renderInventory()}function open(id){document.getElementById(id).hidden=false}function close(id){document.getElementById(id).hidden=true}function editMedicine(id){const m=box().medicines.find(x=>x.id===id);medicineModalTitle.textContent='编辑药品';medicineId.value=m.id;medicineName.value=m.name;medicineSlot.value=m.slot;medicineCount.value=m.count;medicineThreshold.value=m.threshold;medicineTime.value=m.time;medicineDose.value=m.dose;scanStatus.textContent='如需更换包装，可重新扫码；剂量与时间请以处方为准。';open('medicineModal')}
function editBox(){const b=box();editingBoxId=b.id;document.querySelector('#boxModal h2').textContent='编辑药盒与人物档案';boxName.value=b.boxName;profileName.value=b.name;profileGender.value=b.gender;profileAge.value=b.age;profileCondition.value=b.condition;boxLocation.value=b.location;open('boxModal')}function deleteBox(){if(state.boxes.length===1){toastMsg('至少需要保留一个药盒。');return}const b=box();if(!confirm(`确定删除「${b.boxName}」及其中所有药品记录吗？`))return;state.boxes=state.boxes.filter(x=>x.id!==b.id);state.activeBoxId=state.boxes[0].id;save();render();toastMsg('药盒已删除。')}function showLowPopup(){const l=lows(box());if(!l.length)return;lowModalTitle.textContent=`${l.length} 种药品余量不足`;lowModalText.textContent=`${box().name} 的 ${l.map(x=>`${x.name}（余 ${x.count} 片）`).join('、')} 已达到提醒线，建议提前补充。`;lowModal.hidden=false}
injectControls();openBoxModal.onclick=()=>{editingBoxId=null;boxForm.reset();document.querySelector('#boxModal h2').textContent='新建一个药盒';open('boxModal')};openBoxModalSecondary.onclick=openBoxModal.onclick;openMedicineModal.onclick=()=>{medicineForm.reset();medicineId.value='';medicineTime.value='20:00';medicineDose.value=1;medicineName.dataset.barcode='';medicineName.placeholder='例如：维生素 D3';scanStatus.textContent='扫码信息不会上传；剂量须按医生或药师确认。';medicineModalTitle.textContent='添加药品';open('medicineModal')};document.querySelectorAll('[data-close]').forEach(x=>x.onclick=()=>close(x.dataset.close));document.querySelectorAll('.modal-backdrop').forEach(x=>x.onclick=e=>{if(e.target===x)close(x.id)});
boxForm.onsubmit=e=>{e.preventDefault();const data={boxName:boxName.value.trim(),name:profileName.value.trim(),gender:profileGender.value,age:Number(profileAge.value),condition:profileCondition.value.trim(),location:boxLocation.value.trim()};if(editingBoxId){Object.assign(state.boxes.find(x=>x.id===editingBoxId),data);toastMsg('药盒与人物档案已更新。')}else{const b={id:`box-${Date.now()}`,device:`药盒 ${String.fromCharCode(65+state.boxes.length)}-${Math.floor(100+Math.random()*900)}`,medicines:[],...data};state.boxes.push(b);state.activeBoxId=b.id;toastMsg(`已创建 ${b.name} 的独立档案。`)}save();render();close('boxModal');e.target.reset()};medicineForm.onsubmit=e=>{e.preventDefault();const b=box(),id=Number(medicineId.value),old=b.medicines.find(x=>x.id===id),m={id:id||Date.now(),name:medicineName.value.trim(),slot:medicineSlot.value.trim().toUpperCase(),count:Number(medicineCount.value),threshold:Number(medicineThreshold.value),time:medicineTime.value,dose:Number(medicineDose.value),barcode:medicineName.dataset.barcode||old?.barcode||'',instruction:old?.instruction||'按医嘱',status:old?.status||'pending'};b.medicines=id?b.medicines.map(x=>x.id===id?m:x):[...b.medicines,m];save();render();close('medicineModal');toastMsg(id?'药品时间与剂量已更新。':`已为 ${b.name} 添加专属药品。`);if(m.count<=m.threshold)setTimeout(showLowPopup,250)};
brightnessSetting.oninput=e=>brightnessValue.textContent=`${e.target.value}%`;saveSettings.onclick=()=>toastMsg(`已保存 ${box().name} 的提醒：${soundSetting.value}，灯光 ${brightnessSetting.value}%`);contactButton.onclick=()=>toastMsg(`已打开联系 ${box().name} 家人的方式。`);recordButton.onclick=()=>inventory.scrollIntoView({behavior:'smooth'});notificationButton.onclick=()=>showLowPopup();helpButton.onclick=()=>toastMsg('每个药盒都有独立人物档案、药品库存和用药安排。');const style=document.createElement('style');style.textContent='.scan-panel{margin:17px 0;padding:15px;border:1px solid #9bcfc4;border-radius:12px;background:#eefaf7}.scan-title{display:flex;gap:10px}.scan-title>span{font-size:25px;color:#0b746d}.scan-title strong,.scan-title small{display:block}.scan-title small,.scan-status{font-size:12px;color:#647d80;line-height:1.55;margin:5px 0}.scan-button{margin-top:11px}.box-actions{display:flex;gap:16px;margin-top:10px}.danger-button{border:0;background:none;padding:0;color:#c24d4d;font-weight:700;cursor:pointer}.low-modal{border-top:5px solid #f5a524}@media(max-width:760px){body{font-size:15px}.app-shell{display:block}.sidebar{display:none}main{padding:18px 14px}.topbar{display:block}.top-actions{margin-top:15px;display:flex;justify-content:space-between}.hero-grid,.content-grid{display:block}.hero-grid>*,.content-grid>*{margin-bottom:14px}.inventory-layout{display:block}.settings-card{margin-top:14px}.person-card,.adherence-card,.schedule-card,.notice-card,.inventory-card,.settings-card{padding:18px;border-radius:14px}.box-tabs{padding-bottom:6px}.box-tab{min-width:158px}.medicine-row{gap:8px}.time{width:42px}.state{min-width:58px}.inventory-row{grid-template-columns:40px 1fr auto}.inventory-meta{display:none}.buy-link{display:none}.modal{padding:21px 18px;max-height:92vh;overflow:auto}.form-row{grid-template-columns:1fr}.scan-panel{padding:13px}.scan-button{width:100%}}';document.head.appendChild(style);render();setTimeout(showLowPopup,700);


function updateLiveClock(){const target=document.querySelector('.topbar .eyebrow');if(!target)return;const now=new Date(),week=['星期日','星期一','星期二','星期三','星期四','星期五','星期六'][now.getDay()],pad=n=>String(n).padStart(2,'0');target.textContent=`${now.getFullYear()} 年 ${now.getMonth()+1} 月 ${now.getDate()} 日，${week} · ${pad(now.getHours())}:${pad(now.getMinutes())}`;}updateLiveClock();setInterval(updateLiveClock,30000);



/* Multiple daily doses for one medicine */
function slotsOf(medicine) {
  return medicine.schedules?.length ? medicine.schedules : [{ time: medicine.time || '20:00', dose: medicine.dose || 1, instruction: medicine.instruction || '按医嘱', status: medicine.status || 'pending' }];
}
state.boxes.forEach(b => b.medicines.forEach(m => { if (!m.schedules) m.schedules = slotsOf(m); }));
function addScheduleRow(schedule = { time: '20:00', dose: 1, instruction: '按医嘱', status: 'pending' }) {
  const row = document.createElement('div'); row.className = 'schedule-row';
  row.innerHTML = '<input class="schedule-time" type="time" required/><input class="schedule-dose" type="number" min="1" max="99" required/><select class="schedule-instruction" aria-label="服用方式"><option value="饭前">饭前</option><option value="饭后">饭后</option><option value="随餐">随餐</option><option value="睡前">睡前</option><option value="空腹">空腹</option><option value="按医嘱">按医嘱</option><option value="其他">其他</option></select><button class="remove-schedule" type="button" aria-label="删除该时段">×</button>';
  row.querySelector('.schedule-time').value = schedule.time;
  row.querySelector('.schedule-dose').value = schedule.dose;
  row.querySelector('.schedule-instruction').value = schedule.instruction || '按医嘱';
  row.querySelector('.remove-schedule').onclick = () => { if (scheduleRows.children.length === 1) { toastMsg('每种药至少保留一个服药时段。'); return; } row.remove(); };
  scheduleRows.appendChild(row);
}
function resetScheduleEditor(schedules = [{ time: '20:00', dose: 1, instruction: '按医嘱', status: 'pending' }]) {
  scheduleRows.innerHTML = ''; schedules.forEach(addScheduleRow);
}
function initMultiDoseEditor() {
  const oldRow = document.getElementById('medicineTime')?.closest('.form-row');
  if (oldRow) oldRow.remove();
  const editor = document.createElement('section'); editor.className = 'schedule-editor';
  editor.innerHTML = '<div class="schedule-editor-head"><strong>每日服药安排</strong><small>同一种药可添加早、中、晚多个时段</small></div><div class="schedule-labels"><span>时间</span><span>每次剂量</span><span>服用方式</span></div><div id="scheduleRows"></div><button type="button" class="text-button add-schedule" id="addScheduleButton">＋ 添加一次服药</button>';
  medicineThreshold.closest('label').before(editor);
  addScheduleButton.onclick = () => addScheduleRow({ time: '20:00', dose: 1, instruction: '按医嘱', status: 'pending' });
  resetScheduleEditor();
}
function renderProfile() {
  const b = box();
  const events = b.medicines.flatMap(m => slotsOf(m).map(s => ({ medicine: m, ...s }))).sort((a, c) => a.time.localeCompare(c.time));
  const pending = events.find(e => e.status !== 'complete') || events[0];
  const done = events.filter(e => e.status === 'complete').length;
  personName.textContent = b.name; personInitial.textContent = b.name.charAt(0);
  personInfo.textContent = `${b.gender} · ${b.age} 岁 · ${b.condition}`; deviceId.textContent = b.device;
  nextDoseTime.textContent = pending ? `今天 ${pending.time}` : '今日已完成';
  nextDoseInfo.textContent = pending ? `${pending.medicine.name} · 自动出药 ${pending.dose} 片 · ${pending.medicine.slot} 格` : '请按医嘱继续管理';
  progressNumber.textContent = `${done}/${events.length}`;
  progressTitle.textContent = `今天已完成 ${done} 次用药`;
  progressText.textContent = pending ? `下一次为 ${pending.time}，药盒将自动弹出 ${pending.dose} 片${pending.medicine.name}。` : '今日药品均已确认。';
}
function renderSchedule() {
  const events = box().medicines.flatMap(m => slotsOf(m).map(s => ({ medicine: m, ...s }))).sort((a, c) => a.time.localeCompare(c.time));
  scheduleList.innerHTML = events.map((event, index) => `<div class="medicine-row ${event.status === 'complete' ? 'complete' : 'pending'}"><div class="time">${event.time}</div><div class="medicine-icon ${index % 3 === 0 ? 'blue' : index % 3 === 1 ? 'mint' : 'amber'}">${index % 3 === 0 ? '●' : index % 3 === 1 ? '◆' : '▲'}</div><div class="medicine-detail"><strong>${safe(event.medicine.name)}</strong><span>每次 ${event.dose} 片 · ${safe(event.instruction)} · ${safe(event.medicine.slot)} 格</span></div><div class="state">${event.status === 'complete' ? '<span class="check">✓</span><strong>已确认</strong><small>已同步</small>' : `<span class="waiting">◷</span><strong>待提醒</strong><small>将自动弹出 ${event.dose} 片</small>`}</div></div>`).join('') || '<p class="section-subline">这个药盒还没有药品，点击“添加药品”开始设置。</p>';
}
function renderInventory() {
  const b = box(), l = lows(b);
  inventoryList.innerHTML = b.medicines.map(m => {
    const isLow = m.count <= m.threshold, percent = Math.min(100, Math.round(m.count / Math.max(m.threshold * 3, 1) * 100));
    const plan = slotsOf(m).map(s => `${s.time} ${s.dose}片`).join('、');
    return `<div class="inventory-row"><span class="slot">${safe(m.slot)}</span><div class="medicine-name"><strong>${safe(m.name)}</strong><small>每日 ${slotsOf(m).length} 次：${plan}</small></div><div class="inventory-meta"><strong>${m.count} 片可用 ${isLow ? '· 建议补货' : '· 库存充足'}</strong><div class="stock-track"><span class="stock-fill ${isLow ? 'low' : ''}" style="width:${percent}%"></span></div></div><div class="inventory-actions"><button class="edit-button" data-edit="${m.id}">编辑</button><a class="buy-link" href="https://i.meituan.com/" target="_blank" rel="noopener">买药↗</a></div></div>`;
  }).join('') || '<p class="section-subline">暂无药品，请添加。</p>';
  lowCount.textContent = `${l.length} 项`; lowTitle.textContent = l.length ? `${l[0].name}余量不足` : '当前库存充足';
  lowText.textContent = l.length ? `「${b.name}」的药盒中，${l.map(m => m.name).join('、')}达到提醒线，建议提前补充。` : `「${b.name}」的药品余量均高于提醒线。`;
  document.querySelectorAll('[data-edit]').forEach(button => button.onclick = () => editMedicine(Number(button.dataset.edit)));
}
function editMedicine(id) {
  const medicine = box().medicines.find(item => item.id === id);
  medicineModalTitle.textContent = '编辑药品'; medicineId.value = medicine.id; medicineName.value = medicine.name; medicineSlot.value = medicine.slot; medicineCount.value = medicine.count; medicineThreshold.value = medicine.threshold;
  resetScheduleEditor(slotsOf(medicine)); scanStatus.textContent = '可重新扫描包装条码；药品时间和剂量支持多个时段。'; open('medicineModal');
}
openMedicineModal.onclick = () => {
  medicineForm.reset(); medicineId.value = ''; medicineName.dataset.barcode = ''; medicineName.placeholder = '例如：维生素 D3';
  resetScheduleEditor(); scanStatus.textContent = '扫码信息不会上传；剂量须按医生或药师确认。'; medicineModalTitle.textContent = '添加药品'; open('medicineModal');
};
medicineForm.onsubmit = event => {
  event.preventDefault(); const b = box(), id = Number(medicineId.value), old = b.medicines.find(item => item.id === id);
  const schedules = [...scheduleRows.children].map(row => ({ time: row.querySelector('.schedule-time').value, dose: Number(row.querySelector('.schedule-dose').value), instruction: row.querySelector('.schedule-instruction').value.trim() || '按医嘱', status: 'pending' })).sort((a, c) => a.time.localeCompare(c.time));
  if (old?.schedules) schedules.forEach((s, index) => { if (old.schedules[index]?.time === s.time) s.status = old.schedules[index].status; });
  const medicine = { id: id || Date.now(), name: medicineName.value.trim(), slot: medicineSlot.value.trim().toUpperCase(), count: Number(medicineCount.value), threshold: Number(medicineThreshold.value), schedules, time: schedules[0].time, dose: schedules[0].dose, barcode: medicineName.dataset.barcode || old?.barcode || '', instruction: schedules[0].instruction, status: old?.status || 'pending' };
  b.medicines = id ? b.medicines.map(item => item.id === id ? medicine : item) : [...b.medicines, medicine];
  save(); render(); close('medicineModal'); toastMsg(id ? '每日服药安排已更新。' : `已为 ${b.name} 添加专属药品。`); if (medicine.count <= medicine.threshold) setTimeout(showLowPopup, 250);
};
const multiDoseStyle = document.createElement('style'); multiDoseStyle.textContent = '.schedule-editor{margin:16px 0;padding:13px;border:1px solid #b8ddd6;border-radius:11px;background:#f6fcfa}.schedule-editor-head{display:flex;justify-content:space-between;align-items:baseline}.schedule-editor-head small{font-size:11px;color:#70848a}.schedule-labels,.schedule-row{display:grid;grid-template-columns:.72fr .9fr 1.25fr 28px;gap:7px;align-items:center}.schedule-labels{font-size:11px;color:#70848a;margin:12px 0 3px}.schedule-row{margin:7px 0}.schedule-row input{width:100%;padding:8px!important;margin:0!important}.remove-schedule{border:0;background:#fff1f0;color:#c24d4d;border-radius:7px;height:34px;font-size:18px;cursor:pointer}.add-schedule{margin-top:7px}@media(max-width:630px){.schedule-editor-head{display:block}.schedule-labels{display:none}.schedule-row{grid-template-columns:1fr 1fr 1fr 28px}.schedule-row input{font-size:12px}}'; document.head.appendChild(multiDoseStyle);
initMultiDoseEditor(); render(); save();





/* Transparent vector tea-pot medicine box and slot highlighting */
function addDeviceMap() {
  if (document.getElementById('deviceMap')) return;
  const section = document.createElement('section'); section.className = 'device-map'; section.id = 'deviceMap';
  section.innerHTML = '<div class="device-copy"><p class="eyebrow">SMART DISPENSER MAP</p><h2>智能茶壶药盒</h2><p>点击下方任一药品，药盒中对应格口将亮起。每个格口与药品位置一一对应。</p><div class="slot-key"><span><i></i> 当前选中格口</span><span><b></b> 已存放药品</span></div></div><div class="device-stage" aria-label="茶壶智能药盒格口示意"><div class="teapot-handle"></div><div class="teapot"><span class="lid"></span><span class="spout"></span><span class="teapot-shine"></span></div><div class="dispenser"><div class="control"><span>早</span><span>中</span><span>晚</span><em>●</em></div><div class="drawer-slot" data-slot="A1"><strong>A1</strong><small>左上格</small></div><div class="drawer-slot" data-slot="B1"><strong>B1</strong><small>右上格</small></div><div class="drawer-slot" data-slot="A2"><strong>A2</strong><small>左下格</small></div><div class="drawer-slot" data-slot="B2"><strong>B2</strong><small>右下格</small></div><div class="drawer-slot side-slot" data-slot="C3"><strong>C3</strong><small>侧边格</small></div><div class="drawer-slot side-slot right" data-slot="D1"><strong>D1</strong><small>侧边格</small></div><div class="front-light"></div></div><p class="device-caption" id="deviceCaption">选择一种药品，查看对应格口</p></div>';
  document.querySelector('.content-grid').after(section);
  section.querySelectorAll('.drawer-slot').forEach(slot => slot.onclick = () => highlightSlot(slot.dataset.slot, true));
}
function highlightSlot(slotName, announce = false) {
  const map = document.getElementById('deviceMap'); if (!map) return;
  map.querySelectorAll('.drawer-slot').forEach(slot => slot.classList.toggle('active-slot', slot.dataset.slot === slotName));
  const match = box().medicines.find(m => m.slot === slotName);
  deviceCaption.textContent = match ? `已定位 ${slotName} 格：${match.name}` : `已定位 ${slotName} 格，当前未放置药品`;
  if (announce) toastMsg(match ? `已定位 ${match.name} 的 ${slotName} 格。` : `已定位 ${slotName} 格。`);
}
document.addEventListener('click', event => {
  const inventory = event.target.closest('.inventory-row');
  if (inventory) { const slot = inventory.querySelector('.slot')?.textContent.trim(); if (slot) highlightSlot(slot); }
  const schedule = event.target.closest('.medicine-row');
  if (schedule) { const matched = schedule.textContent.match(/([A-Z]\d+)\s*格/); if (matched) highlightSlot(matched[1]); }
});
const deviceStyle = document.createElement('style');
deviceStyle.textContent = '.device-map{margin-top:20px;padding:30px;display:grid;grid-template-columns:.75fr 1.25fr;gap:24px;align-items:center;background:radial-gradient(circle at 70% 30%,#f9ffff 0,#edf6f6 48%,#dcebed 100%);border:1px solid #c9e1df;border-radius:20px;overflow:hidden}.device-map h2{margin:0;font-size:25px}.device-copy>p:not(.eyebrow){line-height:1.8;color:#61797d}.slot-key{display:flex;gap:15px;font-size:12px;color:#5a7275}.slot-key i,.slot-key b{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;background:#10d8e1;box-shadow:0 0 11px #10d8e1}.slot-key b{background:#d7a37c;box-shadow:none}.device-stage{height:330px;position:relative;isolation:isolate}.teapot{position:absolute;width:136px;height:120px;top:34px;left:50%;transform:translateX(-50%);background:linear-gradient(115deg,#fff,#e5e7ea 62%,#fafafa);border:4px solid #d7c9c2;border-bottom-color:#c6b0a4;border-radius:42% 42% 34% 34%;z-index:4;box-shadow:inset 12px 5px 18px #fff8,8px 12px 22px #7a858544}.teapot-handle{position:absolute;width:96px;height:106px;top:-1px;left:calc(50% - 48px);border:13px solid #c99c7c;border-bottom:0;border-radius:50px 50px 0 0;z-index:3;box-shadow:inset 4px 0 #ecd0bb}.lid{position:absolute;top:-13px;left:39px;width:52px;height:18px;border-radius:50%;background:#f9f7f5;border:3px solid #d6c8c2}.lid:before{content:"";position:absolute;top:-12px;left:17px;width:14px;height:14px;border-radius:50%;background:#f8f4f1;border:3px solid #d6c8c2}.spout{position:absolute;left:-41px;top:50px;width:48px;height:42px;border:4px solid #d7c9c2;border-right:0;border-radius:40px 0 0 40px;transform:skewY(-20deg);background:#eff1f2}.teapot-shine{position:absolute;left:19px;top:30px;width:18px;height:65px;border-radius:50%;background:#fff8}.dispenser{position:absolute;bottom:1px;left:50%;transform:translateX(-50%);width:310px;height:185px;border-radius:58% 58% 25% 25%;background:linear-gradient(140deg,#fff,#e7eaed 66%,#cfd7d9);border:5px solid #d3c7c2;box-shadow:0 16px 26px #557b7a35;z-index:2}.dispenser:before{content:"";position:absolute;top:16px;left:40px;right:40px;height:55px;border-radius:50%;background:radial-gradient(circle,#2b3842 0 30%,#151d25 33% 55%,#4c545b 57% 59%,#252c32 61%);border:3px solid #bfc0c3}.control{position:absolute;top:33px;left:50%;transform:translateX(-50%);display:flex;gap:6px;z-index:5}.control span{width:25px;height:23px;display:grid;place-items:center;border-radius:7px;background:#f7f9f9;color:#426166;font-size:11px;border:1px solid #c3d3d2}.control em{font-style:normal;color:#12dce6;text-shadow:0 0 10px #12dce6}.drawer-slot{position:absolute;top:91px;width:73px;height:57px;border-radius:10px;background:linear-gradient(145deg,#fefefe,#dce4e6);border:2px solid #c8d4d6;display:grid;place-content:center;text-align:center;color:#557076;transition:.2s;z-index:5;cursor:pointer}.drawer-slot strong{font-size:15px}.drawer-slot small{font-size:9px}.drawer-slot[data-slot="A1"]{left:36px}.drawer-slot[data-slot="B1"]{right:36px}.drawer-slot[data-slot="A2"]{left:70px;top:139px}.drawer-slot[data-slot="B2"]{right:70px;top:139px}.side-slot{left:-29px;top:118px;transform:rotate(-13deg)}.side-slot.right{left:auto;right:-29px;transform:rotate(13deg)}.drawer-slot.active-slot{background:linear-gradient(145deg,#f7ffff,#b8fbfa);border-color:#04cbd5;color:#037f8a;box-shadow:0 0 0 4px #aefeff77,0 0 24px #0ce8ef;transform:translateY(-4px) scale(1.05)}.side-slot.active-slot{transform:rotate(-13deg) translateY(-4px) scale(1.05)}.side-slot.right.active-slot{transform:rotate(13deg) translateY(-4px) scale(1.05)}.front-light{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);width:16px;height:16px;border-radius:50%;background:#0de2ea;box-shadow:0 0 16px #0de2ea;z-index:6}.device-caption{position:absolute;bottom:-26px;width:100%;text-align:center;color:#326a70;font-size:13px;font-weight:700}@media(max-width:760px){.device-map{grid-template-columns:1fr;padding:20px 16px}.device-stage{height:305px;transform:scale(.92);transform-origin:top center;margin-bottom:-20px}.slot-key{flex-wrap:wrap}}';
document.head.appendChild(deviceStyle); addDeviceMap(); setTimeout(() => { const pending = box().medicines.find(m => m.status !== 'complete'); if (pending) highlightSlot(pending.slot); }, 100);

/* Product concept visual: real drawer positions highlight with medication selection */
function addDeviceMap() {
  document.getElementById('deviceMap')?.remove();
  const section = document.createElement('section');
  section.className = 'photo-device-map';
  section.id = 'deviceMap';
  section.innerHTML = `
    <div class="device-copy">
      <p class="eyebrow">SMART DISPENSER · LIVE MAP</p>
      <h2>智能茶壶药盒</h2>
      <p>这是药盒的产品概念主视觉。点击用药安排或库存中的药品，右侧展开抽屉中对应的药格会亮起；也可以直接点亮药格查看其中药品。</p>
      <div class="photo-slot-key"><span><i></i> 当前定位药格</span><span><b></b> 药品存放位置</span></div>
    </div>
    <div class="photo-stage" aria-label="智能茶壶药盒实物概念图">
      <img src="assets/teapot-medbox-concept.jpg" alt="茶壶造型的智能药盒，底座右侧打开分格抽屉" />
      <div class="glow-slot slot-a1" data-slot="A1"><span>A1</span></div>
      <div class="glow-slot slot-b1" data-slot="B1"><span>B1</span></div>
      <div class="glow-slot slot-a2" data-slot="A2"><span>A2</span></div>
      <div class="glow-slot slot-b2" data-slot="B2"><span>B2</span></div>
      <div class="glow-slot slot-c3" data-slot="C3"><span>C3</span></div>
      <p class="photo-device-caption" id="deviceCaption">选择一种药品，定位对应药格</p>
    </div>`;
  document.querySelector('.content-grid').after(section);
  section.querySelectorAll('.glow-slot').forEach(slot => { slot.onclick = () => highlightSlot(slot.dataset.slot, true); });
}
function highlightSlot(slotName, announce = false) {
  const map = document.getElementById('deviceMap');
  if (!map) return;
  map.querySelectorAll('.glow-slot').forEach(slot => slot.classList.toggle('active-slot', slot.dataset.slot === slotName));
  const match = box().medicines.find(medicine => medicine.slot === slotName);
  const caption = map.querySelector('#deviceCaption');
  if (caption) caption.textContent = match ? `已定位 ${slotName} 格：${match.name}` : `已定位 ${slotName} 格，当前未放置药品`;
  if (announce) toastMsg(match ? `已定位 ${match.name} 的 ${slotName} 格。` : `已定位 ${slotName} 格。`);
}
const photoDeviceStyle = document.createElement('style');
photoDeviceStyle.textContent = `
.photo-device-map{margin-top:20px;padding:30px;display:grid;grid-template-columns:.72fr 1.28fr;gap:28px;align-items:center;background:linear-gradient(130deg,#f7fbfd 0%,#edf5f8 48%,#dcecf0 100%);border:1px solid #c8e0e4;border-radius:22px;overflow:hidden}
.photo-device-map h2{margin:0;font-size:26px;letter-spacing:.02em;color:#193a50}.device-copy>p:not(.eyebrow){line-height:1.8;color:#607880}
.photo-slot-key{display:flex;gap:17px;flex-wrap:wrap;margin-top:17px;font-size:12px;color:#547078}.photo-slot-key i,.photo-slot-key b{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;background:#08d9e6;box-shadow:0 0 12px #08d9e6}.photo-slot-key b{background:#c99572;box-shadow:none}
.photo-stage{position:relative;max-width:610px;width:100%;margin:auto;border-radius:19px;overflow:hidden;background:#e6edf1;box-shadow:0 18px 34px #35526135;aspect-ratio:830/860}.photo-stage img{display:block;width:100%;height:100%;object-fit:cover;filter:saturate(.96) contrast(1.02)}.photo-stage:after{content:"";position:absolute;inset:0;pointer-events:none;border:1px solid #fff9;border-radius:19px;box-shadow:inset 0 0 0 1px #163d5740}
.glow-slot{position:absolute;border:1.5px solid transparent;border-radius:9px;cursor:pointer;transition:all .23s ease;z-index:2;background:#22e7f000;display:grid;place-items:center}.glow-slot span{opacity:0;transition:opacity .18s;padding:3px 5px;border-radius:5px;background:#073c4bd9;color:#eaffff;font-size:11px;font-weight:800;letter-spacing:.04em}.glow-slot:hover{background:#44f8fa2b;border-color:#67faff;box-shadow:0 0 15px #0de7ef}.glow-slot:hover span,.glow-slot.active-slot span{opacity:1}
.slot-a1{left:65.3%;top:65.2%;width:9.7%;height:7.3%;transform:skewY(-11deg)}.slot-b1{left:75.4%;top:67.8%;width:9.2%;height:7.2%;transform:skewY(12deg)}.slot-a2{left:62.4%;top:73.1%;width:10.7%;height:7.8%;transform:skewY(-13deg)}.slot-b2{left:73.7%;top:75.6%;width:10.5%;height:7.6%;transform:skewY(12deg)}.slot-c3{left:67.2%;top:81.4%;width:11.1%;height:7.2%;transform:skewY(-3deg)}
.glow-slot.active-slot{background:linear-gradient(135deg,#69ffff65,#00afc560);border-color:#d7ffff;box-shadow:0 0 0 3px #64fbff75,0 0 23px 6px #16eff5b5;animation:slotGlow 1.15s ease-in-out infinite alternate}@keyframes slotGlow{from{filter:brightness(1)}to{filter:brightness(1.18);box-shadow:0 0 0 4px #a4ffff9e,0 0 31px 9px #0cebf4df}}
.photo-device-caption{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:3;margin:0;white-space:nowrap;max-width:90%;overflow:hidden;text-overflow:ellipsis;padding:7px 12px;border-radius:999px;background:#0a3449df;color:#eeffff;font-size:12px;font-weight:700;box-shadow:0 3px 13px #092a3f66}
@media(max-width:760px){.photo-device-map{grid-template-columns:1fr;padding:20px 16px;gap:18px}.photo-stage{max-width:520px}.photo-device-map h2{font-size:23px}}
`;
document.head.appendChild(photoDeviceStyle);
addDeviceMap();
setTimeout(() => {
  const pending = box().medicines.find(medicine => medicine.status !== 'complete');
  if (pending) highlightSlot(pending.slot);
}, 100);

/* Family voice reminder: recording is stored separately as a Blob in IndexedDB. */
const voiceStoreName = 'yaoanxinVoiceStore';
let activeRecorder = null, activeStream = null, recordingChunks = [], recordingStartedAt = 0, recordingForBoxId = null;
let recordingTimer = null, currentRecording = null, currentRecordingUrl = null;
let voiceLoadingFor = null;
const voiceDb = () => new Promise((resolve, reject) => {
  const request = indexedDB.open(voiceStoreName, 1);
  request.onupgradeneeded = () => request.result.createObjectStore('recordings');
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
async function voiceDbAction(mode, key, value) {
  const db = await voiceDb();
  return new Promise((resolve, reject) => {
    const store = db.transaction('recordings', mode === 'get' ? 'readonly' : 'readwrite').objectStore('recordings');
    const request = mode === 'put' ? store.put(value, key) : store[mode](key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
const getVoice = key => voiceDbAction('get', key);
const putVoice = (key, value) => voiceDbAction('put', key, value);
const deleteVoice = key => voiceDbAction('delete', key);
const voiceKey = id => `voice:${id}`;
const formatDuration = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
function recordingDuration() { return recordingStartedAt ? Math.max(0, Math.floor((Date.now() - recordingStartedAt) / 1000)) : 0; }
function setRecorderStatus(message, error = false) { recorderStatus.textContent = message; recorderStatus.classList.toggle('is-error', error); }
function discardRecordingUrl() { if (currentRecordingUrl) URL.revokeObjectURL(currentRecordingUrl); currentRecordingUrl = null; }
function stopMicrophone() { activeStream?.getTracks().forEach(track => track.stop()); activeStream = null; }
function updatePreview() {
  const hasRecording = Boolean(currentRecording);
  recordingPreview.hidden = !hasRecording;
  applyRecording.disabled = !hasRecording || Boolean(activeRecorder);
  rerecordButton.disabled = Boolean(activeRecorder);
  deleteRecording.disabled = Boolean(activeRecorder);
  if (!hasRecording) { recordingAudio.removeAttribute('src'); recordingAudio.load(); return; }
  discardRecordingUrl(); currentRecordingUrl = URL.createObjectURL(currentRecording.blob);
  recordingAudio.src = currentRecordingUrl;
  recordingMeta.textContent = `已录制 ${formatDuration(currentRecording.duration || 0)} · 请先试听，满意后再保存并应用。`;
}
function setRecordingUi(isRecording) {
  startRecording.disabled = isRecording;
  stopRecording.disabled = !isRecording;
  recordingPill.hidden = !isRecording;
  if (isRecording) recordingPreview.hidden = true;
  if (!isRecording) updatePreview();
}
function supportedRecorderOptions() {
  if (!window.MediaRecorder) return null;
  const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
  const mimeType = types.find(type => MediaRecorder.isTypeSupported?.(type));
  return mimeType ? { mimeType } : {};
}
function microphoneError(error) {
  if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') return '未获得麦克风权限。请在浏览器地址栏中允许使用麦克风后重试；本地文件请改用 localhost 或 HTTPS 打开。';
  if (error?.name === 'NotFoundError') return '未检测到可用麦克风。请连接或启用麦克风后重试。';
  if (error?.name === 'NotReadableError') return '麦克风正被其他应用占用。请关闭占用它的应用后重试。';
  return `无法开始录音${error?.message ? `：${error.message}` : '。请检查浏览器和麦克风设置。'}`;
}
async function startFamilyRecording() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    setRecorderStatus('当前浏览器不支持录音。请使用最新版 Chrome、Edge 或 Safari，并通过 HTTPS 或 localhost 打开页面。', true); return;
  }
  const options = supportedRecorderOptions();
  if (!options) { setRecorderStatus('当前浏览器不支持可用的音频录制格式。请使用最新版 Chrome、Edge 或 Safari。', true); return; }
  try {
    activeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    activeRecorder = new MediaRecorder(activeStream, options);
    recordingChunks = []; recordingStartedAt = Date.now(); recordingForBoxId = box().id;
    activeRecorder.ondataavailable = event => { if (event.data.size) recordingChunks.push(event.data); };
    activeRecorder.onerror = () => { setRecorderStatus('录音发生错误，未保存本次内容。请重新录制。', true); };
    activeRecorder.onstop = () => {
      const duration = recordingDuration(), completedForCurrentBox = recordingForBoxId === box().id;
      clearInterval(recordingTimer); recordingTimer = null; stopMicrophone();
      if (recordingChunks.length && completedForCurrentBox) {
        const mimeType = activeRecorder.mimeType || recordingChunks[0].type || 'audio/webm';
        currentRecording = { blob: new Blob(recordingChunks, { type: mimeType }), duration, createdAt: Date.now() };
        setRecorderStatus('录音完成。请先试听，满意后点击“保存并应用到提醒”。');
      } else if (completedForCurrentBox) setRecorderStatus('没有录到声音，请检查麦克风后重新录制。', true);
      activeRecorder = null; recordingStartedAt = 0; recordingForBoxId = null;
      if (completedForCurrentBox) { recordingTime.textContent = formatDuration(duration); setRecordingUi(false); }
    };
    activeRecorder.start(250); setRecordingUi(true); recordingTime.textContent = '00:00';
    setRecorderStatus('正在录音，请清晰说出提醒内容。完成后点击“停止”。');
    recordingTimer = setInterval(() => { recordingTime.textContent = formatDuration(recordingDuration()); }, 250);
  } catch (error) { stopMicrophone(); activeRecorder = null; setRecordingUi(false); setRecorderStatus(microphoneError(error), true); }
}
function stopFamilyRecording() { if (activeRecorder?.state === 'recording') activeRecorder.stop(); }
async function loadVoiceForBox() {
  const b = box(), id = b.id; voiceLoadingFor = id; stopFamilyRecording();
  currentRecording = null; discardRecordingUrl(); recordingTime.textContent = '00:00';
  const settings = b.reminderSettings || {};
  soundSetting.value = settings.sound || '温和钢琴'; brightnessSetting.value = settings.brightness || 70;
  brightnessValue.textContent = `${brightnessSetting.value}%`; voiceSetting.value = settings.voice || '开启：请按时服药';
  setRecordingUi(false); setRecorderStatus('正在读取该药盒的家属录音…');
  try {
    const saved = await getVoice(voiceKey(id));
    if (voiceLoadingFor !== id) return;
    if (saved?.blob) { currentRecording = saved; recordingTime.textContent = formatDuration(saved.duration || 0); setRecorderStatus(settings.hasFamilyVoice ? '此录音已应用到该药盒提醒；可试听或重新录制。' : '发现一段尚未应用的录音；请试听后决定是否应用。'); }
    else setRecorderStatus('录音只保存在当前浏览器；请先录制，再应用到该药盒的提醒。');
    updatePreview();
  } catch { if (voiceLoadingFor === id) { setRecorderStatus('无法读取本地录音，仍可重新录制。', true); updatePreview(); } }
}
async function applyFamilyVoice() {
  if (!currentRecording) return;
  const b = box();
  try {
    await putVoice(voiceKey(b.id), currentRecording);
    b.reminderSettings = { ...(b.reminderSettings || {}), sound: '家人录音', brightness: Number(brightnessSetting.value), voice: '家人自定义录音', hasFamilyVoice: true };
    soundSetting.value = '家人录音'; voiceSetting.value = '家人自定义录音'; save();
    setRecorderStatus('已保存并应用：该药盒将在提醒时播放家属录音。'); toastMsg(`已将家属录音应用到 ${b.name} 的提醒。`);
  } catch { setRecorderStatus('本地保存录音失败。请检查浏览器是否允许本站点存储数据后重试。', true); }
}
async function removeFamilyVoice() {
  if (activeRecorder) return;
  const b = box();
  try {
    await deleteVoice(voiceKey(b.id)); currentRecording = null; discardRecordingUrl();
    if (b.reminderSettings) b.reminderSettings.hasFamilyVoice = false;
    if (soundSetting.value === '家人录音') soundSetting.value = '温和钢琴';
    if (voiceSetting.value === '家人自定义录音') voiceSetting.value = '开启：请按时服药';
    if (b.reminderSettings) { b.reminderSettings.sound = soundSetting.value; b.reminderSettings.voice = voiceSetting.value; }
    save(); recordingTime.textContent = '00:00'; updatePreview(); setRecorderStatus('已删除该药盒的家属录音，提醒将不再播放这段声音。'); toastMsg('家属录音已删除。');
  } catch { setRecorderStatus('删除本地录音失败，请重试。', true); }
}
startRecording.onclick = startFamilyRecording;
stopRecording.onclick = stopFamilyRecording;
rerecordButton.onclick = () => { currentRecording = null; discardRecordingUrl(); updatePreview(); startFamilyRecording(); };
deleteRecording.onclick = removeFamilyVoice;
applyRecording.onclick = applyFamilyVoice;
saveSettings.onclick = () => {
  const b = box(); b.reminderSettings = { ...(b.reminderSettings || {}), sound: soundSetting.value, brightness: Number(brightnessSetting.value), voice: voiceSetting.value, hasFamilyVoice: Boolean(b.reminderSettings?.hasFamilyVoice) };
  save(); toastMsg(`已保存 ${b.name} 的提醒设置。`);
};
brightnessSetting.oninput = event => brightnessValue.textContent = `${event.target.value}%`;
const originalRenderTabs = renderTabs;
renderTabs = function () { originalRenderTabs(); document.querySelectorAll('.box-tab').forEach(tab => { const previous = tab.onclick; tab.onclick = event => { previous?.call(tab, event); loadVoiceForBox(); }; }); };
const originalBoxSubmit = boxForm.onsubmit;
boxForm.onsubmit = event => { originalBoxSubmit(event); loadVoiceForBox(); };
const voiceRecorderStyle = document.createElement('style');
voiceRecorderStyle.textContent = '.voice-recorder{margin-top:22px;padding:16px;border:1px solid #b8ddd6;border-radius:13px;background:#f6fcfa}.voice-recorder-head{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.voice-recorder-head strong,.voice-recorder-head small{display:block}.voice-recorder-head small{font-size:11px;line-height:1.5;color:#70848a;margin-top:3px}.recording-pill{flex:none;padding:4px 7px;border-radius:99px;background:#fff0f0;color:#bd3f47;font-size:11px;font-weight:700;animation:recordPulse 1s infinite alternate}@keyframes recordPulse{from{opacity:.6}to{opacity:1}}.recording-time{font-variant-numeric:tabular-nums;font-size:24px;font-weight:700;letter-spacing:.04em;color:#193a50;margin:15px 0 10px}.recording-controls,.recording-actions{display:flex;gap:9px;align-items:center}.record-button{border:1px solid #bd4b52;border-radius:9px;background:#c74d54;color:#fff;padding:10px 13px;font-weight:700;cursor:pointer}.record-button:disabled,.recording-controls button:disabled{opacity:.55;cursor:not-allowed}.recording-preview{margin-top:13px;padding-top:13px;border-top:1px solid #dbece8}.recording-preview audio{display:block;width:100%;height:38px}.recording-preview p{margin:8px 0 10px;color:#647d80;font-size:12px;line-height:1.5}.recording-actions{justify-content:space-between}.recorder-status{min-height:36px;margin:13px 0 0;color:#647d80;font-size:12px;line-height:1.5}.recorder-status.is-error{color:#b53d45}.voice-recorder .full{margin-top:5px}@media(max-width:630px){.voice-recorder{padding:14px}.voice-recorder-head{display:block}.recording-pill{display:inline-block;margin-top:8px}.recording-controls{flex-wrap:wrap}.recording-controls button{flex:1}}';
document.head.appendChild(voiceRecorderStyle);
loadVoiceForBox();


