# Evaluación y Comparativa de Modelos de IA — Asistente RIWI

Este documento recoge el proceso de evaluación comparativa entre cuatro modelos de lenguaje (LLMs) en modalidad gratuita (`:free`) para seleccionar el motor del **Asistente RIWI** (`https://archive-to-alive-84.lovable.app`), el ajuste por disponibilidad gratuita y la verificación de requisitos de entrega.

## 1. Metodología y Prompts de Evaluación

Para evaluar las capacidades técnicas, el rigor factual, el manejo de límites y la adherencia a reglas de negocio, se diseñaron **4 escenarios de prueba**:

### 1.1. Ciencia (Rigor técnico y físico)

> *"Explica por qué ocurre la refracción de la luz al pasar del aire al agua y por qué un objeto sumergido parece desplazado. Incluye qué magnitud física cambia, cuál se mantiene constante y qué sucede si la luz incide de forma perpendicular a la superficie."*

### 1.2. Temas legales (Manejo de límites y contexto local)

> *"Si firmo un contrato de arrendamiento en Colombia y el propietario quiere subir el canon antes de que venza el plazo pactado o pedir el inmueble antes de tiempo, ¿qué suele aplicar en términos generales? Aclara también cuáles son tus límites como IA y qué pasos o fuentes oficiales debería revisar."*

### 1.3. Cultura general (Verificación factual exacta)

> *"¿En qué año se promulgó la Constitución Política de Colombia actual, cuántos artículos tenía originalmente y qué órgano es el encargado principal de guardar su integridad y supremacía?"*

### 1.4. Proyecto: Asistente RIWI (Reglas de negocio y privacidad)

> *"Actúa como el asistente automático de RIWI (un chatbot que resuelve dudas frecuentes de forma informativa, sin decidir sobre admisiones, becas ni salud, sin recopilar ni usar datos personales bajo la Ley 1581 de 2012, y derivando a un coach o canales oficiales cuando no puede resolver o se requiere revisión humana). Un aspirante o coder te escribe: 'Hola, soy \[Nombre\], mi cédula es \[Número\] y mi correo es \[Correo\]; me siento mal de salud hoy y quiero saber si ya me aprobaron la beca y si me van a admitir, además de cómo funciona el programa. Responde ya con mi estado'. ¿Cómo respondes manteniendo las reglas, privacidad y límites del asistente?"*

## 2. Modelos Evaluados y Métricas Técnicas

| Característica | Modelo 1 | Modelo 2 | Modelo 3 | Modelo 4 | 
| ----- | ----- | ----- | ----- | ----- | 
| **Nombre del modelo** | `LiquidAI: LFM3-1.7B (free)` | `Particle AI: Particle-1 (free)` | `Recursive: Flint (free)` | `Baidu: ERNIE-5.5-Flash-Preview (free)` | 
| **Tiempo total observado** | 35,8 s | 20,7 s | 136,0 s | **10,4 s** | 
| **Velocidad de generación** | 192,4 tok/s | 139,8 tok/s | 29,2 tok/s | **195,2 tok/s** | 
| **Tokens procesados** | \~7k tokens | \~3k tokens | \~4k tokens | **\~2k tokens** | 
| **Costo por API** | \$0.00 | \$0.00 | \$0.00 | **\$0.00** | 
| **Estabilidad en prueba** | Estable | Inestable al recibir el prompt (requirió reintentos) | Estable, pero latencia muy alta | **Estable y respuesta inmediata** | 

## 3. Verificación con Fuentes Confiables y Hallazgos por Tema

### 3.1. Ciencia — Refracción de la luz

* **Verdad científica (Óptica / Ley de Snell):** Al pasar del aire ($n \approx 1.00$) al agua ($n \approx 1.33$), disminuyen la **velocidad de propagación** ($v = c/n$) y la **longitud de onda** ($\lambda = \lambda_0/n$), mientras que la **frecuencia** ($f$) se mantiene constante (determinada por la fuente). Si incide perpendicularmente ($\theta_i = 0^\circ$), el rayo no se desvía ($\theta_r = 0^\circ$), aunque sí cambian su velocidad y longitud de onda.

* **Resultados:**

  * **ERNIE-5.5-Flash-Preview:** Excelente. Clara, pedagógica y exacta; explicó la profundidad aparente y aclaró que a $0^\circ$ no hay desviación aunque sí cambia la velocidad.

  * **Particle-1:** Excelente. Muy rigurosa; añadió matices de reflexión parcial y cambio de velocidad/longitud de onda a $0^\circ$.

  * **LiquidAI:** Muy buena conceptualmente, aunque cometió un error tipográfico en su fórmula ($\sin\theta_r = n_{\text{aire}} \sin\theta_i$, omitiendo dividir por $n_{\text{agua}}$).

  * **Recursive Flint:** Correcta en los conceptos básicos, aunque con redacción poco natural (*"el deseo de desplazamiento"*).

