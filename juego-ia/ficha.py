# -*- coding: utf-8 -*-
"""Lee mi-personaje.txt, el texto que escribió la IA. Los dibujos los revisa y los anima personaje.js en el visor;
aquí solo se toma lo que necesita la voz y la conversación."""
import re
import time
import unicodedata
from pathlib import Path

CARPETA = Path(__file__).resolve().parent
RUTA = CARPETA / "mi-personaje.txt"
RESERVA = CARPETA / "personajes" / "don-michi.txt"
VOCES = ("hombre joven", "hombre adulto", "hombre mayor", "mujer joven", "mujer joven 2", "mujer madura")
SECCIONES = ("DATOS", "PERSONALIDAD", "FRASES", "OJOS", "BOCA", "BRAZOS", "MANO", "ATRAS", "CUERPO", "CABEZA", "FRENTE",
             "SUELTO", "FONDO", "SORPRESA", "FIN")
CUIDADOS = ("Tu público puede incluir menores: nada de groserías, albures ni temas delicados. No preguntes edad, dirección, "
            "escuela, teléfono ni datos personales. Nunca pidas regalos ni monedas. Si alguien está triste, deja el chiste y "
            "dile algo amable.")


def llano(texto):
    t = unicodedata.normalize("NFD", str(texto))
    return "".join(c for c in t if unicodedata.category(c) != "Mn").upper()


def partir(texto):
    r, actual = {}, None
    for linea in texto.replace("\r", "").split("\n"):
        m = re.match(r"^[\s#*=\-_`>\[]*([A-Z]+)(?:[ _]?\d+)?[\s#*=\-_`:\]]*$", llano(linea))
        if m and m[1] in SECCIONES:
            actual = m[1]
            r.setdefault(actual, [])
        elif actual and not re.match(r"^\s*(```|~~~)", linea):
            r[actual].append(linea)
    return {k: "\n".join(v).strip() for k, v in r.items()}


def interpretar(texto):
    """Devuelve los datos del personaje, o None si el texto no trae las secciones principales."""
    s = partir(texto)
    if any(k not in s for k in ("DATOS", "CUERPO", "CABEZA")) or "<svg" not in s["CABEZA"].lower():
        return None
    datos = {}
    for linea in s["DATOS"].split("\n"):
        if m := re.match(r"^[\s*\-]*([^=:]+?)\s*\**\s*[=:]\s*(.+)$", linea):
            datos.setdefault(llano(m[1]).strip().replace(" ", "_"), m[2].strip(" *\"'"))
    nombre = datos.get("NOMBRE", "El personaje")[:24]
    voz = datos.get("VOZ", "").lower().strip()
    rompe = re.sub(r"[<>{}\[\]]", "", datos.get("SE_ROMPE", "")).strip(" .")[:28].strip() or "la sorpresa"
    frases = [re.sub(r"^[\s*\-\d.)]+", "", f).strip(" \"“”") for f in s.get("FRASES", "").split("\n")]
    return {"nombre": nombre, "voz": voz if voz in VOCES else "hombre adulto", "rompe": rompe[0].lower() + rompe[1:],
            "personalidad": (s.get("PERSONALIDAD") or f"Eres {nombre}, simpático, ocurrente y cariñoso.") + "\n\n" + CUIDADOS,
            "frases": [f for f in frases if 8 < len(f) < 160], "texto": texto}


def reponer():
    if not RESERVA.exists():
        RESERVA.parent.mkdir(exist_ok=True)
        RESERVA.write_bytes((CARPETA / "originales" / "don-michi.txt").read_bytes())


reponer()


def leer():
    """(personaje, aviso). Si mi-personaje.txt falta o está incompleto, se usa el de reserva para que el live no se caiga."""
    aviso = None
    if RUTA.exists():
        p = interpretar(RUTA.read_text(encoding="utf-8-sig", errors="replace"))
        if p:
            return p, None
        aviso = "mi-personaje.txt está incompleto. Mientras lo corriges, uso a Don Michi."
    return interpretar(RESERVA.read_text(encoding="utf-8")), aviso


def guardados():
    """Los personajes que ya creó el usuario, del más nuevo al más viejo."""
    r = []
    for f in sorted(RESERVA.parent.glob("*.txt"), key=lambda f: -f.stat().st_mtime):
        texto = f.read_text(encoding="utf-8-sig", errors="replace")
        if p := interpretar(texto):
            r.append({"archivo": f.name, "nombre": p["nombre"], "texto": texto, "fijo": f == RESERVA})
    return r[:60]


def eliminar(archivo):
    """Borra un personaje guardado. Don Michi no se borra: es el que entra si otro falla."""
    ruta = RESERVA.parent / Path(str(archivo)).name
    if ruta.suffix != ".txt" or ruta == RESERVA or not ruta.is_file():
        return None
    texto = ruta.read_text(encoding="utf-8-sig", errors="replace")
    ruta.unlink()
    return texto


def guardar(texto):
    """Guarda el personaje nuevo y deja una copia en la carpeta personajes, para poder volver a él."""
    p = interpretar(texto)
    if not p:
        return None
    limpio = re.sub(r"[^a-z0-9]+", "-", llano(p["nombre"]).lower()).strip("-") or "personaje"
    if not any(f.read_text(encoding="utf-8", errors="replace").strip() == texto.strip() for f in RESERVA.parent.glob("*.txt")):
        copia = RESERVA.parent / f"{limpio}.txt"
        if copia.exists():
            copia = RESERVA.parent / f"{limpio}_{time.strftime('%Y-%m-%d_%H-%M-%S')}.txt"
        copia.write_text(texto, encoding="utf-8")
    RUTA.write_text(texto, encoding="utf-8")
    return p
