# -*- coding: utf-8 -*-
"""
Juego para TikTok LIVE dibujado con código, sin videos. La gente escribe, se forma con su foto como cabeza y el
personaje le contesta. El personaje viene de mi-personaje.txt y la mecánica de juegos.py.
La conexión, la voz, la IA y los filtros vienen de motor.py.
"""
import asyncio
import base64
import collections
import json
import math
import random
import re
import time
import unicodedata
import webbrowser

import aiohttp
from aiohttp import web

import ficha
import juegos
import motor as M
import proteccion
import teclado

JUEGO = M.CONF.get("JUEGO", "").strip().lower()
JUEGO = juegos.preguntar() if JUEGO in ("", "preguntar") else juegos.elegir(JUEGO)
if not JUEGO:
    M.salir_con_error("No conozco ese JUEGO. En configuracion.txt escribe: preguntar, peticion, juez o adivino.")
if M.MODO not in ("live", "prueba"):
    M.MODO = juegos.preguntar_modo()
J, FIESTA = juegos.JUEGOS[JUEGO], juegos.FIESTA
NADA = J["nada"]                  # lo que se muestra cuando alguien no pidió nada
REGALO_GRANDE = M.numero_conf("REGALO_GRANDE_DESDE", 100, 1)
MAXIMO_EN_FILA = M.numero_conf("MAXIMO_EN_FILA", 25, 3, 200)
ESPERA_REPETIR = M.numero_conf("ESPERA_PARA_REPETIR", 60, 0, 3600)
GUSTA_DULCES = M.numero_conf("ME_GUSTA_PARA_CONFETI", 500, 0)
META_GUSTA = M.numero_conf("ME_GUSTA_PARA_ROMPER", 2000, 0)
MINUTOS_PINATA = M.numero_conf("MINUTOS_ENTRE_FIESTAS", 10, 1, 120)
MENSAJES = [t.strip()[:120] for t in M.CONF.get("MENSAJES_CINTA", "").split("|") if t.strip()] or [
    "Toca la pantalla muchas veces para romper {objeto}", "{invita}", "Faltan {faltan} me gusta para romper {objeto}"]
MENSAJES_ROSA = [t.strip()[:120] for t in M.CONF.get("MENSAJES_ROSA", "").split("|") if t.strip()]
CARBON = M.es_si(M.CONF.get("RESPONDER_GROSERIAS", "si"))
AVISO_IA = M.CONF.get("AVISO_IA", "Personaje y voz hechos con IA")[:40]
DESCANSO_CARBON = M.numero_conf("SEGUNDOS_ENTRE_GROSERIAS", 60, 0, 3600)
SOLO = M.numero_conf("SEGUNDOS_HABLAR_SOLO", 60, 0, 3600)
M.CON_FOTO.add("puesto")          # para que el motor baje las fotos de perfil

YO = {}                           # el personaje que está puesto


def cambiar_juego(nuevo):
    """Cambia de juego sin cerrar el programa. La fila empieza de cero."""
    global JUEGO, J, NADA, entregados, cerrando
    if nuevo not in juegos.JUEGOS or nuevo == JUEGO:
        return False
    JUEGO, J, NADA = nuevo, juegos.JUEGOS[nuevo], juegos.JUEGOS[nuevo]["nada"]
    entregados, cerrando = 0, False
    for lista in (gente, orden, deseos, ya_pasaron, pinatas, marcador, baraja, frases_banco, formas, frases_usadas, ultimos_premios,
                  M.ultimas_respuestas):
        lista.clear()
    M.log(f"Juego nuevo: {J['nombre']}.")
    M.enviar_a_visores({"tipo": "recarga"})
    return True


def usar_personaje(p):
    YO.clear()
    YO.update(p)
    M.PERSONALIDAD = p["personalidad"]
    voz = M.CONF.get("VOZ", "").strip().lower()
    M.VOZ = p["voz"] if voz in ("", "personaje") else M.CONF["VOZ"]


def cinta():
    """Los mensajes que piden una rosa van intercalados entre los demás, para que no se repitan seguidos."""
    lista = [t for t in MENSAJES if META_GUSTA or "{" not in t.replace("{invita}", "").replace("{objeto}", "")]
    if MENSAJES_ROSA and lista:
        salto, mezcla = max(2, math.ceil(len(lista) / len(MENSAJES_ROSA))), []
        rosas = iter(MENSAJES_ROSA)
        for i, t in enumerate(lista):
            mezcla.append(t)
            if (i + 1) % salto == 0 and (x := next(rosas, None)):
                mezcla.append(x)
        lista = mezcla + list(rosas)
    else:
        lista = lista or MENSAJES_ROSA
    return [t.replace("{invita}", J["invita"]).replace("{objeto}", YO["rompe"]) for t in lista]


def frase_fiesta(tipo, **datos):
    return random.choice(FIESTA[tipo]).format(s=YO["rompe"], **datos)


ABREVIADAS = re.compile(r"\b(ctm|csm|hdp|hdtpm|ptm|ptmr|alv|nmms|vrg|vrga|vtlv|pndj|pndjo)\b")
# Mensajes que no son para bromear: no entran al juego y se le avisa al creador
DELICADO = re.compile(r"suicid|matarme|mat[eé]nme|morirme|quiero morir|no quiero vivir|quitarme la vida|"
                      r"cortarme|hacerme dano|desaparecer para siempre|me pegan|me golpea|abus(an|o|a) de m", re.I)
PEDIR = re.compile(r"^(hola|oye|ay|porfa(vor)?|por favor|,|\s)+", re.I)
QUIERO = re.compile(r"^(yo\s+)?(quiero|quisiera|deseo|pido|dame|traeme|tráeme|regalame|regálame|me gustar[ií]a( tener)?|"
                    r"me das|me regalas|me traes)\s+", re.I)

def llano(texto):
    """Minúsculas y sin acentos, para comparar palabras."""
    t = unicodedata.normalize("NFD", str(texto).lower())
    return "".join(c for c in t if unicodedata.category(c) != "Mn")


# ---- Registro: todo queda en un archivo; la ventana negra solo enseña lo importante ----
REGISTRO = M.CARPETA / "registro" / time.strftime("%Y-%m-%d_%H-%M.txt")


def anotar(texto):
    try:
        REGISTRO.parent.mkdir(exist_ok=True)
        with open(REGISTRO, "a", encoding="utf-8") as f:
            f.write(f"[{M.hora()}] {texto}\n")
    except OSError:
        pass


def log(texto):
    anotar(texto)
    if M.MODO != "live" or not texto.startswith(("Voz Kokoro", "Dulces", "Ignorado", "Nuevo seguidor")):
        print(f"[{M.hora()}] {texto}")


def aviso(texto):
    anotar("AVISO: " + texto)
    print(f"[{M.hora()}] AVISO: {texto}")


M.log, M.aviso = log, aviso
# Aquí la respuesta se prepara mientras la persona camina: se puede esperar más y preguntar a menos IA a la vez,
# porque cada pregunta cuenta para el límite gratis aunque conteste primero otra
M.ESPERA_OTRA_IA, M.LIMITE_IA = 5, 12
cerrando = False


