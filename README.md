# 🎮 My Game Log - Tu Biblioteca de Juegos Personal

![My Game Log Banner](src/assets/img/banner.png)

[![Angular](https://img.shields.io/badge/Angular-15.2-DD0031?style=for-the-badge&logo=angular)](https://angular.io/)
[![Ionic](https://img.shields.io/badge/Ionic-6.7-3880FF?style=for-the-badge&logo=ionic)](https://ionicframework.com/)
[![Firebase](https://img.shields.io/badge/Firebase-9.2-FFCA28?style=for-the-badge&logo=firebase)](https://firebase.google.com/)
[![RAWG API](https://img.shields.io/badge/API-RAWG-black?style=for-the-badge)](https://rawg.io/apidocs)

**My Game Log** es una aplicación moderna y elegante diseñada para que los entusiastas de los videojuegos lleven un registro detallado de su colección personal. Con una interfaz inspirada en el **Glassmorphism**, ofrece una experiencia visual premium y fluida tanto en escritorio como en dispositivos móviles.

---

## ✨ Características Principales

- **🔍 Explorador de Juegos:** Accede a la base de datos masiva de RAWG para buscar miles de títulos, desde clásicos retro hasta los últimos lanzamientos AAA.
- **📚 Biblioteca Personal:** Guarda tus juegos favoritos en tu cuenta. Organiza tu colección por categorías (Completados, Actualmente Jugando, Lista de Deseos).
- **📄 Detalles Inmersivos:** Consulta imágenes, descripciones detalladas, géneros, plataformas y fechas de lanzamiento de cada título.
- **🔒 Autenticación Segura:** Tus datos están protegidos gracias a la integración con Firebase Authentication.
- **🌌 UI/UX de Próxima Generación:** Diseño con modo oscuro integrado, efectos de desenfoque (glassmorphism) y animaciones fluidas utilizando Ionic Framework.
- **🛠️ Proxy Seguro:** Implementación de Firebase Functions para gestionar peticiones API de forma segura y evitar conflictos de CORS.

---

## 🚀 Tecnologías Utilizadas

- **Frontend:** [Angular 15](https://angular.io/) + [Ionic 6](https://ionicframework.com/)
- **Backend as a Service:** [Firebase](https://firebase.google.com/) (Firestore, Auth, Functions)
- **Base de Datos:** [Cloud Firestore](https://firebase.google.com/docs/firestore) NoSQL.
- **Estilos:** SCSS con variables personalizadas y efectos de transparencia.
- **Icons:** [Ionicons](https://ionic.io/ionicons)

---

## 🛠️ Instalación y Configuración

### Requisitos Previos

- [Node.js](https://nodejs.org/) (versión 16 o superior recomendada)
- [Angular CLI](https://angular.io/cli) installed globally (`npm install -g @angular/cli`)

### Pasos a seguir

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/tu-usuario/my-game-log-front.git
   cd my-game-log-front
   ```

2. **Instalar dependencias:**

   ```bash
   npm install
   ```

3. **Configuración de variables de entorno:**
   Crea los archivos `environment.ts` y `environment.prod.ts` en `src/environments/` con tus credenciales de Firebase y RAWG:

   ```typescript
   export const environment = {
     production: false,
     firebase: {
       apiKey: "TU_API_KEY",
       authDomain: "TU_DOMAIN",
       projectId: "TU_PROJECT_ID",
       // ...resto de config
     },
     rawgKey: "TU_RAWG_API_KEY",
   };
   ```

4. **Ejecutar en local:**
   ```bash
   ng serve
   ```
   Abre [http://localhost:4200/](http://localhost:4200/) en tu navegador.

---

## 📱 Capturas de Pantalla

|                      Pantalla de Inicio                      |                      Detalle de Juego                      |                          Biblioteca                          |
| :----------------------------------------------------------: | :--------------------------------------------------------: | :----------------------------------------------------------: |
| ![Splash](https://via.placeholder.com/300x600?text=Explorer) | ![Detail](https://via.placeholder.com/300x600?text=Detail) | ![Library](https://via.placeholder.com/300x600?text=Library) |

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

---

Hecho con ❤️ para gamers.
