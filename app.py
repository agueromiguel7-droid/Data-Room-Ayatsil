"""
Ayatsil Viewer — Aplicación Streamlit con Control de Acceso Seguro y Gestión de Usuarios.
Sierra Madre Resources | Activo Ku-Maloob-Zaap (RMNE)
"""

from __future__ import annotations

import base64
import json
import re
import time
from pathlib import Path
from typing import Dict, List

import streamlit as st
import streamlit.components.v1 as components

import auth_manager

BASE_DIR = Path(__file__).resolve().parent
LOGO_PATH = BASE_DIR / "mi_logo.png"
INDEX_PATH = BASE_DIR / "index.html"
FORECAST_PATH = BASE_DIR / "Pronostico_Ayatsil_2027_2062.html"

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_SECONDS = 30


# ---------------------------------------------------------------------------
# Configuración de página
# ---------------------------------------------------------------------------
st.set_page_config(
    page_title="Ayatsil Viewer | Sierra Madre Resources",
    page_icon=str(LOGO_PATH) if LOGO_PATH.exists() else "🛢️",
    layout="wide",
    initial_sidebar_state="collapsed",
)


# ---------------------------------------------------------------------------
# Carga y ensamblado eficiente de activos del visualizador
# ---------------------------------------------------------------------------
@st.cache_data(show_spinner=False)
def load_logo_base64(logo_path_str: str, mtime: float) -> str:
    data = Path(logo_path_str).read_bytes()
    return base64.b64encode(data).decode("ascii")


def _get_logo_data_uri() -> str:
    if not LOGO_PATH.exists():
        return ""
    b64 = load_logo_base64(str(LOGO_PATH), LOGO_PATH.stat().st_mtime)
    return f"data:image/png;base64,{b64}"


def _compute_assets_signature() -> str:
    """Genera una firma de fechas de modificación para invalidar caché si se edita algún archivo."""
    tracked: List[Path] = [INDEX_PATH, FORECAST_PATH, LOGO_PATH, BASE_DIR / "css" / "styles.css"]
    js_dir = BASE_DIR / "js"
    if js_dir.exists():
        tracked.extend(sorted(js_dir.glob("*.js")))
    parts = [
        f"{p.name}:{p.stat().st_mtime_ns}"
        for p in tracked
        if p.exists()
    ]
    return "|".join(parts)


@st.cache_data(show_spinner=False)
def build_forecast_html(signature: str) -> str:
    """Ensambla el módulo de Pronóstico 2027-2062 con el logo embebido y navegación segura."""
    _ = signature
    if not FORECAST_PATH.exists():
        return "<html><body><h3>No se encontró Pronostico_Ayatsil_2027_2062.html</h3></body></html>"

    html = FORECAST_PATH.read_text(encoding="utf-8")
    logo_uri = _get_logo_data_uri()
    if logo_uri:
        html = html.replace('src="mi_logo.png"', f'src="{logo_uri}"')

    # Reemplazar enlace local 'Ayatsil_Viewer_Master.html' por comportamiento seguro en iframe/pestaña
    back_link_pattern = re.compile(
        r'<a\s+href="Ayatsil_Viewer_Master\.html"\s+class="btn-header">.*?</a>',
        re.DOTALL,
    )
    safe_back_btn = (
        '<button type="button" id="stForecastCloseBtn" class="btn-header" '
        'style="display:none; cursor:pointer;" onclick="window.close()">'
        '<i class="ri-close-line"></i> Cerrar Pestaña</button>'
        "<script>if(window.self===window.top){"
        "var b=document.getElementById('stForecastCloseBtn'); if(b) b.style.display='inline-flex';"
        "}</script>"
    )
    html = back_link_pattern.sub(safe_back_btn, html)
    return html


