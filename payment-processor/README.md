# Payment Processor

**Desarrollado por:** Desarrollador Senior (Backend)

Implementación mínima, robusta y mantenible de un procesador de pagos pensada como plantilla para pruebas, demos y como base para producción.

## Requisitos previos

- Python 3.9 o superior.
- `pip` disponible.
- Recomendado: entorno virtual (`venv`) o similar.
- Dependencias Python (pinchar versiones en `requirements.txt` para entornos reproducibles):
  - `fastapi`
  - `uvicorn`
  - `pydantic`

## Instalación

Pasos desde la raíz del proyecto.

Windows (PowerShell):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
```

Linux / macOS (bash):

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

Si no tienes `requirements.txt` disponible:

```bash
pip install fastapi uvicorn pydantic
```

> Nota: en producción usa builds reproducibles y fijos (locks), y despliega en contenedores o máquinas gestionadas.

## Ejecutar el servidor

Desarrollo (recarga automática):

```bash
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

Producción: ejecutar detrás de un proxy (nginx), habilitar TLS, y no usar `--reload`.

La API estará disponible en `http://127.0.0.1:8001` y la documentación interactiva en `http://127.0.0.1:8001/docs`.

## Endpoints

POST `/process-payment`
- Body (JSON):

```json
{ "amount": 100.0 }
```

- Respuesta 200:

```json
{ "status": "approved" }
```

- Error 400 si `amount` <= 0:

```json
{ "detail": "El monto debe ser mayor a cero" }
```

Ejemplo con `curl`:

```bash
curl -s -X POST "http://127.0.0.1:8001/process-payment" -H 'Content-Type: application/json' -d '{"amount":100}'
```

## Diseño y decisiones técnicas (resumen del desarrollador senior)

- FastAPI elegido por rendimiento, tipado y documentación automática.
- Pydantic para validación y modelos como contrato API.
- Uvicorn como servidor ASGI ligero y eficiente.
- Contract-first: validación temprana y errores explícitos para evitar efectos colaterales.
- Separación de responsabilidades: la lógica de negocio debe estar desacoplada del controlador HTTP para facilitar pruebas y sustitución por gateways reales.
- Observabilidad: recomendar logging estructurado, métricas y tracing (OpenTelemetry).
- Seguridad: TLS, rate-limiting, cabeceras de seguridad y saneamiento de inputs en producción.
- Calidad: usar `pytest`, `mypy`, `black`, `isort` y un pipeline CI que verifique lint, tipos y tests.
- Dependencias: fijar versiones en `requirements.txt` y usar builds reproducibles.

## Qué hace (visión del implementador)

- Valida que `amount` > 0 y devuelve `HTTP 400` si no.
- Implementación actual: comportamiento determinista para pruebas — siempre devuelve `approved` para peticiones válidas.
- Diseño pensado para evolucionar: extraer la decisión de aprobación a una interfaz (`PaymentGateway`) y proveer adaptadores (simulado, probabilístico, integración con PSP real).

Ejemplo rápido para restaurar una simulación probabilística (solo para experimentos):

```python
import random
approved = random.random() < 0.8
status = "approved" if approved else "rejected"
```

## Recomendaciones inmediatas (priorizadas)

- Añadir `requirements.txt` con versiones fijadas.
- Implementar pruebas unitarias e integración con `pytest`.
- Añadir `Dockerfile` y artefactos de despliegue reproducibles.
- Integrar logging, métricas y tracing.
- Añadir pipeline CI que ejecute tests, mypy y linters.

---

Documento creado y mantenido por un desarrollador senior: decisiones orientadas a mantenibilidad, seguridad y calidad.

¿Quieres que genere `requirements.txt`, tests básicos o un `Dockerfile` ahora?