def corto(nombre, limite=14):
    """Nombre que cabe en el letrero, sin dejar apellidos a medias: 'Carlita hidalgo' -> 'Carlita'."""
    nombre = M.nombre_seguro(nombre).strip()
    if len(nombre) <= limite:
        return nombre
    entero = nombre[:limite + 1].rsplit(" ", 1)[0].strip()
    return entero if 2 <= len(entero) <= limite else nombre[:limite].strip()


gente = {}          # @usuario -> persona formada
orden = []          # en qué orden van en pantalla
deseos = {}         # @usuario -> (hora, lo último que pidió), por si luego manda un regalo
fuentes = collections.Counter()     # quién contestó cada vez, para saber cuánto se gastó
baraja, frases_banco, formas = [], [], []
ya_pasaron = {}     # @usuario -> a qué hora le tocó
pinatas = {}        # piñatas que faltan por mostrar
ultimos_premios = []
turno_ia = asyncio.Lock()
me_gusta = 0
espectadores = None
ultima_actividad = time.time()
entregados = 0
marcador = collections.Counter()
SESION = None


def cerrar_frase(texto):
    """La IA a veces olvida el punto final: se le pone, sin quitar nada de lo que dijo."""
    return texto if not texto or texto[-1] in ".!?" else texto.rstrip(" ,;:") + "."


M.quitar_frase_cortada = cerrar_frase


def tarea(corrutina):
    t = asyncio.create_task(corrutina)
    M.tareas_sueltas.add(t)

    def fin(t):
        M.tareas_sueltas.discard(t)
        if not t.cancelled() and t.exception():
            M.aviso(f"Algo falló ({type(t.exception()).__name__}: {t.exception()}). El juego sigue.")
    t.add_done_callback(fin)
    return t


# ======================================================================
#  Lo que llega del chat
# ======================================================================
frases_usadas = []
ultimo_carbon = 0
con_carbon = {}      # @usuario -> a qué hora le tocó carbón


def sin_sentido(texto):
    """'asdfghjk' o 'kjhdfgkj': ninguna palabra se puede leer."""
    palabras = [p for p in re.findall(r"[a-zñ]+", llano(texto)) if len(p) >= 5]
    if not palabras or proteccion.RISA.fullmatch(llano(texto)) or len(re.findall(r"[a-zñ]+", llano(texto))) > len(palabras) + 1:
        return False
    return all(re.search(r"[^aeiouy]{5,}", p) or len(re.findall(r"[aeiouy]", p)) / len(p) < 0.17 for p in palabras)


def otro_idioma(texto):
    """Un mensaje normal en japonés, ruso o árabe no es una broma: tiene letras variadas."""
    letras = [c for c in texto if c.isalpha() and not (c.isascii() or "À" <= c <= "ɏ")]
    return len(letras) >= 6 and len(set(letras)) / len(letras) > 0.38 and all(unicodedata.normalize("NFKC", c) == c for c in letras)


def merece_carbon(texto):
    """Devuelve 'grosería', 'broma' o None."""
    limpio, broma = proteccion.limpiar_comentario(texto)
    if M.contiene_prohibida(texto) or M.contiene_prohibida(limpio) or ABREVIADAS.search(llano(texto)):
        return "grosería"
    if (broma and not otro_idioma(texto)) or sin_sentido(limpio):
        return "broma"
    return None


def dar_carbon(uid, nombre, motivo, enlaces):
    """Con descanso, para que no se vuelva un juego de ver quién dice más groserías."""
    global ultimo_carbon
    ahora = time.time()
    if not CARBON or uid in gente or len(gente) >= MAXIMO_EN_FILA or M.MODO == "live" and (
            ahora - ultimo_carbon < DESCANSO_CARBON or ahora - con_carbon.get(uid, 0) < 300):
        M.log(f"Ignorado un mensaje de {nombre} ({motivo})")
        return
    ultimo_carbon = con_carbon[uid] = ahora
    formar(uid, nombre, random.choice(juegos.SE_VE[motivo]), False, enlaces)["carbon"] = motivo


# En un live mucha gente escribe solo "yo" o "yoo" para que la elijan
SOLO_YO = re.compile(r"(y+o+p*|yo+ quiero+|quiero+|yo+ yo+|yi+|ya+|lo|aqui|aki|a mi|elijeme|eligeme)\W*")


def limpiar_deseo(texto):
    """'hola, quiero una bici porfa' -> ('una bici', True). None si no se puede mostrar."""
    limpio, broma = proteccion.limpiar_comentario(texto)
    if broma or len(limpio) < 2 or M.contiene_prohibida(texto) or M.contiene_prohibida(limpio):
        return None
    limpio = re.sub(r"\S*@\S+|(?:\d[\s.-]?){6,}", " ", limpio)       # sin correos, usuarios ni teléfonos
    limpio = " ".join(limpio.split())
    if SOLO_YO.fullmatch(llano(limpio)):
        return NADA, True
    corto, pide = limpio, True
    if J["limpiar"]:
        corto = PEDIR.sub("", limpio).strip() or limpio
        pide = bool(QUIERO.match(corto))
        corto = re.sub(r"[\s,]+(porfa\w*|por favor|gracias|plis|please)\W*$", "", QUIERO.sub("", corto), flags=re.I).strip()
        if SOLO_YO.fullmatch(llano(corto)):
            return NADA, True
    if len(re.findall(r"\w", corto)) < 2:
        return None
    if len(corto) > 60:
        corto = corto[:60].rsplit(" ", 1)[0] + "…"
    return corto, pide


def datos_persona(p):
    return {"tipo": "llega", "id": p["uid"], "nombre": p["nombre"], "pide": p["pide"], "quiere": p["quiere"],
            "vip": p["vip"], "foto": p["foto"]}


async def poner_foto(p, enlaces):
    if p["nombre"] == M.NOMBRE_GENERICO:
        return
    foto = await M.foto_de(SESION, {"uid": p["uid"], "foto": enlaces})
    if foto:
        p["foto"] = foto
        M.enviar_a_visores({"tipo": "foto", "id": p["uid"], "foto": foto})


def formar(uid, nombre, pide, quiere, enlaces, vip=False):
    global ultima_actividad
    ultima_actividad = time.time()
    p = gente[uid] = {"uid": uid, "nombre": corto(nombre), "pide": pide, "quiere": quiere,
                      "vip": vip, "foto": None, "tarea": None, "respuesta": None, "carbon": None}
    M.enviar_a_visores(datos_persona(p))
    if enlaces:
        M.precargar_foto(SESION, uid, enlaces)
    if enlaces or (M.MODO != "live" and any(M.PERSONAJE.glob("foto_prueba.*"))):
        tarea(poner_foto(p, enlaces))
    M.log(f"Se forma {p['nombre']}{' con prioridad' if vip else ''}: {pide}")
    return p


def sin_lugar():
    """Los lugares gratis se cuentan aparte: quien manda regalos no se los quita a los demás."""
    gratis = sum(not p["vip"] for p in gente.values())
    # Con muchos regalos la fila gratis avanza más lento, así que se deja más corta para que nadie espere de más
    return gratis >= (min(10, MAXIMO_EN_FILA) if len(gente) - gratis > 5 else MAXIMO_EN_FILA)


