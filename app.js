let db = [];
let dailySales = [];

async function loadInventory() {
  try {
    const res = await fetch('inventory.json');
    db = await res.json();
    renderList();
  } catch (e) {
    console.error('Failed to load inventory.json:', e);
    document.getElementById('item-list').innerHTML =
      '<div class="empty-state">Could not load inventory.json</div>';
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.display = 'block';
  setTimeout(() => (t.style.display = 'none'), 2000);
}

function setTab(tab) {
  ['browse', 'add', 'stats'].forEach(t => {
    document.getElementById('view-' + t).classList.toggle('hidden', t !== tab);
    document.getElementById('tab-' + t).classList.toggle('active', t === tab);
  });
  document.getElementById('view-editmodal').classList.add('hidden');
  updateTabIcons(tab);
  if (tab === 'stats') renderStats();
  if (tab === 'browse') renderList();
}

function updateTabIcons(active) {
  ['browse', 'add', 'stats'].forEach(t => {
    const box = document.getElementById('tab-' + t);
    const color = t === active ? '#D85A30' : '#888780';
    box.querySelectorAll('[stroke]').forEach(el => el.setAttribute('stroke', color));
    box.querySelector('span').style.color = t === active ? '#712B13' : '#888780';
  });
}

function renderList() {
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  const filtered = q ? db.filter(i => i.name.toLowerCase().includes(q)) : db;
  const count = document.getElementById('result-count');
  const el = document.getElementById('item-list');

  count.textContent = q ? `${filtered.length} result${filtered.length !== 1 ? 's' : ''} found` : `${db.length} items total`;

  if (!filtered.length) {
    el.innerHTML = '<div class="empty-state">No items found.</div>';
    return;
  }

  el.innerHTML = filtered.map((item, _) => {
    const realIdx = db.indexOf(item);
    return `
      <div class="item-row">
        <div class="item-info">
          <div class="item-name">${item.name}</div>
          <div class="item-meta">Qty: ${item.qty} &nbsp;·&nbsp; Orig: ₱${item.original}</div>
        </div>
        <span class="item-price">₱${item.price}/pc</span>
        <div class="row-actions">
          <button class="btn-edit" onclick="openEdit(${realIdx})">Edit</button>
          <button class="btn-del" onclick="deleteItem(${realIdx})">Del</button>
        </div>
      </div>`;
  }).join('');
}

function renderStats() {
  const total = db.length;
  const totalQty = db.reduce((s, i) => s + i.qty, 0);
  const highPrice = db.length ? Math.max(...db.map(i => i.price)) : 0;
  const totalSales = dailySales.reduce((s, sale) => s + sale.amount, 0);

  document.getElementById('s-total').textContent = total;
  document.getElementById('s-qty').textContent = totalQty;
  document.getElementById('s-sales').textContent = '₱' + totalSales.toLocaleString();
  document.getElementById('s-high').textContent = '₱' + highPrice;

  const lowStock = db.filter(i => i.qty < 3);
  const ls = document.getElementById('low-stock');
  if (!lowStock.length) {
    ls.innerHTML = '<div class="empty-state" style="padding:1rem 0">No low stock items.</div>';
    return;
  }
  ls.innerHTML = lowStock.map(i => `
    <div class="item-row">
      <div class="item-info">
        <div class="item-name">${i.name}</div>
        <div class="item-meta" style="color:#A32D2D">Qty: ${i.qty}</div>
      </div>
      <span class="item-price">₱${i.price}/pc</span>
    </div>`).join('');
}

function saveItem() {
  const name = document.getElementById('f-name').value.trim().toUpperCase();
  const qty = parseInt(document.getElementById('f-qty').value);
  const original = parseInt(document.getElementById('f-orig').value);
  const price = parseInt(document.getElementById('f-price').value);

  if (!name || isNaN(qty) || isNaN(original) || isNaN(price)) {
    showToast('Please fill in all fields.');
    return;
  }

  db.push({ name, qty, original, price });
  document.getElementById('f-name').value = '';
  document.getElementById('f-qty').value = '';
  document.getElementById('f-orig').value = '';
  document.getElementById('f-price').value = '';
  showToast('Item added!');
  setTab('browse');
}

function openEdit(idx) {
  const item = db[idx];
  document.getElementById('modal-idx').value = idx;
  document.getElementById('m-name').value = item.name;
  document.getElementById('m-qty').value = item.qty;
  document.getElementById('m-orig').value = item.original;
  document.getElementById('m-price').value = item.price;
  document.getElementById('view-browse').classList.add('hidden');
  document.getElementById('view-editmodal').classList.remove('hidden');
}

function saveEdit() {
  const idx = parseInt(document.getElementById('modal-idx').value);
  const name = document.getElementById('m-name').value.trim().toUpperCase();
  const qty = parseInt(document.getElementById('m-qty').value);
  const original = parseInt(document.getElementById('m-orig').value);
  const price = parseInt(document.getElementById('m-price').value);

  if (!name || isNaN(qty) || isNaN(original) || isNaN(price)) {
    showToast('Please fill in all fields.');
    return;
  }

  db[idx] = { name, qty, original, price };
  closeEdit();
  showToast('Item updated!');
}

function closeEdit() {
  document.getElementById('view-editmodal').classList.add('hidden');
  document.getElementById('view-browse').classList.remove('hidden');
  renderList();
}

function deleteItem(idx) {
  db.splice(idx, 1);
  renderList();
  showToast('Item deleted.');
}

function recordSale(itemName, amount) {
  dailySales.push({ itemName, amount, time: new Date().toLocaleTimeString() });
}

document.addEventListener('DOMContentLoaded', () => {
  loadInventory();
  updateTabIcons('browse');
});
