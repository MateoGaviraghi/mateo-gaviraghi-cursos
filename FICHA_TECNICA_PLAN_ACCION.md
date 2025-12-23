# 📋 Ficha Técnica - Plataforma de Venta de Cursos Online

## 📌 Información General del Proyecto

| Campo                   | Valor                             |
| ----------------------- | --------------------------------- |
| **Nombre del Proyecto** | Plataforma de Cursos Online       |
| **Tipo**                | Backend API REST                  |
| **Framework**           | NestJS                            |
| **Lenguaje**            | TypeScript                        |
| **Base de Datos**       | PostgreSQL                        |
| **ORM**                 | TypeORM                           |
| **Autenticación**       | Passport.js (JWT + Google OAuth2) |
| **Fecha de Inicio**     | 23 de Diciembre, 2025             |

---

## 🏗️ Arquitectura del Sistema

### Stack Tecnológico Completo

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (Futuro)                       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    API REST (NestJS)                         │
│  ┌─────────────┬─────────────┬─────────────┬─────────────┐  │
│  │ AuthModule  │ UsersModule │CoursesModule│ OrdersModule│  │
│  └─────────────┴─────────────┴─────────────┴─────────────┘  │
│  ┌─────────────┬─────────────┬─────────────────────────────┐│
│  │PublicModule │TeacherModule│      AdminModule            ││
│  └─────────────┴─────────────┴─────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    PostgreSQL + TypeORM                      │
│  ┌─────────┬─────────┬─────────┬─────────────────────────┐  │
│  │  users  │ courses │ orders  │   order_items (pivot)   │  │
│  └─────────┴─────────┴─────────┴─────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 👥 Roles y Permisos

| Rol         | Descripción               | Permisos                                                       |
| ----------- | ------------------------- | -------------------------------------------------------------- |
| **ADMIN**   | Administrador del sistema | CRUD completo, crear TEACHERs, configuración global            |
| **TEACHER** | Profesor/Instructor       | Ver estudiantes que compraron sus cursos, gestionar sus cursos |
| **CLIENT**  | Cliente/Estudiante        | Comprar cursos, ver cursos comprados, perfil personal          |

### Matriz de Permisos por Módulo

| Módulo                    | ADMIN | TEACHER | CLIENT | Público |
| ------------------------- | ----- | ------- | ------ | ------- |
| PublicModule              | ✅    | ✅      | ✅     | ✅      |
| AuthModule                | ✅    | ✅      | ✅     | ✅      |
| CoursesModule (lectura)   | ✅    | ✅      | ✅     | ✅      |
| CoursesModule (escritura) | ✅    | ✅      | ❌     | ❌      |
| OrdersModule              | ✅    | ❌      | ✅     | ❌      |
| TeacherModule             | ✅    | ✅      | ❌     | ❌      |
| AdminModule               | ✅    | ❌      | ❌     | ❌      |

---

## 🗄️ Modelo de Datos

### Entidad: User

```
┌────────────────────────────────────┐
│              USER                  │
├────────────────────────────────────┤
│ id: UUID (PK)                      │
│ email: string (unique)             │
│ password: string (nullable)        │
│ firstName: string                  │
│ lastName: string                   │
│ role: enum [ADMIN, TEACHER, CLIENT]│
│ googleId: string (nullable)        │
│ avatar: string (nullable)          │
│ isActive: boolean                  │
│ createdAt: timestamp               │
│ updatedAt: timestamp               │
└────────────────────────────────────┘
```

### Entidad: Course

```
┌────────────────────────────────────┐
│             COURSE                 │
├────────────────────────────────────┤
│ id: UUID (PK)                      │
│ title: string                      │
│ subtitle: string                   │
│ slug: string (unique)              │
│ info: text (long)                  │
│ price: decimal                     │
│ tags: string[] (array)             │
│ seoKeywords: string                │
│ seoDescription: string (max 160)   │
│ imageUrls: string[] (array)        │
│ videoUrls: string[] (array)        │
│ isPublished: boolean               │
│ teacherId: UUID (FK -> User)       │
│ createdAt: timestamp               │
│ updatedAt: timestamp               │
└────────────────────────────────────┘
```