def comentario(uid, nombre, texto, enlaces, creador=False):
    if cerrando:
        return
    if DELICADO.search(llano(texto)):
        M.aviso(f"{nombre} escribió algo delicado y no entró al juego. Léelo tú en el chat, puede necesitar atención.")
        return
    motivo = merece_carbon(texto)
    if motivo:
        dar_carbon(uid, nombre, motivo, enlaces)
        return
    limpio = limpiar_deseo(texto)
    if not limpio:
        return
    pide, quiere = limpio
    if quiere and pide != NADA:
        if len(deseos) > 3000:
            deseos.clear()
        deseos[uid] = (time.time(), pide)
    p = gente.get(uid)
    if p:
        if not p["tarea"] and p["pide"] != pide:       # todavía puede cambiar lo que pidió
            p.update(pide=pide, quiere=quiere)
            M.enviar_a_visores(datos_persona(p))
        return
    if not creador and (sin_lugar() or time.time() - ya_pasaron.get(uid, 0) < ESPERA_REPETIR):
        return
    formar(uid, nombre, pide, quiere, enlaces)


def regalo(uid, nombre, nombre_regalo, cantidad, monedas, enlaces):
    global ultima_actividad
    ultima_actividad = time.time()
    total = cantidad * monedas
    M.log(f"Regalo: {nombre} mandó {cantidad} x {nombre_regalo}")
    if cerrando:
        M.enviar_a_visores({"tipo": "aviso", "texto": f"¡Gracias, {corto(nombre)}!"})
        return
    if total >= REGALO_GRANDE:
        tarea(preparar_pinata(uid, nombre, enlaces))
        return
    p = gente.get(uid)
    if not p:
        hora, pide = deseos.get(uid, (0, ""))
        formar(uid, nombre, pide if time.time() - hora < 900 else NADA, True, enlaces, vip=True)
    elif not p["vip"]:
        p["vip"] = True
        M.enviar_a_visores({"tipo": "adelanta", "id": uid})


siguiente_meta, meta_anterior = META_GUSTA, 0
ultimos_gusta = collections.deque()      # (hora, total) de los últimos 3 minutos
ultimos_dulces = 0
quien_gusta = {}      # @usuario -> [nombre, cuántos, fotos] desde la última piñata


def datos_gusta(**extra):
    return {"tipo": "gusta", "total": me_gusta, "meta": siguiente_meta, "paso": siguiente_meta - meta_anterior, **extra}


def calcular_paso():
    """La meta crece con el público: se calcula para que la piñata tarde unos MINUTOS_ENTRE_PINATAS en volver a caer."""
    if M.MODO != "live":        # en prueba queda fija, para poder romperla las veces que quieras
        return META_GUSTA
    hora0, total0 = ultimos_gusta[0]
    por_minuto = (me_gusta - total0) / max(1, (time.time() - hora0) / 60)
    paso = max(META_GUSTA, por_minuto * MINUTOS_PINATA)
    redondo = 1000 if paso < 20000 else 5000
    return int(math.ceil(paso / redondo) * redondo) if paso > META_GUSTA else META_GUSTA