@st.cache_data(show_spinner=False)
def build_main_viewer_html(signature: str) -> str:
    """Ensambla index.html inyectando CSS, JS, logo base64 y acceso seguro al Pronóstico 2027-2062."""
    if not INDEX_PATH.exists():
        return "<html><body><h3>No se encontró index.html</h3></body></html>"

    html = INDEX_PATH.read_text(encoding="utf-8")

    # 1. Inyectar CSS local
    css_path = BASE_DIR / "css" / "styles.css"
    if css_path.exists():
        css_content = css_path.read_text(encoding="utf-8")
        html = html.replace(
            '<link rel="stylesheet" href="css/styles.css">',
            f"<style>\n{css_content}\n</style>",
        )

    # 2. Inyectar logo base64
    logo_uri = _get_logo_data_uri()
    if logo_uri:
        html = html.replace('src="mi_logo.png"', f'src="{logo_uri}"')

    # 3. Inyectar cada archivo JS local referenciado en index.html
    script_pattern = re.compile(r'<script\s+src="(js/[^"]+)"></script>')

    def _inline_script(match: re.Match[str]) -> str:
        rel_path = match.group(1)
        js_file = BASE_DIR / rel_path
        if not js_file.exists():
            return match.group(0)
        js_text = js_file.read_text(encoding="utf-8").replace("</script>", r"<\/script>")
        return f"<script>\n{js_text}\n</script>"

    html = script_pattern.sub(_inline_script, html)

    # 4. Habilitar botón "Abrir Pronóstico 2027-2062" mediante Blob URL (compatible con navegadores modernos)
    forecast_html = build_forecast_html(signature)
    forecast_b64 = base64.b64encode(forecast_html.encode("utf-8")).decode("ascii")
    blob_launcher_script = f"""
<script>
window.openAyatsilForecastBlob = function(evt) {{
  if (evt) evt.preventDefault();
  try {{
    const b64 = "{forecast_b64}";
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], {{ type: "text/html;charset=utf-8" }});
    const url = URL.createObjectURL(blob);
    const win = window.open(url, "_blank");
    if (!win) {{
      alert("Su navegador bloqueó la ventana emergente. Puede usar la pestaña 'Pronóstico 2027–2062' en la barra superior.");
    }}
  }} catch (err) {{
    console.error("Error abriendo Pronóstico:", err);
  }}
  return false;
}};
</script>
"""
    html = html.replace(
        'href="Pronostico_Ayatsil_2027_2062.html" target="_blank"',
        'href="#pronostico-2027-2062" onclick="return window.openAyatsilForecastBlob(event)"',
    )
    html = html.replace("</body>", f"{blob_launcher_script}\n</body>")
    return html


# ---------------------------------------------------------------------------
# Estado de sesión
# ---------------------------------------------------------------------------
def _init_session_state() -> None:
    defaults = {
        "authenticated": False,
        "user": None,
        "active_view": "viewer",
        "failed_attempts": 0,
        "lockout_until": 0.0,
    }
    for key, val in defaults.items():
        if key not in st.session_state:
            st.session_state[key] = val


def _logout() -> None:
    st.session_state.authenticated = False
    st.session_state.user = None
    st.session_state.active_view = "viewer"
    st.rerun()


