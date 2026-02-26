# 🚀 Fluxus: Sistema de Gestión de Muestras

## 🎯 Contexto y Objetivo

Fluxus es un sistema computarizado diseñado para el control integral de muestras, garantizando la trazabilidad, seguridad e integridad de los datos bajo condiciones rigurosas de operación.

**Características Principales:**

- **Cumplimiento Regulatorio:** Estrictamente alineado con NOM-059, NMX-EC-17025, GAMP 5 y CFR 21 Parte 11 de la FDA.
- **Automatización:** Control de todo el ciclo de vida, desde la cotización hasta la emisión del informe de resultados
- **Seguridad Avanzada:** Implementación obligatoria de Firmas Electrónicas, control de accesos y _Audit Trail_ (auditoría de rastreo) inalterable.
- **Gestión de Inventarios:** Control de almacenes, lotes, caducidades y selección de insumos mediante estrategias FIFO/FEFO

---

## 🐍 PARTE 1: Servidor Django (Backend)

### 📋 Requisitos Previos

Asegúrate de tener instalados los siguientes programas en tu sistema antes de comenzar:

- 💻 **Python:** (Se recomienda la versión 3.8 o superior). Verifica tu versión con `python --version` o `python3 --version`.
- 📦 **pip:** El gestor de paquetes de Python.

### 🛠️ Instrucciones de Instalación

**1. 📂 Navegar al directorio del backend**
Abre tu terminal y ubícate en la carpeta raíz del servidor (donde se encuentra `manage.py`):

```bash
cd ruta/a/tu/backend
```

**2. 🏗️ Crear un entorno virtual**
Crea el entorno virtual para aislar las dependencias:

```bash
python -m venv venv
```

> 💡 **Nota:** En macOS/Linux podrías necesitar usar `python3`.

**3. 🔌 Activar el entorno virtual**

- **En Windows:**
  ```bash
  venv\Scripts\activate
  ```
- **En macOS y Linux:**
  ```bash
  source venv/bin/activate
  ```

**4. ⬇️ Instalar las dependencias**
Con el entorno virtual activado, instala las librerías necesarias:

```bash
pip install -r requirements.txt
```

**5. ⚙️ Configurar variables de entorno (Opcional)**
Crea un archivo `.env` en la raíz del proyecto basándote en un `.env.example` (si existe), para configurar credenciales de la base de datos y tu `SECRET_KEY`.

**6. 🗄️ Aplicar migraciones**
Prepara tu base de datos creando las tablas necesarias:

```bash
python manage.py makemigrations
python manage.py migrate
```

**7. 👑 Crear superusuario (Opcional)**
Para acceder al panel de administración de Django:

```bash
python manage.py createsuperuser
```

### 🏃‍♂️ Ejecutar el Servidor de Desarrollo

```bash
python manage.py runserver
```

🌐 El servidor estará corriendo en: `http://127.0.0.1:8000/`

---

## ⚛️ PARTE 2: Cliente React (Frontend)

### 📋 Requisitos Previos

Asegúrate de tener instaladas las siguientes herramientas:

- 🟢 **Node.js:** (Se recomienda la versión LTS más reciente). Verifica tu versión ejecutando `node -v` en tu terminal.
- 📦 **npm:** El gestor de paquetes de Node. Verifica tu versión con `npm -v`.

### 🛠️ Instrucciones de Instalación

**1. 📂 Navegar al directorio del cliente**
Abre una **nueva pestaña o ventana** en tu terminal (deja el servidor Django corriendo) y ubícate en la raíz de tu aplicación React (donde está el `package.json`):

```bash
cd ruta/a/tu/frontend
```

**2. ⬇️ Instalar las dependencias**
Descarga e instala todos los paquetes necesarios usando su atajo rápido `npm i` (que hace lo mismo que `npm install`):

```bash
npm i
```

### 🏃‍♂️ Ejecutar el Servidor de Desarrollo

Una vez instalados los paquetes, levanta el entorno local:

```bash
npm run dev
```

> 💡 **Nota:** Si usaste Create React App en lugar de Vite, el comando es `npm start`.

🌐 El cliente estará disponible típicamente en `http://localhost:5173/` o `http://localhost:3000/`.
