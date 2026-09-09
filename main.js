// Alliance Generic - Main JS
let products = [];
let currentFilter = 'All';

fetch('products.json')
  .then(r => r.json())
  .then(data => {
    products = data;
    renderProducts();
    updateStats();
    handleProductParam();
  });

function handleProductParam() {
  const pid = new URLSearchParams(location.search).get('p');
  if (!pid) return;
  const p = products.find(x => String(x.id) === String(pid));
  if (p) openModal(p.id);
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
}

function updateStats() {
  document.getElementById('stat-products').textContent = products.length;
}

function renderProducts() {
  const grid = document.getElementById('product-grid');
  const search = document.getElementById('search-input')?.value.toLowerCase() || '';
  const countEl = document.getElementById('product-count');
  
  let filtered = products;
  
  // Category filter
  if (currentFilter !== 'All') {
    filtered = filtered.filter(p => p.category === currentFilter);
  }
  
  // Search filter
  if (search) {
    filtered = filtered.filter(p => 
      p.name_en.toLowerCase().includes(search) ||
      (p.generic_name && p.generic_name.toLowerCase().includes(search)) ||
      (p.name_cn || '').includes(search)
    );
  }
  
  if (!grid) return;
  
  if (countEl) {
    countEl.textContent = search || currentFilter !== 'All' 
      ? `Showing ${filtered.length} of ${products.length} products`
      : `Showing all ${products.length} products`;
  }
  
  grid.innerHTML = filtered.map(p => `
    <div class="product-card" onclick="openModal(${p.id})">
      <div class="product-img">
        <img src="${p.image || 'images/placeholder.png'}" alt="${p.name_en}" 
             onerror="this.src='images/placeholder.png'">
      </div>
      <div class="product-info">
        <div class="product-category">${p.category || 'Pharmaceutical'}</div>
        <div class="product-name">${p.name_en}</div>
        <div class="product-generic">${p.generic_name || ''}</div>
        <div class="product-spec">${p.spec || ''}</div>
      </div>
    </div>
  `).join('');
}

function filterCategory(cat) {
  currentFilter = cat;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === cat);
  });
  renderProducts();
}

function searchProducts() {
  renderProducts();
}

function openModal(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  
  const modal = document.getElementById('product-modal');
  const body = document.getElementById('modal-body');
  
  body.innerHTML = `
    <div class="modal-img">
      <img src="${p.image || 'images/placeholder.png'}" alt="${p.name_en}"
           onerror="this.src='images/placeholder.png'">
    </div>
    <h2>${p.name_en}</h2>
    <div class="generic">${p.generic_name || ''}</div>
    <div class="spec-tag">${p.spec || ''}</div>
    ${p.indication ? `
    <div class="modal-section">
      <h4>📋 Indications</h4>
      <p>${p.indication}</p>
    </div>` : ''}
    <div class="modal-section">
      <h4>💊 Product Information</h4>
      <p><strong>Brand Name:</strong> ${p.brand_name || p.name_en}</p>
      <p><strong>Generic Name:</strong> ${p.generic_name || 'N/A'}</p>
      <p><strong>Specification:</strong> ${p.spec || 'N/A'}</p>
      <p><strong>Manufacturer:</strong> Laos Alliance Pharmaceutical Group Co., Ltd.</p>
    </div>
    <div class="modal-section">
      <h4>📄 Documentation</h4>
      <p>Full documentation available upon request, including:</p>
      <p>• COA (Certificate of Analysis) for each batch<br>• GMP compliance statement<br>• Product registration certificate<br>• Manufacturing and export documentation</p>
    </div>
    <div class="modal-section">
      <h4>📞 How to Order</h4>
      <p>Please contact us via WhatsApp or email for pricing and availability. We export to pharmacies and healthcare providers worldwide.</p>
      <a href="https://wa.me/8618623530622" class="whatsapp-btn" target="_blank">
        💬 Contact on WhatsApp
      </a>
    </div>
  `;
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('product-modal').classList.remove('active');
  document.body.style.overflow = '';
}

document.getElementById('product-modal')?.addEventListener('click', (e) => {
  if (e.target.id === 'product-modal') closeModal();
});
