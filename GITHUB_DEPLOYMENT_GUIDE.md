# Guía de Despliegue en GitHub

## Paso 1: Copiar archivos al computador local
Los archivos del proyecto se encuentran en:
```
C:\Users\UGEL CHURCAMPA\votacion-ugel-churcampa\
```

Archivos principales:
- `index.html` - Interfaz de votación pública
- `admin.html` - Interfaz de administración (protegida con PIN)
- `styles.css` - Estilos responsivos
- `script.js` - Lógica de votación y persistencia
- `data/candidates.json` - Datos iniciales de 24 candidatos x 9 distritos
- `README.md` - Instrucciones de uso
- `GITHUB_DEPLOYMENT_GUIDE.md` - Esta guía

## Paso 2: Instalar Git (si no está)
Descargar e instalar desde: https://git-scm.com/download/win

## Paso 3: Configurar la llave SSH desde el USB
1. Insertar la unidad USB con la llave SSH de GitHub
2. Copiar el archivo de clave privada a `C:\Users\UGEL CHURCAMPA\.ssh\id_github_churcampa` (o el nombre que tenga en el USB)
3. Copiar la clave pública a `C:\Users\UGEL CHURCAMPA\.ssh\id_github_churcampa.pub`
4. Si hay un script en el USB, ejecutarlo (puede llamarse `cargar_ssh_key.ps1` o similar)
5. Probar la conexión:
   ```
   ssh -T git@github.com
   ```
   Debería mostrar: "Hi <username>! You've successfully authenticated..."

## Paso 4: Inicializar el repositorio local
Abrir PowerShell o CMD en la carpeta del proyecto:
```powershell
cd C:\Users\UGEL CHURCAMPA\votacion-ugel-churcampa
git init
```

## Paso 5: Agregar los archivos y hacer commit
```powershell
git add .
git commit -m "Sistema de votación UGEL Churcampa - Alcaldes Municipales Escolares"
```

## Paso 6: Crear repositorio en GitHub y conectar
1. Ir a https://github.com y crear un nuevo repositorio:
   - Nombre: `votacion-ugel-churcampa` (o el nombre que prefiera)
   - Descripción: "Sistema de votación en línea para elegir al representante provincial de Alcaldes Municipales Escolares - UGEL Churcampa"
   - Público o privado según necesidad
   - **No inicializar con README, .gitignore ni licencia** (ya tenemos los archivos)

2. Una vez creado el repositorio, GitHub mostrará los comandos para conectar. Usar:
```powershell
git remote add origin git@github.com:USUARIO/votacion-ugel-churcampa.git
```

## Paso 7: Agregar la llave SSH a la cuenta de GitHub
1. Ver la clave pública:
   ```
   type C:\Users\UGEL CHURCAMPA\.ssh\id_github_churcampa.pub
   ```
2. Copiar todo el contenido (debe empezar con `ssh-rsa` o `ssh-ed25519`)
3. En GitHub: Configuración (Settings) → SSH y llaves → Nueva clave SSH
   - Título: "UGEL Churcampa SSH"
   - Clave: pegar la copia del archivo .pub
   - Guardar

## Paso 8: Habilitar SSH en la agente
```powershell
# Iniciar agente SSH
eval "$(ssh-agent -s)"

# Agregar la clave privada
ssh-add C:\Users\UGEL CHURCAMPA\.ssh\id_github_churcampa

# Probar nuevamente
ssh -T git@github.com
```

## Paso 9: Push al repositorio remoto
```powershell
git branch -M main
git push -u origin main
```

## Paso 10: Habilitar GitHub Pages
1. En el repositorio de GitHub, ir a Configuración (Settings) → Páginas (Pages)
2. En "Source", seleccionar:
   - Rama: `main` (o `master` según sea el caso)
   / Carpeta: `/Root` (o `/(root)` dependiendo)
3. Esperar unos segundos y ver el mensaje: "Your site is ready at https://USUARIO.github.io/votacion-ugel-churcampa/"
4. El sitio estará disponible en la URL indicada

## Paso 11: Verificar el despliegue
- Votación pública: `https://USUARIO.github.io/votacion-ugel-churcampa/`
- Administración (con PIN): `https://USUARIO.github.io/votacion-ugel-churcampa/admin.html?pin=UGEL2026`

## Personalización

### Cambiar el PIN de administración
Modificar el valor en `admin.html` buscando la variable `pinDefault` en el script, o actualizar `data/candidates.json` con la configuración deseada.

### Actualizar los candidatos
Editar `data/candidates.json` con los datos reales de los 24 candidatos de secundaria de los 9 distritos de Churcampa. El sistema leerá automáticamente este archivo en ambas interfaces.

### Cambiar el PIN por defecto
En `admin.html`, modificar la línea:
```javascript
const expectedPin = 'UGEL2026'; // Cambiar por el PIN deseado
```

### Marcar votos en localStorage
Para reiniciar los votos y datos en un navegador:
```javascript
localStorage.removeItem('uvc_votes');
localStorage.removeItem('uvc_candidates');
```

## Limitaciones Importantes (GitHub Pages - Sitio Estático)

1. **Persistencia en localStorage**: Los votos y datos se guardan en el navegador del usuario individual. No hay base de datos centralizada en tiempo real.

2. **No hay consolidación automática**: Cada usuario ve solo sus propios votos en su navegador. Para cómputo oficial centralizado, se requiere un backend (Node.js, PHP, Python) con base de datos (MySQL, PostgreSQL, MongoDB).

3. **Limitaciones de almacenamiento**: localStorage tiene límite de ~5MB por dominio. Suficiente para los datos actuales, pero no para datos masivos.

4. **Reinicio de datos**: Si los usuarios borran cookies o usan modo incógnito, los votos se pierden. El sistema no identifica usuarios entre sesiones diferentes a menos que tengan el mismo dispositivo/navegador.

5. **Recomendación**: Este sistema funciona como urna electrónica por sesión de voto. Para elecciones con cómputo oficial y consolidación centralizada, se requierecontratar un servicio de desarrollo web con backend.

## Estructura de Distritos (9 de Churcampa)
1. Churcampa
2. Ihuircancha
3. Agustín Únzaga
4. Leoncio Prado
5. San Miguel de Arma
6. Yanatile
7. Chaccho
8. Palma Sola
9. Chamis

## Candidatos (24 - nivel secundaria)
Los datos iniciales vienen en `data/candidates.json` con 24 candidatos distribuidos por los 9 distritos. Para reemplazar con los datos reales:
1. Editar `data/candidates.json`
2. Mantener la estructura: id, name, surname, district, institution, list, avatar
3. Los IDs deben ser únicos del 1 al 24
4. Los distritos deben ser de la lista de los 9 distritos arriba