### Entidad: Order

```
┌────────────────────────────────────┐
│              ORDER                 │
├────────────────────────────────────┤
│ id: UUID (PK)                      │
│ userId: UUID (FK -> User)          │
│ status: enum [PENDING, PAID, etc]  │
│ totalAmount: decimal               │
│ paymentMethod: string              │
│ paymentReference: string           │
│ createdAt: timestamp               │
│ updatedAt: timestamp               │
└────────────────────────────────────┘
```

### Entidad: OrderItem (Tabla Pivot)

```
┌────────────────────────────────────┐
│           ORDER_ITEM               │
├────────────────────────────────────┤
│ id: UUID (PK)                      │
│ orderId: UUID (FK -> Order)        │
│ courseId: UUID (FK -> Course)      │
│ priceAtPurchase: decimal           │
│ createdAt: timestamp               │
└────────────────────────────────────┘
```

### Diagrama de Relaciones

```
┌──────────┐       ┌──────────┐       ┌──────────────┐       ┌──────────┐
│   USER   │──1:N──│  ORDER   │──1:N──│  ORDER_ITEM  │──N:1──│  COURSE  │
└──────────┘       └──────────┘       └──────────────────────└──────────┘
     │                                                              │
     │                         1:N (teacher)                        │
     └──────────────────────────────────────────────────────────────┘
```

---

## 📂 Estructura de Carpetas

```
src/
├── common/
│   ├── decorators/
│   │   └── roles.decorator.ts
│   ├── guards/
│   │   ├── jwt-auth.guard.ts
│   │   └── roles.guard.ts
│   ├── interceptors/
│   │   └── transform.interceptor.ts
│   ├── filters/
│   │   └── http-exception.filter.ts
│   └── enums/
│       └── role.enum.ts
│
├── config/
│   ├── database.config.ts
│   ├── jwt.config.ts
│   └── google-oauth.config.ts
│
├── database/
│   ├── migrations/
│   └── seeds/
│
├── modules/
│   ├── auth/
│   │   ├── dto/
│   │   │   ├── login.dto.ts
│   │   │   └── register.dto.ts
│   │   ├── strategies/
│   │   │   ├── jwt.strategy.ts
│   │   │   └── google.strategy.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   │
│   ├── users/
│   │   ├── dto/
│   │   │   ├── create-user.dto.ts
│   │   │   └── update-user.dto.ts
│   │   ├── entities/
│   │   │   └── user.entity.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── users.module.ts
│   │
│   ├── courses/
│   │   ├── dto/
│   │   │   ├── create-course.dto.ts
│   │   │   └── update-course.dto.ts
│   │   ├── entities/
│   │   │   └── course.entity.ts
│   │   ├── courses.controller.ts
│   │   ├── courses.service.ts
│   │   └── courses.module.ts
│   │
│   ├── orders/
│   │   ├── dto/
│   │   │   ├── create-order.dto.ts
│   │   │   └── add-to-cart.dto.ts
│   │   ├── entities/
│   │   │   ├── order.entity.ts
│   │   │   └── order-item.entity.ts
│   │   ├── orders.controller.ts
│   │   ├── orders.service.ts
│   │   └── orders.module.ts
│   │
│   ├── public/
│   │   ├── public.controller.ts
│   │   ├── public.service.ts
│   │   └── public.module.ts
│   │
│   ├── teacher-dashboard/
│   │   ├── dto/
│   │   │   └── student-report.dto.ts
│   │   ├── teacher-dashboard.controller.ts
│   │   ├── teacher-dashboard.service.ts
│   │   └── teacher-dashboard.module.ts
│   │
│   └── admin/
│       ├── dto/
│       │   └── create-teacher.dto.ts
│       ├── admin.controller.ts
│       ├── admin.service.ts
│       └── admin.module.ts
│
├── app.module.ts
└── main.ts
```

