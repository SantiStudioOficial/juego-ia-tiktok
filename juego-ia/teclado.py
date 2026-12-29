# -*- coding: utf-8 -*-
"""Renglón para escribir comandos en Windows: lo que escribes se queda abajo aunque salgan mensajes nuevos."""
import os
import shutil
import sys
import threading

try:
    import msvcrt
except ImportError:             # fuera de Windows se usa input() normal
    msvcrt = None

BORRAR = "\r\x1b[2K"


class Pantalla:
    """Reemplaza la salida normal: quita tu renglón, imprime el mensaje y lo vuelve a poner debajo."""
    def __init__(self, salida):
        self.salida, self.candado = salida, threading.RLock()
        self.escrito, self.pendiente, self.activo = "", "", False

    def renglon(self):
        ancho = max(20, shutil.get_terminal_size((100, 30)).columns - 4)
        return BORRAR + "> " + self.escrito[-ancho:]

    def write(self, texto):
        with self.candado:
            if not self.activo:
                return self.salida.write(texto)
            self.pendiente += texto
            if "\n" in self.pendiente:
                listo, self.pendiente = self.pendiente.rsplit("\n", 1)
                self.salida.write(BORRAR + listo + "\n" + self.renglon())
                self.salida.flush()
            return len(texto)

    def flush(self):
        self.salida.flush()

    def __getattr__(self, nombre):
        return getattr(self.salida, nombre)

    def pintar(self):
        with self.candado:
            self.salida.write(self.renglon())
            self.salida.flush()


pantalla, anteriores = None, []


def leer():
    """Espera a que escribas un comando y presiones Enter. Con la flecha hacia arriba vuelve el anterior."""
    global pantalla
    if not msvcrt or not sys.stdin.isatty():
        return input("> ")
    if not pantalla:
        os.system("")           # activa los códigos de pantalla en la consola clásica
        pantalla = sys.stdout = Pantalla(sys.stdout)
    pantalla.activo, lugar = True, len(anteriores)
    pantalla.pintar()
    while True:
        t = msvcrt.getwch()
        with pantalla.candado:
            if t in "\r\n":
                linea, pantalla.escrito = pantalla.escrito.strip(), ""
                pantalla.salida.write(BORRAR + "> " + linea + "\n" + ("> " if linea else BORRAR))
                pantalla.salida.flush()
                if linea and anteriores[-1:] != [linea]:
                    anteriores.append(linea)
                return linea
            if t == "\x03":                         # Ctrl + C
                return "salir"
            if t in "\x00\xe0":                     # flechas y teclas especiales mandan dos códigos
                flecha = msvcrt.getwch()
                if flecha in "HP" and anteriores:
                    lugar = max(0, min(len(anteriores), lugar + (-1 if flecha == "H" else 1)))
                    pantalla.escrito = anteriores[lugar] if lugar < len(anteriores) else ""
            elif t == "\b":
                pantalla.escrito = pantalla.escrito[:-1]
            elif t == "\x1b":                       # Esc borra todo
                pantalla.escrito = ""
            elif t.isprintable():
                pantalla.escrito += t
        pantalla.pintar()
