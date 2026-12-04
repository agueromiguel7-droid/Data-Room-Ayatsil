"""
Módulo de autenticación segura y gestión de usuarios para Ayatsil Viewer.
Utiliza PBKDF2-HMAC-SHA256 con salt único por usuario (biblioteca estándar de Python)
y soporta persistencia local en users.json + sincronización opcional con GitHub API
para despliegue permanente en Streamlit Community Cloud.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

USERS_FILE = Path(__file__).resolve().parent / "users.json"
HASH_ALGORITHM = "pbkdf2_sha256"
HASH_ITERATIONS = 260_000
VALID_ROLES = ("admin", "user")
USERNAME_PATTERN = re.compile(r"^[A-Za-z0-9._@-]{3,40}$")


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")


def hash_password(password: str, iterations: int = HASH_ITERATIONS) -> str:
    """Genera un hash PBKDF2-HMAC-SHA256 con salt aleatorio de 16 bytes."""
    salt = secrets.token_bytes(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iterations)
    return f"{HASH_ALGORITHM}${iterations}${salt.hex()}${dk.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verifica una contraseña contra su hash almacenado en tiempo constante."""
    try:
        algorithm, iter_str, salt_hex, hash_hex = stored_hash.split("$", 3)
        if algorithm != HASH_ALGORITHM:
            return False
        iterations = int(iter_str)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(hash_hex)
        candidate = hashlib.pbkdf2_hmac(
            "sha256", password.encode("utf-8"), salt, iterations
        )
        return hmac.compare_digest(candidate, expected)
    except Exception:
        return False


def get_github_sync_config() -> Optional[Dict[str, str]]:
    """
    Lee la configuración opcional de sincronización con GitHub desde st.secrets
    o variables de entorno. Permite que los cambios del administrador persistan
    permanentemente en Streamlit Community Cloud.
    """
    token = None
    repo = None
    branch = "main"
    path = "users.json"

    try:
        import streamlit as st

        if "GITHUB_TOKEN" in st.secrets and "GITHUB_REPO" in st.secrets:
            token = str(st.secrets["GITHUB_TOKEN"]).strip()
            repo = str(st.secrets["GITHUB_REPO"]).strip()
            branch = str(st.secrets.get("GITHUB_BRANCH", "main")).strip() or "main"
            path = (
                str(st.secrets.get("GITHUB_USERS_PATH", "users.json")).strip()
                or "users.json"
            )
    except Exception:
        pass

    if not token or not repo:
        token = os.environ.get("GITHUB_TOKEN", "").strip()
        repo = os.environ.get("GITHUB_REPO", "").strip()
        branch = os.environ.get("GITHUB_BRANCH", "main").strip() or "main"
        path = os.environ.get("GITHUB_USERS_PATH", "users.json").strip() or "users.json"

    if token and repo:
        return {
            "token": token,
            "repo": repo,
            "branch": branch,
            "path": path,
        }
    return None