---

## 🛣️ Endpoints API

### PublicModule (Sin Autenticación)

| Método | Endpoint                    | Descripción                  |
| ------ | --------------------------- | ---------------------------- |
| GET    | `/api/public/home`          | Datos para landing page      |
| GET    | `/api/public/courses`       | Listado de cursos publicados |
| GET    | `/api/public/courses/:slug` | Detalle de un curso          |
| POST   | `/api/public/contact`       | Enviar mensaje de contacto   |

### AuthModule

| Método | Endpoint                    | Descripción                            |
| ------ | --------------------------- | -------------------------------------- |
| POST   | `/api/auth/register`        | Registro de nuevo usuario (CLIENT)     |
| POST   | `/api/auth/login`           | Login con email/password               |
| GET    | `/api/auth/google`          | Iniciar login con Google               |
| GET    | `/api/auth/google/callback` | Callback de Google OAuth               |
| POST   | `/api/auth/refresh`         | Refrescar token JWT                    |
| GET    | `/api/auth/profile`         | Obtener perfil del usuario autenticado |

### CoursesModule

| Método | Endpoint           | Descripción      | Roles          |
| ------ | ------------------ | ---------------- | -------------- |
| GET    | `/api/courses`     | Listar cursos    | Público        |
| GET    | `/api/courses/:id` | Obtener curso    | Público        |
| POST   | `/api/courses`     | Crear curso      | ADMIN, TEACHER |
| PATCH  | `/api/courses/:id` | Actualizar curso | ADMIN, TEACHER |
| DELETE | `/api/courses/:id` | Eliminar curso   | ADMIN          |

### OrdersModule

| Método | Endpoint                   | Descripción             | Roles         |
| ------ | -------------------------- | ----------------------- | ------------- |
| GET    | `/api/orders/cart`         | Ver carrito actual      | CLIENT        |
| POST   | `/api/orders/cart/add`     | Añadir curso al carrito | CLIENT        |
| DELETE | `/api/orders/cart/:itemId` | Quitar del carrito      | CLIENT        |
| POST   | `/api/orders/checkout`     | Procesar compra         | CLIENT        |
| GET    | `/api/orders/my-orders`    | Historial de compras    | CLIENT        |
| GET    | `/api/orders/:id`          | Detalle de orden        | CLIENT, ADMIN |

### TeacherModule

| Método | Endpoint                            | Descripción           | Roles   |
| ------ | ----------------------------------- | --------------------- | ------- |
| GET    | `/api/teacher/dashboard`            | Resumen general       | TEACHER |
| GET    | `/api/teacher/students`             | Lista de estudiantes  | TEACHER |
| GET    | `/api/teacher/courses/:id/students` | Estudiantes por curso | TEACHER |
| GET    | `/api/teacher/sales-report`         | Reporte de ventas     | TEACHER |

### AdminModule

| Método | Endpoint               | Descripción           | Roles |
| ------ | ---------------------- | --------------------- | ----- |
| GET    | `/api/admin/users`     | Listar usuarios       | ADMIN |
| POST   | `/api/admin/teachers`  | Crear profesor        | ADMIN |
| PATCH  | `/api/admin/users/:id` | Actualizar usuario    | ADMIN |
| DELETE | `/api/admin/users/:id` | Eliminar usuario      | ADMIN |
| GET    | `/api/admin/orders`    | Todas las órdenes     | ADMIN |
| GET    | `/api/admin/stats`     | Estadísticas globales | ADMIN |

---

## 📦 Dependencias del Proyecto

### Dependencias Principales

```json
{
  "@nestjs/common": "^10.x",
  "@nestjs/core": "^10.x",
  "@nestjs/platform-express": "^10.x",
  "@nestjs/typeorm": "^10.x",
  "@nestjs/passport": "^10.x",
  "@nestjs/jwt": "^10.x",
  "@nestjs/config": "^3.x",
  "typeorm": "^0.3.x",
  "pg": "^8.x",
  "passport": "^0.7.x",
  "passport-jwt": "^4.x",
  "passport-google-oauth20": "^2.x",
  "bcrypt": "^5.x",
  "class-validator": "^0.14.x",
  "class-transformer": "^0.5.x",
  "uuid": "^9.x"
}
```

