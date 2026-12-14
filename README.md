# Atenas Style Shop — Tienda en línea

Tienda web de Atenas Style Shop con catálogo, carrito, pedidos por WhatsApp y un panel de administración respaldado por Supabase.

## Vista previa

![Atenas Style Shop — Catálogo de productos con datos de ejemplo](vista-previa.svg)

Vista ilustrada del software basada en su interfaz, con datos de ejemplo.

[Ver proyecto en línea](https://tienda-atenas.vercel.app)

## Arquitectura

```mermaid
flowchart LR
  Cliente --> Tienda[Catálogo y carrito]
  Equipo --> Admin[Panel de administración]
  Tienda --> BD[(Supabase)]
  Admin --> BD
  Admin --> API[Función de fotos]
  API --> Repo[Repositorio de imágenes]
  Tienda --> WA[WhatsApp]
```

### Puesta en marcha y API

Sirve la raíz con `python3 -m http.server 8000` y abre `http://localhost:8000/tienda.html`. Para probar datos y pedidos, usa una instancia de Supabase de prueba. [vercel.json](vercel.json) configura las entradas de tienda, administración y enlaces.

| Método | Ruta | Acceso | Uso |
| --- | --- | --- | --- |
| POST | `/api/subir-foto` | Sesión de Supabase y usuario autorizado | Guarda una foto de banner, producto o fondo. |

La función [subir-foto.mjs](api/subir-foto.mjs) requiere `GITHUB_IMAGES_TOKEN` y `ATENAS_UPLOAD_USER_IDS` en el servidor. Recibe `tipo`, `extension` y `content` en Base64. Devuelve una `url` al completar la escritura. Prueba en un destino dedicado.

```mermaid
sequenceDiagram
  actor U as Cliente
  participant T as Tienda
  participant W as WhatsApp
  U->>T: Seleccionar productos
  T-->>U: Mostrar carrito y datos del pedido
  U->>T: Confirmar datos
  T-->>W: Abrir el pedido para enviarlo
```

## Cómo agregar/editar cosas tú misma (sin pedirme código)

### 🖼️ Cambiar el banner del hero
Guarda tu imagen animada como `assets/banner-atenas.png` (mismo nombre exacto).
Si quieres usar un GIF, cámbiale el nombre del archivo en `index.html`,
línea del `<img id="hero-banner" ...>`, por `banner-atenas.gif`.

### 📝 Agregar descripciones de producto
Ábre `js/productos.js`, busca el objeto `DESCRIPCIONES` y agrega líneas así:
```js
const DESCRIPCIONES = {
  'REF-001': 'Tratamiento intensivo anticaída con keratina...',
  'REF-002': 'Aceite capilar 100% natural...',
};
```
La clave (`'REF-001'`) debe ser igual a la columna `referencia` de Supabase.

### 🗂️ Categorías
Las categorías están fijas en el código: capilar, facial, maquillaje,
accesorios, electricos, varios, ropa. En Supabase, cada producto debe tener
ese valor exacto (en minúsculas, sin tildes) en la columna `categoria`.

### 📦 Stock y precios
Se actualizan automáticamente desde Supabase — no necesitas tocar el código,
solo edita la tabla `productos` desde el ERP o el panel de Supabase.

### 🧾 Factura PDF
Se genera automáticamente al finalizar un pedido y se descarga en el navegador
del cliente. El diseño está en `js/factura-pdf.js`.

## Subir a Netlify
1. Arrastra toda esta carpeta (`atenas-style-shop`) a https://app.netlify.com/drop
2. Listo, te da una URL pública gratis.

## Pendiente (lo iremos agregando)
- [ ] Imagen del banner animado
- [ ] Descripciones de cada producto
- [ ] Columna `categoria` poblada en Supabase para los 8 productos actuales
- [ ] Método de pago en línea (link de pago con pasarela tipo Wompi/ePayco)
- [ ] Carrusel de varias fotos por producto
