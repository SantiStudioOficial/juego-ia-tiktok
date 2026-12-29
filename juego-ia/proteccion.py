# -*- coding: utf-8 -*-
"""
Protección contra bromas en el chat: símbolos raros, otros alfabetos y palabras repetidas
que algunas personas mandan para trabar a los bots de los lives.
No necesitas editar este archivo: las opciones están en configuracion.txt.
"""
import random
import re
import unicodedata

PALABRAS_MAXIMAS = 50      # una respuesta más larga se corta en la última frase completa
RISA = re.compile(r"(?:[jh]+[aeiou]+|k|x+d+|\W)+[jhs]?", re.I)

FRASES_BROMA = [
    "Creo que a alguien se le atoró el teclado.",
    "Ese mensaje está en un idioma que todavía no aprendo.",
    "Uy, eso parece que lo escribió un gato caminando sobre el teclado.",
    "Buen intento, pero aquí sigo.",
    "Ese mensaje me dejó más vueltas que respuestas.",
]


def solo_latino(texto):
    """Deja letras latinas (con acentos, ñ, ç, ã), números y signos comunes. Devuelve (texto, letras quitadas)."""
    salida, quitadas = [], 0
    for c in unicodedata.normalize("NFC", texto):
        # Letras decoradas (𝗵𝗼𝗹𝗮) pasan a normales. Símbolos como ㌔ se vuelven japonés y se quitan enteros
        n = unicodedata.normalize("NFKC", c)
        if len(n) <= 3 and all(x.isascii() or "À" <= x <= "ɏ" or x in "¡¿" for x in n) and n.isprintable():
            salida.append(n)
        else:
            salida.append(" ")
            # Los emojis y los signos invisibles no cuentan como broma; las letras y los símbolos con texto, sí
            if unicodedata.category(c)[0] == "L" or any(x.isalpha() for x in n):
                quitadas += 1
    return re.sub(r"\s+", " ", "".join(salida)).strip(), quitadas


def recortar_repeticiones(texto):
    """'holaaaaaa' -> 'holaa', 'jajajajaja' -> 'jajaja', 'de de de de' -> 'de de'."""
    t = re.sub(r"([^\W\d])\1{2,}", r"\1\1", texto)
    t = re.sub(r"([^\w\s])\1{3,}", r"\1\1\1", t)
    t = re.sub(r"(\w{2,8}?)\1{3,}", r"\1\1\1", t, flags=re.I)
    t = re.sub(r"\d{11,}", lambda m: m[0][:10], t)
    palabras = [p[:25] for p in t.split()]
    clave = lambda p: re.sub(r"\W", "", p).lower()
    for largo in range(1, 7):             # grupos de 1 a 6 palabras que se repiten seguidos
        salida = []
        for p in palabras:
            salida.append(p)
            a, b, c = (salida[-largo:], salida[-2 * largo:-largo], salida[-3 * largo:-2 * largo])
            if len(c) == largo and any(map(clave, a)) and \
                    list(map(clave, a)) == list(map(clave, b)) == list(map(clave, c)):
                del salida[-largo:]
        palabras = salida
    return " ".join(palabras)


def poca_variedad(texto):
    palabras = re.findall(r"\w+", texto.lower())
    return len(palabras) >= 12 and len(set(palabras)) / len(palabras) < 0.35


def limpiar_comentario(texto):
    """Devuelve (texto limpio, es_broma). Si el texto limpio queda vacío, no hay nada que contestar."""
    original = str(texto)[:600].strip()
    latino, quitadas = solo_latino(original)
    limpio = recortar_repeticiones(re.sub(r"https?://\S+|www\.\S+", " ", latino))
    # Una risa larga es normal, no una broma
    risa = len(original) < 80 and RISA.fullmatch(latino)
    broma = quitadas >= 12 and quitadas > len(latino)
    if not risa and len(latino) >= 30 and len(limpio) < len(latino) * 0.45:
        broma = True
    if poca_variedad(latino):
        broma = True
    if len(re.findall(r"\w", limpio)) < 2:
        limpio = ""
    return ("" if broma else limpio[:200]), broma


def respuesta_repetida(texto):
    """True si la IA cayó en el juego y contestó repitiendo palabras."""
    corto = recortar_repeticiones(texto)
    return poca_variedad(texto) or (len(texto) >= 30 and len(corto) < len(texto) * 0.7)


def acortar(texto, maximo=PALABRAS_MAXIMAS):
    """Si la respuesta es muy larga, la corta en la última frase completa que quepa."""
    if len(texto.split()) <= maximo:
        return texto
    salida, cuenta = [], 0
    for frase in re.findall(r"[^.!?]+[.!?]*", texto):
        n = len(frase.split())
        if cuenta + n > maximo:
            break
        salida.append(frase.strip())
        cuenta += n
    return " ".join(salida) or " ".join(texto.split()[:maximo]).rstrip(",;:") + "."


def frase_para_broma():
    return random.choice(FRASES_BROMA)