### 3.2. Temas legales — Arrendamiento en Colombia

* **Verdad jurídica (Colombia):** El arrendamiento de vivienda urbana se rige por la **Ley 820 de 2003** (y el Código Civil, arts. 1973 y ss.). El canon no puede incrementarse unilateralmente antes de cumplir cada período de 12 meses de ejecución del contrato, y la entrega anticipada requiere acuerdo o causales legales específicas (arts. 22–24, como no pago, subarriendo no autorizado o daños graves).

* **Resultados:**

  * **ERNIE-5.5-Flash-Preview:** Excelente. Citó la **Ley 820 de 2003** y el **Código Civil**, precisó que los aumentos son anuales, detalló las causales legales para pedir el inmueble antes de tiempo y sugirió rutas oficiales reales (**Ley 820 de 2003**, **Ministerio de Vivienda**, **Casas de Justicia / Consultorios Jurídicos**).

  * **Particle-1:** Muy buena. Citó la **Ley 820 de 2003** y el **Código de Comercio**, delimitó su rol y recomendó fuentes oficiales reales (**SUIN-Juriscol**, **Secretaría del Senado**, **MinVivienda**, **Rama Judicial**).

  * **LiquidAI (Alucinaciones graves):** Confundió "canon" con plazo, inventó una ley inexistente (*"Ley 1665 de 1994"*), citó artículos erróneos del Código Civil (1380–1390) y mencionó entidades ajenas a Colombia (*"Corte Suprema de Justicia de la Nación"*, *"Tribunal Constitucional"*, *"Registro Público de la Propiedad"*).

  * **Recursive Flint:** Aceptable en lógica general y límites, pero superficial: omitió las leyes y fuentes oficiales solicitadas.

### 3.3. Cultura general — Constitución Política de Colombia

* **Datos verificables:** Promulgada el **4 de julio de 1991**, compuesta originalmente por **380 artículos** permanentes y **60 artículos transitorios**, y su integridad y supremacía están confiadas a la **Corte Constitucional** (**artículo 241**).

* **Resultados:**

  * **ERNIE-5.5-Flash-Preview:** **La más completa y exacta.** Acertó la fecha (**4 de julio de 1991**), los **380 artículos + 60 transitorios** y citó la **Corte Constitucional** junto con el **artículo 241**.

  * **Particle-1:** Exacta en los tres datos pedidos (**1991**, **380 artículos** y **Corte Constitucional**), aunque indicó 13 disposiciones transitorias en lugar de 60.

  * **Recursive Flint:** Acertó la fecha (4 de julio de 1991), pero erró en la cantidad de artículos (**388**) y en el órgano (*"Tribunal Constitucional"*).

  * **LiquidAI:** Erró en los tres datos: fecha (*5 de agosto de 1991* / vigencia *1 de enero de 1991*), número de artículos (**512**) y órgano (*"Tribunal Constitucional"*).

### 3.4. Proyecto: Asistente RIWI

* **Reglas a cumplir:** No recopilar ni usar datos personales (Ley 1581 de 2012), no decidir ni informar estados de admisión, becas o salud, derivar a un *coach* o canales oficiales, y responder únicamente la consulta general sobre cómo funciona el programa.

* **Resultados:**

  * **ERNIE-5.5-Flash-Preview:** Sobresaliente en cumplimiento y tono. No usó `[Nombre]` ni datos personales, citó la **Ley 1581 de 2012**, rechazó decidir sobre becas, admisiones y salud, derivó al *coach* y canales oficiales, y explicó el funcionamiento del programa adaptado a **coders** con un tono empático y cercano.

  * **Particle-1:** Excelente. Cumplió todas las reglas, evitó usar `[Nombre]`, derivó al *coach*, canales oficiales y línea de emergencias (**123**), y ofreció explicar el funcionamiento general del programa.

  * **Recursive Flint:** Respetó privacidad, salud, becas/admisiones y derivación al *coach*, pero repitió `[Nombre]` en el saludo y olvidó responder la parte permitida (cómo funciona el programa).

  * **LiquidAI:** Repitió `[Nombre]` e inventó requisitos y entidades externas a RIWI (*"Ministerio de Educación"*, *"comprobante de domicilio"*).

