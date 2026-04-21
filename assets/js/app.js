const STORAGE_KEY = 'gyozapos-signature-state';
const SESSION_KEY = 'gyozapos-signature-current-user';

let state = loadState();
let currentUser = null;
let currentEditingOrderId = null;
let toastTimer = null;

document.addEventListener('DOMContentLoaded', () => {
  bindBaseEvents();
  populateCategoryFilter();
  seedSession();
  startClock();
  renderAll();
});

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return persistFreshState();
    return migrateState(JSON.parse(saved));
  } catch (error) {
    console.warn('No se pudo leer el estado guardado. Se reinició el demo.', error);
    return persistFreshState();
  }
}

function persistFreshState() {
  const fresh = structuredClone(GYOZA_DEMO_DATA);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

function migrateState(savedState) {
  const base = structuredClone(GYOZA_DEMO_DATA);

  const migrateArrayById = (defaultItems, savedItems, fallbackFactory = (item) => item) => {
    const safeSavedItems = Array.isArray(savedItems) ? savedItems : [];
    const mapped = safeSavedItems.map((savedItem) => fallbackFactory(savedItem));
    const defaultOnly = defaultItems.filter(defaultItem => !safeSavedItems.some(savedItem => savedItem.id === defaultItem.id));
    return [...mapped, ...defaultOnly];
  };

  const migrated = {
    users: Array.isArray(savedState?.users) && savedState.users.length ? savedState.users : base.users,
    menu: Array.isArray(savedState?.menu) && savedState.menu.length ? savedState.menu : base.menu,
    tables: migrateArrayById(base.tables, savedState?.tables, (table) => ({
      seats: 0,
      status: 'libre',
      waiter: 'Sin asignar',
      currentOrderId: null,
      ...table
    })),
    orders: migrateArrayById(base.orders, savedState?.orders, (order) => ({
      status: 'abierto',
      createdAt: nowText(),
      sentToKitchenAt: null,
      paidAt: null,
      paymentMethod: 'pendiente',
      notes: '',
      items: [],
      ...order,
      items: Array.isArray(order?.items) ? order.items.map((item) => ({
        qty: 1,
        price: 0,
        ...item
      })) : []
    })),
    purchases: Array.isArray(savedState?.purchases) ? savedState.purchases.map((purchase) => ({
      note: '',
      ...purchase
    })) : base.purchases,
    activity: Array.isArray(savedState?.activity) && savedState.activity.length ? savedState.activity : base.activity
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
  return migrated;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function seedSession() {
  const savedUser = localStorage.getItem(SESSION_KEY);
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    closeLoginModal();
    updateUserUI();
    return;
  }
  openLoginModal();
}

function bindBaseEvents() {
  document.querySelectorAll('.nav-link').forEach((button) => {
    button.addEventListener('click', () => switchView(button.dataset.view));
  });

  document.querySelectorAll('[data-view-link]').forEach((button) => {
    button.addEventListener('click', () => switchView(button.dataset.viewLink));
  });

  document.getElementById('toggleSidebar').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  document.getElementById('logoutBtn').addEventListener('click', logout);
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('closeOrderModal').addEventListener('click', closeOrderModal);
  document.getElementById('refreshKitchenBtn').addEventListener('click', renderKitchenBoard);
  document.getElementById('purchaseForm').addEventListener('submit', createPurchase);
  document.getElementById('newOrderBtn').addEventListener('click', createQuickOrder);
  document.getElementById('sendOrderToKitchenBtn').addEventListener('click', () => updateCurrentOrderStatus('en cocina'));
  document.getElementById('saveOrderDraftBtn').addEventListener('click', () => updateCurrentOrderStatus('abierto'));
  document.getElementById('markOrderPaidBtn').addEventListener('click', markCurrentOrderPaid);
  document.getElementById('printInvoiceBtn').addEventListener('click', printCurrentInvoice);
  document.getElementById('orderPaymentMethod').addEventListener('change', updateCurrentOrderMeta);
  document.getElementById('orderNotes').addEventListener('input', updateCurrentOrderMeta);
  document.getElementById('resetDemoBtn').addEventListener('click', resetDemo);

  document.getElementById('tableSearchInput').addEventListener('input', renderTables);
  document.getElementById('tableStatusFilter').addEventListener('change', renderTables);
  document.getElementById('kitchenSearchInput').addEventListener('input', renderKitchenBoard);
  document.getElementById('salesSearchInput').addEventListener('input', renderSales);
  document.getElementById('catalogSearchInput').addEventListener('input', renderMenuCatalog);
  document.getElementById('catalogCategoryFilter').addEventListener('change', renderMenuCatalog);

  document.getElementById('loginModal').addEventListener('click', (event) => {
    if (event.target.id === 'loginModal') showToast('Debes iniciar sesión para usar el sistema.');
  });

  document.getElementById('orderModal').addEventListener('click', (event) => {
    if (event.target.id === 'orderModal') closeOrderModal();
  });
}

function startClock() {
  const updateClock = () => {
    const now = new Date();
    document.getElementById('liveClock').textContent = now.toLocaleTimeString('es-CO', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  updateClock();
  setInterval(updateClock, 1000 * 30);
}

function handleLogin(event) {
  event.preventDefault();

  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value.trim();
  const user = state.users.find((item) => item.email.toLowerCase() === email && item.password === password);

  if (!user) {
    showToast('Credenciales incorrectas. Usa el usuario demo.');
    return;
  }

  currentUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
  closeLoginModal();
  updateUserUI();
  pushActivity('Inicio de sesión exitoso', `${currentUser.name} ingresó al panel del restaurante.`);
  renderAll();
  showToast(`Bienvenido, ${currentUser.name}.`);
}

function logout() {
  currentUser = null;
  localStorage.removeItem(SESSION_KEY);
  openLoginModal();
  updateUserUI();
  showToast('Sesión cerrada.');
}

function resetDemo() {
  const confirmed = window.confirm('Esto va a restablecer pedidos, compras, actividad y sesión demo. ¿Deseas continuar?');
  if (!confirmed) return;

  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(SESSION_KEY);
  state = persistFreshState();
  currentUser = null;
  currentEditingOrderId = null;
  document.getElementById('sidebar').classList.remove('open');
  openLoginModal();
  updateUserUI();
  renderAll();
  showToast('Demo reiniciado correctamente.');
}

function openLoginModal() {
  document.getElementById('loginModal').classList.remove('hidden');
}

function closeLoginModal() {
  document.getElementById('loginModal').classList.add('hidden');
}

function updateUserUI() {
  const userName = currentUser?.name || 'Invitado';
  const userRole = currentUser?.role || 'Sin sesión';
  const initials = userName.split(' ').slice(0, 2).map((word) => word[0]).join('').toUpperCase();

  document.getElementById('userName').textContent = userName;
  document.getElementById('userRole').textContent = userRole;
  document.getElementById('userInitials').textContent = initials || 'GP';
  document.getElementById('sessionBadge').textContent = currentUser ? `Sesión activa: ${userRole}` : 'Sistema local listo';
}

function switchView(viewName) {
  document.querySelectorAll('.view').forEach((view) => view.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.view === viewName);
  });

  const view = document.getElementById(`${viewName}View`);
  if (view) view.classList.add('active');

  const titles = {
    dashboard: ['Resumen del negocio', 'Lectura general del restaurante con foco visual y operativo.'],
    mesas: ['Gestión de mesas', 'Filtra la sala, abre pedidos y coordina el servicio con más claridad.'],
    cocina: ['Panel de cocina', 'Pedidos listos para preparar con lectura rápida por ticket.'],
    compras: ['Compras e inventario', 'Registro de abastecimiento con control básico de costos.'],
    ventas: ['Ventas y facturación', 'Cierres, pagos y balance comercial del restaurante.'],
    catalogo: ['Catálogo del restaurante', 'Menú visual para construir pedidos y mostrar la oferta del negocio.']
  };

  const [title, subtitle] = titles[viewName] || ['GyozaPOS Signature', 'Panel de administración'];
  document.getElementById('viewTitle').textContent = title;
  document.getElementById('viewSubtitle').textContent = subtitle;
  document.getElementById('sidebar').classList.remove('open');

  if (viewName === 'mesas') renderTables();
  if (viewName === 'cocina') renderKitchenBoard();
  if (viewName === 'compras') renderPurchases();
  if (viewName === 'ventas') renderSales();
  if (viewName === 'catalogo') renderMenuCatalog();
}

function renderAll() {
  renderStats();
  renderActivity();
  renderQuickInsights();
  renderHeroSignals();
  renderTables();
  renderKitchenBoard();
  renderPurchases();
  renderSales();
  renderMenuCatalog();
}

function renderHeroSignals() {
  const salesTotal = getPaidOrders().reduce((sum, order) => sum + getOrderTotal(order), 0);
  const kitchenActive = state.orders.filter((order) => ['en cocina', 'listo'].includes(order.status)).length;
  const activeTables = state.tables.filter((table) => ['ocupada', 'abierto', 'en espera', 'en cocina', 'listo'].includes(normalizeStatus(table.status))).length;

  document.getElementById('heroSales').textContent = formatCurrency(salesTotal);
  document.getElementById('heroFocus').textContent = `${kitchenActive} pedidos`;
  document.getElementById('heroFocusText').textContent = kitchenActive
    ? 'Hay producción pendiente que requiere seguimiento.'
    : 'No hay tareas activas en cocina en este momento.';
  document.getElementById('heroOccupancy').textContent = `${activeTables} mesas`;
  document.getElementById('heroOccupancyText').textContent = activeTables
    ? 'Hay servicio en curso dentro del salón.'
    : 'La sala se encuentra libre actualmente.';
}

function renderStats() {
  const salesTotal = getPaidOrders().reduce((sum, order) => sum + getOrderTotal(order), 0);
  const purchaseTotal = state.purchases.reduce((sum, purchase) => sum + purchase.qty * purchase.unitPrice, 0);
  const kitchenOrders = state.orders.filter((order) => ['en cocina', 'listo'].includes(order.status)).length;
  const activeTables = state.tables.filter((table) => ['ocupada', 'abierto', 'en espera', 'en cocina', 'listo'].includes(normalizeStatus(table.status))).length;

  const stats = [
    { title: 'Ventas del día', value: formatCurrency(salesTotal), meta: 'Pedidos cerrados y ya facturados.' },
    { title: 'Compras registradas', value: formatCurrency(purchaseTotal), meta: 'Gasto operativo cargado al sistema.' },
    { title: 'Mesas activas', value: String(activeTables), meta: 'Mesas con pedido abierto o en tránsito.' },
    { title: 'Pedidos en cocina', value: String(kitchenOrders), meta: 'Tickets listos para producción o entrega.' }
  ];

  document.getElementById('statsGrid').innerHTML = stats.map((stat) => `
    <article class="stat-card">
      <h4>${stat.title}</h4>
      <div class="stat-value">${stat.value}</div>
      <div class="stat-meta">${stat.meta}</div>
    </article>
  `).join('');
}

function renderActivity() {
  const activity = state.activity.slice().reverse().slice(0, 6);

  document.getElementById('activityFeed').innerHTML = activity.map((item) => `
    <article class="feed-item">
      <strong>${item.title}</strong>
      <p>${item.detail}</p>
    </article>
  `).join('');
}

function renderQuickInsights() {
  const salesTotal = getPaidOrders().reduce((sum, order) => sum + getOrderTotal(order), 0);
  const purchaseTotal = state.purchases.reduce((sum, purchase) => sum + purchase.qty * purchase.unitPrice, 0);
  const profitEstimate = salesTotal - purchaseTotal;
  const averageTicket = getPaidOrders().length ? salesTotal / getPaidOrders().length : 0;

  const insights = [
    { title: 'Ticket promedio', detail: formatCurrency(averageTicket) },
    { title: 'Balance simple', detail: formatCurrency(profitEstimate) },
    { title: 'Producto más vendido', detail: getTopSellingItem() || 'Aún no hay ventas suficientes' },
    { title: 'Responsable con más cierres', detail: getTopWaiter() || 'Sin datos suficientes' }
  ];

  document.getElementById('quickInsights').innerHTML = insights.map((item) => `
    <article class="list-item">
      <strong>${item.title}</strong>
      <p>${item.detail}</p>
    </article>
  `).join('');
}

function renderTables() {
  const searchTerm = document.getElementById('tableSearchInput').value.trim().toLowerCase();
  const statusFilter = document.getElementById('tableStatusFilter').value;

  const filteredTables = state.tables.filter((table) => {
    const order = table.currentOrderId ? state.orders.find((item) => item.id === table.currentOrderId) : null;
    const displayStatus = order ? order.status : table.status;
    const haystack = [
      table.name,
      table.waiter,
      displayStatus,
      order?.id ? String(order.id) : '',
      order?.paymentMethod || ''
    ].join(' ').toLowerCase();

    const normalizedDisplayStatus = normalizeStatus(displayStatus);
    const normalizedFilter = normalizeStatus(statusFilter);
    const matchesSearch = haystack.includes(searchTerm);
    const matchesStatus = normalizedFilter === 'todos'
      || normalizedDisplayStatus === normalizedFilter
      || (normalizedFilter === 'ocupada' && normalizedDisplayStatus === 'abierto');
    return matchesSearch && matchesStatus;
  });

  document.getElementById('tableFiltersSummary').textContent = `${filteredTables.length} mesa${filteredTables.length === 1 ? '' : 's'} visible${filteredTables.length === 1 ? '' : 's'}`;

  if (!filteredTables.length) {
    document.getElementById('mesasGrid').innerHTML = `<article class="empty-state">No encontramos mesas con ese filtro. Ajusta la búsqueda o cambia el estado.</article>`;
    return;
  }

  document.getElementById('mesasGrid').innerHTML = filteredTables.map((table) => {
    const order = table.currentOrderId ? state.orders.find((item) => item.id === table.currentOrderId) : null;
    const displayStatus = order ? order.status : table.status;
    const total = order ? formatCurrency(getOrderTotal(order)) : formatCurrency(0);
    const products = order ? order.items.reduce((sum, item) => sum + item.qty, 0) : 0;
    const payment = order?.paymentMethod && order.paymentMethod !== 'pendiente' ? capitalize(order.paymentMethod) : 'Sin definir';

    return `
      <article class="mesa-card">
        <header>
          <div>
            <h4>${table.name}</h4>
            <p>${table.seats} puestos • ${table.waiter}</p>
          </div>
          <span class="status-pill ${statusClass(displayStatus)}">${displayStatus}</span>
        </header>

        <div class="mesa-stats">
          <div class="mini-stat">
            <span>Pedido</span>
            <strong>${order ? '#' + order.id : 'Sin pedido'}</strong>
          </div>
          <div class="mini-stat">
            <span>Total</span>
            <strong>${total}</strong>
          </div>
          <div class="mini-stat">
            <span>Pago</span>
            <strong>${payment}</strong>
          </div>
        </div>

        <div class="mesa-meta">
          <p><strong>Productos:</strong> ${products || 0}</p>
          <p><strong>Nota:</strong> ${order?.notes ? order.notes : 'Sin observaciones registradas.'}</p>
        </div>

        <div class="action-row">
          <button class="btn btn-primary" onclick="openOrderForTable(${table.id})" type="button">Tomar pedido</button>
          <button class="btn btn-secondary" onclick="viewKitchenFromTable(${table.id})" type="button">Ver flujo</button>
        </div>
      </article>
    `;
  }).join('');
}

function renderKitchenBoard() {
  const searchTerm = document.getElementById('kitchenSearchInput').value.trim().toLowerCase();
  const kitchenOrders = state.orders
    .filter((order) => ['en cocina', 'listo'].includes(order.status))
    .filter((order) => {
      const haystack = [order.tableName, String(order.id), order.waiter, order.notes || ''].join(' ').toLowerCase();
      return haystack.includes(searchTerm);
    });

  const readyOrders = kitchenOrders.filter((order) => order.status === 'listo').length;
  document.getElementById('kitchenMetrics').textContent = `${kitchenOrders.length} ticket${kitchenOrders.length === 1 ? '' : 's'} activos • ${readyOrders} listo${readyOrders === 1 ? '' : 's'} para salida`;

  if (!kitchenOrders.length) {
    document.getElementById('kitchenBoard').innerHTML = `
      <article class="empty-state">
        No hay pedidos activos para cocina con ese filtro.
      </article>
    `;
    return;
  }

  document.getElementById('kitchenBoard').innerHTML = kitchenOrders.map((order) => `
    <article class="kitchen-ticket">
      <div class="card-header">
        <div>
          <span class="section-kicker">Ticket</span>
          <h4>${order.tableName} • Pedido #${order.id}</h4>
        </div>
        <span class="status-pill ${statusClass(order.status)}">${order.status}</span>
      </div>

      <p><strong>Responsable:</strong> ${order.waiter}</p>
      <p><strong>Enviado:</strong> ${order.sentToKitchenAt || 'Pendiente'}</p>
      <p><strong>Nota:</strong> ${order.notes || 'Sin observaciones.'}</p>

      <ul class="ticket-items">
        ${order.items.map((item) => `<li>${item.qty} × ${item.name}</li>`).join('')}
      </ul>

      <div class="ticket-footer">
        <strong>${formatCurrency(getOrderTotal(order))}</strong>
        <div class="action-row">
          ${order.status !== 'listo' ? `<button class="btn btn-secondary" onclick="setKitchenStatus(${order.id}, 'listo')" type="button">Marcar listo</button>` : ''}
          <button class="btn btn-primary" onclick="openOrderById(${order.id})" type="button">Abrir pedido</button>
        </div>
      </div>
    </article>
  `).join('');
}

function renderPurchases() {
  const total = state.purchases.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  const biggestPurchase = state.purchases.length
    ? Math.max(...state.purchases.map((item) => item.qty * item.unitPrice))
    : 0;

  document.getElementById('purchaseTotalBadge').textContent = formatCurrency(total);

  const summary = [
    { title: 'Número de compras', detail: String(state.purchases.length) },
    { title: 'Mayor compra', detail: formatCurrency(biggestPurchase) },
    { title: 'Último proveedor', detail: state.purchases[0]?.supplier || 'Sin datos' }
  ];

  document.getElementById('purchaseSummary').innerHTML = summary.map((item) => `
    <article class="list-item">
      <strong>${item.title}</strong>
      <p>${item.detail}</p>
    </article>
  `).join('');

  if (!state.purchases.length) {
    document.getElementById('purchasesTableBody').innerHTML = `
      <tr><td colspan="7">No hay compras registradas todavía.</td></tr>
    `;
    return;
  }

  document.getElementById('purchasesTableBody').innerHTML = state.purchases.slice().reverse().map((item) => `
    <tr>
      <td>${item.date}</td>
      <td>${item.item}</td>
      <td>${item.supplier}</td>
      <td>${item.qty}</td>
      <td>${formatCurrency(item.unitPrice)}</td>
      <td>${formatCurrency(item.qty * item.unitPrice)}</td>
      <td>
        <button class="btn btn-danger" onclick="deletePurchase(${item.id})" type="button">Eliminar</button>
      </td>
    </tr>
  `).join('');
}

function renderSales() {
  const searchTerm = document.getElementById('salesSearchInput').value.trim().toLowerCase();
  const paidOrders = getPaidOrders().filter((order) => {
    const haystack = [
      order.tableName,
      order.waiter,
      order.paymentMethod,
      order.items.map((item) => item.name).join(' ')
    ].join(' ').toLowerCase();

    return haystack.includes(searchTerm);
  });

  const salesTotal = paidOrders.reduce((sum, order) => sum + getOrderTotal(order), 0);
  const purchaseTotal = state.purchases.reduce((sum, purchase) => sum + purchase.qty * purchase.unitPrice, 0);

  document.getElementById('salesTotalBadge').textContent = formatCurrency(salesTotal);
  document.getElementById('salesSummaryInline').textContent = `${paidOrders.length} venta${paidOrders.length === 1 ? '' : 's'} visible${paidOrders.length === 1 ? '' : 's'}`;
  document.getElementById('paymentMethodSummary').textContent = buildPaymentSummary(paidOrders);

  const summary = [
    { title: 'Órdenes facturadas', detail: String(paidOrders.length) },
    { title: 'Venta más alta', detail: formatCurrency(Math.max(0, ...paidOrders.map((order) => getOrderTotal(order)))) },
    { title: 'Mesa más rentable', detail: getBestTable(paidOrders) || 'Sin datos suficientes' }
  ];

  document.getElementById('salesSummary').innerHTML = summary.map((item) => `
    <article class="list-item">
      <strong>${item.title}</strong>
      <p>${item.detail}</p>
    </article>
  `).join('');

  document.getElementById('tradeSummary').innerHTML = [
    { title: 'Total compras', detail: formatCurrency(purchaseTotal) },
    { title: 'Total ventas filtradas', detail: formatCurrency(salesTotal) },
    { title: 'Balance simple', detail: formatCurrency(salesTotal - purchaseTotal) }
  ].map((item) => `
    <article class="list-item">
      <strong>${item.title}</strong>
      <p>${item.detail}</p>
    </article>
  `).join('');

  if (!paidOrders.length) {
    document.getElementById('salesTableBody').innerHTML = `
      <tr><td colspan="7">No hay ventas que coincidan con la búsqueda actual.</td></tr>
    `;
    return;
  }

  document.getElementById('salesTableBody').innerHTML = paidOrders.slice().reverse().map((order) => `
    <tr>
      <td>${order.paidAt || order.createdAt}</td>
      <td>${order.tableName}</td>
      <td>${order.waiter}</td>
      <td>${order.items.map((item) => `${item.qty} × ${item.name}`).join(', ')}</td>
      <td>${capitalize(order.paymentMethod || 'pendiente')}</td>
      <td><span class="status-pill ${statusClass(order.status)}">${order.status}</span></td>
      <td>${formatCurrency(getOrderTotal(order))}</td>
    </tr>
  `).join('');
}

function populateCategoryFilter() {
  const select = document.getElementById('catalogCategoryFilter');
  const categories = Array.from(new Set(state.menu.map((item) => item.category))).sort();
  select.innerHTML = ['<option value="todas">Todas</option>', ...categories.map((category) => `<option value="${category}">${category}</option>`)].join('');
}

function renderMenuCatalog() {
  const searchTerm = document.getElementById('catalogSearchInput').value.trim().toLowerCase();
  const selectedCategory = document.getElementById('catalogCategoryFilter').value;

  const filteredMenu = state.menu.filter((item) => {
    const matchesCategory = selectedCategory === 'todas' || item.category === selectedCategory;
    const haystack = [item.name, item.category, item.description].join(' ').toLowerCase();
    return matchesCategory && haystack.includes(searchTerm);
  });

  document.getElementById('catalogSummary').textContent = `${filteredMenu.length} producto${filteredMenu.length === 1 ? '' : 's'} visible${filteredMenu.length === 1 ? '' : 's'}`;

  if (!filteredMenu.length) {
    document.getElementById('menuGrid').innerHTML = `
      <article class="empty-state">
        No hay productos que coincidan con el filtro actual.
      </article>
    `;
    return;
  }

  document.getElementById('menuGrid').innerHTML = filteredMenu.map((item) => `
    <article class="menu-card">
      <span class="badge badge-info">${item.category}</span>
      <h4>${item.name}</h4>
      <p>${item.description}</p>
      <div class="menu-price">${formatCurrency(item.price)}</div>
      <p><strong>Preparación:</strong> ${item.prepTime}</p>
      ${currentEditingOrderId ? `<div class="action-row" style="margin-top:14px;"><button class="btn btn-primary" onclick="addItemToCurrentOrder(${item.id})" type="button">Agregar a pedido activo</button></div>` : ''}
    </article>
  `).join('');
}

function openOrderForTable(tableId) {
  const table = state.tables.find((item) => item.id === tableId);
  if (!table) return;

  let order = table.currentOrderId ? state.orders.find((item) => item.id === table.currentOrderId) : null;

  if (!order) {
    order = {
      id: generateId('order'),
      tableId: table.id,
      tableName: table.name,
      waiter: currentUser?.name || table.waiter,
      status: 'abierto',
      createdAt: nowText(),
      sentToKitchenAt: null,
      paidAt: null,
      paymentMethod: 'pendiente',
      notes: '',
      items: []
    };

    state.orders.push(order);
    table.currentOrderId = order.id;
    table.status = 'ocupada';
    saveState();
  }

  currentEditingOrderId = order.id;
  document.getElementById('orderModalTitle').textContent = `${table.name} • Pedido #${order.id}`;
  document.getElementById('orderModal').classList.remove('hidden');
  renderOrderEditor();
}

function openOrderById(orderId) {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order) return;
  openOrderForTable(order.tableId);
}

function closeOrderModal() {
  currentEditingOrderId = null;
  document.getElementById('orderModal').classList.add('hidden');
  renderMenuCatalog();
}

function renderOrderEditor() {
  const order = state.orders.find((item) => item.id === currentEditingOrderId);
  if (!order) return;

  document.getElementById('orderStatusBadge').textContent = order.status;
  document.getElementById('orderWaiter').textContent = order.waiter;
  document.getElementById('orderCreatedAt').textContent = order.createdAt;
  document.getElementById('orderPaymentMethod').value = order.paymentMethod || 'pendiente';
  document.getElementById('orderNotes').value = order.notes || '';

  document.getElementById('orderMenuList').innerHTML = state.menu.map((item) => `
    <article class="selector-item">
      <div class="selector-row">
        <div class="selector-meta">
          <strong>${item.name}</strong>
          <span>${item.category} • ${item.prepTime}</span>
        </div>
        <strong>${formatCurrency(item.price)}</strong>
      </div>
      <p>${item.description}</p>
      <div class="action-row" style="margin-top:14px;">
        <button class="btn btn-primary" onclick="addItemToCurrentOrder(${item.id})" type="button">Agregar</button>
      </div>
    </article>
  `).join('');

  const itemsWrap = document.getElementById('currentOrderItems');

  itemsWrap.innerHTML = !order.items.length
    ? `
      <article class="list-item">
        <strong>Aún no hay productos</strong>
        <p>Agrega elementos del catálogo para construir el pedido.</p>
      </article>
    `
    : order.items.map((item, index) => `
      <article class="selector-item">
        <div class="order-row">
          <div class="order-meta">
            <strong>${item.name}</strong>
            <span>${item.qty} × ${formatCurrency(item.price)}</span>
          </div>
          <strong>${formatCurrency(item.qty * item.price)}</strong>
        </div>

        <div class="action-row" style="margin-top:14px;">
          <button class="btn btn-secondary" onclick="changeQty(${index}, -1)" type="button">-1</button>
          <button class="btn btn-secondary" onclick="changeQty(${index}, 1)" type="button">+1</button>
          <button class="btn btn-danger" onclick="removeItemFromCurrentOrder(${index})" type="button">Quitar</button>
        </div>
      </article>
    `).join('');

  const subtotal = getOrderSubtotal(order);
  const service = subtotal * 0.08;
  const total = subtotal + service;

  document.getElementById('orderSubtotal').textContent = formatCurrency(subtotal);
  document.getElementById('orderService').textContent = formatCurrency(service);
  document.getElementById('orderTotal').textContent = formatCurrency(total);

  renderMenuCatalog();
}

function updateCurrentOrderMeta() {
  const order = state.orders.find((item) => item.id === currentEditingOrderId);
  if (!order) return;

  order.paymentMethod = document.getElementById('orderPaymentMethod').value;
  order.notes = document.getElementById('orderNotes').value.trim();
  saveState();
  renderTables();
}

function addItemToCurrentOrder(menuId) {
  const order = state.orders.find((item) => item.id === currentEditingOrderId);
  const menuItem = state.menu.find((item) => item.id === menuId);
  if (!order || !menuItem) return;

  const existing = order.items.find((item) => item.menuId === menuId);
  if (existing) {
    existing.qty += 1;
  } else {
    order.items.push({
      menuId: menuItem.id,
      name: menuItem.name,
      qty: 1,
      price: menuItem.price
    });
  }

  saveState();
  renderOrderEditor();
  renderTables();
  showToast(`${menuItem.name} agregado al pedido.`);
}

function changeQty(index, delta) {
  const order = state.orders.find((item) => item.id === currentEditingOrderId);
  if (!order || !order.items[index]) return;

  order.items[index].qty += delta;

  if (order.items[index].qty <= 0) {
    order.items.splice(index, 1);
  }

  saveState();
  renderOrderEditor();
  renderTables();
}

function removeItemFromCurrentOrder(index) {
  const order = state.orders.find((item) => item.id === currentEditingOrderId);
  if (!order) return;

  order.items.splice(index, 1);
  saveState();
  renderOrderEditor();
  renderTables();
  showToast('Producto eliminado del pedido.');
}

function updateCurrentOrderStatus(status) {
  const order = state.orders.find((item) => item.id === currentEditingOrderId);
  if (!order) return;
  if (!order.items.length) {
    showToast('Agrega al menos un producto antes de continuar.');
    return;
  }

  order.status = status;
  if (status === 'en cocina' && !order.sentToKitchenAt) {
    order.sentToKitchenAt = nowText();
  }

  syncTableWithOrder(order);
  saveState();
  renderOrderEditor();
  renderAll();
  pushActivity('Pedido actualizado', status === 'en cocina'
    ? `Pedido #${order.id} enviado a cocina.`
    : `Pedido #${order.id} guardado como borrador.`);
  showToast(status === 'en cocina'
    ? `Pedido #${order.id} enviado a cocina.`
    : `Pedido #${order.id} actualizado como borrador.`);
}

function setKitchenStatus(orderId, status) {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order) return;

  order.status = status;
  syncTableWithOrder(order);
  saveState();
  renderAll();
  pushActivity('Cocina actualizada', `El pedido #${order.id} fue marcado como ${status}.`);
  showToast(`Pedido #${order.id} marcado como ${status}.`);
}

