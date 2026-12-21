---
title: Cómo apliqué el OWASP Top 10 en este sitio
description: "Cómo apliqué el OWASP Top 10 en un sitio estático: CSP en cabeceras y no en meta, fuentes autoalojadas, cero dependencias, nada de innerHTML y qué queda afuera"
date: 2026-10-26
lang: es
translationKey: owasp-top-10
tags: [Seguridad]
draft: false
---

Cuando alguien escucha «sitio estático» suele asumir que no hay nada que proteger porque no existe base de datos ni login. Es una verdad a medias, y las verdades a medias suelen terminar en problemas absurdos. Aunque una página solo entregue HTML, CSS y JavaScript, sigue ejecutándose en el navegador de quien la visita.

## Qué sí se puede proteger (y cómo ayuda a quien navega)

El objetivo de aplicar criterios de seguridad como el OWASP Top 10 en una web sencilla no es presumir siglas, sino garantizar que el visitante vea exactamente el contenido que publicaste y no un script colado por un tercero.

- **Política de seguridad de contenido (CSP):** define desde qué orígenes puede cargarse código, estilos o imágenes. Si mañana alguien intenta inyectar un script externo no autorizado, el navegador lo bloquea antes de ejecutarlo.
- **Cero dependencias innecesarias:** cada librería externa que agregas es código de otra persona corriendo en tu sitio. Usar HTML, CSS y JavaScript nativos reduce la superficie de ataque y hace que la página cargue rápido sin depender de servidores ajenos.
- **Cabeceras HTTP claras:** configurar encabezados como X-Content-Type-Options, Referrer-Policy y enlaces externos con rel="noopener noreferrer" evita fugas innecesarias de contexto y secuestro de pestañas.
- **Sin cookies ni rastreadores ocultos:** si no recolectas datos personales innecesarios, tampoco los expones. Menos datos guardados significa menos riesgo para el usuario y menos dolores de cabeza legales para la empresa.

## Lo que un sitio estático no puede resolver por sí solo

Aquí conviene ser honesto: las cabeceras HTTP y un HTML limpio no protegen el equipo infectado del visitante, no reemplazan la seguridad de tu cuenta en el proveedor de hosting ni te salvan si subes contraseñas o llaves privadas por error al repositorio.

La seguridad básica no requiere comprar herramientas caras: empieza por no subir basura, reducir dependencias y configurar bien el servidor que entrega tus archivos.

## Por qué le importa esto a un negocio

Un sitio corporativo o un portafolio con scripts rotos o inyectados daña la confianza en dos segundos. Mantener la arquitectura limpia hace que la web no se caiga, cargue rápido en cualquier conexión y no dependa de actualizar cincuenta paquetes cada semana para tapar fallas.
