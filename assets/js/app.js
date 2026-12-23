/* ============================================================
   MediSetu — Shared UI, storage & page logic (vanilla JS)
   ============================================================ */
(() => {
  const D = window.MS_DATA;
  const KEY = { cart:'ms_cart', bookings:'ms_bookings', orders:'ms_orders', lab:'ms_lab' };

  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rupee = n => '₹' + Number(n).toLocaleString('en-IN');
  const store = {
    get(k, fallback=[]){ try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fallback; } catch { return fallback; } },
    set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  function toast(msg, type='ok'){
    let wrap = $('.toast-wrap');
    if (!wrap){ wrap = document.createElement('div'); wrap.className='toast-wrap'; document.body.appendChild(wrap); }
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  }
  function redirectWithToast(url, msg){
    try { sessionStorage.setItem('ms_flash', msg); } catch {}
    location.href = url;
  }

  function initials(name){ return name.replace(/^Dr\.\s*/,'').split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase(); }
  function avatar(doc, cls='doc-avatar'){
    return `<div class="${cls}" style="background:${doc.color ? `linear-gradient(135deg,${doc.color},#1673D6)` : ''}">${esc(doc.initials || initials(doc.name))}</div>`;
  }
  function docById(id){ return D.doctors.find(d => d.id === id) || D.doctors[0]; }

  /* ---------------- Header & Footer ---------------- */
  function renderChrome(){
    const page = document.body.dataset.page || '';
    const navItems = [
      ['home','index.html','Home'],
      ['doctors','doctors.html','Find Doctors'],
      ['consultation','consultation.html','Video & Chat'],
      ['pharmacy','pharmacy.html','Medical Store'],
      ['diagnostics','diagnostics.html','Checkups & Labs'],
      ['appointments','appointments.html','My Bookings']
    ];
    const header = $('#site-header');
    if (header) header.innerHTML = `
      <div class="emergency-strip">
        <div class="wrap">
          <span class="pulse"></span>
          <span>Medical emergency? Call <a href="tel:112">112</a> / <a href="tel:108">108</a> or visit the nearest trauma centre immediately. Online consultation is not for emergencies.</span>
        </div>
      </div>
      <header class="header">
        <div class="wrap header-inner">
          <a class="brand" href="index.html" aria-label="MediSetu home">
            <img src="assets/logo.svg" alt="MediSetu logo" />
            <span class="brand-text"><span class="brand-name">Medi<span>Setu</span></span><span class="brand-tag">Connecting Care</span></span>
          </a>
          <nav class="nav" id="mainNav" aria-label="Main navigation">
            ${navItems.map(([k,h,label]) => `<a href="${h}" class="${page===k?'active':''}">${label}</a>`).join('')}
          </nav>
          <div class="header-actions">
            <button class="cart-btn" id="cartBtn" aria-label="Open medicine cart">🛒<span class="cart-count" id="cartCount"></span></button>
            <button class="menu-btn" id="menuBtn" aria-label="Toggle menu">☰</button>
          </div>
        </div>
      </header>`;

    const footer = $('#site-footer');
    if (footer) footer.innerHTML = `
      <footer class="footer">
        <div class="wrap">
          <div class="footer-grid">
            <div>
              <a class="brand" href="index.html">
                <img src="assets/logo.svg" alt="MediSetu logo" style="width:42px;height:42px" />
                <span class="brand-text"><span class="brand-name">Medi<span>Setu</span></span><span class="brand-tag">Connecting Care</span></span>
              </a>
              <p style="font-size:13.5px;margin-top:14px;max-width:300px">AIIMS-trained doctors on video & chat, prescribed medicines delivered to your door, and full-body checkups with trusted diagnostic and trauma partners.</p>
              <div class="disclaimer" style="margin-top:16px;background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.18);color:#E3C88E">Demo prototype: doctor profiles, prices & partners are illustrative samples. For emergencies call 112 / 108.</div>
            </div>
            <div><h4>Care</h4><a href="doctors.html">Find a Doctor</a><a href="consultation.html">Video Consultation</a><a href="consultation.html?mode=chat">Chat with Doctor</a><a href="appointments.html">My Bookings</a></div>
            <div><h4>Services</h4><a href="pharmacy.html">Online Medical Store</a><a href="pharmacy.html#rx">Upload Prescription</a><a href="diagnostics.html">Full Body Checkups</a><a href="diagnostics.html#partners">Lab & Trauma Partners</a></div>
            <div><h4>Support</h4><a href="tel:112">Emergency: 112</a><a href="tel:108">Ambulance: 108</a><a href="mailto:care@medisetu.example">care@medisetu.example</a><a href="#faq">Help & FAQ</a></div>
          </div>
          <div class="footer-note"><span>© ${new Date().getFullYear()} MediSetu. Connecting Care.</span><span>Not a substitute for in-person emergency medical care.</span></div>
        </div>
      </footer>`;

    $('#menuBtn')?.addEventListener('click', () => $('#mainNav').classList.toggle('open'));
    $('#cartBtn')?.addEventListener('click', openCart);
    updateCartCount();

    // shared cart drawer + booking modal scaffold
    if (!$('#cartDrawer')){
      document.body.insertAdjacentHTML('beforeend', `
        <div class="drawer" id="cartDrawer" aria-label="Medicine cart">
          <div class="drawer-head"><h3>🛒 Medicine Cart</h3><button class="icon-btn" id="closeCart">✕</button></div>
          <div class="drawer-body" id="cartBody"></div>
          <div class="drawer-foot" id="cartFoot"></div>
        </div>
        <div class="overlay" id="overlay"><div class="modal" id="modal"></div></div>`);
      $('#closeCart').addEventListener('click', closeCart);
      $('#overlay').addEventListener('click', e => { if (e.target.id === 'overlay') closeModal(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape'){ closeModal(); closeCart(); } });
    }
  }

  function updateCartCount(){
    const cart = store.get(KEY.cart);
    const qty = cart.reduce((s,i)=>s+i.qty,0);
    const el = $('#cartCount');
    if (el){ el.textContent = qty || ''; el.dataset.zero = qty ? '0' : '1'; }
  }

  /* ---------------- Cart drawer & checkout ---------------- */
  function openCart(){ renderCart(); $('#cartDrawer').classList.add('open'); }
  function closeCart(){ $('#cartDrawer').classList.remove('open'); }

  function renderCart(){
    const cart = store.get(KEY.cart);
    const body = $('#cartBody'), foot = $('#cartFoot');
    if (!cart.length){
      body.innerHTML = `<div class="empty"><div class="big">🛒</div><strong>Your cart is empty</strong><p style="font-size:13px;margin-top:6px">Add medicines from the Medical Store or from your doctor's prescription.</p><a class="btn btn-primary btn-sm" style="margin-top:16px" href="pharmacy.html">Browse Medical Store</a></div>`;
      foot.innerHTML = '';
      return;
    }
    const total = cart.reduce((s,i)=>s+i.price*i.qty,0);
    const rxNeeded = cart.some(i => D.medicines.find(m=>m.id===i.id)?.rx);
    body.innerHTML = cart.map(i => {
      const m = D.medicines.find(x=>x.id===i.id);
      return `<div class="cart-line">
        <div class="med-visual">${m.icon}</div>
        <div style="flex:1"><strong style="font-size:13.5px">${esc(m.name)}</strong><div style="font-size:11.5px;color:var(--muted)">${esc(m.pack)} ${m.rx?'· <span style="color:var(--amber)">Rx</span>':''}</div><div style="font-weight:800;color:var(--blue);font-size:14px">${rupee(m.price*i.qty)}</div></div>
        <div class="qty"><button data-qty="-1" data-id="${i.id}">−</button><strong>${i.qty}</strong><button data-qty="1" data-id="${i.id}">+</button></div>
      </div>`;
    }).join('') + `
      <div style="margin-top:16px;padding:14px;border-radius:12px;background:var(--blue-tint);border:1px solid var(--line)">
        <strong style="font-size:13px">📋 Prescription ${rxNeeded ? '(required for Rx items)' : '(optional)'}</strong>
        <input type="file" id="rxFile" accept="image/*,.pdf" style="margin-top:8px;font-size:12px;width:100%" />
        <small style="color:var(--muted);font-size:11px">Upload a clear photo/PDF of your doctor's prescription. Our pharmacist verifies before dispatch.</small>
      </div>`;

    $$('[data-qty]', body).forEach(btn => btn.addEventListener('click', () => {
      changeQty(btn.dataset.id, Number(btn.dataset.qty));
    }));

    foot.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px"><span>Subtotal</span><strong>${rupee(total)}</strong></div>
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px"><span>Delivery</span><strong style="color:var(--green)">${total>=499?'FREE':rupee(39)}</strong></div>
      <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:800;margin-bottom:14px"><span>Total</span><span>${rupee(total + (total>=499?0:39))}</span></div>
      <button class="btn btn-primary btn-block" id="checkoutBtn">Place Medicine Order →</button>`;
    $('#checkoutBtn').addEventListener('click', checkout);
  }

  function addToCart(id, qty=1){
    const m = D.medicines.find(x=>x.id===id);
    if (!m) return;
    const cart = store.get(KEY.cart);
    const found = cart.find(i=>i.id===id);
    if (found) found.qty += qty; else cart.push({id, qty, price:m.price});
    store.set(KEY.cart, cart);
    updateCartCount();
    renderCart();
    toast(`${m.name} added to cart`);
  }
  function changeQty(id, delta){
    const cart = store.get(KEY.cart).map(i=>({...i}));
    const item = cart.find(i=>i.id===id);
    if (!item) return;
    item.qty += delta;
    const next = item.qty > 0 ? cart.filter(i=>i.qty>0) : cart.filter(i=>i.id!==id);
    store.set(KEY.cart, next);
    updateCartCount(); renderCart();
  }
  function checkout(){
    const cart = store.get(KEY.cart);
    if (!cart.length) return;
    const total = cart.reduce((s,i)=>s+i.price*i.qty,0) + (cart.reduce((s,i)=>s+i.price*i.qty,0)>=499?0:39);
    const rxFile = $('#rxFile')?.files?.[0];
    openModal(`
      <div class="modal-head"><h3>📦 Delivery Details</h3><button class="icon-btn" data-close>✕</button></div>
      <div class="modal-body">
        <div class="field" style="margin-bottom:12px"><label>Full Name *</label><input id="coName" placeholder="e.g. Ravi Kumar" required /></div>
        <div class="field" style="margin-bottom:12px"><label>Mobile Number *</label><input id="coPhone" type="tel" placeholder="10-digit mobile number" required /></div>
        <div class="field" style="margin-bottom:12px"><label>Delivery Address *</label><textarea id="coAddr" placeholder="House / Flat, Street, Area, City, PIN"></textarea></div>
        <div class="field"><label>Prescription file (optional)</label><input id="coRx" type="file" accept="image/*,.pdf" /><small style="color:var(--muted)">${rxFile ? 'Selected: '+esc(rxFile.name) : 'Attach if prescribed medicines are in the cart'}</small></div>
        <div style="margin-top:14px;padding:12px;border-radius:10px;background:var(--blue-soft);font-size:13px;display:flex;justify-content:space-between"><span>Amount payable</span><strong>${rupee(total)}</strong></div>
      </div>
      <div class="modal-foot"><button class="btn btn-outline" data-close>Cancel</button><button class="btn btn-primary" id="placeOrder">Confirm Order</button></div>`);
    $$('[data-close]').forEach(b => b.addEventListener('click', closeModal));
    $('#placeOrder').addEventListener('click', () => {
      const name = $('#coName').value.trim(), phone = $('#coPhone').value.trim(), addr = $('#coAddr').value.trim();
      if (!name || !phone || !addr){ toast('Please fill name, mobile and address', 'err'); return; }
      const orders = store.get(KEY.orders);
      orders.unshift({
        id:'ORD'+Date.now().toString().slice(-7),
        date:new Date().toLocaleString('en-IN'),
        items:cart.map(i=>({id:i.id,qty:i.qty})),
        total, name, phone, addr,
        rx: rxFile?.name || $('#coRx')?.files?.[0]?.name || '',
        status:'Confirmed'
      });
      store.set(KEY.orders, orders);
      store.set(KEY.cart, []);
      updateCartCount(); closeCart(); closeModal();
      redirectWithToast('appointments.html','Medicine order placed! Delivery in 2–4 hours in metro cities.');
    });
  }

  function openModal(html){
    $('#modal').innerHTML = html;
    $('#overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeModal(){
    $('#overlay').classList.remove('open');
    document.body.style.overflow = '';
  }

  /* ---------------- Consultation booking modal ---------------- */
  function openBooking(doctorId, mode='video'){
    const doc = docById(doctorId);
    openModal(`
      <div class="modal-head"><h3>Book Consultation</h3><button class="icon-btn" data-close>✕</button></div>
      <div class="modal-body">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:18px">
          ${avatar(doc, 'doc-avatar')}
          <div><strong>${esc(doc.name)}</strong><div style="font-size:12.5px;color:var(--teal);font-weight:700">${esc(doc.specialty)} · ${esc(doc.institute)}</div><small style="color:var(--muted)">${esc(doc.available)}</small></div>
        </div>
        <div class="field" style="margin-bottom:12px"><label>Consultation Mode</label>
          <select id="bkMode"><option value="video" ${mode==='video'?'selected':''}>🎥 Video Call — ${rupee(doc.feeVideo)}</option><option value="chat" ${mode==='chat'?'selected':''}>💬 Chat — ${rupee(doc.feeChat)}</option></select>
        </div>
        <div class="field" style="margin-bottom:12px"><label>Choose a Time Slot</label>
          <div class="slot-grid" id="bkSlots">${D.slots.slice(0,9).map((s,i)=>`<button type="button" class="slot ${i===3?'selected':''}" data-slot="${s}">${s}</button>`).join('')}</div>
        </div>
        <div class="field" style="margin-bottom:12px"><label>Your Name *</label><input id="bkName" placeholder="Patient name" /></div>
        <div class="field"><label>Brief symptoms / reason for visit</label><textarea id="bkSym" placeholder="e.g. Fever for 2 days, mild cough, BP 140/90"></textarea></div>
      </div>
      <div class="modal-foot"><button class="btn btn-outline" data-close>Cancel</button><button class="btn btn-primary" id="confirmBook">Confirm & Pay at Consult</button></div>`);
    $$('[data-close]').forEach(b=>b.addEventListener('click', closeModal));
    let slot = '12:00 PM';
    $$('#bkSlots .slot').forEach(b=>b.addEventListener('click', ()=>{
      $$('#bkSlots .slot').forEach(x=>x.classList.remove('selected'));
      b.classList.add('selected'); slot = b.dataset.slot;
    }));
    $('#confirmBook').addEventListener('click', () => {
      const name = $('#bkName').value.trim();
      if (!name){ toast('Please enter patient name', 'err'); return; }
      const m = $('#bkMode').value;
      const bookings = store.get(KEY.bookings);
      bookings.unshift({
        id:'CNS'+Date.now().toString().slice(-7), doctorId:doc.id, doctor:doc.name,
        specialty:doc.specialty, mode:m, slot, date:new Date().toLocaleDateString('en-IN'),
        name, symptoms:$('#bkSym').value.trim(), fee:m==='video'?doc.feeVideo:doc.feeChat, status:'Confirmed'
      });
      store.set(KEY.bookings, bookings);
      closeModal();
      redirectWithToast(`consultation.html?doctor=${encodeURIComponent(doc.id)}&mode=${m}`,
        `${m==='video'?'Video':'Chat'} consultation confirmed with ${doc.name} at ${slot}`);
    });
  }

  /* ---------------- Lab checkup booking ---------------- */
  function openLabBooking(testId){
    const t = D.tests.find(x=>x.id===testId);
    if (!t) return;
    openModal(`
      <div class="modal-head"><h3>🩺 Book Checkup</h3><button class="icon-btn" data-close>✕</button></div>
      <div class="modal-body">
        <div style="padding:14px;border-radius:12px;background:var(--blue-soft);margin-bottom:16px">
          <strong>${esc(t.name)}</strong><div style="font-size:12.5px;color:var(--ink-2);margin-top:4px">${esc(t.tests)}</div>
          <div style="margin-top:8px;font-weight:800;color:var(--blue)">${rupee(t.price)} <small style="text-decoration:line-through;color:var(--muted);font-weight:500">${rupee(t.mrp)}</small></div>
        </div>
        <div class="field" style="margin-bottom:12px"><label>Sample Collection</label>
          <select id="lbType"><option>Home sample collection (Free)</option><option>Visit partner diagnostic centre</option></select>
        </div>
        <div class="field" style="margin-bottom:12px"><label>Preferred Date</label><input id="lbDate" type="date" value="${new Date().toISOString().slice(0,10)}" /></div>
        <div class="field" style="margin-bottom:12px"><label>Patient Name *</label><input id="lbName" placeholder="Full name" /></div>
        <div class="field"><label>Address / City *</label><textarea id="lbAddr" placeholder="For home collection or nearest centre"></textarea></div>
      </div>
      <div class="modal-foot"><button class="btn btn-outline" data-close>Cancel</button><button class="btn btn-primary" id="confirmLab">Book Checkup</button></div>`);
    $$('[data-close]').forEach(b=>b.addEventListener('click', closeModal));
    $('#confirmLab').addEventListener('click', ()=>{
      const name = $('#lbName').value.trim(), addr = $('#lbAddr').value.trim();
      if (!name || !addr){ toast('Please fill name and address', 'err'); return; }
      const lab = store.get(KEY.lab);
      lab.unshift({ id:'LAB'+Date.now().toString().slice(-7), test:t.name, type:$('#lbType').value, date:$('#lbDate').value, name, addr, price:t.price, status:'Confirmed' });
      store.set(KEY.lab, lab);
      closeModal();
      toast('Checkup booked! Sample collection will be confirmed by our partner lab.');
    });
  }

  /* ---------------- Reusable renderers ---------------- */
  function doctorCard(doc){
    return `<article class="card doctor-card card-pad">
      <div class="doctor-top">${avatar(doc)}<div>
        <div class="doctor-name">${esc(doc.name)} <span class="verified" title="Verified AIIMS / top-institute doctor">✔️</span></div>
        <div class="doctor-spec">${esc(doc.specialty)}</div>
        <div class="doctor-inst">${esc(doc.institute)}</div>
      </div></div>
      <div class="badges"><span class="badge">${esc(doc.degree)}</span><span class="badge teal">${doc.experience}+ yrs exp</span><span class="badge green">★ ${doc.rating}</span></div>
      <div class="doctor-meta"><span>📅 ${esc(doc.available)}</span><span>🌐 ${esc(doc.languages)}</span></div>
      <div class="doctor-foot">
        <div class="fee"><strong>${rupee(doc.feeVideo)}</strong>video · ${rupee(doc.feeChat)} chat</div>
        <div class="doctor-actions">
          <a class="btn btn-outline btn-sm" href="doctor-profile.html?id=${doc.id}">Profile</a>
          <button class="btn btn-primary btn-sm" data-book="${doc.id}" data-mode="video">Video</button>
          <button class="btn btn-teal btn-sm" data-book="${doc.id}" data-mode="chat">Chat</button>
        </div>
      </div>
    </article>`;
  }
  function wireDoctorButtons(root=document){
    $$('[data-book]', root).forEach(b=>b.addEventListener('click', ()=>openBooking(b.dataset.book, b.dataset.mode)));
  }
  function partnerCard(p){
    return `<div class="card partner-card"><div class="partner-logo">${p.icon}</div><strong>${esc(p.name)}</strong><span class="partner-tag">${esc(p.type)}</span><small>${esc(p.detail)}</small></div>`;
  }

  /* ---------------- Page: Home ---------------- */
  function initHome(){
    const qs = new URLSearchParams(location.search);
    $('#heroSearch')?.addEventListener('submit', e=>{
      e.preventDefault();
      const q = $('#hQuery').value.trim(), sp = $('#hSpec').value, mode = $('#hMode').value;
      const p = new URLSearchParams();
      if (q) p.set('q',q);
      if (sp) p.set('specialty',sp);
      if (mode) p.set('mode',mode);
      location.href = 'doctors.html' + (p.toString() ? '?'+p : '');
    });
    $('#featuredDoctors').innerHTML = D.doctors.slice(0,3).map(doctorCard).join('');
    wireDoctorButtons($('#featuredDoctors'));
    $('#servicesGrid').innerHTML = `
      <a class="card service-card" href="consultation.html"><div class="service-icon">🎥</div><h3>Video Consultation</h3><p>Face-to-face HD video calls with verified AIIMS & top-institute specialists. Get a digital prescription right after.</p><span class="link">Start video consult →</span></a>
      <a class="card service-card" href="consultation.html?mode=chat"><div class="service-icon">💬</div><h3>Chat with Doctor</h3><p>Share symptoms, reports and photos over secure chat. Quick, affordable advice from your phone.</p><span class="link">Chat now →</span></a>
      <a class="card service-card" href="pharmacy.html"><div class="service-icon">🚚</div><h3>Medicine Delivery</h3><p>Order exactly what your doctor prescribed from our online medical store. Genuine medicines, fast doorstep delivery.</p><span class="link">Order medicines →</span></a>
      <a class="card service-card" href="diagnostics.html"><div class="service-icon">🩺</div><h3>Checkups & Diagnostics</h3><p>Full-body packages, blood tests and imaging via tie-ups with leading diagnostic chains. Home sample collection.</p><span class="link">Book a checkup →</span></a>
      <a class="card service-card" href="diagnostics.html#partners"><div class="service-icon">🚑</div><h3>Trauma & Emergency Tie-ups</h3><p>Connected to 24×7 trauma centres and emergency networks for urgent referrals and ambulance support.</p><span class="link">View partner network →</span></a>
      <a class="card service-card" href="pharmacy.html#rx"><div class="service-icon">📋</div><h3>Upload Prescription</h3><p>Already have a prescription? Upload a photo and our pharmacists will verify and deliver it to you.</p><span class="link">Upload Rx →</span></a>`;
    $('#partnerGrid').innerHTML = D.diagnosticsPartners.slice(0,4).map(partnerCard).join('');
    $('#homeTestimonials').innerHTML = [
      {name:'Asha Sharma',city:'Lucknow',text:'Consulted an AIIMS cardiologist over video from home. Prescription and medicines were delivered the very next day.'},
      {name:'Imran Khan',city:'Patna',text:'Booked a full-body checkup with home sample collection through MediSetu. Report came in 24 hours and the doctor explained it on chat.'},
      {name:'Ritu Verma',city:'Delhi',text:'The trauma partner referral when my father had a fall was handled calmly and quickly. Really reassuring.'}
    ].map(t=>`<div class="card quote-card"><div class="stars">★★★★★</div><p>“${esc(t.text)}”</p><div class="quote-author"><div class="doc-avatar">${esc(initials(t.name))}</div><div><strong style="font-size:13.5px">${esc(t.name)}</strong><small style="display:block;color:var(--muted);font-size:11.5px">${esc(t.city)}</small></div></div></div>`).join('');
    if (qs.get('doctor')){
      const d = docById(qs.get('doctor'));
      toast(`Welcome! ${d.name} is available for consultation.`);
    }
  }

  /* ---------------- Page: Doctors ---------------- */
  function initDoctors(){
    const qs = new URLSearchParams(location.search);
    const qEl = $('#dQuery'), spEl = $('#dSpec'), inEl = $('#dInst'), mdEl = $('#dMode');
    if (qEl) qEl.value = qs.get('q') || '';
    if (spEl) spEl.value = qs.get('specialty') || '';
    if (mdEl) mdEl.value = qs.get('mode') || '';

    function render(){
      const q = (qEl.value||'').toLowerCase().trim();
      const sp = spEl.value, inst = inEl.value, mode = mdEl.value;
      const list = D.doctors.filter(d =>
        (!q || [d.name,d.specialty,d.institute,d.degree,d.about].join(' ').toLowerCase().includes(q)) &&
        (!sp || d.specialty === sp) &&
        (!inst || d.institute === inst) &&
        (!mode || d.modes.includes(mode))
      );
      $('#docCount').innerHTML = `Showing <b>${list.length}</b> of ${D.doctors.length} verified doctors · illustrative demo profiles`;
      $('#doctorsGrid').innerHTML = list.length
        ? list.map(doctorCard).join('')
        : `<div class="card empty" style="grid-column:1/-1"><div class="big">🔎</div><strong>No doctors matched</strong><p style="font-size:13px;margin-top:6px">Try clearing a filter or searching a different specialty.</p></div>`;
      wireDoctorButtons($('#doctorsGrid'));
    }
    [qEl,spEl,inEl,mdEl].forEach(el=>el?.addEventListener('input', render));
    $('#clearFilters')?.addEventListener('click', ()=>{ qEl.value=''; spEl.value=''; inEl.value=''; mdEl.value=''; render(); });
    render();
  }

  /* ---------------- Page: Doctor Profile ---------------- */
  function initProfile(){
    const id = new URLSearchParams(location.search).get('id') || D.doctors[0].id;
    const doc = docById(id);
    document.title = `${doc.name} — ${doc.specialty} | MediSetu`;
    $('#profileHero').innerHTML = `
      <div class="wrap">
        ${avatar(doc)}
        <div style="flex:1;min-width:250px">
          <span style="font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;opacity:.85">Verified Specialist ✔️</span>
          <h1 style="margin-top:6px">${esc(doc.name)}</h1>
          <div style="font-size:16px;font-weight:700;margin-top:4px">${esc(doc.specialty)} · ${esc(doc.institute)}</div>
          <div class="meta"><span>🎓 ${esc(doc.degree)}</span><span>🩺 ${doc.experience}+ years experience</span><span>★ ${doc.rating} (${doc.consults.toLocaleString('en-IN')} consults)</span><span>🌐 ${esc(doc.languages)}</span></div>
        </div>
        <div style="text-align:right"><div style="font-size:12px;opacity:.85">Video consult from</div><div style="font-size:32px;font-weight:800">${rupee(doc.feeVideo)}</div><div style="font-size:12px;opacity:.85">Chat from ${rupee(doc.feeChat)}</div></div>
      </div>`;
    $('#profileAbout').innerHTML = `<p style="font-size:14.5px;color:var(--ink-2)">${esc(doc.about)}</p>
      <h3 style="margin:22px 0 8px">Areas of Expertise</h3>
      <div class="badges">${doc.expertise.map(x=>`<span class="badge">${esc(x)}</span>`).join('')}</div>
      <h3 style="margin:22px 0 8px">Education & Training</h3>
      <div class="info-list">${doc.education.map(e=>`<div class="info-row"><span class="ic">🎓</span><div><strong>${esc(e)}</strong></div></div>`).join('')}</div>
      <h3 style="margin:24px 0 6px">Patient Reviews</h3>
      ${doc.reviews.map(r=>`<div class="review"><div class="stars">${'★'.repeat(r.stars)}</div><p style="font-size:13.5px;color:var(--ink-2);margin-top:5px">“${esc(r.text)}”</p><small style="color:var(--muted)">— ${esc(r.name)}, verified patient</small></div>`).join('')}`;

    let mode = 'video', slot = D.slots[4];
    const renderSlots = () => $('#profileSlots').innerHTML = D.slots.slice(0,9).map(s=>`<button type="button" class="slot ${s===slot?'selected':''}" data-slot="${s}">${s}</button>`).join('');
    renderSlots();
    $('#profileModes').innerHTML = `
      <div class="mode-opt selected" data-mode="video"><span class="ic">🎥</span><strong>Video Call</strong><small>${rupee(doc.feeVideo)} · 15 min</small></div>
      <div class="mode-opt" data-mode="chat"><span class="ic">💬</span><strong>Chat Consult</strong><small>${rupee(doc.feeChat)} · 24 hrs</small></div>`;
    $$('#profileModes .mode-opt').forEach(el=>el.addEventListener('click', ()=>{
      $$('#profileModes .mode-opt').forEach(x=>x.classList.remove('selected'));
      el.classList.add('selected'); mode = el.dataset.mode;
      $('#profileFee').textContent = rupee(mode==='video'?doc.feeVideo:doc.feeChat);
    }));
    $('#profileSlots').addEventListener('click', e=>{
      const b = e.target.closest('[data-slot]'); if (!b) return;
      slot = b.dataset.slot; renderSlots();
    });
    $('#profileBookBtn').addEventListener('click', ()=>{
      const name = $('#profileName').value.trim();
      if (!name){ toast('Please enter patient name', 'err'); return; }
      const bookings = store.get(KEY.bookings);
      bookings.unshift({ id:'CNS'+Date.now().toString().slice(-7), doctorId:doc.id, doctor:doc.name,
        specialty:doc.specialty, mode, slot, date:new Date().toLocaleDateString('en-IN'),
        name, symptoms:$('#profileSym').value.trim(), fee:mode==='video'?doc.feeVideo:doc.feeChat, status:'Confirmed' });
      store.set(KEY.bookings, bookings);
      redirectWithToast(`consultation.html?doctor=${encodeURIComponent(doc.id)}&mode=${mode}`,
        `Consultation booked with ${doc.name} at ${slot}`);
    });
    $('#profileChatNow').addEventListener('click', ()=>openBooking(doc.id,'chat'));
    $('#profileVideoNow').addEventListener('click', ()=>openBooking(doc.id,'video'));
  }

  /* ---------------- Page: Consultation Room ---------------- */
  function initConsultation(){
    const qs = new URLSearchParams(location.search);
    const doc = docById(qs.get('doctor') || D.doctors[0].id);
    let mode = qs.get('mode') === 'chat' ? 'chat' : 'video';
    let seconds = 0, timer = null, callActive = false, stream = null;

    $('#consultDoc').innerHTML = `${avatar(doc,'doc-avatar')}<div><strong>${esc(doc.name)}</strong><small style="display:block;font-size:12.5px;color:var(--muted)">${esc(doc.specialty)} · ${esc(doc.institute)}</small></div>`;
    $('#stageAvatar').textContent = doc.initials;
    $('#stageAvatar').style.background = `linear-gradient(135deg,${doc.color},#1673D6)`;
    $('#stageName').textContent = doc.name;
    $('#roomTitle').textContent = `${doc.name} · ${mode==='video'?'Video Consultation':'Chat Consultation'}`;
    $('#roomFee').textContent = rupee(mode==='video'?doc.feeVideo:doc.feeChat);

    const setMode = m => {
      mode = m;
      $$('.mode-opt[data-room]').forEach(x=>x.classList.toggle('selected', x.dataset.room===m));
      $('#stageLabel').textContent = m==='video' ? 'Video call ready' : 'Secure text chat';
      $('#videoOnly').style.display = m==='video' ? '' : 'none';
    };
    $('#roomModes').innerHTML = `
      <div class="mode-opt ${mode==='video'?'selected':''}" data-room="video"><span class="ic">🎥</span><strong>Video Call</strong><small>${rupee(doc.feeVideo)}</small></div>
      <div class="mode-opt ${mode==='chat'?'selected':''}" data-room="chat"><span class="ic">💬</span><strong>Chat</strong><small>${rupee(doc.feeChat)}</small></div>`;
    $$('.mode-opt[data-room]').forEach(x=>x.addEventListener('click', ()=>setMode(x.dataset.room)));
    setMode(mode);

    const msgs = [
      {from:'doc', text:`Namaste! I am ${doc.name}. Please share your symptoms, duration and any reports or medicines you are already taking.`, t:'Just now'}
    ];
    function renderMsgs(){
      $('#chatMsgs').innerHTML = msgs.map(m=>`<div class="msg ${m.from}">${esc(m.text)}<small>${esc(m.t)}</small></div>`).join('');
      $('#chatMsgs').scrollTop = $('#chatMsgs').scrollHeight;
    }
    renderMsgs();

    const replies = [
      'Thank you for sharing this. How long have you had these symptoms, and is there fever or pain?',
      'Understood. I would suggest a simple home checkup first — please share your BP / temperature if available.',
      'Based on your description, I am preparing a digital prescription. I have also recommended a checkup at our partner diagnostic centre if symptoms continue.',
      'Please drink plenty of fluids and rest. Take the prescribed medicines after food, and message me here if anything worsens.'
    ];
    let replyIdx = 0;
    function sendMsg(){
      const input = $('#chatInput'), text = input.value.trim();
      if (!text) return;
      msgs.push({from:'me', text, t:'Now'}); input.value=''; renderMsgs();
      setTimeout(()=>{
        msgs.push({from:'doc', text:replies[replyIdx++ % replies.length], t:'Now'});
        renderMsgs();
        toast('New message from doctor');
      }, 900);
    }
    $('#sendChat').addEventListener('click', sendMsg);
    $('#chatInput').addEventListener('keydown', e=>{ if (e.key==='Enter') sendMsg(); });

    function fmtTime(){ const m=String(Math.floor(seconds/60)).padStart(2,'0'), s=String(seconds%60).padStart(2,'0'); return `${m}:${s}`; }
    $('#startCall').addEventListener('click', async ()=>{
      $('#startCall').style.display='none';
      callActive = true;
      $('#timer').textContent = '00:00';
      timer = setInterval(()=>{ seconds++; $('#timer').textContent = fmtTime(); }, 1000);
      $('#stageLabel').textContent = 'Connected · Encrypted call';
      // Try camera for self-view; gracefully stay in demo mode if unavailable/denied
      try {
        stream = await navigator.mediaDevices.getUserMedia({video:true,audio:false});
        const v = $('#selfVideo'); v.srcObject = stream; v.style.display='block';
        $('#selfPlaceholder').style.display='none';
      } catch { /* demo mode without camera */ }
      toast('Consultation started. Doctor will join shortly.');
    });
    $$('#callControls button').forEach(b=>b.addEventListener('click', ()=>{
      const act = b.dataset.act;
      if (act==='mic' || act==='cam'){
        b.classList.toggle('off');
        if (act==='cam' && stream) stream.getVideoTracks().forEach(t=>t.enabled = !b.classList.contains('off'));
      } else if (act==='end'){
        clearInterval(timer); callActive=false;
        stream?.getTracks().forEach(t=>t.stop());
        $('#startCall').style.display='';
        $('#stageLabel').textContent = 'Call ended · Prescription ready';
        toast('Call ended. Digital prescription generated below.');
        $('#prescriptionCard').style.display='block';
      }
    }));

    const rxMeds = [D.medicines[0], D.medicines[8], D.medicines[10]];
    $('#rxList').innerHTML = rxMeds.map(m=>`<div class="info-row"><span class="ic">${m.icon}</span><div><strong>${esc(m.name)} — ${esc(m.pack)}</strong><span>${esc(m.desc)}</span></div></div>`).join('');
    $('#addRxCart').addEventListener('click', ()=>{
      rxMeds.forEach(m=>addToCart(m.id,1));
      toast('Prescribed medicines added to cart');
      openCart();
    });
    $('#downloadRx').addEventListener('click', ()=>{
      const txt = `MEDISETU — DIGITAL PRESCRIPTION\nDoctor: ${doc.name} (${doc.institute})\nDate: ${new Date().toLocaleDateString('en-IN')}\n\nMedicines:\n` + rxMeds.map(m=>`- ${m.name} (${m.pack}) : as directed`).join('\n') + `\n\nDemo prototype — not a valid medical prescription.`;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([txt],{type:'text/plain'}));
      a.download = 'MediSetu-Prescription.txt'; a.click();
      toast('Sample prescription downloaded');
    });
    $('#copyRoomLink').addEventListener('click', ()=>{
      navigator.clipboard?.writeText(location.href).then(()=>toast('Consultation link copied'), ()=>toast('Copy link from address bar'));
    });
  }

  /* ---------------- Page: Pharmacy ---------------- */
  function initPharmacy(){
    const qs = new URLSearchParams(location.search);
    const qEl = $('#mQuery'), catEl = $('#mCat');
    if (qEl) qEl.value = qs.get('q') || '';
    function render(){
      const q = (qEl.value||'').toLowerCase().trim(), cat = catEl.value;
      const list = D.medicines.filter(m =>
        (!q || [m.name,m.brand,m.cat,m.desc].join(' ').toLowerCase().includes(q)) &&
        (!cat || m.cat===cat)
      );
      $('#medCount').innerHTML = `<b>${list.length}</b> products · 100% genuine · prescription verified by pharmacists`;
      $('#medGrid').innerHTML = list.length ? list.map(m=>`
        <article class="card med-card">
          <div class="med-visual">${m.icon}</div>
          <span class="med-cat">${esc(m.cat)} ${m.rx?'· Rx':''}</span>
          <h3>${esc(m.name)}</h3>
          <div class="med-sub">${esc(m.brand)} · ${esc(m.pack)}<br>${esc(m.desc)}</div>
          <div class="med-foot"><div class="price">${rupee(m.price)}<small>${rupee(m.mrp)}</small></div><button class="btn btn-primary btn-sm" data-add="${m.id}">+ Add</button></div>
        </article>`).join('') : `<div class="card empty" style="grid-column:1/-1"><div class="big">🔎</div><strong>No medicines found</strong></div>`;
      $$('[data-add]').forEach(b=>b.addEventListener('click', ()=>addToCart(b.dataset.add)));
    }
    [qEl,catEl].forEach(el=>el?.addEventListener('input', render));
    $('#rxUploadBtn')?.addEventListener('click', ()=>{
      const f = $('#rxUploadFile')?.files?.[0];
      if (!f){ toast('Please choose a prescription image or PDF first', 'err'); return; }
      $('#rxUploadStatus').innerHTML = `<strong style="color:var(--green)">✔ Received ${esc(f.name)}</strong> — Our pharmacist will call you within 30 minutes to confirm medicines and delivery.`;
      toast('Prescription submitted successfully');
    });
    render();
  }

  /* ---------------- Page: Diagnostics ---------------- */
  function initDiagnostics(){
    const qEl = $('#tQuery'), catEl = $('#tCat');
    function render(){
      const q = (qEl.value||'').toLowerCase().trim(), cat = catEl.value;
      const list = D.tests.filter(t =>
        (!q || [t.name,t.cat,t.tests].join(' ').toLowerCase().includes(q)) &&
        (!cat || t.cat===cat)
      );
      $('#testGrid').innerHTML = list.map(t=>`
        <article class="card card-pad" style="display:flex;flex-direction:column;position:relative">
          ${t.popular?'<span class="badge amber" style="position:absolute;top:14px;right:14px">Most Popular</span>':''}
          <div class="service-icon" style="margin-bottom:12px">${t.icon}</div>
          <span class="med-cat">${esc(t.cat)}</span>
          <h3 style="margin:5px 0 6px;font-size:16.5px">${esc(t.name)}</h3>
          <p style="font-size:12.5px;color:var(--ink-2);flex:1">${esc(t.tests)}</p>
          <div style="font-size:11.5px;color:var(--muted);margin-top:10px">⏱ ${esc(t.time)} · 🏠 Home collection</div>
          <div class="med-foot" style="margin-top:14px;padding-top:12px"><div class="price">${rupee(t.price)}<small>${rupee(t.mrp)}</small></div><button class="btn btn-primary btn-sm" data-lab="${t.id}">Book Now</button></div>
        </article>`).join('');
      $$('[data-lab]').forEach(b=>b.addEventListener('click', ()=>openLabBooking(b.dataset.lab)));
    }
    [qEl,catEl].forEach(el=>el?.addEventListener('input', render));
    $('#partnerGrid').innerHTML = D.diagnosticsPartners.map(partnerCard).join('');
    render();
  }

  /* ---------------- Page: Appointments ---------------- */
  function initAppointments(){
    $$('.tab').forEach(t=>t.addEventListener('click', ()=>{
      $$('.tab').forEach(x=>x.classList.remove('active'));
      t.classList.add('active');
      $$('.tab-panel').forEach(p=>p.style.display = p.dataset.panel===t.dataset.tab ? '' : 'none');
    }));
    renderBookings();
  }
  function renderBookings(){
    const bookings = store.get(KEY.bookings), orders = store.get(KEY.orders), lab = store.get(KEY.lab);
    $('#cCount').textContent = bookings.length;
    $('#oCount').textContent = orders.length;
    $('#lCount').textContent = lab.length;
    $('#consultList').innerHTML = bookings.length ? bookings.map(b=>`
      <div class="item-row">
        <div><strong>${esc(b.doctor)}</strong> <span class="status ${b.status.toLowerCase()}">${esc(b.status)}</span>
          <div style="font-size:12.5px;color:var(--muted);margin-top:3px">${esc(b.specialty)} · ${b.mode==='video'?'🎥 Video':'💬 Chat'} · ${esc(b.date)} ${esc(b.slot)} · Patient: ${esc(b.name)}</div>
          ${b.symptoms?`<div style="font-size:12px;color:var(--ink-2);margin-top:4px">Symptoms: ${esc(b.symptoms)}</div>`:''}
        </div>
        <div style="display:flex;align-items:center;gap:10px"><strong>${rupee(b.fee)}</strong>
          <a class="btn btn-primary btn-sm" href="consultation.html?doctor=${encodeURIComponent(b.doctorId)}&mode=${b.mode}">Join</a>
          <button class="btn btn-outline btn-sm" data-cancel="bookings" data-id="${b.id}">Cancel</button></div>
      </div>`).join('') : emptyRow('No consultations booked yet','Find a doctor to get started');

    $('#orderList').innerHTML = orders.length ? orders.map(o=>`
      <div class="item-row">
        <div><strong>#${esc(o.id)}</strong> <span class="status ${o.status.toLowerCase()}">${esc(o.status)}</span>
          <div style="font-size:12.5px;color:var(--muted);margin-top:3px">${esc(o.date)} · ${o.items.map(i=>esc(D.medicines.find(m=>m.id===i.id)?.name||i.id)+' ×'+i.qty).join(', ')}</div>
          <div style="font-size:12px;color:var(--ink-2);margin-top:4px">Deliver to: ${esc(o.name)} — ${esc(o.addr)} ${o.rx?`· Rx: ${esc(o.rx)}`:''}</div>
        </div><strong>${rupee(o.total)}</strong>
      </div>`).join('') : emptyRow('No medicine orders yet','Visit the Medical Store');

    $('#labList').innerHTML = lab.length ? lab.map(l=>`
      <div class="item-row">
        <div><strong>#${esc(l.id)} · ${esc(l.test)}</strong> <span class="status ${l.status.toLowerCase()}">${esc(l.status)}</span>
          <div style="font-size:12.5px;color:var(--muted);margin-top:3px">${esc(l.type)} · ${esc(l.date)} · ${esc(l.name)}</div>
          <div style="font-size:12px;color:var(--ink-2);margin-top:4px">${esc(l.addr)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px"><strong>${rupee(l.price)}</strong>
          <button class="btn btn-outline btn-sm" data-cancel="lab" data-id="${l.id}">Cancel</button></div>
      </div>`).join('') : emptyRow('No checkups booked yet','Browse diagnostic packages');

    $$('[data-cancel]').forEach(b=>b.addEventListener('click', ()=>{
      const key = b.dataset.cancel === 'bookings' ? KEY.bookings : KEY.lab;
      const list = store.get(key).map(x=> x.id===b.dataset.id ? {...x,status:'Cancelled'} : x);
      store.set(key, list); renderBookings(); toast('Booking cancelled');
    }));
  }
  function emptyRow(title, sub){
    return `<div class="empty" style="padding:26px"><div class="big">📋</div><strong>${title}</strong><p style="font-size:13px;margin-top:4px">${sub}</p></div>`;
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener('DOMContentLoaded', ()=>{
    renderChrome();
    try {
      const flash = sessionStorage.getItem('ms_flash');
      if (flash){ sessionStorage.removeItem('ms_flash'); toast(flash); }
    } catch {}
    const page = document.body.dataset.page;
    ({ home:initHome, doctors:initDoctors, profile:initProfile, consultation:initConsultation,
       pharmacy:initPharmacy, diagnostics:initDiagnostics, appointments:initAppointments }[page] || (()=>{}))();
  });
})();
