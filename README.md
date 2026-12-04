# Ayatsil Viewer — Despliegue Seguro en Streamlit Cloud

Visualizador técnico interactivo del Campo Ayatsil (Activo Ku-Maloob-Zaap, RMNE) con control de acceso basado en roles y gestión de usuarios integrada.

## Características de Seguridad
- **Formulario de acceso corporativo** con el logotipo de Sierra Madre Resources (`mi_logo.png`).
- **Contraseñas cifradas con PBKDF2-HMAC-SHA256** (260,000 iteraciones y *salt* aleatorio único por usuario) almacenadas en `users.json`. Nunca se guardan contraseñas en texto plano.
- **Protección contra fuerza bruta** por sesión (bloqueo temporal tras 5 intentos fallidos).
- **Panel de Administración (exclusivo para `admin`)** para incorporar, editar (nombre, rol, estado y contraseña) y eliminar usuarios directamente desde la aplicación.

## Ejecución Local
```bash
pip install -r requirements.txt
streamlit run app.py
```

## Despliegue en GitHub + Streamlit Community Cloud
1. Cree un repositorio **privado** en GitHub (recomendado para datos técnicos de cuarto de datos).
2. Suba únicamente los archivos y carpetas necesarios del visualizador (`app.py`, `auth_manager.py`, `users.json`, `requirements.txt`, `.gitignore`, `.streamlit/`, `index.html`, `Pronostico_Ayatsil_2027_2062.html`, `mi_logo.png`, `css/`, `js/`).
3. En [share.streamlit.io](https://share.streamlit.io/), conecte su repositorio y seleccione `app.py` como archivo principal (*Main file path*).

### Persistencia Permanente de Cambios de Usuarios en la Nube (Opcional pero Recomendado)
En Streamlit Community Cloud, el sistema de archivos local se reinicia cuando la aplicación entra en suspensión o se redespliega. Para que las altas, ediciones o bajas realizadas por `admin` desde la interfaz web se guarden permanentemente en GitHub:
1. Genere un **Fine-grained Personal Access Token** en GitHub con permiso `Contents: Read and write` únicamente sobre el repositorio del visualizador.
2. En Streamlit Cloud vaya a **Manage app → Settings → Secrets** y agregue:
```toml
GITHUB_TOKEN = "github_pat_..."
GITHUB_REPO = "tu-usuario-o-org/nombre-del-repo"
GITHUB_BRANCH = "main"
GITHUB_USERS_PATH = "users.json"
```
Sin estos secretos, la aplicación funciona igualmente (los cambios aplican de inmediato en la sesión activa) y el administrador dispone de un botón para descargar el `users.json` actualizado en cualquier momento.
