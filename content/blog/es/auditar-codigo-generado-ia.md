---
title: Cómo audito el código que escribe un modelo
description: "Cómo auditar código generado por IA antes de aprobarlo: validación de entrada, contratos, errores, dependencias nuevas, secretos filtrados y pruebas que faltan"
date: 2026-10-26
lang: es
translationKey: auditar-codigo-ia
tags: [IA aplicada]
draft: false
---

Uso modelos de lenguaje todos los días y me ahorran horas de trabajo mecánico. El problema empieza cuando alguien copia lo que devolvió el chat, ve que no arrojó error en su pantalla y lo sube directo a producción. Los modelos escriben código convincente incluso cuando está mal hecho.

## Los seis puntos que reviso antes de aprobar un cambio

- **Validación de entrada:** qué pasa si el usuario envía un campo vacío, texto enorme o caracteres raros. Si el código asume que el dato siempre llega bien, tarde o temprano alguien lo rompe.
- **Contratos de datos:** confirmo que los nombres de campos, tipos y códigos de respuesta coincidan con lo que esperan el frontend y los demás servicios para no romper integraciones existentes.
- **Manejo de errores:** evito bloques vacíos que esconden fallas silenciosas y me aseguro de que, si algo falla, quede un registro útil sin exponer trazas internas al usuario final.
- **Dependencias:** los modelos a veces inventan librerías o sugieren paquetes abandonados para resolver algo que el lenguaje ya trae nativo. Menos dependencias significa menos fallos futuros.
- **Secretos y permisos:** ninguna clave fija en el código, ningún acceso más amplio del necesario y consultas siempre parametrizadas para cerrar inyecciones SQL.
- **Pruebas reales:** no basta con probar el caso feliz. Hay que verificar bordes, entradas inválidas y comprobar que no se rompió nada que ya funcionaba.

## Un ejemplo típico de lo que atrapa una revisión

Es muy común que un modelo sugiera armar una consulta SQL metiendo variables directo en el texto, pidiendo todas las columnas y sin límite de resultados. En una base chica de prueba parece funcionar perfecto; en producción abre una vulnerabilidad seria y puede tumbar la memoria del servidor si un cliente tiene miles de registros.

La velocidad con la que se genera una función no sirve de nada si luego pasas dos días recuperando datos o explicándole a un cliente por qué el sistema dejó de responder.

## Qué gana la empresa con esta disciplina

El equipo aprovecha la velocidad de la IA para entregar funciones antes, pero sin convertir el sistema en una caja negra llena de parches. El código sigue siendo legible, seguro y mantenible por cualquier persona del equipo meses después.
