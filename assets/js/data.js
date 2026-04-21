const GYOZA_DEMO_DATA = {
  users: [
    { id: 1, name: 'Administrador Demo', email: 'admin@demo.com', password: 'admin123', role: 'Administrador' },
    { id: 2, name: 'Laura Mesera', email: 'mesera@demo.com', password: 'mesera123', role: 'Mesera' }
  ],
  menu: [
    { id: 101, name: 'Gyoza de pollo', category: 'Entradas', price: 18000, prepTime: '12 min', description: 'Porción artesanal rellena de pollo, vegetales y salsa de la casa.' },
    { id: 102, name: 'Ramen signature', category: 'Fuertes', price: 32000, prepTime: '18 min', description: 'Caldo concentrado, proteína marinada y toppings frescos.' },
    { id: 103, name: 'Yakimeshi premium', category: 'Fuertes', price: 24000, prepTime: '14 min', description: 'Arroz salteado con vegetales, huevo y sazón del restaurante.' },
    { id: 104, name: 'Té frío de limón', category: 'Bebidas', price: 7000, prepTime: '4 min', description: 'Bebida refrescante preparada al instante.' },
    { id: 105, name: 'Cheesecake de matcha', category: 'Postres', price: 15000, prepTime: '5 min', description: 'Postre cremoso con sabor suave, textura firme y presentación premium.' },
    { id: 106, name: 'Combo ejecutivo', category: 'Promociones', price: 39000, prepTime: '20 min', description: 'Incluye fuerte, bebida y postre del día para servicio rápido.' },
    { id: 107, name: 'Limonada de coco', category: 'Bebidas', price: 9500, prepTime: '5 min', description: 'Bebida cremosa con perfil fresco y alto atractivo visual.' },
    { id: 108, name: 'Bao de cerdo', category: 'Entradas', price: 16500, prepTime: '9 min', description: 'Pan suave al vapor con relleno especiado y topping crocante.' }
  ],
  tables: [
    { id: 1, name: 'Mesa 1', seats: 4, status: 'libre', waiter: 'Laura', currentOrderId: null },
    { id: 2, name: 'Mesa 2', seats: 2, status: 'ocupada', waiter: 'Camilo', currentOrderId: 5002 },
    { id: 3, name: 'Mesa 3', seats: 6, status: 'libre', waiter: 'Laura', currentOrderId: null },
    { id: 4, name: 'Mesa 4', seats: 4, status: 'abierto', waiter: 'Sofía', currentOrderId: 5003 },
    { id: 5, name: 'Mesa 5', seats: 8, status: 'libre', waiter: 'Camilo', currentOrderId: null },
    { id: 6, name: 'Mesa 6', seats: 2, status: 'listo', waiter: 'Laura', currentOrderId: 5001 },
    { id: 7, name: 'Mesa 7', seats: 4, status: 'libre', waiter: 'Sofía', currentOrderId: null },
    { id: 8, name: 'Mesa 8', seats: 4, status: 'pagado', waiter: 'Camilo', currentOrderId: null }
  ],
  orders: [
    {
      id: 5001,
      tableId: 6,
      tableName: 'Mesa 6',
      waiter: 'Laura',
      status: 'listo',
      createdAt: '2026-04-21 11:30',
      sentToKitchenAt: '2026-04-21 11:35',
      paidAt: null,
      paymentMethod: 'pendiente',
      notes: 'Sin cebolla para una de las porciones.',
      items: [
        { menuId: 101, name: 'Gyoza de pollo', qty: 2, price: 18000 },
        { menuId: 104, name: 'Té frío de limón', qty: 2, price: 7000 }
      ]
    },
    {
      id: 5002,
      tableId: 2,
      tableName: 'Mesa 2',
      waiter: 'Camilo',
      status: 'en cocina',
      createdAt: '2026-04-21 12:05',
      sentToKitchenAt: '2026-04-21 12:10',
      paidAt: null,
      paymentMethod: 'pendiente',
      notes: 'Enviar primero la bebida.',
      items: [
        { menuId: 102, name: 'Ramen signature', qty: 1, price: 32000 },
        { menuId: 105, name: 'Cheesecake de matcha', qty: 1, price: 15000 }
      ]
    },
    {
      id: 5003,
      tableId: 4,
      tableName: 'Mesa 4',
      waiter: 'Sofía',
      status: 'abierto',
      createdAt: '2026-04-21 12:20',
      sentToKitchenAt: null,
      paidAt: null,
      paymentMethod: 'pendiente',
      notes: '',
      items: [
        { menuId: 103, name: 'Yakimeshi premium', qty: 2, price: 24000 },
        { menuId: 107, name: 'Limonada de coco', qty: 2, price: 9500 }
      ]
    },
    {
      id: 5000,
      tableId: 8,
      tableName: 'Mesa 8',
      waiter: 'Camilo',
      status: 'pagado',
      createdAt: '2026-04-21 10:10',
      sentToKitchenAt: '2026-04-21 10:15',
      paidAt: '2026-04-21 10:55',
      paymentMethod: 'tarjeta',
      notes: 'Cliente solicitó factura al cierre.',
      items: [
        { menuId: 106, name: 'Combo ejecutivo', qty: 2, price: 39000 },
        { menuId: 104, name: 'Té frío de limón', qty: 2, price: 7000 }
      ]
    }
  ],
  purchases: [
    { id: 9001, date: '2026-04-21', item: 'Pollo marinado', supplier: 'Proveedor Oriental SAS', qty: 10, unitPrice: 18000, note: 'Compra para producción del día' },
    { id: 9002, date: '2026-04-21', item: 'Gaseosas y té', supplier: 'Bebidas del Centro', qty: 24, unitPrice: 3000, note: 'Reposición refrigeradores' },
    { id: 9003, date: '2026-04-20', item: 'Queso crema', supplier: 'Lácteos Premium', qty: 6, unitPrice: 14000, note: 'Postres y recetas especiales' }
  ],
  activity: [
    { id: 1, title: 'Sistema inicializado', detail: 'Se cargaron mesas, pedidos, compras y catálogo base.' },
    { id: 2, title: 'Mesa 2 enviada a cocina', detail: 'El pedido 5002 fue tomado por Camilo y ya está en preparación.' },
    { id: 3, title: 'Mesa 8 facturada', detail: 'Se registró una venta cerrada con dos combos ejecutivos.' }
  ]
};
