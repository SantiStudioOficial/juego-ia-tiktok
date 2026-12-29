# -*- coding: utf-8 -*-
"""
La voz del personaje.

Kokoro genera la voz en tu propia PC, solo con el procesador, sin internet y sin límites.
Si falla o tarda demasiado, entra sola la voz de Microsoft para que el live no se quede mudo.
No necesitas editar este archivo: la voz se elige en configuracion.txt.
"""
import asyncio
import hashlib
import io
import re
import sys
import time
import urllib.request
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

CARPETA_MODELO = Path(__file__).resolve().parent / "modelo_voz"
URL_MODELO = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
ARCHIVOS_MODELO = {
    "kokoro-v1.0.onnx": "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}
IDIOMA = "es-419"      # español latinoamericano; con "es" sale el acento de España
FRECUENCIA = 24000
ESPERA_MAXIMA = 12     # segundos; si Kokoro tarda más, esa frase la dice la voz de respaldo

# nombre en configuracion.txt: (mezcla de voces, velocidad base, tono en %, voz de respaldo)
VOCES = {
    "hombre joven": ({"em_alex": 0.7, "em_santa": 0.3}, 0.95, 0, "es-US-AlonsoNeural"),
    "hombre adulto": ({"em_alex": 0.5, "em_santa": 0.5}, 0.95, 0, "es-MX-JorgeNeural"),
    "hombre mayor": ({"em_santa": 1.0}, 0.95, 0, "es-MX-JorgeNeural"),
    "mujer joven": ({"ef_dora": 0.6, "if_sara": 0.4}, 0.92, 0, "es-MX-DaliaNeural"),
    "mujer joven 2": ({"ef_dora": 0.6, "bf_alice": 0.4}, 0.92, 0, "es-US-PalomaNeural"),
    "mujer madura": ({"ef_dora": 1.0}, 0.92, -8, "es-MX-DaliaNeural"),
}

# Palabras en inglés comunes en un live, escritas como se pronuncian. Solo cambia la voz, no los subtítulos.
PRONUNCIACION = {
    "follow": "fólou", "follows": "fólous", "stream": "estrím", "streams": "estríms",
    "streamer": "estrímer", "streaming": "estríming", "like": "láik", "likes": "láiks",
    "share": "sher", "gift": "guift", "gamer": "guéimer", "ok": "okéy", "tiktoker": "tiktóker",
    "youtube": "yutub", "youtuber": "yutúber", "facebook": "féisbuk", "wow": "uau",
}


class ErrorDeVoz(Exception):
    pass


def es_microsoft(voz):
    return voz.strip().lower().endswith("neural")


def interpretar(voz):
    """'hombre mayor' o 'em_alex:70 + em_santa:30' -> (mezcla, velocidad base, tono, respaldo). None si no se entiende."""
    limpia = re.sub(r"[\s_]+", " ", voz.strip().lower())
    if limpia in VOCES:
        return VOCES[limpia]
    mezcla = {}
    for parte in voz.lower().split("+"):
        m = re.fullmatch(r"\s*([a-z]{2}_[a-z]+)\s*(?::\s*(\d+(?:\.\d+)?)\s*%?)?\s*", parte)
        if not m:
            return None
        mezcla[m[1]] = mezcla.get(m[1], 0) + float(m[2] or 100)
    total = sum(mezcla.values())
    if not total:
        return None
    principal = max(mezcla, key=mezcla.get)
    respaldo = "es-MX-DaliaNeural" if principal[1] == "f" else "es-MX-JorgeNeural"
    return {v: p / total for v, p in mezcla.items()}, 0.95, 0, respaldo


def numero(texto):
    m = re.match(r"\s*([+-]?\d+)", str(texto))
    return int(m[1]) if m else 0


def pronunciar(texto):
    return re.sub(r"[A-Za-zÀ-ÿ]+", lambda m: PRONUNCIACION.get(m[0].lower(), m[0]), texto)


# ======================================================================
#  Descarga del modelo (una sola vez)
# ======================================================================
def huella(ruta):
    h = hashlib.sha256()
    with open(ruta, "rb") as f:
        for bloque in iter(lambda: f.read(1 << 20), b""):
            h.update(bloque)
    return h.hexdigest()


def modelo_descargado():
    return all((CARPETA_MODELO / n).is_file() for n in ARCHIVOS_MODELO)


def descargar_modelo():
    CARPETA_MODELO.mkdir(exist_ok=True)
    for nombre, esperada in ARCHIVOS_MODELO.items():
        destino = CARPETA_MODELO / nombre
        if destino.is_file():
            if huella(destino) == esperada:
                continue
            print(f"  {nombre} está incompleto o dañado. Se descarga otra vez.")
            destino.unlink()
        temporal = destino.with_name(nombre + ".descargando")
        print(f"  Descargando {nombre}. Es solo la primera vez.")
        with urllib.request.urlopen(URL_MODELO + nombre, timeout=60) as r, open(temporal, "wb") as f:
            total, hecho, ultimo = int(r.headers.get("Content-Length") or 0), 0, -1
            while bloque := r.read(1 << 18):
                f.write(bloque)
                hecho += len(bloque)
                pct = hecho * 100 // total if total else 0
                if pct != ultimo:
                    ultimo = pct
                    print(f"\r  {pct}%  ({hecho // 1048576} MB)   ", end="", flush=True)
        print()
        if huella(temporal) != esperada:
            temporal.unlink()
            raise ErrorDeVoz("la descarga llegó incompleta. Revisa tu internet y vuelve a abrir iniciar")
        temporal.replace(destino)


# ======================================================================
#  Kokoro
# ======================================================================
def ruta_corta(ruta):
    """El lector de texto de Kokoro no entiende rutas con acentos ni muy largas. Windows da una versión corta."""
    if sys.platform != "win32" or (ruta.isascii() and len(ruta) < 140):
        return ruta
    import ctypes
    corta = ctypes.create_unicode_buffer(1024)
    if ctypes.windll.kernel32.GetShortPathNameW(ruta, corta, 1024) and corta.value.isascii():
        return corta.value
    return ruta


class Kokoro:
    def __init__(self):
        self.modelo = None
        self.hilo = ThreadPoolExecutor(max_workers=1, thread_name_prefix="kokoro")
        self.ocupado = None

    def _cargar(self):
        import espeakng_loader
        datos = ruta_corta(espeakng_loader.get_data_path())
        espeakng_loader.get_data_path = lambda: datos
        from kokoro_onnx import Kokoro as Modelo
        self.modelo = Modelo(str(CARPETA_MODELO / "kokoro-v1.0.onnx"), str(CARPETA_MODELO / "voices-v1.0.bin"))

    def _generar(self, texto, mezcla, velocidad, tono):
        import numpy as np
        if self.modelo is None:
            self._cargar()
        disponibles = set(self.modelo.get_voices())
        faltan = [v for v in mezcla if v not in disponibles]
        if faltan:
            raise ErrorDeVoz(f"Kokoro no tiene la voz {', '.join(faltan)}")
        estilo = sum(self.modelo.get_voice_style(v) * p for v, p in mezcla.items())
        # Para cambiar el tono sin cambiar el ritmo: se habla más rápido o lento y luego se estira el audio
        factor = 1 + max(-25, min(25, tono)) / 100
        audio, _ = self.modelo.create(pronunciar(texto), voice=estilo, lang=IDIOMA,
                                      speed=max(0.5, min(2.0, velocidad / factor)))
        audio = np.asarray(audio, dtype=np.float32).ravel()
        if factor != 1:
            posiciones = np.arange(0, len(audio) - 1, factor)
            audio = np.interp(posiciones, np.arange(len(audio)), audio)
        muestras = (np.clip(audio, -1, 1) * 32767).astype("<i2")
        salida = io.BytesIO()
        with wave.open(salida, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(FRECUENCIA)
            w.writeframes(muestras.tobytes())
        return salida.getvalue(), len(muestras) / FRECUENCIA

    async def generar(self, texto, mezcla, velocidad, tono, espera=ESPERA_MAXIMA):
        # Una frase atorada sigue ocupando el procesador: mientras termina, se usa la voz de respaldo
        if self.ocupado and not self.ocupado.done():
            raise ErrorDeVoz("Kokoro sigue ocupado con la frase anterior")
        self.ocupado = asyncio.get_running_loop().run_in_executor(
            self.hilo, self._generar, texto, mezcla, velocidad, tono)
        self.ocupado.add_done_callback(lambda f: f.cancelled() or f.exception())
        try:
            return await asyncio.wait_for(asyncio.shield(self.ocupado), espera)
        except asyncio.TimeoutError:
            raise ErrorDeVoz(f"Kokoro tardó más de {espera} segundos")


KOKORO = Kokoro()


# ======================================================================
#  Microsoft (respaldo, o voz principal si la eliges)
# ======================================================================
async def generar_microsoft(texto, voz, velocidad, tono_hz):
    import edge_tts
    error = None
    for _ in range(3):
        try:
            audio = b""
            async for trozo in edge_tts.Communicate(texto, voz, rate=velocidad, pitch=tono_hz).stream():
                if trozo["type"] == "audio":
                    audio += trozo["data"]
            if audio:
                return audio, len(audio) / 6000
        except Exception as e:
            error = e
        await asyncio.sleep(0.7)
    raise ErrorDeVoz(f"la voz de Microsoft no respondió ({type(error).__name__}). Revisa tu internet")


# ======================================================================
#  Lo que usa script.py
# ======================================================================
async def generar(texto, voz, velocidad="+0%", tono="+0%", avisar=print, espera=ESPERA_MAXIMA):
    """Devuelve (audio, tipo, duración en segundos, motor usado). Lanza ErrorDeVoz si ninguna voz funcionó."""
    velocidad = f"{numero(velocidad):+d}%"
    if es_microsoft(voz):
        tono_hz = f"{numero(tono):+d}Hz" if "hz" in tono.lower() else "+0Hz"
        audio, dura = await generar_microsoft(texto, voz, velocidad, tono_hz)
        return audio, "audio/mpeg", dura, "Microsoft"
    receta = interpretar(voz)
    if not receta:
        raise ErrorDeVoz(f"no conozco la voz '{voz}'. Revisa VOZ en configuracion.txt")
    mezcla, base, tono_base, respaldo = receta
    tono_extra = 0 if "hz" in tono.lower() else numero(tono)
    try:
        audio, dura = await KOKORO.generar(texto, mezcla, base * (1 + numero(velocidad) / 100),
                                           tono_base + tono_extra, espera)
        return audio, "audio/wav", dura, "Kokoro"
    except Exception as e:
        detalle = str(e) if isinstance(e, ErrorDeVoz) else f"{type(e).__name__}: {str(e)[:120]}"
        avisar(f"Esta frase la dirá la voz de respaldo de Microsoft porque {detalle}.")
    audio, dura = await generar_microsoft(texto, respaldo, velocidad, "+0Hz")
    return audio, "audio/mpeg", dura, "Microsoft (respaldo)"


async def preparar(voz, avisar=print):
    """Al abrir el programa: descarga el modelo si falta, lo carga y mide qué tan rápida es la PC."""
    if es_microsoft(voz):
        return
    receta = interpretar(voz)
    if not receta:
        avisar(f"No conozco la voz '{voz}'. Uso 'mujer joven'. Opciones: {', '.join(VOCES)}.")
        return "mujer joven"
    try:
        if not modelo_descargado():
            print("Preparando la voz Kokoro (unos 340 MB)...")
        await asyncio.to_thread(descargar_modelo)
        print("Cargando la voz...")
        await KOKORO.generar("Hola.", receta[0], receta[1], receta[2], 90)
        inicio = time.perf_counter()
        _, dura = await KOKORO.generar("Muchas gracias por la rosa, qué gusto tenerte aquí esta noche.",
                                       receta[0], receta[1], receta[2], 90)
        tardo = time.perf_counter() - inicio
        print(f"Voz lista: tardó {tardo:.1f} s en generar {dura:.1f} s de audio.")
        if tardo > dura * 0.7:
            avisar("Tu procesador es lento para esta voz y el personaje tardará en contestar. "
                   "Puedes usar una voz de Microsoft: escribe VOZ = es-MX-JorgeNeural en configuracion.txt.")
    except Exception as e:
        avisar(f"Kokoro no está disponible ({type(e).__name__}: {str(e)[:160]}). "
               "Por ahora hablará con la voz de Microsoft.")
