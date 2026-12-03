# Sistema de Votación en Línea - UGEL Churcampa

## Descripción
Sistema web para elegir al representante provincial de Alcaldes Municipales Escolares (nivel secundaria), jurisdicción UGEL Churcampa, abarcando los 9 distritos y 24 candidatos.

## Arquitectura
- **Interfaz Pública**: `index.html` / `voting.html` - Voto de estudiantes
- **Interfaz de Administración**: `admin.html` - Carga y consulta de datos (protegida con PIN)
- **Persistencia**: `localStorage` del navegador (sitio estático GitHub Pages)
- **Despliegue**: GitHub Pages

## Advertencia sobre Persistencia en GitHub Pages
Dado que GitHub Pages sirve archivos estáticos sin backend, el sistema usa `localStorage` del navegador para:
- Almacenar los datos de los 24 candidatos
- Registrar los votos emitidos por cada votante (identificado por ID único)
- Resultados agregados en tiempo real dentro del mismo navegador

**Limitaciones:**
- Los votos se guardan en el navegador del usuario, no en una base de datos centralizada
- Si un usuario borra sus cookies/localStorage, los votos se pierden
- No hay consolidación en tiempo real entre diferentes dispositivos
- Cada usuario ve solo los votos emitidos en su propio navegador
- Para una consolidación centralizada se requeriría un backend externo (Node.js, PHP, etc.) con base de datos

**Recomendación:** Este sistema está diseñado para funcionar como una urna electrónica local por sesión. Para elecciones con cómputo oficial centralizado, se requiere un servicio backend.

## Estructuras de Datos

### 9 Distritos de Churcampa:
1. Churcampa
2. Ihuircancha
3. Augusto b. Leguía Sáenz
4. Leoncio Prado
5. Salvador...
(ver data/candidates.json para la lista completa)

### 24 Candidatos (por reemplazar desde la interfaz de admin):
- Cada candidato tiene: nombre, apellidos, distrito, institución educativa, lista/agrupación, foto/avatar opcional

## URLs/Rutas
- Votación pública: https://<username>.github.io/votacion-ugel-churcampa/ o index.html
- Carga/Administración: https://<username>.github.io/votacion-ugel-churcampa/admin.html?pin=<PIN>

## Instrucciones de Uso

### Para Votantes (público):
1. Abrir `index.html` o `voting.html`
2. Seleccionar el distrito y el candidato
3. Confirmar el voto (se generará un ID único para evitar duplicados en ese navegador)
4. El resultado se actualiza en tiempo real dentro de la misma vista

### Para Administración (carga de datos y resultados):
1. Abrir `admin.html?pin=<PIN_CONFIGURADO>`
2. Ingresar el PIN de acceso (por defecto: "UGEL2026" - configurable)
3. Usar pestañas para:
   - **Cargar datos**: Importar o editar los 24 candidatos
   - **Ver resultados**: Consultar votos en formato JSON/CSV
   - **Exportar**: Descargar resultados

## Desarrollo Local
1. Abrir `index.html` en cualquier navegador moderno
2. Los datos se guardan automáticamente en `localStorage`
3. Para reiniciar, borrar `localStorage` del sitio

## Despliegue en GitHub Pages
1. Este repositorio debe publicarse en GitHub
2. Habilitar GitHub Pages en la configuración del repositorio
3. La fuente se selecciona la rama `main` y carpeta `/root` (o `/` según configuración)
4. El sitio estará disponible en: `https://<username>.github.io/votacion-ugel-churcampa/`