# Observaciones de calidad

Dashboard de consulta documental conectado a Neon. El repositorio contiene código, no los documentos, sustentos ni datos de evaluaciones. El servidor consulta una vista de solo lectura en cada acceso; refrescar la página recupera el último paquete evaluado y el historial disponible.

## Despliegue
- Vercel: proyecto enlazado a este repositorio, rama main, Node.js 22.
- DATABASE_URL: URI del rol dedicado de solo lectura con acceso exclusivo a observaciones_web.snapshot.
- En Settings → Deployment Protection, activar **Vercel Authentication / All Deployments** y proteger todos los dominios (sin excepciones públicas ni enlaces de acceso compartidos). El usuario accede con su cuenta habitual de Vercel; el dashboard no solicita una contraseña propia.
- Solo después de verificar la protección de producción, definir `DASHBOARD_PROTECTION=vercel` (indicador no secreto de configuración; no autentica por sí mismo). Definir `DATABASE_URL` como variable sensible en Production. Mantener ambas variables fuera de Git y redeplegar.
- No activar el indicador si la protección de Vercel está deshabilitada. Probar la URL en una ventana privada: debe solicitar autenticación de Vercel antes de devolver datos.
- database/setup.sql define la vista; ejecutar una sola vez por un administrador autorizado de Neon. Crear un rol LOGIN sin membresías ni privilegios de escritura y conceder únicamente USAGE sobre el esquema y SELECT sobre la vista.

El dashboard no altera datos, no ejecuta pruebas del sistema ni certifica conformidad. Los cambios de evaluación se registran en Neon por el proceso autorizado.
