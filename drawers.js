(() => {
  'use strict';
  const frame = document.createElement('section');
  frame.className = 'pull-device';
  frame.id = 'deviceMap';
  frame.setAttribute('aria-labelledby', 'drawerTitle');
  const config = ['left','center','right'].map((id,i)=>{
    const x=115+i*176, y=556+i*9, w=161;
    return {id,title:['左侧抽屉','中间抽屉','右侧抽屉'][i],key:['A','B','C'][i],
      x:x+w/2,y:y+46,w,dx:14,dy:81,
      face:`M${x+13} ${y} L${x+w-13} ${y+8} Q${x+w} ${y+8} ${x+w} ${y+21}
        L${x+w} ${y+91} Q${x+w} ${y+104} ${x+w-13} ${y+103}
        L${x+13} ${y+95} Q${x} ${y+95} ${x} ${y+82}
        L${x} ${y+13} Q${x} ${y} ${x+13} ${y} Z`,
      edge:[x+3,y+4,x+w-3,y+12]};
  });
  const defaults = {left:['A1','A2'],center:['B1','B2'],right:['C3']};
  const groupFor = slot => slot.startsWith('A') ? 'left' : slot.startsWith('B') ? 'center' : 'right';
  frame.innerHTML = `
    <div class="pull-copy">
      <p class="eyebrow">SMART DISPENSER · INTERACTIVE</p>
      <h2 id="drawerTitle">智能茶壶药盒</h2>
      <p id="drawerHelp">拖住金色把手下拉，抽屉会跟着滑出；向上推就能收回。也可以点按把手，查看里面的药品与余量。</p>
      <div class="pull-note"><span></span>网页演示，不会操作真实药盒</div>
    </div>
    <div class="pull-visual">
      <div class="pull-canvas" aria-label="立体茶壶药盒，带有三个可拉开的抽屉" aria-describedby="drawerHelp">
        <svg viewBox="0 0 830 860" aria-hidden="true" class="pull-art">
          <defs>
            <radialGradient id="canvasAir" cx=".39" cy=".23" r=".84"><stop stop-color="#fff"/><stop offset=".55" stop-color="#e9f3f0"/><stop offset="1" stop-color="#c8ded9"/></radialGradient>
            <linearGradient id="cabFloor" x1=".16" y1="0" x2=".86" y2="1"><stop stop-color="#c0e1d9"/><stop offset="1" stop-color="#72aaa5"/></linearGradient>
            <linearGradient id="cabFront" x1=".04" y1="0" x2=".96" y2="1"><stop stop-color="#64a7a0"/><stop offset=".5" stop-color="#40827d"/><stop offset="1" stop-color="#2a6768"/></linearGradient>
            <linearGradient id="cabSide" x1=".02" y1="0" x2="1" y2=".79"><stop stop-color="#25625f"/><stop offset="1" stop-color="#123d45"/></linearGradient>
            <linearGradient id="ceram" x1="0" y1=".17" x2="1" y2=".84"><stop stop-color="#d0e4df"/><stop offset=".17" stop-color="#f9fdf8"/><stop offset=".36" stop-color="#fffdf6"/><stop offset=".66" stop-color="#ddebe5"/><stop offset=".88" stop-color="#a6c5bf"/><stop offset="1" stop-color="#83aaa7"/></linearGradient>
            <linearGradient id="ceramCap" x1=".2" y1="0" x2=".78" y2="1"><stop stop-color="#fffef9"/><stop offset=".66" stop-color="#e5efe9"/><stop offset="1" stop-color="#b1cbc5"/></linearGradient>
            <linearGradient id="ceramSpout" x1=".16" y1="0" x2=".8" y2="1"><stop stop-color="#fffdf4"/><stop offset=".57" stop-color="#e9f3ec"/><stop offset="1" stop-color="#91b5af"/></linearGradient>
            <linearGradient id="warmMetal" x1=".07" y1=".04" x2=".82" y2="1"><stop stop-color="#f4dfb5"/><stop offset=".43" stop-color="#d5ab74"/><stop offset=".73" stop-color="#b98d5c"/><stop offset="1" stop-color="#9d784f"/></linearGradient>
            <linearGradient id="screenFill" x2="0" y2="1"><stop stop-color="#254b54"/><stop offset="1" stop-color="#112d3a"/></linearGradient>
            <linearGradient id="pullFace" x1=".12" y1="0" x2=".82" y2="1"><stop stop-color="#f0f9f1"/><stop offset=".24" stop-color="#d7eae4"/><stop offset=".76" stop-color="#a9ccc3"/><stop offset="1" stop-color="#8db9b2"/></linearGradient>
            <linearGradient id="pullTray" x1=".06" y1="0" x2=".81" y2="1"><stop stop-color="#1c5054"/><stop offset="1" stop-color="#70a6a1"/></linearGradient>
            <filter id="longFloorShadow" x="-.3" y="-1" width="1.6" height="3"><feGaussianBlur stdDeviation="19"/></filter>
            <filter id="shortFloorShadow" x="-.3" y="-1" width="1.6" height="3"><feGaussianBlur stdDeviation="7"/></filter>
          </defs>
          <rect width="830" height="860" fill="url(#canvasAir)"/>
          <circle cx="401" cy="375" r="289" fill="#fff" opacity=".24"/>
          <circle cx="401" cy="375" r="314" fill="none" stroke="#fff" opacity=".48"/>
          <circle cx="401" cy="375" r="344" fill="none" stroke="#fff" opacity=".30"/>
          <g font-family="sans-serif" fill="#397f78">
            <path d="M58 71h23m-11.5-11.5v23" stroke="#599b91" stroke-width="2" stroke-linecap="round"/>
            <text x="99" y="76" font-size="15" font-weight="700" letter-spacing="4">YAOANXIN / 01</text>
            <text x="773" y="76" text-anchor="end" font-size="12" letter-spacing="3">FAMILY CARE</text>
          </g>
          <path d="M62 793H768" stroke="#64a096" opacity=".22"/>
          <ellipse cx="443" cy="741" rx="315" ry="64" fill="#3c6f69" opacity=".31" filter="url(#longFloorShadow)"/>
          <ellipse cx="422" cy="724" rx="295" ry="27" fill="#1f4c4a" opacity=".36" filter="url(#shortFloorShadow)"/>
          <path d="M120 498 213 448Q223 443 238 443L697 462Q724 463 735 483L757 629Q759 645 743 656L666 716 131 699Q99 697 97 673L94 527Q94 511 120 498Z" fill="url(#cabSide)"/>
          <path d="M109 530Q103 513 128 502L205 461Q224 453 250 454L699 468Q725 469 735 482L742 492 660 548Z" fill="url(#cabFloor)" stroke="#b1d3cb" stroke-width="1.5"/>
          <path d="M97 526Q99 514 118 518L637 545Q660 546 668 562L670 687Q670 711 648 719L124 696Q99 693 98 677Z" fill="url(#cabFront)" stroke="#326f6e" stroke-width="2"/>
          <path d="M105 532Q110 527 123 528L638 555Q655 557 660 566" stroke="#adcbc5" stroke-width="2.2" opacity=".64" fill="none"/>
          <path d="M671 575 744 524M673 594 747 543M675 613 749 562" fill="none" stroke="#8cc7b8" opacity=".37" stroke-width="3" stroke-linecap="round"/>
          <path d="M124 680 647 706" stroke="#a1d0c7" stroke-width="2" stroke-linecap="round" opacity=".45"/>
          <ellipse cx="429" cy="486" rx="186" ry="43" fill="#275d5b" opacity=".23" filter="url(#shortFloorShadow)"/>
          <path d="M253 467C253 447 337 429 431 430c98 1 182 17 183 38l1 18c1 24-83 43-183 42-101 0-177-18-179-40Z" fill="url(#cabSide)"/>
          <ellipse cx="433" cy="468" rx="182" ry="34" fill="#316766" stroke="#79a69c" stroke-width="2"/>
          <ellipse cx="433" cy="467" rx="162" ry="26" fill="#234f52" opacity=".85"/>
          <path d="M323 244 321 165Q320 117 373 111L493 105Q549 102 553 153L558 239" fill="none" stroke="#557a71" stroke-width="39" stroke-linecap="round" opacity=".18" transform="translate(9 8)"/>
          <path d="M323 240 321 162Q320 114 372 108L493 102Q548 99 552 151L558 238" fill="none" stroke="#95744e" stroke-width="33" stroke-linecap="round"/>
          <path d="M323 240 321 162Q320 114 372 108L493 102Q548 99 552 151L558 238" fill="none" stroke="url(#warmMetal)" stroke-width="27" stroke-linecap="round"/>
          <path d="M313 220 313 160Q313 107 370 101L490 96Q520 94 540 112" fill="none" stroke="#ffefc8" stroke-width="3.5" stroke-linecap="round" opacity=".84"/>
          <path d="M277 366Q250 347 231 319L177 262Q161 246 145 256L139 268Q161 302 184 349Q206 411 289 428Z" fill="url(#ceramSpout)" stroke="#a9c6bd" stroke-width="1.8"/>
          <path d="M152 275Q174 302 194 345Q208 374 235 393" fill="none" stroke="#fffef8" stroke-width="3" opacity=".52" stroke-linecap="round"/>
          <ellipse cx="153" cy="262" rx="20" ry="9" transform="rotate(-20 153 262)" fill="#d7ebe4" stroke="#f8fcf5" stroke-width="4"/>
          <ellipse cx="153" cy="262" rx="13" ry="5.3" transform="rotate(-20 153 262)" fill="#305150"/>
          <path d="M278 277Q283 237 326 220Q377 202 441 204Q523 206 569 227Q599 245 603 279L624 420Q635 473 569 490Q504 506 420 502Q342 501 297 480Q257 462 259 428Z" fill="url(#ceram)" stroke="#b7d1c8" stroke-width="2"/>
          <path d="M293 285 276 423Q273 450 292 467" fill="none" stroke="#fffef9" stroke-width="8" opacity=".36" stroke-linecap="round"/>
          <path d="M594 327Q604 388 610 419Q618 457 576 475" fill="none" stroke="#799e98" stroke-width="2.5" opacity=".24" stroke-linecap="round"/>
          <ellipse cx="440" cy="231" rx="139" ry="35" fill="#97b9b2"/>
          <path d="M305 230Q313 199 369 191Q401 186 442 188Q526 192 572 220L577 230Q561 260 443 260Q326 260 305 233Z" fill="url(#ceramCap)" stroke="#bad3ca" stroke-width="1.5"/>
          <path d="M310 232Q381 257 461 252Q533 249 573 229" fill="none" stroke="#fafdF7" opacity=".83" stroke-width="2.2"/>
          <path d="M420 202 420 184Q423 174 447 173Q467 175 469 183L468 203Q447 213 420 202Z" fill="url(#ceram)" stroke="#dce9e0" stroke-width="1.5"/>
          <ellipse cx="445" cy="183" rx="24" ry="8" fill="#fdfcf4"/>
          <path d="M417 353h16v-16h12v16h16v12h-16v16h-12v-16h-16Z" fill="#4b8e85" opacity=".82"/>
          <rect x="366" y="494" width="134" height="31" rx="14" transform="rotate(3 366 494)" fill="url(#screenFill)" stroke="#79a9a0" stroke-width="2"/>
          <path d="M405 508h29m12 1h12" stroke="#9fe2cf" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="475" cy="516" r="2.9" fill="#baec97"/>
          ${config.map(d=>`<path d="${d.face}" fill="#153e46" stroke="#487d78" stroke-width="3"/>`).join('')}
          ${config.map(d=>`
            <g data-drawer-art="${d.id}">
              <path data-tray fill="url(#pullTray)" stroke="#568c86" stroke-width="2.6" stroke-linejoin="round"/>
              <path data-inner fill="none" stroke="#b7e2d5" stroke-width="2" stroke-linejoin="round" opacity=".74"/>
              <g data-pills></g>
              <g data-front>
                <path d="${d.face}" transform="translate(0 4)" fill="#154147" opacity=".28"/>
                <path d="${d.face}" fill="url(#pullFace)" stroke="#63948e" stroke-width="2"/>
                <path d="M${d.edge[0]+6} ${d.edge[1]+5} ${d.edge[2]-7} ${d.edge[3]+5}" stroke="#f3faf5" stroke-width="2" fill="none" stroke-linecap="round" opacity=".82"/>
                <rect x="${d.x-40}" y="${d.y+3}" width="80" height="19" rx="9" fill="#477a73" opacity=".28"/>
                <rect x="${d.x-40}" y="${d.y}" width="80" height="17" rx="8.5" fill="url(#warmMetal)" stroke="#be9969" stroke-width="1.2"/>
                <path d="M${d.x-31} ${d.y+3}h62" stroke="#fff0c8" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
                <circle cx="${d.x+60}" cy="${d.y+9}" r="4" fill="#4e9386"/>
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
        pill.setAttribute('x',cx-15); pill.setAttribute('y',cy-7);
        pill.setAttribute('width',30); pill.setAttribute('height',14); pill.setAttribute('rx',7);
        pill.setAttribute('fill',i%2?'#f3d4aa':'#eef5f3');
        pill.setAttribute('stroke','#ffffffaa'); pill.setAttribute('stroke-width',1.5);
        const seam=svgEl('path'); seam.setAttribute('d','M'+cx+' '+(cy-5)+'v10'); seam.setAttribute('stroke','#789991'); seam.setAttribute('opacity','.6');
        st.pills.append(pill,seam);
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