### Dependencias de Desarrollo

```json
{
  "@types/node": "^20.x",
  "@types/passport-jwt": "^4.x",
  "@types/passport-google-oauth20": "^2.x",
  "@types/bcrypt": "^5.x",
  "typescript": "^5.x",
  "@nestjs/cli": "^10.x",
  "@nestjs/testing": "^10.x",
  "jest": "^29.x"
}
```

---

## 📋 Plan de Acción - Fases de Implementación

### 🔵 FASE 1: Configuración Base (Día 1)

| #   | Tarea                                  | Prioridad | Estado       |
| --- | -------------------------------------- | --------- | ------------ |
| 1.1 | Crear proyecto NestJS con CLI          | Alta      | ⬜ Pendiente |
| 1.2 | Configurar TypeORM + PostgreSQL        | Alta      | ⬜ Pendiente |
| 1.3 | Configurar variables de entorno (.env) | Alta      | ⬜ Pendiente |
| 1.4 | Crear estructura de carpetas           | Alta      | ⬜ Pendiente |
| 1.5 | Configurar ESLint + Prettier           | Media     | ⬜ Pendiente |

### 🟢 FASE 2: Entidades y Base de Datos (Día 1-2)

| #   | Tarea                                 | Prioridad | Estado       |
| --- | ------------------------------------- | --------- | ------------ |
| 2.1 | Crear enum de Roles                   | Alta      | ⬜ Pendiente |
| 2.2 | Crear entidad User                    | Alta      | ⬜ Pendiente |
| 2.3 | Crear entidad Course                  | Alta      | ⬜ Pendiente |
| 2.4 | Crear entidad Order                   | Alta      | ⬜ Pendiente |
| 2.5 | Crear entidad OrderItem               | Alta      | ⬜ Pendiente |
| 2.6 | Configurar relaciones entre entidades | Alta      | ⬜ Pendiente |
| 2.7 | Generar migraciones iniciales         | Alta      | ⬜ Pendiente |

### 🟡 FASE 3: Autenticación (Día 2-3)

| #   | Tarea                                       | Prioridad | Estado       |
| --- | ------------------------------------------- | --------- | ------------ |
| 3.1 | Crear AuthModule                            | Alta      | ⬜ Pendiente |
| 3.2 | Implementar JWT Strategy                    | Alta      | ⬜ Pendiente |
| 3.3 | Implementar Google OAuth Strategy           | Alta      | ⬜ Pendiente |
| 3.4 | Crear DTOs de Login/Register                | Alta      | ⬜ Pendiente |
| 3.5 | Implementar JwtAuthGuard                    | Alta      | ⬜ Pendiente |
| 3.6 | Implementar RolesGuard                      | Alta      | ⬜ Pendiente |
| 3.7 | Crear decorador @Roles()                    | Alta      | ⬜ Pendiente |
| 3.8 | Endpoints de auth (register, login, google) | Alta      | ⬜ Pendiente |

### 🟠 FASE 4: Módulos Core (Día 3-4)

| #   | Tarea                              | Prioridad | Estado       |
| --- | ---------------------------------- | --------- | ------------ |
| 4.1 | Crear UsersModule completo         | Alta      | ⬜ Pendiente |
| 4.2 | Crear CoursesModule completo       | Alta      | ⬜ Pendiente |
| 4.3 | Implementar validación SEO en DTOs | Media     | ⬜ Pendiente |
| 4.4 | Crear OrdersModule                 | Alta      | ⬜ Pendiente |
| 4.5 | Implementar lógica de carrito      | Alta      | ⬜ Pendiente |
| 4.6 | Implementar checkout básico        | Alta      | ⬜ Pendiente |

