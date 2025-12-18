# ICF La Hermosa - Sistema de Inventario

Sistema completo de gestión de inventario para la iglesia ICF La Hermosa, con backend serverless en AWS y frontend responsive en Next.js.

## 🚀 Características Principales

- ✅ **Autenticación JWT** con roles (Admin, Editor, Viewer)
- ✅ **Gestión de Inventario** por áreas de la iglesia
- ✅ **Responsive Design** - Compatible con móviles, tablets y desktop
- ✅ **Exportación** a PDF y Excel
- ✅ **Backend Serverless** con AWS Lambda y DynamoDB
- ✅ **Clean Code** con principios SOLID y patrones de diseño
- ✅ **TypeScript** para seguridad de tipos
- ✅ **Arquitectura escalable** y de bajo costo

## 📱 Compatibilidad Móvil

El sistema está optimizado para uso en:
- 📱 **Smartphones** (iOS y Android)
- 📱 **Tablets** (iPad, Android tablets)
- 💻 **Desktop** (Windows, macOS, Linux)

### Características Móviles
- Interfaz táctil optimizada (botones de 44px mínimo)
- Diseño responsive con Tailwind CSS
- Prevención de zoom no deseado en iOS
- Soporte para gestos táctiles
- Optimización de rendimiento para redes móviles

## 🏗️ Arquitectura

```
Frontend (Next.js 15)
    ↓
API Gateway (REST)
    ↓
AWS Lambda Functions
    ↓
Amazon DynamoDB
```

## 📦 Tecnologías

### Frontend
- **Next.js 15** - Framework React con App Router
- **React 19** - Biblioteca UI
- **TypeScript** - Tipado estático
- **Tailwind CSS v4** - Estilos utility-first
- **jsPDF** - Generación de PDFs
- **xlsx** - Exportación a Excel

### Backend
- **AWS Lambda** - Funciones serverless
- **Amazon DynamoDB** - Base de datos NoSQL
- **API Gateway** - API REST
- **JWT** - Autenticación
- **bcryptjs** - Hash de contraseñas

## 🚀 Inicio Rápido

### Prerrequisitos

```bash
# Instalar Bun (package manager)
curl -fsSL https://bun.sh/install | bash

# Verificar instalación
bun --version
```

### Instalación Frontend

```bash
# Instalar dependencias
bun install

# Configurar variables de entorno
cp .env.example .env.local

# Editar .env.local con tu API endpoint
NEXT_PUBLIC_API_URL=https://your-api-endpoint.execute-api.us-east-1.amazonaws.com/prod
```

### Desarrollo Local

```bash
# Iniciar servidor de desarrollo
bun run dev

# Abrir en el navegador
# http://localhost:3000
```

### Build para Producción

```bash
# Construir aplicación
bun run build

# Iniciar servidor de producción
bun run start
```

## 🔧 Despliegue Backend

Ver documentación completa en [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)

### Resumen Rápido

```bash
# 1. Instalar dependencias Lambda
cd lambda
bun install

# 2. Construir y desplegar con SAM
cd ../infrastructure
sam build
sam deploy --guided

# 3. Anotar el API endpoint del output
```

## 📚 Documentación

- **[CONTEXT.md](CONTEXT.md)** - Visión general del proyecto
- **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** - Guía de despliegue completa
- **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** - Arquitectura del sistema
- **[docs/TEST_CASES.md](docs/TEST_CASES.md)** - Casos de prueba

## 🗂️ Estructura del Proyecto

