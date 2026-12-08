(() => {
  'use strict';
  const frame = document.createElement('section');
  frame.className = 'pull-device';
  frame.id = 'deviceMap';
  frame.setAttribute('aria-labelledby', 'drawerTitle');
  const config = [
    { id:'left', title:'左侧抽屉', key:'A', x:116, y:642, w:113, dx:-29, dy:57,
      face:'M61 540 Q93 585 184 620 Q154 694 174 753 Q74 723 56 652 Q48 607 61 540Z', edge:[58,576,183,624], led:[93,623] },
    { id:'center', title:'中间抽屉', key:'B', x:349, y:716, w:330, dx:0, dy:55,
      face:'M189 629 Q342 667 503 628 Q524 653 521 731 Q529 764 500 779 Q341 825 192 768 Q165 758 174 687 Q175 650 189 629Z', edge:[189,633,505,633], led:[352,696] },
    { id:'right', title:'右侧抽屉', key:'C', x:605, y:673, w:152, dx:70, dy:57,
      face:'M512 631 Q599 606 642 552 Q672 577 671 624 Q691 697 635 741 Q601 766 530 770 Q516 745 521 702 Q525 660 512 631Z', edge:[513,631,652,572], led:[607,646] },
  ];
  const defaults = {left:['A1','A2'],center:['B1','B2'],right:['C3']};
  const groupFor = slot => slot.startsWith('A') ? 'left' : slot.startsWith('B') ? 'center' : 'right';
  frame.innerHTML = `
    <div class="pull-copy">
      <p class="eyebrow">SMART DISPENSER · INTERACTIVE</p>
      <h2 id="drawerTitle">智能茶壶药盒</h2>
      <p id="drawerHelp">按住图片上的把手向外拉，或直接点一下。拉开的抽屉里可以查看每个药格的药品与余量。</p>
      <div class="pull-note"><span></span>网页演示，不会操作真实药盒</div>
    </div>
    <div class="pull-visual">
      <div class="pull-canvas" aria-describedby="drawerHelp">
        <img src="assets/teapot-medbox-concept.jpg" alt="白色茶壶造型的智能药盒，底座有三个抽屉" draggable="false">
        <svg viewBox="0 0 830 860" aria-hidden="true" class="pull-art">
          <defs>
            <linearGradient id="pullCab" x2="8%" y2="100%"><stop stop-color="#e9e8ed"/><stop offset=".83" stop-color="#a9a9b2"/><stop offset="1" stop-color="#8d8d9c"/></linearGradient>
            <linearGradient id="pullFace" x1="10%" y1="0" x2="90%" y2="100%"><stop stop-color="#fcfbfe"/><stop offset=".64" stop-color="#dedee6"/><stop offset="1" stop-color="#bcbdc8"/></linearGradient>
            <linearGradient id="pullTray" x1="0" y1="0" x2="0" y2="100%"><stop stop-color="#333b51"/><stop offset="1" stop-color="#69778f"/></linearGradient>
            <linearGradient id="pullWood" x2="0" y2="100%"><stop stop-color="#eec5a0"/><stop offset=".42" stop-color="#d4a685"/><stop offset="1" stop-color="#976748"/></linearGradient>
            <linearGradient id="pullBackdrop" x2="46%" y2="100%"><stop stop-color="#17314a"/><stop offset="1" stop-color="#223b56"/></linearGradient>
          </defs>
          <path d="M515 644 Q596 615 632 548 L753 547 Q774 527 785 549 Q797 590 793 644 Q798 694 779 739 Q735 819 595 843 L516 784Z" fill="url(#pullBackdrop)"/>
          <path d="M56 547 Q134 627 369 640 Q582 639 643 536 Q679 561 687 634 Q703 723 637 771 Q580 813 369 811 Q153 810 84 739 Q39 695 47 602Z" fill="url(#pullCab)" stroke="#9a99a8" stroke-width="2"/>
          <path d="M58 548 Q135 630 367 641 Q579 640 643 538" fill="none" stroke="#fff9" stroke-width="4"/>
          ${config.map(d=>`<path d="${d.face}" fill="#252e43" opacity=".9"/>`).join('')}
          ${config.map(d=>`
            <g data-drawer-art="${d.id}">
              <path data-tray fill="url(#pullTray)" stroke="#a5aebb" stroke-width="3" stroke-linejoin="round"/>
              <path data-inner fill="none" stroke="#c6d3de" stroke-width="2" stroke-linejoin="round" opacity=".78"/>
              <g data-pills></g>
              <g data-front>
                <path d="${d.face}" fill="url(#pullFace)" stroke="#9396a6" stroke-width="2.3"/>
                <circle cx="${d.led[0]}" cy="${d.led[1]}" r="11" fill="#76eff8" opacity=".30"/>
                <circle cx="${d.led[0]}" cy="${d.led[1]}" r="6" fill="#d6ffff" stroke="#22b9ca" stroke-width="2"/>
                <rect x="${d.x-(d.id==='center'?48:35)}" y="${d.y-8}" width="${d.id==='center'?96:70}" height="22" rx="8" fill="url(#pullWood)" stroke="#ae8060" stroke-width="1.8"/>
              </g>
            </g>`).join('')}
        </svg>
        ${config.map(d=>`<button class="pull-handle" type="button" data-drawer="${d.id}" aria-label="打开${d.title}" aria-controls="drawerContents" aria-expanded="false" title="${d.title}"><span>${d.key}</span></button>`).join('')}
      </div>
      <div class="pull-quick" aria-label="选择抽屉">
        ${config.map(d=>`<button type="button" data-drawer="${d.id}" aria-controls="drawerContents" aria-expanded="false">${d.title}</button>`).join('')}
      </div>
      <div class="pull-contents" id="drawerContents" aria-live="polite" aria-atomic="true"><p>选择一个抽屉，查看格内药品。</p></div>
    </div>`;
  document.querySelector('.content-grid').after(frame);
  const canvas = frame.querySelector('.pull-canvas');
  const contents = frame.querySelector('#drawerContents');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let picked = null, selectedSlot = null, drag = null, lastBoxId = box().id;
  const nodes = new Map();
  const clamp = v => Math.max(0, Math.min(1, v));
  const svgEl = tag => document.createElementNS('http://www.w3.org/2000/svg', tag);
  const slotKey = value => String(value ?? '').trim().toUpperCase();
  const el = (tag, text, className) => {
    const n = document.createElement(tag); n.textContent = text; if (className) n.className = className; return n;
  };

  for (const d of config) {
    const group=frame.querySelector('[data-drawer-art="'+d.id+'"]');
    const st={d, group, tray:group.querySelector('[data-tray]'), inner:group.querySelector('[data-inner]'),
      front:group.querySelector('[data-front]'), pills:group.querySelector('[data-pills]'), handle:canvas.querySelector('[data-drawer="'+d.id+'"]'),
      progress:0, raf:0};
    nodes.set(d.id,st);
  }
  function medicinesFor(id) {
    return box().medicines.filter(m=>groupFor(slotKey(m.slot))===id);
  }
  function paint(st, p) {
    st.progress = p;
    const d=st.d, dx=d.dx*p, dy=d.dy*p, [x1,y1,x2,y2]=d.edge;
    const edge = (a,b,c,e) => a+','+b+' '+c+','+e;
    st.tray.setAttribute('d','M'+edge(x1,y1,x2,y2)+' L'+edge(x2+dx,y2+dy,x1+dx,y1+dy)+'Z');
    st.inner.setAttribute('d','M'+edge(x1+8,y1+4,x2-8,y2+4)+' L'+edge(x2-8+dx,y2+dy-3,x1+8+dx,y1+dy-3)+'Z');
    st.tray.style.opacity=p>0.02?'1':'0';
    st.inner.style.opacity=p>0.16?'1':'0';
    st.pills.setAttribute('transform','translate('+dx*.49+' '+dy*.49+')');
    st.pills.style.opacity=String(clamp((p-.29)*2.4));
    st.front.setAttribute('transform','translate('+dx+' '+dy+')');
    st.handle.style.left=((d.x+dx)/8.30)+'%';
    st.handle.style.top=((d.y+dy+5)/8.60)+'%';
  }
  function move(st, to) {
    cancelAnimationFrame(st.raf);
    const from=st.progress;
    if (reduced.matches || Math.abs(from-to)<.01) { paint(st,to); return; }
    const start=performance.now();
    function step(now) {
      const t=clamp((now-start)/250);
      paint(st,from+(to-from)*(1-Math.pow(1-t,3)));
      if(t<1) st.raf=requestAnimationFrame(step);
    }
    st.raf=requestAnimationFrame(step);
  }
  function renderPills() {
    for (const st of nodes.values()) {
      st.pills.replaceChildren();
      const count=Math.min(medicinesFor(st.d.id).length, 5);
      const [x1,y1,x2,y2]=st.d.edge;
      for (let i=0;i<count;i++) {
        const f=(i+1)/(count+1), cx=x1+f*(x2-x1), cy=y1+f*(y2-y1);
        const pill=svgEl('rect');
        pill.setAttribute('x',cx-11); pill.setAttribute('y',cy-6);
        pill.setAttribute('width',22); pill.setAttribute('height',12); pill.setAttribute('rx',6);
        pill.setAttribute('fill',i%2?'#f3d4aa':'#eef5f3');
        pill.setAttribute('stroke','#ffffff88'); pill.setAttribute('stroke-width',1.5);
        st.pills.append(pill);
      }
    }
  }
  function renderContents() {
    contents.replaceChildren();
    if(!picked){ contents.append(el('p','选择一个抽屉，查看格内药品。')); return; }
    const d=nodes.get(picked).d, meds=medicinesFor(picked);
    contents.append(el('strong',d.title+' · 已拉开'));
    const list=el('ul','');
    const slots=[...new Set([...defaults[picked],...meds.map(m=>slotKey(m.slot))])];
    for(const slot of slots) {
      const matches=meds.filter(m=>slotKey(m.slot)===slot);
      const row=el('li','',selectedSlot===slot?'slot-picked':'');
      const label=el('b',slot||'未编号');
      row.append(label,el('span',matches.length?matches.map(m=>m.name+' · 余 '+m.count+' 片/粒').join('；'):'空格'));
      if(matches.some(m=>m.count<=m.threshold)) row.append(el('small','低库存','pull-low'));
      list.append(row);
    }
    contents.append(list);
  }
  function setOpen(id, slot=null) {
    picked=id; selectedSlot=slot;
    canvas.dataset.open=id||'';
    for (const button of frame.querySelectorAll('[data-drawer]')) {
      const open=button.dataset.drawer===id;
      button.setAttribute('aria-expanded', String(open));
      if(button.classList.contains('pull-handle')) button.setAttribute('aria-label',(open?'收回':'打开')+nodes.get(button.dataset.drawer).d.title);
    }
    for (const [key,st] of nodes) move(st, key===id?1:0);
    renderContents();
  }
  function toggle(id) { setOpen(picked===id?null:id); }
  frame.addEventListener('click',event=>{
    const btn=event.target.closest('button[data-drawer]'); if(!btn) return;
    if (event.detail>0 && performance.now()<Number(btn.dataset.suppressUntil||0)) return;
    toggle(btn.dataset.drawer);
  });
  frame.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&picked) {
      const handle=nodes.get(picked).handle; setOpen(null); handle.focus();
    }
  });
  for(const [id,st] of nodes) {
    const button=st.handle;
    button.addEventListener('pointerdown',event=>{
      if((event.pointerType==='mouse'&&event.button!==0)||drag) return;
      cancelAnimationFrame(st.raf);
      button.setPointerCapture(event.pointerId);
      const rect=canvas.getBoundingClientRect(), scale=rect.width/830;
      drag={ id, pid:event.pointerId, x:event.clientX, y:event.clientY, start:st.progress, scale, moved:false };
    });
    button.addEventListener('pointermove',event=>{
      if(!drag||drag.pid!==event.pointerId||drag.id!==id) return;
      const dx=event.clientX-drag.x, dy=event.clientY-drag.y;
      if(Math.hypot(dx,dy)<5&&!drag.moved) return;
      if(!drag.moved) {
        drag.moved=true; canvas.classList.add('pull-dragging');
        for(const [key,other] of nodes) if(key!==id) move(other,0);
      }
      const d=st.d, project=(dx*d.dx+dy*d.dy)/((d.dx*d.dx+d.dy*d.dy)*drag.scale);
      paint(st,clamp(drag.start+project));
    });
    function finish(event,cancelled) {
      if(!drag||drag.pid!==event.pointerId||drag.id!==id) return;
      const old=drag; drag=null; canvas.classList.remove('pull-dragging');
      if(cancelled) { for (const [key,node] of nodes) move(node,key===picked?1:0); return; }
      if(!old.moved){ move(st,picked===id?1:0); return; }
      button.dataset.suppressUntil=String(performance.now()+500);
      setOpen(st.progress >= .37 ? id : (picked===id ? null : picked));
    }
    button.addEventListener('pointerup', e=>finish(e,false));
    button.addEventListener('pointercancel',e=>finish(e,true));
    button.addEventListener('lostpointercapture',e=>finish(e,true));
  }
  document.addEventListener('yao:box-render',()=>{
    const current=box().id;
    renderPills();
    if(lastBoxId!==current){ lastBoxId=current; setOpen(null); }
    else renderContents();
  });
  document.addEventListener('click',event=>{
    if(event.target.closest('button,a,input,select,textarea')) return;
    const inv=event.target.closest('.inventory-row'), schedule=event.target.closest('.medicine-row');
    const slot = inv?.querySelector('.slot')?.textContent || schedule?.querySelector('.medicine-detail')?.textContent.match(/([^\s·]+)\s*格\s*$/)?.[1];
    if(!slot||!slotKey(slot)) return;
    setOpen(groupFor(slotKey(slot)),slotKey(slot));
  });
  renderPills();
  setOpen(null);
})();
