# SEGUNDA DE RESTAURANTE

Somos **Jeronimo Roman Cardona**, **Juan Esteban Rendon Arroyave** y **Juan Esteban Rendon Arroyave**.  
Desarrollamos este proyecto como una propuesta académica para mostrar cómo puede verse y comportarse un sistema POS de restaurante desde el lado del front-end, sin vender humo y sin fingir que ya es un software empresarial terminado.

Esta versión la dejamos más sólida, más clara visualmente y mejor organizada para presentarla con más seriedad.

## Qué es este proyecto

Construimos un sistema web local para simular la operación básica de un restaurante.  
Desde un mismo panel podemos:

- iniciar sesión con usuarios demo;
- revisar el estado general del negocio;
- administrar mesas;
- crear pedidos y enviarlos a cocina;
- marcar pedidos listos o pagados;
- registrar compras;
- consultar ventas;
- revisar un catálogo base de productos;
- guardar el estado usando `LocalStorage`.

No depende de backend, base de datos ni servicios externos para poder demostrarse.  
La idea fue enfocarnos en el flujo, en la experiencia visual y en la lógica principal del sistema.

## Qué mejoramos en esta versión

No nos limitamos a “maquillar” el proyecto. Hicimos mejoras visibles y funcionales que lo hacen sentir más completo.

### Visual
- cambiamos la identidad visual por una interfaz más fuerte y presentable;
- mejoramos la jerarquía de textos, tarjetas, badges, botones y modales;
- trabajamos una paleta más premium, con mejor contraste y más intención visual;
- reforzamos la lectura del dashboard, cocina, mesas y catálogo;
- mejoramos el comportamiento responsive para que no se vea improvisado.

### Funcional
- agregamos búsqueda y filtros en mesas;
- agregamos búsqueda en cocina;
- agregamos filtro por categoría en catálogo;
- agregamos búsqueda en ventas;
- agregamos método de pago dentro del pedido;
- agregamos impresión de factura simple;
- agregamos eliminación de compras;
- agregamos reinicio del demo desde la interfaz;
- reforzamos la lectura del estado operativo con indicadores más útiles.

### Técnica
- mejoramos la estructura del estado local;
- agregamos migración básica de datos guardados para evitar romper el demo si el `localStorage` tiene una versión anterior;
- limpiamos la lógica general del flujo del pedido;
- dejamos el código más claro para futuras mejoras.

## Tecnologías usadas

- HTML5
- CSS3
- JavaScript Vanilla
- LocalStorage

## Estructura del proyecto

```bash
SEGUNDA DE RESTAURANTE/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── styles.css
    ├── img/
    │   └── brand-mark.svg
    └── js/
        ├── app.js
        └── data.js
```

## Cómo abrirlo

### Opción recomendada
1. Descomprimir el proyecto.
2. Abrir la carpeta en **Visual Studio Code**.
3. Ejecutar `index.html` con **Live Server**.

### Opción rápida
1. Descomprimir el proyecto.
2. Abrir `index.html` directamente en el navegador.

## Credenciales demo

**Administrador**  
Correo: `admin@demo.com`  
Contraseña: `admin123`

**Mesera**  
Correo: `mesera@demo.com`  
Contraseña: `mesera123`

## Módulos principales

### 1. Resumen
Mostramos una lectura general del negocio con ventas, compras, mesas activas, pedidos en cocina, actividad reciente e indicadores rápidos.

### 2. Mesas
Desde aquí se puede:
- abrir un pedido;
- ver el estado de cada mesa;
- revisar total actual;
- consultar notas;
- filtrar por estado;
- buscar por mesa, responsable o pedido.

### 3. Cocina
Se visualizan los pedidos que ya entraron al flujo de preparación.  
Cada ticket muestra mesa, responsable, nota, productos y total.

### 4. Compras
Permite registrar insumos, proveedor, cantidad, valor unitario y observación.  
También se puede eliminar una compra del historial.

### 5. Ventas
Se revisan pedidos pagados, resumen de facturación, balance simple y método de pago usado.

### 6. Catálogo
Se muestra el menú base del restaurante con filtros por categoría y búsqueda por texto.

## Qué deja claro este proyecto

Este trabajo nos sirve para demostrar que entendemos varias cosas importantes al mismo tiempo:

- estructura general de una interfaz administrativa;
- manejo de estados en front-end;
- persistencia local;
- organización visual;
- lectura operativa de un negocio;
- mejoras progresivas sobre una base ya existente.

## Limitaciones actuales

Preferimos ser honestos:

- no hay backend real;
- no hay base de datos relacional;
- la autenticación es solo demo;
- no existe control real de inventario;
- la factura es una impresión simple desde el navegador;
- la información se guarda solo en `LocalStorage`.

## Siguiente paso lógico

Si este proyecto quisiera pasar de demo académica a producto más serio, el paso correcto sería:

- mover la lógica crítica a un backend;
- conectar PostgreSQL o MySQL;
- manejar usuarios reales;
- guardar pedidos por sesión o rol;
- controlar inventario real;
- generar reportes por fecha;
- desplegarlo en la nube.

## Autores

- Jeronimo Roman Cardona
- Juan Esteban Rendon Arroyave
- Juan Esteban Rendon Arroyave

## Cierre

Este proyecto no pretende aparentar más de lo que es.  
Lo presentamos como una base académica bien trabajada, visualmente fuerte y útil para demostrar criterio de diseño, lógica de operación y capacidad de mejora.
