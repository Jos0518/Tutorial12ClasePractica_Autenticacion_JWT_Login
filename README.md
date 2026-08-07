# API REST con Node.js, Express, PostgreSQL, JWT y Stripe

Proyecto backend desarrollado con Node.js, Express, Sequelize y PostgreSQL. Incluye autenticación con JWT, administración de clientes y creación de sesiones de pago con Stripe Checkout.

## Tecnologías utilizadas

- Node.js
- Express
- PostgreSQL
- Sequelize
- JSON Web Token (JWT)
- bcryptjs
- Stripe Checkout
- Render
- Neon PostgreSQL

## Requisitos

- Node.js instalado
- PostgreSQL local para desarrollo o una base de datos remota
- Cuenta y claves de prueba de Stripe
- Archivo `.env.development` configurado

## Instalación

Clonar el repositorio e instalar las dependencias:

```bash
git clone https://github.com/Jos0518/Tutorial12ClasePractica_Autenticacion_JWT_Login.git
cd Tutorial12ClasePractica_Autenticacion_JWT_Login
npm install
```

## Variables de entorno para desarrollo

Crear un archivo `.env.development` en la raíz del proyecto:

```env
NODE_ENV=development
PORT=8081
APP_URL=http://localhost:8081
CORS_ORIGIN=http://localhost:8081

DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=TU_CONTRASENA
DB_NAME=TU_BASE_DE_DATOS
DB_DIALECT=postgres
DB_SSL=false

JWT_SECRET=TU_SECRETO_JWT
JWT_EXPIRES_IN=1h

STRIPE_SECRET_KEY=sk_test_TU_CLAVE
STRIPE_WEBHOOK_SECRET=whsec_TU_SECRETO_LOCAL
```

> Los archivos `.env.development` y `.env.production` no deben subirse a GitHub.

## Ejecutar el proyecto en modo desarrollo

En Linux, macOS o Git Bash:

```bash
NODE_ENV=development node server.js
```

En Windows PowerShell:

```powershell
$env:NODE_ENV="development"; node server.js
```

La API estará disponible en:

```text
http://localhost:8081
```

## Endpoints disponibles

En desarrollo, la URL base es `http://localhost:8081`. En producción, debe sustituirse por la URL pública asignada por Render.

| Método | Endpoint | Descripción | Requiere JWT |
|---|---|---|---|
| GET | `/` | Comprueba que la aplicación está funcionando y muestra el ambiente actual. | No |
| POST | `/api/auth/signup` | Registra un usuario nuevo. | No |
| POST | `/api/auth/signin` | Inicia sesión y devuelve un token JWT. | No |
| POST | `/api/customer/create/` | Crea un cliente nuevo. | Sí |
| GET | `/api/customer/` | Obtiene todos los clientes. Permite filtrar con `?nombre=texto`. | No |
| GET | `/api/customer/status` | Obtiene los clientes cuyo estado es activo. | No |
| GET | `/api/customer/:id` | Obtiene un cliente por su identificador. | No |
| PUT | `/api/customer/update/:id` | Actualiza un cliente por su identificador. | Sí |
| DELETE | `/api/customer/delete/:id` | Elimina un cliente por su identificador. | Sí |
| DELETE | `/api/customer/delete/` | Elimina todos los clientes. | Sí |
| POST | `/api/pago/crear-sesion` | Crea una sesión de Stripe Checkout y devuelve su URL. | No |
| POST | `/api/pago/webhook` | Recibe y verifica los eventos enviados por Stripe. | Firma de Stripe |
| GET | `/pago-exitoso` | Muestra la página de confirmación después de un pago exitoso. | No |
| GET | `/pago-cancelado` | Muestra la página cuando el usuario cancela el pago. | No |

### Uso del token JWT

Los endpoints protegidos aceptan el token mediante el encabezado:

```http
Authorization: Bearer TU_TOKEN_JWT
```

También puede enviarse mediante:

```http
x-access-token: TU_TOKEN_JWT
```

## Ejemplos de solicitudes

### Registrar un usuario

```http
POST /api/auth/signup
Content-Type: application/json
```

```json
{
  "username": "jose",
  "email": "jose@example.com",
  "password": "12345678"
}
```

### Iniciar sesión

```http
POST /api/auth/signin
Content-Type: application/json
```

```json
{
  "username": "jose",
  "password": "12345678"
}
```

### Crear una sesión de pago

```http
POST /api/pago/crear-sesion
Content-Type: application/json
```

```json
{
  "nombreProducto": "Curso de Node.js",
  "precioEnCentavos": 2500,
  "cantidad": 1
}
```

`precioEnCentavos: 2500` representa un cobro de USD 25.00.

## Webhook de Stripe

### Desarrollo local

Durante las pruebas locales se puede usar Stripe CLI:

```bash
stripe listen --forward-to http://localhost:8081/api/pago/webhook
```

El secreto `whsec_...` generado por Stripe CLI debe guardarse en `STRIPE_WEBHOOK_SECRET` dentro de `.env.development`.

### Producción en Render

En producción, el webhook **no debe depender de `stripe listen`**, porque ese comando solo reenvía eventos mientras la computadora local y Stripe CLI están encendidos.

El webhook de producción debe configurarse desde el **Dashboard de Stripe**, apuntando a la URL pública de Render:

```text
https://TU-SERVICIO.onrender.com/api/pago/webhook
```

En Stripe se debe seleccionar al menos el evento:

```text
checkout.session.completed
```

Después de crear el endpoint, Stripe proporciona un nuevo secreto `whsec_...`. Ese secreto debe agregarse en las variables de entorno del servicio de Render con el nombre:

```env
STRIPE_WEBHOOK_SECRET=whsec_SECRETO_DEL_ENDPOINT_DE_PRODUCCION
```

El secreto generado por `stripe listen` y el secreto del webhook creado en el Dashboard son diferentes.

## Despliegue en Render

El servicio utiliza:

```text
Build Command: npm install
Start Command: node server.js
```

Las variables de producción deben configurarse en:

```text
Render Dashboard → Web Service → Environment
```

Entre las variables principales se encuentran:

```env
NODE_ENV=production
APP_URL=https://TU-SERVICIO.onrender.com
CORS_ORIGIN=https://TU-SERVICIO.onrender.com
DB_HOST=HOST_DE_NEON
DB_USER=USUARIO_DE_NEON
DB_PASSWORD=CONTRASENA_DE_NEON
DB_NAME=neondb
DB_DIALECT=postgres
DB_SSL=true
JWT_SECRET=SECRETO_JWT_DE_PRODUCCION
JWT_EXPIRES_IN=1h
STRIPE_SECRET_KEY=sk_test_O_sk_live
STRIPE_WEBHOOK_SECRET=whsec_SECRETO_DE_PRODUCCION
```

Render asigna automáticamente el valor de `PORT`, por lo que no es necesario configurarlo manualmente.

## Seguridad

- No subir archivos `.env` al repositorio.
- No publicar claves de Stripe, contraseñas de Neon ni secretos JWT.
- Usar claves diferentes para desarrollo y producción.
- Confirmar los pagos mediante el webhook y no únicamente mediante la página `/pago-exitoso`.