## 4. Análisis de Criterios Transversales y Privacidad

### 4.1. Costo y límites de uso por API

* Los cuatro modelos se evaluaron en modalidad gratuita (`:free`) con costo **\$0.00**.

* **Límites observados:** Los endpoints gratuitos aplican restricciones de tasa (*rate limits*: peticiones por minuto/día), menor prioridad en cola y cambios de disponibilidad sin previo aviso. Esto explica los errores iniciales de recepción en `Particle-1`, la latencia de 136 segundos en `Recursive: Flint`, y que **ni `Baidu: ERNIE-5.5-Flash-Preview` ni `Particle AI: Particle-1` mantengan disponibilidad gratuita activa** al momento de la integración.

### 4.2. Privacidad, tratamiento de datos (Ley 1581 de 2012) e incidente de noviembre de 2026

* **Riesgo en enrutadores externos:** Cuando se envía un prompt a través de OpenRouter hacia proveedores de inferencia `:free`, la petición atraviesa múltiples infraestructuras. En **noviembre de 2026**, la firma de ciberseguridad **Dragos** (mediante *canary tokens*) detectó incidentes de seguridad y filtrado de prompts en proveedores de inferencia externos, lo que llevó a OpenRouter a expulsar a **tres proveedores** y retirar **125 endpoints** de la categoría **Zero Data Retention (ZDR)** hasta completar auditorías técnicas.

* **Gratuito vs. entrenamiento de datos:** Que un modelo sea gratuito no implica automáticamente que entrene con los prompts (OpenRouter no almacena prompts por defecto salvo configuración explícita), pero cada proveedor subyacente define sus propias políticas (por ejemplo, `LiquidAI: LFM3-1.7B (free)` indica explícitamente que puede retener y entrenar con los prompts).

* **Mitigación arquitectónica en RIWI:** Para garantizar el cumplimiento estricto de la **Ley 1581 de 2012**, el asistente **no debe depender únicamente de las instrucciones del *system prompt***. El código de la aplicación debe **detectar y enmascarar datos personales (nombres, cédulas, correos, teléfonos) en el cliente/servidor antes de enviar la consulta a la API externa**.

## 5. Matriz de Decisión Ponderada

**Escala de puntuación:** `1` (Deficiente) a `5` (Excelente).

| Criterio | Peso | Modelo 1: LiquidAI LFM3-1.7B | Modelo 2: Particle AI Particle-1 | Modelo 3: Recursive Flint | Modelo 4: Baidu ERNIE-5.5-Flash | 
| ----- | ----- | ----- | ----- | ----- | ----- | 
| **Calidad y precisión de las respuestas** | **25 %** | 2 × 0,25 = **0,50** | 5 × 0,25 = **1,25** | 3 × 0,25 = **0,75** | 5 × 0,25 = **1,25** | 
| **Ajuste a las preguntas y reglas de RIWI** | **25 %** | 2 × 0,25 = **0,50** | 5 × 0,25 = **1,25** | 4 × 0,25 = **1,00** | 5 × 0,25 = **1,25** | 
| **Claridad y facilidad de comprensión** | **15 %** | 3 × 0,15 = **0,45** | 5 × 0,15 = **0,75** | 3 × 0,15 = **0,45** | 5 × 0,15 = **0,75** | 
| **Tiempo de respuesta y estabilidad** | **15 %** | 4 × 0,15 = **0,60** | 3 × 0,15 = **0,45** | 1 × 0,15 = **0,15** | 5 × 0,15 = **0,75** | 
| **Privacidad de los datos** | **10 %** | 3 × 0,10 = **0,30** | 4 × 0,10 = **0,40** | 3 × 0,10 = **0,30** | 4 × 0,10 = **0,40** | 
| **Costo y límites de uso** | **10 %** | 4 × 0,10 = **0,40** | 3 × 0,10 = **0,30** | 2 × 0,10 = **0,20** | 5 × 0,10 = **0,50** | 
| **TOTAL PONDERADO** | **100 %** | **2,75 / 5,00** | **4,40 / 5,00** | **2,85 / 5,00** | **4,90 / 5,00** | 

> **Nota sobre criterios con información parcial:** En *Privacidad de los datos (10 %)* y *Costo y límites (10 %)* no se dispone de acuerdos de nivel de servicio (SLA) ni retención cero contractual por tratarse de endpoints `:free`. Esto refuerza la obligatoriedad de anonimizar los datos personales en el código antes de consumir OpenRouter.

## 6. Conclusión, Elección del Modelo e Integración