# ---------------------------------------------------------------------------
# Pantalla de Inicio de Sesión
# ---------------------------------------------------------------------------
def render_login_screen() -> None:
    logo_uri = _get_logo_data_uri()

    st.markdown(
        """
        <style>
        /* Ocultar chrome de Streamlit en pantalla de acceso */
        [data-testid="stSidebar"], [data-testid="collapsedControl"],
        header[data-testid="stHeader"], footer {
            display: none !important;
        }
        .stApp {
            background: radial-gradient(circle at 20% 20%, #0f2a43 0%, #001529 55%, #000c18 100%) !important;
            min-height: 100vh;
        }
        .block-container {
            padding-top: 2.5rem !important;
            padding-bottom: 2rem !important;
            max-width: 1100px !important;
        }
        /* Tarjeta de login */
        div[data-testid="stForm"] {
            background: #ffffff !important;
            border: 1px solid rgba(0, 184, 217, 0.25) !important;
            border-top: none !important;
            border-radius: 0 0 14px 14px !important;
            padding: 1.75rem 2rem 2rem 2rem !important;
            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45) !important;
        }
        div[data-testid="stForm"] label p {
            color: #0f2a43 !important;
            font-weight: 600 !important;
            font-size: 0.9rem !important;
        }
        div[data-testid="stForm"] input {
            background-color: #f4f7fb !important;
            color: #101c2d !important;
            border: 1px solid #cbd5e1 !important;
            border-radius: 8px !important;
        }
        div[data-testid="stForm"] input:focus {
            border-color: #00687b !important;
            box-shadow: 0 0 0 2px rgba(0, 104, 123, 0.18) !important;
        }
        div[data-testid="stFormSubmitButton"] > button {
            background: linear-gradient(135deg, #001529 0%, #00687b 100%) !important;
            color: #ffffff !important;
            border: none !important;
            border-radius: 8px !important;
            font-weight: 700 !important;
            letter-spacing: 0.4px !important;
            padding: 0.65rem 1.2rem !important;
            transition: all 0.2s ease !important;
            margin-top: 0.5rem !important;
        }
        div[data-testid="stFormSubmitButton"] > button:hover {
            background: linear-gradient(135deg, #0f2a43 0%, #008299 100%) !important;
            box-shadow: 0 6px 18px rgba(0, 184, 217, 0.35) !important;
        }
        .login-banner {
            background: linear-gradient(180deg, #0d2438 0%, #0a1d2e 100%);
            border: 1px solid rgba(0, 184, 217, 0.28);
            border-bottom: 3px solid #00b8d9;
            border-radius: 14px 14px 0 0;
            padding: 2rem 1.5rem 1.5rem 1.5rem;
            text-align: center;
            box-shadow: 0 -4px 25px rgba(0, 0, 0, 0.25);
        }
        .login-banner img {
            max-width: 175px;
            width: 100%;
            height: auto;
            margin-bottom: 0.9rem;
            border-radius: 6px;
        }
        .login-banner h1 {
            color: #ffffff;
            font-size: 1.55rem;
            font-weight: 800;
            letter-spacing: 1.5px;
            margin: 0;
            font-family: 'Segoe UI', system-ui, sans-serif;
        }
        .login-banner p {
            color: #94b3ce;
            font-size: 0.88rem;
            margin: 0.35rem 0 0.75rem 0;
        }
        .login-pill {
            display: inline-block;
            background: rgba(0, 184, 217, 0.14);
            color: #38bdf8;
            border: 1px solid rgba(56, 189, 248, 0.35);
            border-radius: 999px;
            padding: 0.2rem 0.85rem;
            font-size: 0.72rem;
            font-weight: 700;
            letter-spacing: 0.8px;
            text-transform: uppercase;
        }
        .login-footer {
            text-align: center;
            color: #7992b0;
            font-size: 0.78rem;
            margin-top: 1.25rem;
        }
        </style>
        """,
        unsafe_allow_html=True,
    )

    _, center_col, _ = st.columns([1, 1.25, 1])
    with center_col:
        logo_html = (
            f'<img src="{logo_uri}" alt="Sierra Madre Resources Logo">'
            if logo_uri
            else ""
        )
        st.markdown(
            f"""
            <div class="login-banner">
                {logo_html}
                <h1>AYATSIL VIEWER</h1>
                <p>Plan de Explotación &amp; Evaluación Técnica Integrada</p>
                <span class="login-pill">Activo Ku-Maloob-Zaap &bull; Acceso Restringido</span>
            </div>
            """,
            unsafe_allow_html=True,
        )

        now = time.time()
        remaining_lock = int(st.session_state.lockout_until - now)

        with st.form("login_form", clear_on_submit=False):
            st.markdown(
                "<div style='color:#0f2a43; font-size:0.95rem; font-weight:700; margin-bottom:0.6rem;'>"
                "🔐 Ingrese sus credenciales de acceso</div>",
                unsafe_allow_html=True,
            )
            username = st.text_input(
                "Usuario",
                placeholder="Ingrese su nombre de usuario",
                autocomplete="username",
            )
            password = st.text_input(
                "Contraseña",
                type="password",
                placeholder="Ingrese su contraseña",
                autocomplete="current-password",
            )
            submitted = st.form_submit_button(
                "Iniciar Sesión", width="stretch"
            )

        if submitted:
            if remaining_lock > 0:
                st.error(
                    f"Demasiados intentos fallidos. Intente nuevamente en {remaining_lock} segundos."
                )
            else:
                ok, user_data, msg = auth_manager.authenticate(username, password)
                if ok and user_data:
                    st.session_state.authenticated = True
                    st.session_state.user = user_data
                    st.session_state.active_view = "viewer"
                    st.session_state.failed_attempts = 0
                    st.session_state.lockout_until = 0.0
                    st.rerun()
                else:
                    st.session_state.failed_attempts += 1
                    if st.session_state.failed_attempts >= MAX_FAILED_ATTEMPTS:
                        st.session_state.lockout_until = time.time() + LOCKOUT_SECONDS
                        st.session_state.failed_attempts = 0
                        st.error(
                            f"Acceso temporalmente bloqueado por {LOCKOUT_SECONDS} segundos tras múltiples intentos fallidos."
                        )
                    else:
                        st.error(msg)

        st.markdown(
            """
            <div class="login-footer">
                Sierra Madre Resources &bull; Plataforma de Cuarto de Datos Ayatsil<br>
                Si requiere acceso o restablecimiento de clave, contacte al administrador.
            </div>
            """,
            unsafe_allow_html=True,
        )