```
/
├── src/                      # Código fuente frontend
│   ├── app/                  # Páginas Next.js (App Router)
│   │   ├── login/           # Página de login
│   │   ├── dashboard/       # Dashboard principal
│   │   └── inventory/       # Gestión de inventario
│   ├── components/          # Componentes React reutilizables
│   ├── contexts/            # Context API (Auth, etc.)
│   ├── lib/                 # Utilidades y configuración
│   └── types/               # Definiciones TypeScript
│
├── lambda/                   # Funciones AWS Lambda
│   ├── auth/                # Autenticación
│   ├── inventory/           # CRUD inventario
│   ├── areas/               # Gestión de áreas
│   └── shared/              # Código compartido
│       ├── db/              # Repositorios DynamoDB
│       ├── models/          # Modelos de datos
│       └── middleware/      # Middleware (JWT, etc.)
│
├── infrastructure/           # Infraestructura como código
│   └── template.yaml        # AWS SAM template
│
└── docs/                     # Documentación
    ├── DEPLOYMENT.md
    ├── ARCHITECTURE.md
    └── TEST_CASES.md
```

## 👥 Roles de Usuario

### Admin
- ✅ Acceso completo
- ✅ Gestión de usuarios
- ✅ Crear/editar/eliminar áreas
- ✅ Gestión completa de inventario

### Editor
- ✅ Crear/editar/eliminar inventario
- ✅ Ver áreas
- ❌ No puede gestionar usuarios ni áreas

### Viewer
- ✅ Ver inventario
- ✅ Ver áreas
- ❌ No puede editar nada

## 🏢 Áreas Predefinidas

El sistema incluye las siguientes áreas por defecto:

1. Ministerio de Alabanza
2. Templo Principal
3. Sala 1, 2, 3 de Guardería
4. Oficina 1, 2
5. Baño 1, 2
6. Depósito 1
7. Habitación de Invitados 1
8. Habitación de Cuidante
9. Cocina
10. Patio
11. Snack 1

Los administradores pueden crear áreas personalizadas adicionales.

## 📊 Exportación de Reportes

### PDF
- Formato profesional
- Logo de la iglesia
- Resumen por área
- Totales y estadísticas

### Excel
- Formato tabular
- Múltiples hojas
- Fórmulas automáticas
- Filtros y ordenamiento

## 🔒 Seguridad

- ✅ Autenticación JWT
- ✅ Contraseñas hasheadas con bcrypt
- ✅ HTTPS obligatorio
- ✅ CORS configurado
- ✅ Rate limiting en API Gateway
- ✅ Validación de entrada
- ✅ Roles y permisos

## 🧪 Testing

```bash
# Ejecutar tests (cuando estén implementados)
bun test

# Linting
bun run lint
```

Ver casos de prueba detallados en [`docs/TEST_CASES.md`](docs/TEST_CASES.md)

## 💰 Costos Estimados

### AWS (Mensual)
- DynamoDB: $0-5 (on-demand)
- Lambda: $0-10 (1M requests gratis)
- API Gateway: $0-5
- **Total**: ~$5-30/mes

### Frontend (Vercel)
- Plan gratuito disponible
- Plan Pro: $20/mes (opcional)

## 🤝 Contribución

Este es un proyecto privado para ICF La Hermosa. Para contribuir:

1. Crear una rama feature
2. Hacer commits descriptivos
3. Crear Pull Request
4. Esperar revisión

## 📝 Licencia

© 2025 ICF La Hermosa. Todos los derechos reservados.

## 📞 Soporte

Para soporte técnico, contactar al equipo de desarrollo.

## 🔄 Actualizaciones

### Versión 1.0.0 (2025-12-18)
- ✅ Sistema completo de inventario
- ✅ Autenticación JWT
- ✅ Backend serverless AWS
- ✅ Frontend responsive Next.js
- ✅ Exportación PDF/Excel
- ✅ Documentación completa

## 🎯 Roadmap Futuro

- [ ] Aplicación móvil nativa (React Native)
- [ ] Escaneo de códigos QR/Barcode
- [ ] Notificaciones push
- [ ] Historial de cambios (audit trail)
- [ ] Reportes avanzados con gráficos
- [ ] Integración con sistema contable
- [ ] Soporte multi-idioma
- [ ] Modo offline

---

**Desarrollado con ❤️ para ICF La Hermosa**