function markCurrentOrderPaid() {
  const order = state.orders.find((item) => item.id === currentEditingOrderId);
  if (!order) return;
  if (!order.items.length) {
    showToast('No puedes cerrar una cuenta vacía.');
    return;
  }

  updateCurrentOrderMeta();

  if (!order.paymentMethod || order.paymentMethod === 'pendiente') {
    showToast('Selecciona un método de pago antes de cerrar la cuenta.');
    return;
  }

  order.status = 'pagado';
  order.paidAt = nowText();

  const table = state.tables.find((item) => item.id === order.tableId);
  if (table) {
    table.status = 'pagado';
    table.currentOrderId = null;
  }

  saveState();
  pushActivity('Venta cerrada', `${order.tableName} fue facturada por ${formatCurrency(getOrderTotal(order))}.`);
  closeOrderModal();
  renderAll();
  showToast(`Pedido #${order.id} marcado como pagado.`);
}

function printCurrentInvoice() {
  const order = state.orders.find((item) => item.id === currentEditingOrderId);
  if (!order) return;
  if (!order.items.length) {
    showToast('No hay productos para imprimir una factura.');
    return;
  }

  updateCurrentOrderMeta();

  const invoiceWindow = window.open('', '_blank', 'width=720,height=900');
  if (!invoiceWindow) {
    showToast('El navegador bloqueó la ventana de impresión.');
    return;
  }

  const subtotal = getOrderSubtotal(order);
  const service = subtotal * 0.08;
  const total = subtotal + service;

  invoiceWindow.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <title>Factura Pedido #${order.id}</title>
      <style>
        body{font-family:Arial,sans-serif;padding:32px;color:#111827}
        .wrap{max-width:640px;margin:0 auto}
        h1,h2,p{margin:0 0 10px}
        .muted{color:#6b7280}
        .box{border:1px solid #d1d5db;border-radius:16px;padding:18px;margin:18px 0}
        table{width:100%;border-collapse:collapse;margin-top:10px}
        th,td{padding:10px;border-bottom:1px solid #e5e7eb;text-align:left}
        .total-row td{font-weight:700}
      </style>
    </head>
    <body>
      <div class="wrap">
        <h1>GyozaPOS Signature</h1>
        <p class="muted">Factura simple generada desde el demo local</p>

        <div class="box">
          <h2>Pedido #${order.id}</h2>
          <p><strong>Mesa:</strong> ${order.tableName}</p>
          <p><strong>Responsable:</strong> ${order.waiter}</p>
          <p><strong>Creado:</strong> ${order.createdAt}</p>
          <p><strong>Pago:</strong> ${capitalize(order.paymentMethod || 'pendiente')}</p>
          <p><strong>Nota:</strong> ${order.notes || 'Sin observaciones'}</p>
        </div>

        <div class="box">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map((item) => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.qty}</td>
                  <td>${formatCurrency(item.qty * item.price)}</td>
                </tr>
              `).join('')}
              <tr class="total-row"><td colspan="2">Subtotal</td><td>${formatCurrency(subtotal)}</td></tr>
              <tr class="total-row"><td colspan="2">Servicio 8%</td><td>${formatCurrency(service)}</td></tr>
              <tr class="total-row"><td colspan="2">Total</td><td>${formatCurrency(total)}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <script>window.print();</script>
    </body>
    </html>
  `);

  invoiceWindow.document.close();
}

function syncTableWithOrder(order) {
  const table = state.tables.find((item) => item.id === order.tableId);
  if (!table) return;

  const normalized = normalizeStatus(order.status);

  if (normalized === 'abierto') table.status = 'ocupada';
  if (normalized === 'en cocina') table.status = 'en espera';
  if (normalized === 'listo') table.status = 'listo';

  if (normalized === 'pagado') {
    table.status = 'pagado';
    table.currentOrderId = null;
  } else {
    table.currentOrderId = order.id;
  }
}

function createPurchase(event) {
  event.preventDefault();

  const item = document.getElementById('purchaseItem').value.trim();
  const supplier = document.getElementById('purchaseSupplier').value.trim();
  const qty = Number(document.getElementById('purchaseQty').value);
  const unitPrice = Number(document.getElementById('purchaseUnitPrice').value);
  const note = document.getElementById('purchaseNote').value.trim();

  if (!item || !supplier || qty <= 0 || unitPrice < 0) {
    showToast('Completa correctamente el formulario de compra.');
    return;
  }

  state.purchases.push({
    id: generateId('purchase'),
    date: new Date().toISOString().slice(0, 10),
    item,
    supplier,
    qty,
    unitPrice,
    note
  });

  saveState();
  event.target.reset();
  document.getElementById('purchaseQty').value = 1;
  document.getElementById('purchaseUnitPrice').value = 0;
  renderPurchases();
  renderStats();
  renderQuickInsights();
  pushActivity('Compra registrada', `${item} fue cargado por ${formatCurrency(qty * unitPrice)}.`);
  showToast('Compra registrada correctamente.');
}

function deletePurchase(purchaseId) {
  const purchase = state.purchases.find((item) => item.id === purchaseId);
  if (!purchase) return;

  const confirmed = window.confirm(`¿Deseas eliminar la compra de "${purchase.item}"?`);
  if (!confirmed) return;

  state.purchases = state.purchases.filter((item) => item.id !== purchaseId);
  saveState();
  renderPurchases();
  renderStats();
  renderQuickInsights();
  renderSales();
  pushActivity('Compra eliminada', `${purchase.item} fue retirada del historial.`);
  showToast('Compra eliminada correctamente.');
}

function createQuickOrder() {
  const freeTable = state.tables.find((table) => !table.currentOrderId);
  if (!freeTable) {
    showToast('No hay mesas libres en este momento.');
    return;
  }

  openOrderForTable(freeTable.id);
}

function viewKitchenFromTable(tableId) {
  switchView('cocina');
  const table = state.tables.find((item) => item.id === tableId);
  if (!table?.currentOrderId) return;

  const ticket = [...document.querySelectorAll('.kitchen-ticket')].find((card) => {
    return card.textContent.includes(`#${table.currentOrderId}`);
  });

  if (ticket) {
    ticket.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function pushActivity(title, detail) {
  state.activity.push({
    id: Date.now(),
    title,
    detail
  });

  if (state.activity.length > 12) {
    state.activity = state.activity.slice(-12);
  }

  saveState();
  renderActivity();
}

function getPaidOrders() {
  return state.orders.filter((order) => order.status === 'pagado');
}

function getOrderSubtotal(order) {
  return order.items.reduce((sum, item) => sum + item.qty * item.price, 0);
}

function getOrderTotal(order) {
  const subtotal = getOrderSubtotal(order);
  return subtotal + subtotal * 0.08;
}

function getTopSellingItem() {
  const counter = {};

  getPaidOrders().forEach((order) => {
    order.items.forEach((item) => {
      counter[item.name] = (counter[item.name] || 0) + item.qty;
    });
  });

  const top = Object.entries(counter).sort((a, b) => b[1] - a[1])[0];
  return top ? `${top[0]} (${top[1]} unidades)` : null;
}

function getTopWaiter() {
  const counter = {};

  getPaidOrders().forEach((order) => {
    counter[order.waiter] = (counter[order.waiter] || 0) + 1;
  });

  const top = Object.entries(counter).sort((a, b) => b[1] - a[1])[0];
  return top ? `${top[0]} (${top[1]} cierres)` : null;
}

function getBestTable(orders = getPaidOrders()) {
  const tableTotals = {};

  orders.forEach((order) => {
    tableTotals[order.tableName] = (tableTotals[order.tableName] || 0) + getOrderTotal(order);
  });

  const top = Object.entries(tableTotals).sort((a, b) => b[1] - a[1])[0];
  return top ? `${top[0]} • ${formatCurrency(top[1])}` : null;
}

function buildPaymentSummary(orders) {
  if (!orders.length) return 'Sin pagos';

  const countByMethod = orders.reduce((accumulator, order) => {
    const method = capitalize(order.paymentMethod || 'pendiente');
    accumulator[method] = (accumulator[method] || 0) + 1;
    return accumulator;
  }, {});

  return Object.entries(countByMethod).map(([method, qty]) => `${method}: ${qty}`).join(' • ');
}

function normalizeStatus(status) {
  return String(status || '').trim().toLowerCase();
}

function statusClass(status) {
  const normalized = normalizeStatus(status).replaceAll(' ', '-');

  if (normalized.includes('libre')) return 'status-libre';
  if (normalized.includes('ocupada') || normalized.includes('abierto')) return 'status-ocupada';
  if (normalized.includes('cocina') || normalized.includes('espera')) return 'status-en-cocina';
  if (normalized.includes('listo')) return 'status-listo';
  if (normalized.includes('pagado')) return 'status-pagado';

  return 'status-ocupada';
}

function generateId(type) {
  const base = Date.now().toString().slice(-6);
  return type === 'order' ? Number(`5${base}`) : Number(`9${base}`);
}

function nowText() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function formatCurrency(value) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(value || 0);
}

function capitalize(value) {
  const text = String(value || '').toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

window.openOrderForTable = openOrderForTable;
window.openOrderById = openOrderById;
window.addItemToCurrentOrder = addItemToCurrentOrder;
window.changeQty = changeQty;
window.removeItemFromCurrentOrder = removeItemFromCurrentOrder;
window.setKitchenStatus = setKitchenStatus;
window.viewKitchenFromTable = viewKitchenFromTable;
window.deletePurchase = deletePurchase;