# ---------------------------------------------------------------------------
# Panel de Administración de Usuarios (solo rol == "admin")
# ---------------------------------------------------------------------------
def render_admin_panel() -> None:
    current_user = st.session_state.user or {}
    if current_user.get("role") != "admin":
        st.error("Acceso denegado. Esta sección es exclusiva para el administrador.")
        return

    st.markdown(
        """
        <div style="background:linear-gradient(135deg,#001529 0%,#0f2a43 100%);
                    color:#ffffff; padding:1.1rem 1.5rem; border-radius:10px;
                    border-left:4px solid #00b8d9; margin-bottom:1rem;">
            <h2 style="margin:0; font-size:1.35rem; color:#ffffff;">
                👥 Panel de Administración de Usuarios
            </h2>
            <p style="margin:0.25rem 0 0 0; color:#94b3ce; font-size:0.88rem;">
                Incorpore nuevos usuarios, edite credenciales o roles y elimine cuentas directamente desde la aplicación.
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    users = auth_manager.load_users()
    total_users = len(users)
    active_users = sum(1 for u in users if u.get("active", True))
    admin_users = sum(1 for u in users if u.get("role") == "admin")
    gh_cfg = auth_manager.get_github_sync_config()

    k1, k2, k3, k4 = st.columns(4)
    k1.metric("Total de Usuarios", total_users)
    k2.metric("Cuentas Activas", active_users)
    k3.metric("Administradores", admin_users)
    k4.metric(
        "Persistencia GitHub",
        "Activa (Auto-Sync)" if gh_cfg else "Local / Manual",
    )

    # Tabla de usuarios registrados (sin exponer hashes ni claves)
    st.subheader("📋 Usuarios Registrados")
    table_rows: List[Dict[str, str]] = []
    for u in users:
        table_rows.append(
            {
                "Usuario": u.get("username", ""),
                "Nombre / Etiqueta": u.get("full_name", ""),
                "Rol": "Administrador" if u.get("role") == "admin" else "Usuario",
                "Estado": "Activo" if u.get("active", True) else "Inactivo",
                "Última Actualización": u.get("updated_at", ""),
            }
        )
    st.dataframe(table_rows, width="stretch", hide_index=True)

    # Pestañas CRUD
    tab_add, tab_edit, tab_delete, tab_backup = st.tabs(
        [
            "➕ Incorporar Usuario",
            "✏️ Editar Usuario",
            "🗑️ Eliminar Usuario",
            "☁️ Respaldo y Persistencia",
        ]
    )

    # --- TAB 1: INCORPORAR USUARIO ---
    with tab_add:
        with st.form("admin_add_user_form", clear_on_submit=True):
            c1, c2 = st.columns(2)
            with c1:
                new_username = st.text_input(
                    "Nombre de usuario *",
                    placeholder="Ej. Jerez_SMR",
                    help="De 3 a 40 caracteres, sin espacios (letras, números, '.', '_', '-', '@').",
                )
                new_password = st.text_input(
                    "Contraseña *",
                    type="password",
                    placeholder="Mínimo 6 caracteres",
                )
                new_role_label = st.selectbox(
                    "Rol de acceso *",
                    options=["Usuario", "Administrador"],
                    index=0,
                )
            with c2:
                new_full_name = st.text_input(
                    "Nombre completo / Etiqueta",
                    placeholder="Ej. Juan Pérez (Cliente)",
                )
                confirm_password = st.text_input(
                    "Confirmar contraseña *",
                    type="password",
                    placeholder="Repita la contraseña",
                )
                new_active = st.checkbox("Cuenta activa", value=True)

            add_submitted = st.form_submit_button(
                "Crear Usuario", type="primary", width="content"
            )

        if add_submitted:
            if new_password != confirm_password:
                st.error("Las contraseñas no coinciden.")
            else:
                role_val = "admin" if new_role_label == "Administrador" else "user"
                ok, msg = auth_manager.add_user(
                    username=new_username,
                    password=new_password,
                    full_name=new_full_name,
                    role=role_val,
                    active=new_active,
                )
                if ok:
                    st.success(msg)
                    time.sleep(0.6)
                    st.rerun()
                else:
                    st.error(msg)

    # --- TAB 2: EDITAR USUARIO ---
    with tab_edit:
        if not users:
            st.info("No hay usuarios disponibles para editar.")
        else:
            usernames_list = [u["username"] for u in users]
            selected_edit_user = st.selectbox(
                "Seleccione el usuario que desea editar",
                options=usernames_list,
                key="edit_user_selector",
            )
            user_obj = next(u for u in users if u["username"] == selected_edit_user)

            with st.form(f"admin_edit_user_form_{selected_edit_user}"):
                c1, c2 = st.columns(2)
                with c1:
                    edited_username = st.text_input(
                        "Nombre de usuario",
                        value=user_obj.get("username", ""),
                    )
                    edited_password = st.text_input(
                        "Nueva contraseña (opcional)",
                        type="password",
                        placeholder="Dejar vacío para conservar la clave actual",
                    )
                    current_role_idx = 1 if user_obj.get("role") == "admin" else 0
                    edited_role_label = st.selectbox(
                        "Rol de acceso",
                        options=["Usuario", "Administrador"],
                        index=current_role_idx,
                    )
                with c2:
                    edited_full_name = st.text_input(
                        "Nombre completo / Etiqueta",
                        value=user_obj.get("full_name", ""),
                    )
                    edited_confirm_pw = st.text_input(
                        "Confirmar nueva contraseña",
                        type="password",
                        placeholder="Repetir solo si cambia la clave",
                    )
                    edited_active = st.checkbox(
                        "Cuenta activa",
                        value=bool(user_obj.get("active", True)),
                    )

                save_edit = st.form_submit_button(
                    "Guardar Cambios", type="primary", width="content"
                )

            if save_edit:
                if edited_password != edited_confirm_pw:
                    st.error("La nueva contraseña y su confirmación no coinciden.")
                else:
                    role_val = (
                        "admin" if edited_role_label == "Administrador" else "user"
                    )
                    ok, msg = auth_manager.update_user(
                        original_username=selected_edit_user,
                        new_username=edited_username,
                        new_password=edited_password if edited_password else None,
                        full_name=edited_full_name,
                        role=role_val,
                        active=edited_active,
                        acting_username=current_user.get("username"),
                    )
                    if ok:
                        # Si el administrador editó su propio perfil, sincronizar sesión
                        if (
                            selected_edit_user.lower()
                            == str(current_user.get("username", "")).lower()
                        ):
                            st.session_state.user["username"] = edited_username.strip()
                            st.session_state.user["full_name"] = (
                                edited_full_name.strip() or edited_username.strip()
                            )
                        st.success(msg)
                        time.sleep(0.6)
                        st.rerun()
                    else:
                        st.error(msg)

    # --- TAB 3: ELIMINAR USUARIO ---
    with tab_delete:
        deletable = [
            u["username"]
            for u in users
            if u["username"].lower() != str(current_user.get("username", "")).lower()
        ]
        if not deletable:
            st.info("No existen otros usuarios disponibles para eliminar.")
        else:
            selected_del = st.selectbox(
                "Seleccione el usuario a eliminar",
                options=deletable,
                key="delete_user_selector",
            )
            del_obj = next(u for u in users if u["username"] == selected_del)
            st.warning(
                f"Está a punto de eliminar la cuenta **{del_obj['username']}** "
                f"({del_obj.get('full_name', '')} — Rol: "
                f"{'Administrador' if del_obj.get('role') == 'admin' else 'Usuario'})."
            )
            confirm_del = st.checkbox(
                f"Confirmo que deseo eliminar permanentemente al usuario '{selected_del}'",
                key=f"confirm_delete_{selected_del}",
            )
            if st.button(
                "🗑️ Eliminar Usuario Permanentemente",
                type="primary",
                disabled=not confirm_del,
            ):
                ok, msg = auth_manager.delete_user(
                    username=selected_del,
                    acting_username=current_user.get("username"),
                )
                if ok:
                    st.success(msg)
                    time.sleep(0.6)
                    st.rerun()
                else:
                    st.error(msg)

    # --- TAB 4: RESPALDO Y PERSISTENCIA ---
    with tab_backup:
        if gh_cfg:
            st.success(
                f"Sincronización automática con GitHub activa en el repositorio "
                f"**{gh_cfg['repo']}** (rama `{gh_cfg['branch']}`, archivo `{gh_cfg['path']}`). "
                "Cada alta, edición o eliminación se guarda permanentemente."
            )
        else:
            st.info(
                "**Nota sobre Streamlit Community Cloud:** Los cambios realizados aquí se aplican "
                "de inmediato en el archivo `users.json` de la instancia activa. Para que los cambios "
                "realizados desde la web sobrevivan reinicios del servidor en Streamlit Cloud, configure "
                "`GITHUB_TOKEN` y `GITHUB_REPO` en **App Settings → Secrets**, o descargue el archivo "
                "`users.json` actualizado y súbalo a su repositorio en GitHub."
            )

        users_json_bytes = (
            auth_manager.USERS_FILE.read_bytes()
            if auth_manager.USERS_FILE.exists()
            else json.dumps({"schema_version": 1, "users": users}, indent=2).encode("utf-8")
        )
        st.download_button(
            label="📥 Descargar users.json actualizado",
            data=users_json_bytes,
            file_name="users.json",
            mime="application/json",
        )


# ---------------------------------------------------------------------------
# Barra Superior y Vistas Autenticadas
# ---------------------------------------------------------------------------
def render_authenticated_app() -> None:
    user = st.session_state.user or {}
    is_admin = user.get("role") == "admin"

    st.markdown(
        """
        <style>
        header[data-testid="stHeader"] {
            height: 0rem !important;
            min-height: 0rem !important;
            visibility: hidden !important;
        }
        [data-testid="stSidebar"], [data-testid="collapsedControl"], footer {
            display: none !important;
        }
        .block-container {
            padding: 0.45rem 0.9rem 0.4rem 0.9rem !important;
            max-width: 100% !important;
        }
        .stApp {
            background-color: #f4f7fb !important;
        }
        iframe[title="st.iframe"] {
            width: 100% !important;
            height: calc(100vh - 76px) !important;
            min-height: 760px !important;
            border: 1px solid #d7e3fb !important;
            border-radius: 8px !important;
            background: #ffffff !important;
        }
        .smr-user-pill {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: #001529;
            color: #ffffff;
            padding: 0.36rem 0.85rem;
            border-radius: 8px;
            font-size: 0.82rem;
            font-weight: 600;
            border: 1px solid #00687b;
            white-space: nowrap;
        }
        .smr-role-tag {
            background: #00b8d9;
            color: #001529;
            padding: 0.08rem 0.45rem;
            border-radius: 4px;
            font-size: 0.7rem;
            font-weight: 800;
            text-transform: uppercase;
        }
        </style>
        """,
        unsafe_allow_html=True,
    )

    # Barra compacta de navegación y sesión
    if is_admin:
        c_nav1, c_nav2, c_nav3, c_spacer, c_user, c_logout = st.columns(
            [1.6, 1.5, 1.6, 1.6, 1.9, 1.0], vertical_alignment="center"
        )
    else:
        c_nav1, c_nav2, c_spacer, c_user, c_logout = st.columns(
            [1.7, 1.6, 3.0, 1.9, 1.0], vertical_alignment="center"
        )
        c_nav3 = None

    with c_nav1:
        if st.button(
            "📊 Visor Principal Ayatsil",
            key="nav_btn_viewer",
            width="stretch",
            type="primary" if st.session_state.active_view == "viewer" else "secondary",
        ):
            st.session_state.active_view = "viewer"
            st.rerun()

    with c_nav2:
        if st.button(
            "📈 Pronóstico 2027–2062",
            key="nav_btn_forecast",
            width="stretch",
            type="primary" if st.session_state.active_view == "forecast" else "secondary",
        ):
            st.session_state.active_view = "forecast"
            st.rerun()

    if is_admin and c_nav3 is not None:
        with c_nav3:
            if st.button(
                "👥 Gestión de Usuarios",
                key="nav_btn_admin",
                width="stretch",
                type="primary" if st.session_state.active_view == "admin" else "secondary",
            ):
                st.session_state.active_view = "admin"
                st.rerun()

    with c_user:
        role_badge = (
            '<span class="smr-role-tag">ADMIN</span>'
            if is_admin
            else '<span class="smr-role-tag" style="background:#36b37e;">USER</span>'
        )
        st.markdown(
            f'<div style="text-align:right;">'
            f'<span class="smr-user-pill">👤 {user.get("username", "")} {role_badge}</span>'
            f"</div>",
            unsafe_allow_html=True,
        )

    with c_logout:
        if st.button("🚪 Salir", key="nav_btn_logout", width="stretch"):
            _logout()

    # Renderizado de vista seleccionada
    sig = _compute_assets_signature()
    if st.session_state.active_view == "admin" and is_admin:
        render_admin_panel()
    elif st.session_state.active_view == "forecast":
        forecast_html = build_forecast_html(sig)
        components.html(forecast_html, height=860, scrolling=True)
    else:
        viewer_html = build_main_viewer_html(sig)
        components.html(viewer_html, height=860, scrolling=True)


# ---------------------------------------------------------------------------
# Punto de entrada principal
# ---------------------------------------------------------------------------
def main() -> None:
    _init_session_state()
    if not st.session_state.authenticated:
        render_login_screen()
    else:
        render_authenticated_app()


if __name__ == "__main__":
    main()