### 🔴 FASE 5: Módulos Especializados (Día 4-5)

| #   | Tarea                               | Prioridad | Estado       |
| --- | ----------------------------------- | --------- | ------------ |
| 5.1 | Crear PublicModule (Home, Contacto) | Alta      | ⬜ Pendiente |
| 5.2 | Crear TeacherDashboardModule        | Alta      | ⬜ Pendiente |
| 5.3 | Implementar reporte de estudiantes  | Alta      | ⬜ Pendiente |
| 5.4 | Crear AdminModule                   | Alta      | ⬜ Pendiente |
| 5.5 | Implementar creación de TEACHERs    | Alta      | ⬜ Pendiente |

### 🟣 FASE 6: Optimización y Testing (Día 5-6)

| #   | Tarea                              | Prioridad | Estado       |
| --- | ---------------------------------- | --------- | ------------ |
| 6.1 | Añadir validaciones globales       | Media     | ⬜ Pendiente |
| 6.2 | Implementar filtros de excepciones | Media     | ⬜ Pendiente |
| 6.3 | Configurar Swagger/OpenAPI         | Media     | ⬜ Pendiente |
| 6.4 | Escribir tests unitarios básicos   | Media     | ⬜ Pendiente |
| 6.5 | Crear seeds de datos de prueba     | Baja      | ⬜ Pendiente |

---

## ⚙️ Configuración de Entorno (.env)

```env
# Application
NODE_ENV=development
PORT=3000
API_PREFIX=api

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=cursos_online

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# Frontend URL (para CORS)
FRONTEND_URL=http://localhost:4200
```

---

## ✅ Criterios de Aceptación

### Funcionales

- [ ] Un usuario puede registrarse como CLIENT vía formulario o Google
- [ ] Solo ADMIN puede crear usuarios TEACHER
- [ ] Los cursos tienen todos los campos SEO requeridos
- [ ] Un CLIENT puede agregar cursos al carrito y hacer checkout
- [ ] Un TEACHER puede ver quién compró sus cursos
- [ ] Las rutas están protegidas según el rol del usuario

### No Funcionales

- [ ] Passwords hasheados con bcrypt
- [ ] Tokens JWT con expiración configurable
- [ ] Validación de DTOs con class-validator
- [ ] Código estructurado según patrones de NestJS
- [ ] Variables sensibles en .env (no hardcodeadas)

---

## 🚀 Comandos de Inicio

```bash
# Crear el proyecto
npx @nestjs/cli new cursos-online-backend

# Instalar dependencias
npm install @nestjs/typeorm typeorm pg
npm install @nestjs/passport @nestjs/jwt passport passport-jwt passport-google-oauth20
npm install @nestjs/config
npm install class-validator class-transformer
npm install bcrypt uuid

# Tipos de desarrollo
npm install -D @types/passport-jwt @types/passport-google-oauth20 @types/bcrypt

# Ejecutar en desarrollo
npm run start:dev

# Generar migración
npm run typeorm migration:generate -- -n InitialMigration

# Ejecutar migraciones
npm run typeorm migration:run
```

---

## 📝 Notas Adicionales

1. **Seguridad**: Implementar rate limiting en producción
2. **SEO**: Los campos `seoDescription` deben validarse a máx. 160 caracteres
3. **Escalabilidad**: Considerar Redis para sesiones/cache en el futuro
4. **Pagos**: La integración con pasarelas de pago (Stripe, MercadoPago) será una fase posterior
5. **Emails**: Agregar servicio de emails para confirmaciones (fase posterior)

---

## 🎯 Próximo Paso

**Una vez aprobada esta ficha técnica, procederemos a:**

1. Crear el proyecto NestJS
2. Implementar la estructura de carpetas
3. Crear las entidades y configurar TypeORM
4. Implementar el sistema de autenticación
5. Desarrollar cada módulo según el plan de acción

---

_Documento generado el 23 de Diciembre, 2025_
_Versión: 1.0_
