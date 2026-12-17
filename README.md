# Capri Store - E-commerce

## Descripción
Este proyecto contiene una página web de comercio electrónico creada con Bootstrap, HTML5, CSS3 y JavaScript, con integración completa de Mercado Pago, sistema de contacto directo por WhatsApp y notificaciones automáticas de compras.

## Características principales
- ✅ Carrito de compras con persistencia en localStorage
- ✅ Integración real con Mercado Pago
- ✅ Cálculo de envío con Andreani API
- ✅ **Sistema de contacto directo por WhatsApp, Instagram y Email**
- ✅ **Notificaciones automáticas de compras por correo con Resend**
- ✅ Animaciones y transiciones suaves
- ✅ Diseño responsive
- ✅ Backend Express con PostgreSQL

## Configuración de Variables de Entorno

### 1. Crear archivo .env
Copia el archivo `.env.example` como `.env` y configura tus valores:

```bash
cp .env.example .env
```

### 2. Configurar información de contacto
```env
# Información de contacto directo
CONSULTAS_WHATSAPP=5493415123456
ADMIN_INSTAGRAM=capri_store_oficial
ADMIN_EMAIL=contacto@capristore.com.ar
```

### 3. Configurar Mercado Pago
```env
# Para pruebas
MERCADOPAGO_ACCESS_TOKEN_TEST=TEST-tu_access_token_de_test

# Para producción
MERCADOPAGO_ACCESS_TOKEN=tu_access_token_de_produccion
```

### 4. Configurar las notificaciones de compra

1. Verificá el dominio remitente en [Resend](https://resend.com/docs/dashboard/domains/introduction) y creá una clave con permiso de envío.
2. Configurá estas variables en el entorno del backend. En Render se cargan en **Environment**.

~~~env
RESEND_API_KEY=
RESEND_FROM_EMAIL="Capri Store <pedidos@tu-dominio-verificado.com>"
ADMIN_EMAIL=contacto@tu-dominio.com
~~~

Capri envía la confirmación al correo que el cliente ingresó en el checkout, después de registrar el pedido. Si hay un pago aprobado con artículos sin stock, envía un aviso a ADMIN_EMAIL, que también recibe las respuestas a los correos. Los errores transitorios se reintentan una vez y los fallos se registran en los logs del backend.

CONSULTAS_WHATSAPP controla el enlace público de WhatsApp. Puede quedar vacío si se retira ese canal de contacto, siempre que ADMIN_INSTAGRAM siga configurado.

## Instalación y Ejecución

### Para probar localmente:
1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Configurar variables de entorno:
   ```bash
   # Copia y configura el archivo .env
   cp .env.example .env
   # Edita .env con tus valores reales
   ```

3. Iniciar el servidor:
   ```bash
   npm start
   ```

4. Abrir en el navegador:
   ```
   http://localhost:3001
   ```

## Sistema de Contacto Directo

### Funcionalidades de contacto:
1. **Contacto directo por WhatsApp** - Enlace que abre WhatsApp con mensaje predefinido
2. **Contacto por Instagram** - Enlace directo al perfil de Instagram
3. **Contacto por Email** - Enlace que abre el cliente de email con datos prellenados
4. **Interfaz responsive** con botones claros y accesibles

## Integración de Mercado Pago

### Para testing:
- El código incluye un access token de test predeterminado
- Agregar productos al carrito
- Proceder al checkout
- Completar el formulario
- Hacer clic en "Iniciar Pago"
- Se creará una preferencia real en Mercado Pago
- Redirección automática al checkout de Mercado Pago

### URLs de retorno:
- **Éxito**: `/success.html`
- **Error**: `/failure.html`
- **Pendiente**: `/pending.html`

## Estructura del proyecto
```
/
├── index.html              # Página principal con contacto directo
├── detalle.html           # Página de detalles del producto
├── checkout.html          # Página de checkout
├── success.html           # Página de pago exitoso
├── failure.html           # Página de error en pago
├── pending.html           # Página de pago pendiente
├── package.json           # Dependencias y scripts
├── .env.example           # Variables de entorno (template)
├── css/
│   └── styles.css         # Estilos personalizados
├── js/
│   ├── scripts.js         # JavaScript del frontend
│   ├── events.js          # Manejo de eventos y contacto
│   ├── server.js          # Servidor Express (backend)
│   ├── services/email.js  # Notificaciones de compra con Resend
│   └── andreani-api.js    # Integración con Andreani
└── assets/
    └── img/               # Imágenes del sitio
```

## Tecnologías utilizadas
- **Frontend**: HTML5, CSS3, JavaScript, Bootstrap 4.5
- **Backend**: Node.js, Express
- **Base de datos**: PostgreSQL
- **Notificaciones**: Resend
- **Pagos**: Mercado Pago SDK v2.7.0
- **Envíos**: Andreani API

## Deploy en producción
- El despliegue del backend en Render es manual
- Las variables de entorno se configuran en el panel de Render
- URLs de producción: https://www.capristorezte.com.ar

## Funcionalidades implementadas
1. **Carrito de compras**: Agregar, quitar, actualizar cantidades
2. **Checkout completo**: Formulario con validación
3. **Cálculo de envío**: Integración con Andreani API
4. **Pago real**: Integración completa con Mercado Pago
5. **Contacto directo**: Enlaces a WhatsApp, Instagram y Email
6. **Notificaciones por correo**: Confirmaciones automáticas de compras
7. **Responsive**: Funciona en todos los dispositivos
8. **Animaciones**: Transiciones suaves y efectos visuales

## Notas importantes
- El access token incluido es de TEST, solo para pruebas
- Para producción, configurar credenciales reales en variables de entorno
- El carrito se mantiene entre sesiones usando localStorage
- Las páginas de retorno manejan automáticamente el estado del pago

---
&copy; 2026 Capri Store - Todos los derechos reservados
