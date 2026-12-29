# -*- coding: utf-8 -*-
"""
Memoria del personaje: a quién ya conoce. Guarda lo mínimo y nunca lo que la gente escribe.
No necesitas editar este archivo: se elige en configuracion.txt con MEMORIA = live, siempre o no.
"""
import json
import time

HORAS_ENTRE_LIVES = 3      # si alguien vuelve después de este tiempo, cuenta como otro live
DIAS_GUARDADOS = 90
MAXIMO_PERSONAS = 5000


class Memoria:
    def __init__(self, modo, ruta, ahora=time.time):
        self.modo = modo if modo in ("live", "siempre", "no") else "live"
        self.ruta = ruta
        self.ahora = ahora
        self.personas = {}         # @usuario -> nombre, regalos, lives, ultima
        self.sesion = {}           # solo de este live: @usuario -> regalos, ultima, saludado
        self.cambios = False
        if self.modo == "siempre" and ruta.is_file():
            try:
                datos = json.loads(ruta.read_text(encoding="utf-8"))
                limite = ahora() - DIAS_GUARDADOS * 86400
                self.personas = {u: d for u, d in datos.items() if d.get("ultima", 0) > limite}
            except Exception:
                self.personas = {}     # archivo dañado: empieza de cero

    def anotar(self, usuario, nombre, regalo=False):
        """Registra una visita o un regalo. Devuelve una nota para la IA, o None si no hay nada que valga la pena decir."""
        if self.modo == "no" or not usuario:
            return None
        t = self.ahora()
        antes = self.personas.get(usuario)
        nuevo_live = antes is not None and t - antes["ultima"] > HORAS_ENTRE_LIVES * 3600
        p = self.personas.setdefault(usuario, {"nombre": nombre, "regalos": 0, "lives": 1, "ultima": t})
        s = self.sesion.setdefault(usuario, {"regalos": 0, "ultima": t})
        ausencia = t - s["ultima"]
        if nuevo_live:
            p["lives"] += 1
        nota = None
        if regalo:
            p["regalos"] += 1
            s["regalos"] += 1
            if s["regalos"] in (2, 3) or (s["regalos"] > 3 and s["regalos"] % 5 == 0):
                nota = f"en este live ya te había mandado regalos; con este van {s['regalos']}"
        if nuevo_live:
            dias = int((t - antes["ultima"]) // 86400)
            cuando = "hoy más temprano" if dias == 0 else "ayer" if dias == 1 else f"hace {dias} días"
            nota = f"ya te conoce: vino a otro live tuyo {cuando}"
        elif ausencia > 1200 and nota is None:
            nota = "ya había estado aquí hace un rato y volvió"
        p.update(nombre=nombre, ultima=t)
        s["ultima"] = t
        self.cambios = True
        return nota

    def guardar(self):
        if self.modo != "siempre" or not self.cambios:
            return
        if len(self.personas) > MAXIMO_PERSONAS:
            recientes = sorted(self.personas.items(), key=lambda x: x[1]["ultima"])[-MAXIMO_PERSONAS:]
            self.personas = dict(recientes)
        temporal = self.ruta.with_suffix(".tmp")
        temporal.write_text(json.dumps(self.personas, ensure_ascii=False, indent=1), encoding="utf-8")
        temporal.replace(self.ruta)
        self.cambios = False

    def borrar(self):
        cuantas = len(self.personas)
        self.personas, self.sesion, self.cambios = {}, {}, False
        self.ruta.unlink(missing_ok=True)
        return cuantas