def _sync_users_to_github(
    json_content: str, commit_message: str
) -> Tuple[bool, str]:
    """Actualiza users.json en GitHub mediante la API REST de contenidos."""
    cfg = get_github_sync_config()
    if not cfg:
        return False, "Sincronización con GitHub no configurada (solo almacenamiento local)."

    api_url = (
        f"https://api.github.com/repos/{cfg['repo']}/contents/{cfg['path']}"
    )
    headers = {
        "Authorization": f"Bearer {cfg['token']}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "Ayatsil-Viewer-Streamlit",
    }

    sha = None
    try:
        req_get = urllib.request.Request(
            f"{api_url}?ref={cfg['branch']}", headers=headers, method="GET"
        )
        with urllib.request.urlopen(req_get, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            sha = data.get("sha")
    except urllib.error.HTTPError as e:
        if e.code != 404:
            return False, f"Error consultando GitHub ({e.code}): {e.reason}"
    except Exception as e:
        return False, f"No se pudo conectar con GitHub: {e}"

    payload: Dict[str, Any] = {
        "message": commit_message,
        "content": base64.b64encode(json_content.encode("utf-8")).decode("ascii"),
        "branch": cfg["branch"],
    }
    if sha:
        payload["sha"] = sha

    try:
        req_put = urllib.request.Request(
            api_url,
            data=json.dumps(payload).encode("utf-8"),
            headers={**headers, "Content-Type": "application/json"},
            method="PUT",
        )
        with urllib.request.urlopen(req_put, timeout=10) as resp:
            if resp.status in (200, 201):
                return True, "Cambios sincronizados automáticamente con GitHub."
            return False, f"Respuesta inesperada de GitHub ({resp.status})."
    except urllib.error.HTTPError as e:
        return False, f"Error guardando en GitHub ({e.code}): {e.reason}"
    except Exception as e:
        return False, f"Error de conexión con GitHub: {e}"


def load_users(users_file: Path = USERS_FILE) -> List[Dict[str, Any]]:
    """Carga la lista de usuarios desde users.json."""
    if not users_file.exists():
        return []
    with users_file.open("r", encoding="utf-8") as fh:
        raw = json.load(fh)
    users = raw.get("users", []) if isinstance(raw, dict) else raw
    return list(users)


def save_users(
    users: List[Dict[str, Any]],
    commit_message: str = "Actualizar catálogo de usuarios (Ayatsil Viewer)",
    users_file: Path = USERS_FILE,
) -> Tuple[bool, str]:
    """
    Guarda la lista de usuarios en users.json y, si está configurado,
    sincroniza el archivo automáticamente con GitHub.
    Retorna (github_synced, mensaje_estado).
    """
    payload = {
        "schema_version": 1,
        "updated_at": _utc_now_iso(),
        "users": users,
    }
    json_content = json.dumps(payload, indent=2, ensure_ascii=False) + "\n"

    tmp_file = users_file.with_suffix(".json.tmp")
    with tmp_file.open("w", encoding="utf-8") as fh:
        fh.write(json_content)
    tmp_file.replace(users_file)

    if get_github_sync_config():
        return _sync_users_to_github(json_content, commit_message)
    return False, "Cambios guardados en users.json local."


def _find_user_index(users: List[Dict[str, Any]], username: str) -> int:
    target = username.strip().lower()
    for idx, user in enumerate(users):
        if str(user.get("username", "")).strip().lower() == target:
            return idx
    return -1


def _count_active_admins(users: List[Dict[str, Any]]) -> int:
    return sum(
        1
        for u in users
        if u.get("role") == "admin" and u.get("active", True)
    )


def authenticate(
    username: str, password: str, users_file: Path = USERS_FILE
) -> Tuple[bool, Optional[Dict[str, Any]], str]:
    """Autentica a un usuario por nombre de usuario (sin distinguir mayúsculas) y contraseña."""
    if not username or not password:
        return False, None, "Debe ingresar usuario y contraseña."

    users = load_users(users_file)
    idx = _find_user_index(users, username)
    if idx == -1:
        return False, None, "Usuario o contraseña incorrectos."

    user = users[idx]
    if not user.get("active", True):
        return (
            False,
            None,
            "Esta cuenta se encuentra desactivada. Contacte al administrador.",
        )

    if not verify_password(password, str(user.get("password_hash", ""))):
        return False, None, "Usuario o contraseña incorrectos."

    safe_user = {k: v for k, v in user.items() if k != "password_hash"}
    return True, safe_user, "Acceso concedido."


def add_user(
    username: str,
    password: str,
    full_name: str = "",
    role: str = "user",
    active: bool = True,
    users_file: Path = USERS_FILE,
) -> Tuple[bool, str]:
    """Agrega un nuevo usuario con contraseña hasheada."""
    clean_username = username.strip()
    if not USERNAME_PATTERN.match(clean_username):
        return (
            False,
            "El nombre de usuario debe tener entre 3 y 40 caracteres (letras, números, '.', '_', '-', '@', sin espacios).",
        )
    if len(password) < 6:
        return False, "La contraseña debe tener al menos 6 caracteres."
    if role not in VALID_ROLES:
        return False, "Rol inválido."

    users = load_users(users_file)
    if _find_user_index(users, clean_username) != -1:
        return False, f"El usuario '{clean_username}' ya existe."

    now = _utc_now_iso()
    users.append(
        {
            "username": clean_username,
            "full_name": full_name.strip() or clean_username,
            "role": role,
            "active": bool(active),
            "password_hash": hash_password(password),
            "created_at": now,
            "updated_at": now,
        }
    )

    synced, sync_msg = save_users(
        users,
        commit_message=f"Admin: agregar usuario {clean_username}",
        users_file=users_file,
    )
    extra = f" ({sync_msg})" if synced else ""
    return True, f"Usuario '{clean_username}' creado exitosamente.{extra}"


def update_user(
    original_username: str,
    new_username: Optional[str] = None,
    new_password: Optional[str] = None,
    full_name: Optional[str] = None,
    role: Optional[str] = None,
    active: Optional[bool] = None,
    acting_username: Optional[str] = None,
    users_file: Path = USERS_FILE,
) -> Tuple[bool, str]:
    """Edita los datos y/o contraseña de un usuario existente."""
    users = load_users(users_file)
    idx = _find_user_index(users, original_username)
    if idx == -1:
        return False, f"No se encontró el usuario '{original_username}'."

    user = dict(users[idx])

    if new_username is not None:
        clean_new = new_username.strip()
        if not USERNAME_PATTERN.match(clean_new):
            return (
                False,
                "El nombre de usuario debe tener entre 3 y 40 caracteres (letras, números, '.', '_', '-', '@', sin espacios).",
            )
        existing_idx = _find_user_index(users, clean_new)
        if existing_idx != -1 and existing_idx != idx:
            return False, f"Ya existe otro usuario con el nombre '{clean_new}'."
        user["username"] = clean_new

    if full_name is not None:
        user["full_name"] = full_name.strip() or user["username"]

    if role is not None:
        if role not in VALID_ROLES:
            return False, "Rol inválido."
        user["role"] = role

    if active is not None:
        user["active"] = bool(active)

    if new_password is not None and new_password != "":
        if len(new_password) < 6:
            return False, "La nueva contraseña debe tener al menos 6 caracteres."
        user["password_hash"] = hash_password(new_password)

    # Validar que siempre permanezca al menos un administrador activo
    simulated = list(users)
    simulated[idx] = user
    if _count_active_admins(simulated) < 1:
        return (
            False,
            "Operación rechazada: debe existir al menos un administrador activo en el sistema.",
        )

    # Evitar que el admin conectado se desactive o pierda su propio rol por accidente
    if acting_username and original_username.strip().lower() == acting_username.strip().lower():
        if user.get("role") != "admin" or not user.get("active", True):
            return (
                False,
                "No puede desactivar ni retirar privilegios de administrador a su propia sesión activa.",
            )

    user["updated_at"] = _utc_now_iso()
    users[idx] = user

    synced, sync_msg = save_users(
        users,
        commit_message=f"Admin: editar usuario {user['username']}",
        users_file=users_file,
    )
    extra = f" ({sync_msg})" if synced else ""
    return True, f"Usuario '{user['username']}' actualizado exitosamente.{extra}"


def delete_user(
    username: str,
    acting_username: Optional[str] = None,
    users_file: Path = USERS_FILE,
) -> Tuple[bool, str]:
    """Elimina un usuario del sistema con protecciones de seguridad."""
    users = load_users(users_file)
    idx = _find_user_index(users, username)
    if idx == -1:
        return False, f"No se encontró el usuario '{username}'."

    target_user = users[idx]
    if (
        acting_username
        and target_user["username"].strip().lower()
        == acting_username.strip().lower()
    ):
        return False, "No puede eliminar su propio usuario mientras está conectado."

    remaining = [u for i, u in enumerate(users) if i != idx]
    if _count_active_admins(remaining) < 1:
        return (
            False,
            "Operación rechazada: debe permanecer al menos un administrador activo.",
        )

    synced, sync_msg = save_users(
        remaining,
        commit_message=f"Admin: eliminar usuario {target_user['username']}",
        users_file=users_file,
    )
    extra = f" ({sync_msg})" if synced else ""
    return True, f"Usuario '{target_user['username']}' eliminado exitosamente.{extra}"
