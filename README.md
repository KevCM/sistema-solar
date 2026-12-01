# Simulador Interactivo del Sistema Solar

Aplicación web 3D que simula el Sistema Solar en tiempo real con **Three.js (WebGL)**. Proyecto final de la asignatura **Graficación por Computadora** — ESCOM, IPN.

![Vista general del simulador](capturas/vista_general.jpg)

## Descripción general

El simulador representa el Sol, los ocho planetas, la Luna y los principales satélites como esferas texturizadas con mapeo UV. Los planetas siguen órbitas keplerianas calculadas a partir de elementos orbitales J2000 (NASA/JPL), por lo que sus posiciones corresponden a la fecha simulada. El Sol es una fuente de luz puntual, así que cada cuerpo muestra su lado de día y su lado de noche.

Funciones principales:

- **Jerarquía de transformaciones:** plano orbital → grupo del planeta → eje inclinado → malla con rotación propia; la Luna y los satélites cuelgan de un nivel más.
- **Iluminación y materiales:** `PointLight` en el origen, Sol emisivo, `MeshStandardMaterial` en los planetas, lado nocturno de la Tierra con luces de ciudades, nubes, reflejo especular en los océanos y atmósfera.
- **Texturizado:** mapas UV de Solar System Scope, anillos de Saturno con UV radiales y texturas procedurales (ruido fBm 3D) para satélites y asteroides.
- **Animación:** reloj de simulación con pausa, velocidad variable de 0.1× a 100× y botón para volver a la fecha actual.
- **Cámaras y proyecciones:** `OrbitControls`, seguimiento del cuerpo seleccionado y cambio entre proyección perspectiva y ortográfica.
- **Interacción:** selección con `Raycaster`, panel de información por pestañas, etiquetas 2D sobre la escena y atajos de teclado.
- **Cinturón de asteroides** con geometría de roca procedural e instanciado.

## Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| HTML5 y CSS3 | Estructura y estilos de la interfaz |
| JavaScript (ES6+, módulos) | Lógica de la aplicación |
| [Three.js](https://threejs.org) r187 | Renderizado WebGL, escena, cámaras, luces y controles |
| [Vite](https://vite.dev) 8 | Servidor de desarrollo local y empaquetado |
| Node.js | Ejecución de Vite y de la validación numérica |

## Integrantes

| Nombre | Grupo |
|---|---|
| Kevin Asael Cruz Mendoza | 6CV3 |

## Instalación

Requisitos: [Node.js](https://nodejs.org) 20 o superior (incluye npm) y un navegador con soporte para WebGL (Chrome, Edge o Firefox recientes).

```bash
git clone https://github.com/KevCM/sistema-solar.git
cd sistema-solar
npm install
```

## Ejecución

```bash
npm run dev
```

Abre en el navegador la dirección que muestra la terminal (por defecto `http://localhost:5173`).

Otros comandos:

| Comando | Descripción |
|---|---|
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve la versión de producción generada |
| `npm run validar` | Compara el modelo orbital con efemérides reales (perihelio, afelio, equinoccios, fases lunares) y mide el costo de resolver la ecuación de Kepler |

### Controles

| Acción | Control |
|---|---|
| Rotar / acercar / desplazar la cámara | Arrastrar con el ratón / rueda / clic derecho |
| Seleccionar un cuerpo | Clic sobre él, o teclas `0`–`9` (Sol, Mercurio … Neptuno, Luna) |
| Pausar / reanudar | `Espacio` |
| Cambiar velocidad | Deslizador o `+` / `−` |
| Mostrar órbitas / etiquetas | `O` / `L` |
| Perspectiva / ortográfica | `P` |
| Volver a la fecha actual | `H` |
| Quitar selección | `Esc` |

## Evidencias visuales

| | |
|---|---|
| ![Tierra en su órbita](capturas/tierra_orbita.jpg) <br> Tierra y Luna en su órbita | ![Lado nocturno de la Tierra](capturas/tierra_noche.jpg) <br> Lado nocturno con luces de ciudades |
| ![Saturno](capturas/saturno.jpg) <br> Saturno y sus anillos | ![Satélites](capturas/satelites.jpg) <br> Satélites con texturas procedurales |
| ![Proyección ortográfica](capturas/proyeccion_ortografica.jpg) <br> Proyección ortográfica | ![Vista general](capturas/vista_general.jpg) <br> Vista general |

## Estructura del proyecto

```
sistema-solar/
├── index.html              Página principal e interfaz
├── package.json            Dependencias y scripts
├── public/
│   ├── favicon.svg
│   └── textures/           Texturas de los cuerpos celestes y del fondo
├── src/
│   ├── main.js             Punto de entrada y bucle de animación
│   ├── style.css
│   ├── datos/              Datos físicos y orbitales, satélites y créditos
│   ├── fisica/             Ecuación de Kepler y estado orbital
│   ├── nucleo/             Renderer, escena, cámaras, texturas y reloj de simulación
│   ├── objetos/            Sol, planetas, Tierra, satélites, anillos, atmósfera y asteroides
│   ├── interfaz/           Paneles, etiquetas, selección y créditos
│   └── utilidades/         Ruido, números aleatorios y formato
├── pruebas/
│   └── validacion.mjs      Validación numérica contra efemérides
└── capturas/               Imágenes de este README
```

## Créditos y licencias

- **Texturas** del Sol, planetas, Luna, anillos de Saturno y fondo estelar: [Solar System Scope](https://www.solarsystemscope.com/textures/), basadas en datos de la NASA — licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Archivos renombrados.
- **Texturas de satélites y asteroides:** generadas por código en este proyecto.
- **Three.js:** Ricardo Cabello (mrdoob) y colaboradores — licencia MIT.
- **Elementos orbitales J2000:** E. M. Standish, [NASA/JPL Solar System Dynamics](https://ssd.jpl.nasa.gov/planets/approx_pos.html).
- **Datos físicos:** [NASA Planetary Fact Sheets](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) y JPL.

La misma lista aparece en la aplicación, en el botón **Créditos y licencias**.

## Uso de herramientas de IA

En el desarrollo se usó Claude (Anthropic) como herramienta de apoyo. El detalle de las tareas en que se usó y de las contribuciones propias está en la sección "Uso de Herramientas de IA" del documento técnico.