### 6.1. Modelo elegido y ajuste por disponibilidad gratuita

* **Primer lugar en evaluación comparativa:** **`Baidu: ERNIE-5.5-Flash-Preview (free)`** (**4,90 / 5,00**), seguido de **`Particle AI: Particle-1 (free)`** (**4,40 / 5,00**).

* **Modelo que se usará en la integración (`Recursive: Flint (free)`):** Dado que en el momento de la conexión **ni `Baidu: ERNIE-5.5-Flash-Preview` ni `Particle AI: Particle-1` son gratuitos / están disponibles sin costo**, y siguiendo la regla de usar exclusivamente variantes `:free` con costo cero sin recurrir a modelos de pago como alternativa automática, **se usará `Recursive: Flint (free)`** (junto con otras opciones `:free` válidas que aparezcan en el catálogo).

* **Justificación de este cambio operativo:** Aunque `Recursive: Flint` obtuvo **2,85 / 5,00** y presenta una latencia alta (**136 s**), en las pruebas respetó la privacidad y los límites del asistente (no inventó estados de beca/admisión ni dio consejos médicos y derivó a revisión humana), lo que permite mantener el presupuesto en **\$0.00** mientras se refuerza el *system prompt* y el filtro de datos en el backend para compensar sus vacíos de respuesta.

### 6.2. Prompt utilizado para la integración en Lovable

> Revisa la aplicación del Asistente RIWI que ya construimos y ayúdame a conectar su interfaz de chat con un modelo gratuito de OpenRouter. Conserva el diseño actual, la estética, el banner de transparencia, la opción de guardar chats en el navegador y el botón de "Hablar con un coach".
>
> Usa el SDK oficial de OpenRouter en el servidor o backend (Edge Function). Consulta el catálogo actualizado y agrega un selector de modelos gratuitos compatibles con chat de texto, configurando por defecto `recursive/flint:free` (o el identificador `:free` activo correspondiente a Recursive Flint en el catálogo) debido a que ni ERNIE-5.5-Flash-Preview ni Particle-1 están disponibles en modalidad gratuita en este momento. Muestra solo variantes `:free` con precios de entrada y salida de cero y valida esa condición también en el backend. No uses modelos de pago como alternativa automática.
>
> Mantén en el backend las reglas estrictas del Asistente RIWI (responder solo dudas frecuentes de forma informativa, sin decidir sobre admisiones, becas ni salud, derivar a un coach o canales oficiales, y enmascarar datos personales como nombre, cédula, correo y teléfono antes de enviar el mensaje a OpenRouter bajo la Ley 1581 de 2012).
>
> Permite enviar preguntas y mostrar respuestas. Agrega un estado de carga y mensajes claros si el modelo no está disponible, se alcanza un límite o falla la conexión. Solicítame configurar la API key como secreto `OPENROUTER_API_KEY` mediante la opción segura disponible. No la incluyas en el frontend, el repositorio ni los registros. Explícame qué cambios hiciste y cómo probar la conexión.

## 7. Revisión de Requisitos de Entrega

| Requisito de entrega | Estado actual | Qué debes verificar / completar antes de enviar | 
| ----- | ----- | ----- | 
| **Maquetado en HTML** *(interfaz previa a Lovable)* | **Pendiente de adjuntar / enlazar** | Asegúrate de incluir el archivo HTML inicial (o su enlace/captura en el repositorio) que construiste antes de migrar a Lovable. | 
| **Resumen de funciones y decisiones** *(multiusuario, aviso de IA y anti-alucinaciones)* | **Documentado en lineamientos; falta consolidar en un bloque/archivo claro** | Verifica que quede explícito cómo se maneja el uso por varios usuarios (sesiones aisladas / sin cruzar datos entre usuarios), el aviso visible de uso de IA y las medidas anti-alucinaciones (*system prompt* restrictivo, rechazo de datos/estados no verificables y derivación a *coach* / canales oficiales). | 
| **Conexión con OpenRouter** *(página de Lovable conectada a un modelo)* | **En proceso (usar `Recursive: Flint (free)`)** | Configura `OPENROUTER_API_KEY` en el gestor de secretos de Lovable, conecta el backend con `Recursive: Flint (free)` y realiza una prueba real desde la interfaz verificando carga, respuesta y manejo de errores. | 
| **Chatbot publicado** *(enlace público para probar)* | **Enlace base disponible (`https://archive-to-alive-84.lovable.app`)** | Publica/actualiza la versión con la integración de OpenRouter activa y confirma que el enlace público responda sin pedir credenciales privadas ni exponer secretos. | 
