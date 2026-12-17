# Observaciones de calidad

Dashboard de consulta documental conectado a Neon. El repositorio contiene código, no los documentos, sustentos ni datos de evaluaciones. El servidor consulta una vista de solo lectura en cada acceso; refrescar la página recupera el último paquete evaluado y el historial disponible.

## Despliegue
- Vercel: proyecto enlazado a este repositorio, rama main, Node.js 22.
- DATABASE_URL: URI del rol dedicado de solo lectura con acceso exclusivo a observaciones_web.snapshot.
- DASHBOARD_ACCESS_KEY: contraseña aleatoria (mínimo 24 caracteres) para el usuario web trigo. Guardar ambas variables en Vercel y nunca en Git. El acceso se realiza mediante autenticación HTTP Basic sobre HTTPS.
- database/setup.sql define la vista; ejecutar una sola vez por un administrador autorizado de Neon. Crear un rol LOGIN sin membresías ni privilegios de escritura y conceder únicamente USAGE sobre el esquema y SELECT sobre la vista.

El dashboard no altera datos, no ejecuta pruebas del sistema ni certifica conformidad. Los cambios de evaluación se registran en Neon por el proceso autorizado.
