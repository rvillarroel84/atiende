# Atiende

Agente virtual de atención al cliente para negocios chicos y medianos en Bolivia. El dueño carga la información de su local y obtiene un agente que responde en español. Lo que no está en la ficha pasa a una persona.

El nombre vive en `src/config.ts`.

## Cómo correrlo

```bash
npm install
npm test
npm run dev
```

Abre `http://localhost:5173`. No hace falta backend ni claves.

## Recorrido

1. **Inicio.** Propuesta en una línea, chat de ejemplo animado y el botón «Pruébalo con tu negocio».
2. **Alta en 3 pasos.** Nombre y rubro, horario y ubicación, preguntas, precios y notas. Viene precargada la Farmacia San Martín, de Santa Cruz, para probar sin escribir.
3. **Vista previa.** Chat parecido a WhatsApp. El cliente pregunta y el agente contesta solo con la ficha.
4. **Fuera de la ficha.** Por ejemplo «¿Hacen análisis de sangre?». El agente avisa que lo pasa con una persona y la conversación queda en la bandeja como Pendiente.
5. **Bandeja.** Estados Resuelto por IA, Pendiente y Atendido. Se abre una conversación y se responde como persona del local.
6. **Panel y planes.** Conversaciones, porcentaje resuelto por la IA y tiempo de respuesta. Los precios en Bs están marcados como ejemplo.

## Qué está simulado

- Las respuestas salen de `answer(question, knowledge)` en `src/engine.ts`: coincidencia de palabras y similitud simple sobre la ficha. Ahí se enchufa un modelo de lenguaje después. Hoy no llama a ningún servicio.
- Todo vive en `localStorage` de este navegador.
- La farmacia, las conversaciones iniciales y los precios son ejemplos. No es un negocio real.
- No hay WhatsApp, cobros, usuarios ni envío de mensajes.
