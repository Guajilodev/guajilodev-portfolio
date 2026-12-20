---
title: Cómo apliqué el OWASP Top 10 en este sitio
description: "Cómo apliqué el OWASP Top 10 en un sitio estático: CSP en cabeceras y no en meta, fuentes autoalojadas, cero dependencias, nada de innerHTML y qué queda afuera"
date: 2026-10-26
lang: es
translationKey: owasp-top-10
tags: [Seguridad]
draft: false
---

Este sitio no tiene backend ni formularios ni base de datos. Eso no lo vuelve seguro por defecto. Lo vuelve más chico de atacar, que es otra cosa.

Usé el OWASP Top 10 como lista de control, categoría por categoría. Es la lista de riesgos de seguridad web que publica la fundación OWASP. Algunas no aplican a un sitio estático y lo digo. Otras aplican más de lo que parece.

Aquí va lo que hice, por qué lo hice y lo que queda fuera de mi alcance.
