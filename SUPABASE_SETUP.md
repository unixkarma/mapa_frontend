# 🚀 Guía de Configuración: Migración a Supabase

Esta guía te ayudará a configurar Supabase como backend para tu Mapa de Seguridad de Ecuador.

## 📋 Requisitos Previos

- Una cuenta en [Supabase](https://supabase.com) (es gratis)
- Node.js y npm instalados

## 🔧 Paso 1: Crear Proyecto en Supabase

1. Ve a [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Haz clic en "New Project"
3. Completa los datos:
   - **Name**: `mapa-seguridad-ecuador` (o el nombre que prefieras)
   - **Database Password**: Elige una contraseña segura (guárdala!)
   - **Region**: Selecciona `South America (São Paulo)` para mejor latencia
   - **Pricing Plan**: Free (suficiente para empezar)
4. Haz clic en "Create new project"
5. Espera 2-3 minutos mientras se crea el proyecto

## 🗄️ Paso 2: Configurar la Base de Datos

### 2.1 Ejecutar el Script SQL

1. En tu proyecto de Supabase, ve a **SQL Editor** (en el menú lateral)
2. Haz clic en **"New query"**
3. Copia TODO el contenido del archivo `supabase-schema.sql` que se encuentra en la raíz de este proyecto
4. Pégalo en el editor SQL
5. Haz clic en **"Run"** (o presiona Ctrl/Cmd + Enter)
6. Deberías ver el mensaje: "Success. No rows returned"

### 2.2 Verificar la Configuración

Ejecuta esta consulta en el SQL Editor para verificar que todo funciona:

```sql
SELECT * FROM get_reportes_geojson();
```

Deberías ver datos de ejemplo en formato GeoJSON.

## 🔑 Paso 3: Obtener las Credenciales

1. Ve a **Settings** → **API** (en el menú lateral)
2. Busca estas dos credenciales:

   **Project URL** (algo como: `https://xxxxx.supabase.co`)
   **anon/public key** (una clave larga que empieza con `eyJ...`)

3. **¡IMPORTANTE!** No compartas estas claves públicamente

## ⚙️ Paso 4: Configurar Variables de Entorno

1. En la carpeta `frontend`, crea un archivo llamado `.env.local`:

```bash
touch .env.local
```

2. Abre `.env.local` y agrega tus credenciales:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
```

3. Reemplaza los valores con tus credenciales reales de Supabase

4. Guarda el archivo

## 🎨 Paso 5: Habilitar Realtime (Opcional pero Recomendado)

Para que el mapa se actualice automáticamente cuando se agregan nuevos reportes:

1. En Supabase, ve a **Database** → **Replication**
2. Busca la tabla `reportes`
3. Haz clic en el botón junto a `reportes` para habilitar Realtime
4. ¡Listo! Ahora tu mapa se actualizará en tiempo real

## 🚀 Paso 6: Ejecutar la Aplicación

1. Instala las dependencias (si no lo has hecho):

```bash
npm install
```

2. Inicia el servidor de desarrollo:

```bash
npm run dev
```

3. Abre tu navegador en [http://localhost:3000](http://localhost:3000)

4. ¡Deberías ver tu mapa funcionando con Supabase! 🎉

## 🧪 Paso 7: Probar la Funcionalidad

### Probar Visualización del Mapa
- Deberías ver los 5 reportes de ejemplo en el mapa
- Haz clic en los marcadores para ver los detalles

### Probar Creación de Reportes
1. Llena el formulario "Reportar Nuevo Incidente"
2. Haz clic en el mapa pequeño para seleccionar una ubicación
3. Haz clic en "Enviar Reporte"
4. Deberías ver el mensaje de éxito

### Verificar el Reporte en Supabase
1. Ve a **Table Editor** → **reportes** en Supabase
2. Deberías ver tu nuevo reporte
3. Nota que `verificado` está en `false`

### Verificar un Reporte (para que aparezca en el mapa)
1. En el Table Editor, haz clic en el reporte que creaste
2. Cambia el campo `verificado` de `false` a `true`
3. Guarda los cambios
4. **¡Si habilitaste Realtime!** El mapa se actualizará automáticamente
5. Si no, recarga la página y verás el nuevo marcador

## 📊 Funcionalidades Implementadas

✅ **Visualización de Reportes Verificados** - Solo se muestran reportes verificados
✅ **Creación de Nuevos Reportes** - Los usuarios pueden reportar incidentes
✅ **Actualización en Tiempo Real** - El mapa se actualiza automáticamente (si habilitaste Realtime)
✅ **Estadísticas Dinámicas** - Panel de estadísticas actualizado
✅ **Seguridad con RLS** - Row Level Security configurado
✅ **Datos Geográficos** - PostGIS para búsquedas geoespaciales eficientes

## 🔒 Seguridad y Verificación de Reportes

Por defecto, los reportes creados por usuarios tienen `verificado = false` y NO aparecen en el mapa hasta que un administrador los verifique manualmente en Supabase.

### Para Verificar Reportes:

**Opción 1: Manualmente en Supabase UI**
- Ve a Table Editor → reportes
- Cambia `verificado` de `false` a `true`

**Opción 2: Panel de Administración (Futuro)**
Puedes crear un panel de admin con autenticación para verificar reportes desde tu aplicación.

## 🎯 Próximos Pasos Opcionales

1. **Autenticación**: Agregar login para administradores
2. **Panel de Admin**: Interfaz para verificar/rechazar reportes
3. **Filtros**: Filtrar el mapa por tipo de crimen, fecha, ciudad
4. **Mapas de Calor**: Visualizar zonas con más incidentes
5. **Notificaciones**: Alertar cuando hay nuevos reportes en tu zona
6. **Export de Datos**: Descargar reportes en CSV/Excel

## ❓ Solución de Problemas

### Error: "No se pudieron cargar los reportes"
- Verifica que las variables de entorno en `.env.local` sean correctas
- Reinicia el servidor de desarrollo (`npm run dev`)
- Verifica que ejecutaste el script SQL completo

### Los reportes no aparecen en el mapa
- Solo aparecen reportes con `verificado = true`
- Verifica en Table Editor que hay reportes verificados

### El mapa no se actualiza en tiempo real
- Verifica que habilitaste Realtime para la tabla `reportes`
- Abre la consola del navegador, deberías ver mensajes de "📡 Actualización en tiempo real"

### Error 401 o 403
- Verifica que el `NEXT_PUBLIC_SUPABASE_ANON_KEY` sea correcto
- Asegúrate de usar el anon/public key, NO el service role key

## 📞 Soporte

Si tienes problemas:
1. Revisa la consola del navegador (F12) para ver errores
2. Verifica los logs en Supabase: **Logs** → **API**
3. Consulta la [documentación oficial de Supabase](https://supabase.com/docs)

## 🎉 ¡Felicidades!

Has migrado exitosamente tu backend de Django a Supabase. Ahora tienes:
- Backend completamente serverless
- Actualizaciones en tiempo real
- Escalabilidad automática
- Menos código que mantener

¡Disfruta tu aplicación mejorada! 🇪🇨