def gusta(cantidad, total, uid=None, nombre="", enlaces=None):
    global me_gusta, siguiente_meta, meta_anterior, ultimos_dulces
    if not ultimos_gusta:
        me_gusta = max(me_gusta, total - cantidad)      # los que ya tenía el live al abrir el programa
        ultimos_gusta.append((time.time(), me_gusta))
        if META_GUSTA and me_gusta >= siguiente_meta:   # se abrió a medio live: no celebra lo que ya había pasado
            meta_anterior = me_gusta // META_GUSTA * META_GUSTA
            siguiente_meta = meta_anterior + META_GUSTA
    if uid:
        q = quien_gusta.setdefault(uid, [nombre, 0, enlaces])
        q[1] += cantidad
    antes = me_gusta
    me_gusta = max(total, me_gusta + cantidad)
    ultimos_gusta.append((time.time(), me_gusta))
    while len(ultimos_gusta) > 2 and time.time() - ultimos_gusta[0][0] > 180:
        ultimos_gusta.popleft()
    dulces = bool(GUSTA_DULCES and antes and time.time() - ultimos_dulces > 60 and me_gusta // GUSTA_DULCES > antes // GUSTA_DULCES)
    if dulces:
        ultimos_dulces = time.time()
        M.log(f"Dulces por los {me_gusta // GUSTA_DULCES * GUSTA_DULCES} me gusta")
    if META_GUSTA and me_gusta >= siguiente_meta:
        alcanzada = siguiente_meta
        paso = calcular_paso()
        meta_anterior, siguiente_meta = alcanzada, alcanzada + paso
        while siguiente_meta <= me_gusta:
            meta_anterior, siguiente_meta = siguiente_meta, siguiente_meta + paso
        if not cerrando and not any(n["meta"] for n in pinatas.values()):
            # Le pega quien dio más me gusta; si su nombre no se puede mostrar, el que sigue
            mejores = sorted(quien_gusta.items(), key=lambda x: -x[1][1])
            uid, (nombre, _, fotos) = next(((u, d) for u, d in mejores if not M.nombre_ofensivo(d[0])),
                                           ("publico", ["el público", 0, None]))
            quien_gusta.clear()
            dulces = False
            M.log(f"¡Meta de {alcanzada} me gusta! Se rompe {YO['rompe']}. La siguiente será a los {siguiente_meta}.")
            tarea(preparar_pinata(uid, nombre, fotos, alcanzada))
    M.enviar_a_visores(datos_gusta(dulces=dulces))


def seguidor(uid, nombre):
    if uid in M.ya_siguieron:
        return
    M.ya_siguieron.add(uid)
    nombre = M.nombre_seguro(nombre)
    M.log(f"Nuevo seguidor: {nombre}")
    M.enviar_a_visores({"tipo": "aviso", "texto": f"¡Gracias por seguir, {corto(nombre)}!"})


def procesar_evento(evento, sesion):
    global espectadores
    tipo, d = evento.get("event"), evento.get("data") or {}
    if M.DEPURAR:
        print("EVENTO:", json.dumps(evento, ensure_ascii=False)[:300])
    if tipo == "roomUser":
        if str(d.get("viewerCount", "")).isdigit():
            espectadores = int(d["viewerCount"])
        return
    uid = str(d.get("uniqueId") or d.get("userId") or d.get("nickname") or "")
    if not uid:
        return
    nombre = M.limpiar_nombre(d.get("nickname"), d.get("uniqueId"))
    if tipo == "gift":
        if d.get("giftType") == 1 and not d.get("repeatEnd"):
            return
        regalo(uid, nombre, M.titulo_regalo(str(d.get("giftName") or "un regalo")),
               int(d.get("repeatCount") or 1), int(d.get("diamondCount") or 0), M.buscar_foto(d))
    elif tipo == "chat":
        comentario(uid, nombre, str(d.get("comment") or ""), M.buscar_foto(d))
    elif tipo == "like":
        gusta(max(1, int(d.get("likeCount") or 1)), int(d.get("totalLikeCount") or 0), uid, nombre, M.buscar_foto(d))
    elif tipo == "follow" or (tipo == "social" and "follow" in str(d.get("displayType", "")).lower()):
        seguidor(uid, nombre)


# ======================================================================
#  Lo que contesta el personaje
# ======================================================================
def mensajes_turno(p):
    opciones = "\n".join(f"- {k}: {v}" for k, v in random.sample(list(J["opciones"].items()), len(J["opciones"])))
    sistema = M.PERSONALIDAD + "\n" + J["reglas"] + (f"\n- Al fondo de tu puesto cuelga {YO['rompe']}. No lo menciones.")
    if YO["frases"]:
        sistema += "\nEjemplos de tu tono. No repitas estas frases ni partes de ellas:\n" + "\n".join(f"- {f}" for f in YO["frases"][:5])
    sistema += ("\nEn esta respuesta puedes usar tu muletilla, si queda natural." if random.random() < 0.15 else
                "\nEn esta respuesta NO uses tu muletilla ni tu frase de siempre: todo el espacio es para el chiste.")
    if M.ultimas_respuestas:
        sistema += "\nLo último que dijiste:\n" + "\n".join(f"- {r}" for r in M.ultimas_respuestas)
        sistema += "\nNo repitas esos chistes ni empieces igual."
    if J["variar"] and ultimos_premios:
        sistema += "\nAcabas de usar: " + ", ".join(ultimos_premios) + ". Prefiere otra opción si queda bien."
    elif len(ultimos_premios) > 2 and len(set(ultimos_premios[-3:])) == 1:
        sistema += f"\nLos últimos tres fueron {ultimos_premios[-1]}: esta vez cambia, si queda bien."
    if not formas:
        formas.extend(random.sample(juegos.FORMAS[JUEGO], len(juegos.FORMAS[JUEGO])))
    sistema += f"\nPara este turno: {formas.pop()}. Si lo que dice es triste o serio, ignora esta idea."
    verbo = {"quiere": "te pide", "dice": "te dice", "confiesa": "te confiesa", "pregunta": "te pregunta"}[J["verbos"][0 if p["quiere"] else 1]]
    quien = M.nombre_para_ia(p["nombre"])
    if len(gente) > 8:
        sistema += "\nHay mucha gente formada: esta vez usa máximo 14 palabras."
    ejemplos = "\n".join(f"<respuesta>{e}</respuesta>" for e in J["ejemplos"])
    return [{"role": "system", "content": sistema}, {"role": "user", "content": (
        f"{J['tienes']}:\n{opciones}\n\nPasa {quien} y {verbo}: {p['pide']}\n\n"
        "Contesta únicamente con este formato, separado por punto y coma: "
        f"<respuesta>{J['clave']} ; {J['titulo']} ; lo que le dices</respuesta>\n"
        f"Ejemplos (no los copies):\n{ejemplos}")}]


def del_banco(p, claves=None):
    """Frase ya escrita que no se haya usado hace poco. Se reparten como baraja: no se repite hasta que salen todas."""
    banco = J["banco"]
    if len(baraja) < 8:
        nuevas = [(k, i) for k in banco for i in range(len(banco[k]))
                  if (k, i) not in baraja and (k, i) not in frases_banco]
        random.shuffle(nuevas)
        baraja[:0] = nuevas
    for c in reversed(baraja):
        if (not claves or c[0] in claves) and (claves or not J["variar"] or c[0] not in ultimos_premios[-4:]):
            break
    else:
        c = (claves[0], random.randrange(len(banco[claves[0]]))) if claves else baraja[-1]
    if c in baraja:
        baraja.remove(c)
    frases_banco.append(c)
    del frases_banco[:-(sum(map(len, banco.values())) // 2)]
    nombre, frase = banco[c[0]][c[1]]
    return c[0], nombre, frase.format(n=p["nombre"])


def respaldo(p):
    if JUEGO == "peticion" and p["pide"] != NADA:
        for clave, (_, palabras, nombre, frase) in juegos.REGALOS.items():
            if clave != "calcetin" and re.search(palabras, llano(p["pide"])):
                frase = frase.format(n=p["nombre"])
                return del_banco(p, [clave]) if frase in M.ultimas_respuestas else (clave, nombre, frase)
    return del_banco(p)               # no pidió nada de la lista: cualquiera sirve


def leer_premio(texto):
    """'chancla ; Una chancla voladora ; Ana, ...' -> (clave, nombre, frase) o None."""
    partes = [x.strip(" -:.\"'") if i < 2 else x.strip() for i, x in enumerate((texto or "").split(";", 2))]
    if len(partes) < 3:
        return None
    partes[2] = re.sub(r"[\s.]*respuesta\W*$", ".", partes[2], flags=re.I)
    opciones = J["opciones"]
    clave = re.findall(r"[a-z]+", llano(partes[0]))
    clave = next((k for k in opciones if any(c.startswith(k[:6]) for c in clave)), None)
    if not clave:       # a veces no pone la clave, pero la frase sí dice qué es
        dicho = re.findall(r"[a-z]+", llano(partes[1] + " " + partes[2]).replace("tupper", "toper"))
        halladas = [k for k in opciones if any(w.startswith(k[:6]) for w in dicho)]
        clave = halladas[0] if len(halladas) == 1 else random.choice(list(opciones)) if JUEGO == "adivino" else None
    nombre, frase = " ".join(partes[1].split()[:8])[:46], proteccion.acortar(partes[2], 34)
    if not clave or len(frase) < 8 or not nombre or proteccion.respuesta_repetida(frase) \
            or M.contiene_prohibida(frase) or M.contiene_prohibida(nombre):
        return None
    return clave, nombre[0].upper() + nombre[1:], frase


SI_O_NO = re.compile(r"^(s[ií]|no|quiz[aá]s?|tal vez)\s*[:,.\-]+\s*", re.I)


def separar_si_o_no(nombre):
    """'Sí: El Mensaje' -> ('sí', 'El Mensaje')."""
    m = SI_O_NO.match(nombre) if JUEGO == "adivino" else None
    if not m or len(nombre) == m.end():
        return "", nombre
    dice = llano(m[1])
    resto = nombre[m.end():]
    return {"si": "sí", "no": "no"}.get(dice, "quizá"), resto[0].upper() + resto[1:]


def dice_su_nombre(frase, nombre):
    """La IA a veces cambia el nombre. Si no aparece el de la persona, la frase no sirve."""
    if nombre == M.NOMBRE_GENERICO:
        return True
    partes = [w for w in re.findall(r"[a-zñ]+", llano(nombre)) if len(w) > 2]
    return not partes or any(w in llano(frase) for w in partes)


def ya_lo_dijo(frase):
    """True si comparte 4 palabras seguidas con algo reciente, sin contar el nombre."""
    def grupos(t):
        w = re.findall(r"\w+", llano(t))
        return {tuple(w[i:i + 4]) for i in range(len(w) - 3)}
    def inicio(t):
        w = re.findall(r"\w+", llano(t))
        return w[1:3]            # sin contar el nombre
    return any(grupos(frase) & grupos(a) for a in M.ultimas_respuestas) \
        or any(inicio(frase) == inicio(a) for a in M.ultimas_respuestas[-5:])


def sin_muletilla(frase):
    """Los modelos terminan todo con la misma frase del personaje. Si ya la dijo hace poco, se quita ese pedazo."""
    recientes = set()
    for t in M.ultimas_respuestas[-8:]:
        w = re.findall(r"\w+", llano(t))
        recientes |= {tuple(w[i:i + 4]) for i in range(len(w) - 3)}
    quedan = []
    for parte in re.split(r"(?<=[.!?])\s+", frase):
        w = [(m.group(), m.start()) for m in re.finditer(r"\w+", parte)]
        corte = next((i for i in range(len(w) - 3) if tuple(llano(x[0]) for x in w[i:i + 4]) in recientes), None)
        if corte is not None:
            antes = re.sub(r"[\s,;:¡¿]+(y|e|pero|porque|que|ya que|pues)?[\s,;:¡¿]*$", "", parte[:w[corte][1]], flags=re.I)
            parte = antes + "." if corte >= 6 else ""
        if parte:
            quedan.append(parte)
    nueva = " ".join(quedan)
    return nueva if len(re.findall(r"\w+", nueva)) >= 7 else frase


def en_datos(voz):
    return f"data:{voz[1]};base64," + base64.b64encode(voz[0]).decode() if voz else None


async def preparar(p):
    """Escribe la respuesta y genera la voz mientras la persona avanza en la fila."""
    async with turno_ia:
        if gente.get(p["uid"]) is not p:
            return
        premio, fuente = None, "frases de respaldo"
        if p["carbon"]:
            todas = juegos.REGANOS[JUEGO][p["carbon"]]
            frase = random.choice([f for f in todas if f not in frases_usadas] or todas)
            frases_usadas.append(frase)
            del frases_usadas[:-4]
            premio, fuente = (*J["regano"], frase.format(n=p["nombre"])), "frase fija"
        elif M.PROVEEDORES and not (p["pide"] == NADA and len(gente) > 3):
            for intento in range(2):
                texto, ia = await M.preguntar_ia(SESION, mensajes_turno(p))
                nuevo = leer_premio(texto)
                if nuevo and not dice_su_nombre(nuevo[2], p["nombre"]):
                    continue
                if nuevo:
                    nuevo = nuevo[0], nuevo[1], sin_muletilla(nuevo[2])
                    premio, fuente = nuevo, ia
                    if not ya_lo_dijo(nuevo[2]) and not (J["variar"] and nuevo[0] in ultimos_premios[-3:]):
                        break
                elif texto:
                    M.aviso(f"No pude usar lo que contestó {ia}: {texto[:120]}")
                else:
                    break
        if not premio and p["pide"] == NADA and len(gente) > 3:
            fuente = "frase escrita, no gasta IA"
        clave, nombre, frase = premio or respaldo(p)
        fuentes[fuente] += 1
        voz = await M.generar_voz(frase, 14)
        if voz is False:
            clave, nombre, frase = respaldo(p)
            voz = await M.generar_voz(frase)
        si_o_no, nombre = separar_si_o_no(nombre)
        M.log(f"Para {p['nombre']} ({fuente}): {clave}, {(si_o_no + ', ') if si_o_no else ''}{nombre}. {frase}")
        M.ultimas_respuestas.append(frase)
        del M.ultimas_respuestas[:-15]
        ultimos_premios.append(clave)
        del ultimos_premios[:-5]
        p["respuesta"] = {"tipo": "respuesta", "id": p["uid"], "premio": clave, "nombre": nombre, "si": si_o_no,
                          "regano": bool(p["carbon"]),
                          "frase": frase, "audio": en_datos(voz)}
        M.enviar_a_visores(p["respuesta"])


async def preparar_pinata(uid, nombre, enlaces, meta=0):
    nombre = corto(nombre)
    if enlaces:
        M.precargar_foto(SESION, uid, enlaces)
    a, b = (frase_fiesta(f, n=nombre, m=meta) for f in (("meta", "gracias") if meta else ("invita", "rota")))
    async with turno_ia:
        va, vb = await M.generar_voz(a), await M.generar_voz(b)
    foto = None
    if nombre != M.NOMBRE_GENERICO:
        foto = await M.foto_de(SESION, {"uid": uid, "foto": enlaces})
    clave = f"{uid}-{time.time()}"
    pinatas[clave] = {"tipo": "pinata", "clave": clave, "id": uid, "nombre": nombre, "foto": foto, "meta": meta,
                      "frase1": a.replace(str(meta), f"{meta:,}") if meta else a, "audio1": en_datos(va), "frase2": b, "audio2": en_datos(vb)}
    if not meta:
        M.log(f"¡{nombre} viene a romper {YO['rompe']}!")
    M.enviar_a_visores(pinatas[clave])


async def despedirse(nombre):
    """Ya no entra nadie: el personaje termina con quien está pasando, se despide y se rompe la última sorpresa."""
    global cerrando
    cerrando = True
    a, b = frase_fiesta('despedida'), frase_fiesta('cierre')
    async with turno_ia:
        va, vb = await M.generar_voz(a), await M.generar_voz(b)
    M.log("Quién contestó en este live: " + (", ".join(f"{k} {v}" for k, v in fuentes.most_common()) or "nadie"))
    M.log(f"{YO['nombre']} se despide. Cuando termine la fiesta puedes apagar el live.")
    M.enviar_a_visores({"tipo": "cierre", "clave": f"cierre-{time.time()}", "id": "creador", "nombre": nombre, "foto": None,
                        "meta": 0, "cierre": True, "frase1": a, "audio1": en_datos(va), "frase2": b, "audio2": en_datos(vb)})


async def decir(texto):
    async with turno_ia:
        voz = await M.generar_voz(texto, 20)
    M.log(f"{YO['nombre']} dice: {texto}")
    M.enviar_a_visores({"tipo": "decir", "frase": texto, "audio": en_datos(voz)})


async def hablar_solo():
    global ultima_actividad
    veces = 0
    while SOLO:
        await asyncio.sleep(1)
        if gente or pinatas or cerrando:
            veces = 0
            continue
        espera = SOLO * min(5, 1 + veces // 4)          # si nadie participa, se va espaciando
        if time.time() - ultima_actividad < espera or not M.clientes_visor or espectadores == 0 or not M.PROVEEDORES:
            continue
        ultima_actividad = time.time()
        veces += 1
        async with turno_ia:
            texto, fuente = await M.preguntar_ia(SESION, M.construir_mensajes_solo())
            texto = proteccion.acortar(M.quitar_pregunta_final(texto), 30) if texto else None
            if not texto or "?" in texto or M.PIDE_REGALOS.search(texto) or M.contiene_prohibida(texto) or gente:
                continue
            voz = await M.generar_voz(texto, 14)
        if voz and not gente:
            M.log(f"Habla solo ({fuente}): {texto}")
            M.ultimas_respuestas.append(texto)
            del M.ultimas_respuestas[:-15]
            M.enviar_a_visores({"tipo": "solo", "frase": texto, "audio": en_datos(voz)})


# ======================================================================
#  Visor
# ======================================================================
NOMBRES = ("Ana Beto Lupita Chuy Mario Rosa Karla Diego Sofi Memo Paty Hugo Vale Toño Fer Lalo Mari Iván Nora Pepe Luz Raúl "
           "Gaby Omar").split()


def boton_de_prueba(d):
    """Los botones de la página de prueba hacen lo mismo que los comandos de la ventana negra."""
    accion, libres = d.get("accion"), [n for n in NOMBRES if n.lower() not in gente] or NOMBRES
    if cerrando and accion in ("gente", "rosa", "comentario"):
        abrir_puesto()
    if accion == "juego":
        cambiar_juego(d.get("juego"))
    elif accion == "gente":
        for nombre, (_, texto) in zip(random.sample(libres, min(6, len(libres))), J["prueba"]):
            comentario(nombre.lower(), nombre, texto, None, creador=True)
    elif accion == "comentario":
        nombre = M.limpiar_nombre(str(d.get("nombre", "Ana"))[:20], "")
        comentario(nombre.lower(), nombre, str(d.get("texto", ""))[:200], None, creador=True)
    elif accion == "rosa":
        formados = [p for p in gente.values() if not p["vip"] and not p["tarea"]]
        nombre = random.choice(formados)["nombre"] if formados else random.choice(libres)
        regalo(nombre.lower(), nombre, "Rosa", 1, 1, None)
    elif accion == "grande":
        nombre = random.choice(libres)
        regalo(nombre.lower(), nombre, "León", 1, max(500, REGALO_GRANDE), None)
    elif accion == "gusta":
        nombre = random.choice(NOMBRES)
        gusta(1000, 0, nombre.lower(), nombre)
    elif accion == "sigue":
        nombre = random.choice(NOMBRES)
        M.ya_siguieron.discard(nombre.lower())
        seguidor(nombre.lower(), nombre)
    elif accion == "decir" and d.get("texto"):
        tarea(decir(str(d["texto"])[:250]))
    elif accion == "despedida" and not cerrando:
        tarea(despedirse(random.choice(NOMBRES)))
    elif accion == "abrir":
        abrir_puesto()


def abrir_puesto():
    global cerrando
    cerrando = False
    gente.clear()
    pinatas.clear()
    M.enviar_a_visores({"tipo": "abrir"})
    print("  El puesto vuelve a recibir gente.")


def del_visor(d):
    global orden, entregados, ultima_actividad
    if d.get("tipo") == "orden":
        orden = [i for i in d.get("ids", []) if i in gente]
        for i in orden[:2]:                             # se prepara a quien pasa y al que sigue
            if not gente[i]["tarea"] and not cerrando:
                gente[i]["tarea"] = tarea(preparar(gente[i]))
    elif d.get("tipo") == "atendido":
        if gente.pop(d.get("id"), None):
            entregados += 1
            if d.get("premio") in ("culpable", "inocente"):
                marcador[d["premio"]] += 1
            deseos.pop(d["id"], None)
            ya_pasaron[d["id"]] = ultima_actividad = time.time()
    elif d.get("tipo") == "pinata_lista":
        pinatas.pop(d.get("clave"), None)
        if not d.get("meta"):
            gente.pop(d.get("id"), None)
        ultima_actividad = time.time()
    elif d.get("tipo") == "prueba" and M.MODO != "live":
        boton_de_prueba(d)
    elif d.get("tipo") == "personaje":
        if d.get("reserva"):
            M.aviso("No pude dibujar tu personaje, así que uso a Don Michi. Ábrelo en el probador para ver qué le falta.")
        for falla in d.get("fallas", [])[:6]:
            M.aviso(f"Personaje: {str(falla)[:200]}")
    elif d.get("tipo") == "bloqueado":
        M.aviso("El visor tiene el sonido bloqueado. Da un clic en la página del visor.")


def datos_config():
    return {"tipo": "config", "musica": M.MUSICA_VOLUMEN, "entregados": entregados, "marcador": dict(marcador), "cinta": cinta(),
            "juego": JUEGO, "verbos": J["verbos"], "letrero": J["letrero"], "cuenta": J["cuenta"], "final": J["final"],
            "rompe": YO["rompe"], "nombre": YO["nombre"], "prueba": M.MODO != "live", "con_ia": bool(M.PROVEEDORES),
            "ejemplo": J["prueba"][0][1], "aviso_ia": AVISO_IA, "personaje": YO["texto"],
            "reserva": ficha.RESERVA.read_text(encoding="utf-8")}


def solo_desde_aqui(request, escribe=True):
    """Estas páginas solo contestan a esta misma computadora, no a otras páginas de internet."""
    if request.host not in (f"127.0.0.1:{M.PUERTO}", f"localhost:{M.PUERTO}") \
            or (escribe and request.headers.get("Origin") != f"http://{request.host}"):
        raise web.HTTPForbidden()


async def personajes(request):
    solo_desde_aqui(request, False)
    lista = ficha.guardados()
    for p in lista:
        p["en_uso"] = p["texto"].strip() == YO["texto"].strip()
    return web.json_response(lista)


EN_LIVE = "Estás en modo live y aquí no se cambia nada, para evitar errores. Escribe salir en la ventana negra y abre iniciar otra vez."


async def eliminar_personaje(request):
    solo_desde_aqui(request)
    if M.MODO == "live":
        return web.json_response({"ok": False, "error": EN_LIVE})
    texto = ficha.eliminar((await request.json()).get("archivo", ""))
    if texto is None:
        return web.json_response({"ok": False, "error": "No pude eliminarlo."})
    M.log("Personaje eliminado de Mis personajes.")
    if texto.strip() == YO["texto"].strip():
        await cambiar_personaje(ficha.RESERVA.read_text(encoding="utf-8"))
    return web.json_response({"ok": True})


async def oir_voz(request):
    """Para que en el probador el personaje hable con su voz de verdad."""
    solo_desde_aqui(request)
    d = await request.json()
    texto, voz = str(d.get("texto", ""))[:250].strip(), str(d.get("voz", ""))
    if voz not in ficha.VOCES or M.CONF.get("VOZ", "").strip().lower() not in ("", "personaje"):
        voz = M.VOZ
    try:
        async with turno_ia:
            audio, tipo, *_ = await M.motor_voz.generar(texto, voz, M.VELOCIDAD, M.TONO, M.aviso)
    except M.motor_voz.ErrorDeVoz as e:
        M.aviso(f"No pude generar la voz: {e}.")
        return web.json_response({"audio": None})
    return web.json_response({"audio": en_datos((audio, tipo))})


CLAVES = {"gemini": ("GEMINI_KEY", "https://generativelanguage.googleapis.com/v1beta/models", "x-goog-api-key", ""),
          "groq": ("GROQ_KEY", "https://api.groq.com/openai/v1/models", "Authorization", "Bearer ")}


async def comprobar_clave(cual):
    """Pregunta qué modelos hay: así se sabe si la clave sirve sin gastar solicitudes."""
    nombre, url, cabecera, antes = CLAVES[cual]
    clave = M.CONF.get(nombre)
    if not clave:
        return {"hay": False, "ok": None, "texto": "Falta esta clave."}
    try:
        async with SESION.get(url, headers={cabecera: antes + clave}, timeout=aiohttp.ClientTimeout(total=10)) as r:
            if r.status == 200:
                return {"hay": True, "ok": True, "texto": "Guardada. Funciona."}
            if r.status in (400, 401, 403):
                return {"hay": True, "ok": False, "texto": "Esta clave no funciona. Cópiala otra vez, completa, y vuelve a guardarla."}
    except (aiohttp.ClientError, asyncio.TimeoutError):
        pass
    return {"hay": True, "ok": None, "texto": "Guardada, pero no pude comprobarla. Revisa tu internet."}


async def claves(request):
    """Página para pegar las claves. Nunca se devuelven ni se escriben en la ventana negra o en el registro."""
    solo_desde_aqui(request, request.method == "POST")
    malas = {}
    if request.method == "POST":
        d, ruta = await request.json(), M.CARPETA / "configuracion.txt"
        lineas = ruta.read_text(encoding="utf-8-sig").splitlines()
        for cual, (nombre, *_) in CLAVES.items():
            clave = str(d.get(cual) or "").strip().strip("\"'")
            if not clave:
                continue                # casilla vacía: se queda la que ya estaba
            if not re.fullmatch(r"[\w.\-]{20,300}", clave, re.A):
                malas[cual] = {"hay": bool(M.CONF.get(nombre)), "ok": False, "texto": "Eso no parece una clave. Cópiala con el botón de la página."}
                continue
            i = next((i for i, l in enumerate(lineas) if re.match(rf"\s*{nombre}\s*=", l, re.I)), None)
            if i is None:
                lineas.append(f"{nombre} = {clave}")
            else:
                lineas[i] = f"{nombre} = {clave}"
            M.CONF[nombre] = clave
        ruta.write_text("\n".join(lineas) + "\n", encoding="utf-8")
        M.armar_proveedores()
        M.log(f"Claves guardadas. IA lista: {', '.join(p['nombre'] for p in M.PROVEEDORES) or 'ninguna'}.")
        print(f"           AHORA: crea tu personaje en http://localhost:{M.PUERTO}/probador.html o prueba el juego en http://localhost:{M.PUERTO}")
        M.enviar_a_visores(datos_config())
    g, q = await asyncio.gather(comprobar_clave("gemini"), comprobar_clave("groq"))
    return web.json_response({"gemini": g, "groq": q, **malas})


async def guardar_personaje(request):
    """El probador manda aquí el texto de la IA. Solo se acepta desde esta misma computadora y esta misma página."""
    solo_desde_aqui(request)
    if M.MODO == "live":
        return web.json_response({"ok": False, "error": EN_LIVE})
    d = await request.json()
    texto = str(d.get("texto", ""))
    if not await cambiar_personaje(texto):
        return web.json_response({"ok": False, "error": "Faltan secciones. Copia todo lo que te dio la IA, desde [DATOS] hasta [FIN]."})
    cambiar_juego(d.get("juego"))
    return web.json_response({"ok": True, "nombre": YO["nombre"], "juego": J["nombre"]})


async def estado(request):
    solo_desde_aqui(request, False)
    return web.json_response({"juego": JUEGO})


async def cambiar_personaje(texto):
    p = ficha.guardar(texto) if len(texto) < 900_000 else None
    if not p:
        return False
    antes = M.VOZ
    usar_personaje(p)
    if M.VOZ != antes:
        M.VOZ = await M.motor_voz.preparar(M.VOZ, M.aviso) or M.VOZ
    M.ultimas_respuestas.clear()
    M.log(f"Personaje nuevo: {YO['nombre']}, con voz de {M.VOZ}. Ya quedó guardado.")
    print(f"           AHORA: abre http://localhost:{M.PUERTO} para " + (
        "probarlo con los botones." if M.MODO != "live" else "ver cómo quedó."))
    M.enviar_a_visores(datos_config())
    return True


pestanas = set()


async def ws_visor(request):
    solo_desde_aqui(request)
    ws = web.WebSocketResponse()
    await ws.prepare(request)
    pestana = "live=1" not in request.query_string
    if pestana:                 # si abre el juego en otra pestaña, la anterior se calla para no oír doble
        for otro in [w for w in pestanas if w in M.clientes_visor]:
            M.clientes_visor.discard(otro)
            await otro.send_str(json.dumps({"tipo": "otra_pestana"}))
        pestanas.clear()
        pestanas.add(ws)
    if M.clientes_visor:
        M.aviso("Hay más de un visor abierto (Chrome y OBS, por ejemplo). Deja solo uno o se oirá doble.")
    await ws.send_str(json.dumps(datos_config()))
    await ws.send_str(json.dumps(datos_gusta()))
    # Si el visor se recarga a medio live, recupera la fila
    por_mandar = [gente[i] for i in orden if i in gente] + [p for i, p in gente.items() if i not in orden]
    for p in por_mandar:
        await ws.send_str(json.dumps(datos_persona(p)))
        if p["respuesta"]:
            await ws.send_str(json.dumps(p["respuesta"]))
    for n in pinatas.values():
        await ws.send_str(json.dumps(n))
    M.clientes_visor.add(ws)
    M.log("Visor conectado. Si es un navegador, da un clic en la página para activar el sonido.")
    try:
        async for msg in ws:
            if msg.type == aiohttp.WSMsgType.TEXT:
                try:
                    del_visor(json.loads(msg.data))
                except ValueError:
                    pass
    finally:
        M.clientes_visor.discard(ws)
        M.log("Visor desconectado.")
    return ws


# ======================================================================
#  Ventana negra
# ======================================================================
def QUE_SIGUE():
    web_ = f"http://localhost:{M.PUERTO}"
    if M.MODO == "live":
        return (f"QUÉ SIGUE\n  1. En OBS, pon la dirección de arriba en una fuente Navegador de 1080 x 1920.\n"
                "  2. Abre TikFinity y empieza tu live. Los comentarios llegan solos.\n"
                "  3. Para cambiar de juego o personaje, escribe salir y abre iniciar otra vez.\n")
    return ("QUÉ SIGUE\n" + ("" if M.PROVEEDORES else f"  * Pega tus claves gratis:   {web_}/claves.html\n")
            + f"  * Crea tu personaje:        {web_}/probador.html\n"
            + f"  * Prueba con botones:       {web_}\n")


def ayuda():
    a, b = J["prueba"][0]
    return f"""
{QUE_SIGUE()}
COMANDOS, por si los prefieres: escribe y presiona Enter.
  c Ana (mensaje)          {a} escribe en el chat y se forma gratis
  r Ana                    Ana manda una rosa y pasa adelante
  r Luis León              Luis manda un regalo grande y rompe {YO["rompe"]}
  m Ana 1500               Ana da 1500 me gusta (al llegar a la meta se rompe {YO["rompe"]})
  f Pedro                  Pedro te empieza a seguir
{"" if M.MODO == "live" else "  gente                    Se forman 6 personas de ejemplo" + chr(10)}  d Hola a todos           {YO["nombre"]} dice exactamente lo que escribas
  despedida Julio          Ya no entra nadie; se despide y Julio rompe la última
  abrir                    Vuelve a recibir gente después de una despedida
  (flecha hacia arriba)    Vuelve a poner el comando anterior
{"" if M.MODO == "live" else "  juego adivino            Cambia de juego sin cerrar (peticion, juez o adivino)" + chr(10)}  callar                   Corta al instante lo que está diciendo
  fila                     Muestra quién está formado
  salir                    Cierra el programa
"""


async def consola():
    print(ayuda())
    while True:
        try:
            linea = (await asyncio.to_thread(teclado.leer)).strip()
        except EOFError:
            await asyncio.Event().wait()
        partes = linea.replace(",", " ").split() if linea[:2].lower() not in ("c ", "d ") else linea.split()
        if not partes:
            continue
        cmd, nombre = partes[0].lower(), (partes[1] if len(partes) > 1 else "")
        if cmd == "salir":
            return
        if cmd == "juego" and M.MODO == "live":
            print("  En live no se cambia de juego. Escribe salir, abre iniciar otra vez y elige.")
        elif cmd == "juego":
            if not cambiar_juego(juegos.elegir(" ".join(partes[1:]))):
                print("  Escribe: juego peticion, juego juez o juego adivino. El de ahora es " + J["nombre"] + ".")
        elif cmd == "callar":
            M.enviar_a_visores({"tipo": "callar"})
        elif cmd == "fila":
            ids = orden + [i for i in gente if i not in orden]
            print("  " + (", ".join(gente[i]["nombre"] + ("*" if gente[i]["vip"] else "") for i in ids if i in gente) or "Nadie formado"))
        elif cmd == "gente" and M.MODO == "live":
            print("  Eso es solo para probar: en live no se mete gente de mentira.")
        elif cmd == "gente":
            for n, t in J["prueba"]:
                comentario(n.lower(), n, t, None)
        elif cmd == "c" and len(partes) > 2:
            comentario(nombre.lower(), M.limpiar_nombre(nombre, ""), " ".join(partes[2:]), None, creador=True)
        elif cmd == "d" and nombre:
            tarea(decir(linea[2:].strip()[:250]))
        elif cmd == "despedida":
            tarea(despedirse(M.limpiar_nombre(nombre, "") if nombre else "Todos"))
        elif cmd == "abrir":
            abrir_puesto()
        elif cmd == "r" and nombre:
            numeros = [int(x) for x in partes[2:] if x.isdigit()]
            que = " ".join(x for x in partes[2:] if not x.isdigit()) or "Rosa"
            grande = que.lower() in M.REGALOS_GRANDES_PRUEBA
            regalo(nombre.lower(), M.limpiar_nombre(nombre, ""), que, numeros[0] if numeros else 1, 500 if grande else 1, None)
        elif cmd == "m" and partes[-1].isdigit():
            quien = nombre if len(partes) > 2 else ""
            gusta(int(partes[-1]), 0, quien.lower() or None, M.limpiar_nombre(quien, "") if quien else "")
        elif cmd == "f" and nombre:
            seguidor(nombre.lower(), M.limpiar_nombre(nombre, ""))
        else:
            print("  No entendí. Usa los comandos como en los ejemplos.")


async def principal():
    global SESION
    asyncio.get_running_loop().set_exception_handler(M.ignorar_desconexiones)
    app = web.Application(client_max_size=4 * 1024 ** 2)
    app.router.add_get("/ws", ws_visor)
    app.router.add_post("/guardar", guardar_personaje)
    app.router.add_get("/personajes", personajes)
    app.router.add_get("/estado", estado)
    app.router.add_post("/eliminar", eliminar_personaje)
    app.router.add_post("/voz", oir_voz)
    app.router.add_get("/claves", claves)
    app.router.add_post("/claves", claves)
    app.router.add_get("/", M.archivo)
    app.router.add_get("/{archivo:.+}", M.archivo)
    runner = web.AppRunner(app)
    await runner.setup()
    try:
        await web.TCPSite(runner, "127.0.0.1", M.PUERTO).start()
    except OSError:
        M.salir_con_error("Ya hay un personaje abierto en otra ventana negra. Ciérralo y vuelve a abrir este.")
    p, problema = ficha.leer()
    usar_personaje(p)
    M.VOZ = await M.motor_voz.preparar(M.VOZ, M.aviso) or M.VOZ
    print("=" * 60)
    print(f" {YO['nombre']} · {J['nombre']} · listo")
    print(f" Ver el juego:        http://localhost:{M.PUERTO}")
    if M.MODO != "live":
        print(f" Cambiar personaje:   http://localhost:{M.PUERTO}/probador.html")
    print(f" Cambiar claves:      http://localhost:{M.PUERTO}/claves.html")
    print(f" Dirección para OBS:  http://127.0.0.1:{M.PUERTO}/visor.html?live=1")
    print(f" Modo:                {M.MODO}")
    print(f" IA:                  {', '.join(p['nombre'] for p in M.PROVEEDORES) or 'ninguna (solo frases de respaldo)'}")
    print(f" Voz:                 {M.VOZ}")
    print(f" Registro:            carpeta registro, archivo {REGISTRO.name}")
    print(f" Regalo grande desde: {REGALO_GRANDE} monedas")
    print("=" * 60)
    if problema:
        M.aviso(problema)
    async with aiohttp.ClientSession() as SESION:
        M.procesar_evento, M.consola = procesar_evento, consola
        fondo = [asyncio.create_task(hablar_solo())]
        if M.MODO == "live":
            fondo.append(asyncio.create_task(M.escuchar_tikfinity(SESION)))
        # La primera vez abre la página de las claves; en prueba abre el juego. En live no, para no oír doble con OBS
        if M.CONF.get("ABRIR_NAVEGADOR", "si") != "no" and (not M.PROVEEDORES or M.MODO != "live"):
            tarea(asyncio.to_thread(webbrowser.open, f"http://localhost:{M.PUERTO}" + ("" if M.PROVEEDORES else "/claves.html")))
        await M.consola_segura()
        for t in fondo + list(M.tareas_sueltas):
            t.cancel()
    await runner.cleanup()


def confirmar_personaje():
    """En live se confirma quién sale antes de empezar, porque después ya no se cambia."""
    actual, _ = ficha.leer()
    otros = [p for p in ficha.guardados() if p["texto"].strip() != actual["texto"].strip()][:15]
    if n := juegos.preguntar_personaje(actual["nombre"], [p["nombre"] for p in otros]):
        ficha.RUTA.write_text(otros[n - 1]["texto"], encoding="utf-8")


if __name__ == "__main__":
    if M.MODO == "live":
        confirmar_personaje()
    try:
        asyncio.run(principal())
    except KeyboardInterrupt:
        pass
