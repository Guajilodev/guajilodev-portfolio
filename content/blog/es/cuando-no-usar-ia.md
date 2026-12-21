---
title: Cuándo no usar IA
description: "Cuándo no usar IA en un sistema en producción: el problema antes que la herramienta, casos donde el modelo estorba y qué preguntar antes de integrar uno"
date: 2026-10-26
lang: es
translationKey: cuando-no-usar-ia
tags: [IA aplicada]
draft: false
---

Últimamente parece que si un proyecto no tiene un chat con inteligencia artificial metido a la fuerza, no sirve. En la práctica he visto empresas gastar presupuesto integrando modelos de lenguaje para resolver problemas que se arreglaban en veinte minutos con una consulta SQL decente o una regla de negocio clara.

## Un prompt no arregla una base de datos lenta

Si un reporte financiero tarda cuatro minutos en abrir, el problema no se resuelve poniéndole un asistente conversacional encima para que «resuma los datos». El problema suele ser una tabla con millones de registros sin índices, consultas mal armadas o información duplicada en tres lados distintos. Arreglar el índice hace que la pantalla abra en dos segundos y cuesta cero en llamadas de API.

## Tres señales claras de que no necesitas IA todavía

- **El proceso ni siquiera está definido:** si dentro de la empresa nadie se pone de acuerdo en cómo se aprueba una factura o cómo se clasifica un reclamo, un modelo solo va a automatizar el desorden más rápido.
- **La tarea ocurre muy pocas veces:** si algo se hace una vez al mes y toma diez minutos a una persona o a un script determinista, mantener una integración con IA sale más caro que el tiempo que ahorra.
- **Necesitas resultados 100 % exactos y repetibles:** cálculos contables, reglas fiscales o validaciones estrictas se hacen con código tradicional. Los modelos predicen texto probable, no garantizan aritmética exacta por sí solos.

Si alguien te asegura que meter un modelo de lenguaje arregla datos desordenados, pregúntale quién va a pagar la factura mensual cuando el problema de fondo siga intacto.

## Cuándo sí vale la pena integrarla

La IA brilla cuando hay volumen repetitivo de texto desordenado: clasificar tickets entrantes, extraer campos de correos o PDFs variados y preparar borradores que luego revisa una persona. Ahí sí le devuelve horas reales al equipo y el retorno es evidente sin inventar números mágicos.
