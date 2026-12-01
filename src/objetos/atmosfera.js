// =====================================================================
// Atmósfera con shader propio (Unidad II: Iluminación · Shaders GLSL).
// =====================================================================
import * as THREE from 'three';

const ESCALA_CAPA = 1.045; // radio de la capa respecto al planeta

const SOMBREADOR_VERTICES = /* glsl */ `
  varying vec3 vNormalMundo;
  varying vec3 vPosicionMundo;

  void main() {
    vec4 posicionMundo = modelMatrix * vec4(position, 1.0);
    vPosicionMundo = posicionMundo.xyz;
    // La escala es uniforme, así que mat3(modelMatrix) transforma bien la normal.
    vNormalMundo = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * posicionMundo;
  }
`;

const SOMBREADOR_FRAGMENTOS = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uPosicionSol;
  uniform float uIntensidad;
  uniform float uPotencia;

  varying vec3 vNormalMundo;
  varying vec3 vPosicionMundo;

  void main() {
    vec3 N = normalize(vNormalMundo);

    // Vector hacia el observador. En proyección ortográfica todos los rayos son
    // paralelos: se usa el eje Z de la cámara (3.ª fila de la matriz de vista).
    vec3 V = isOrthographic
      ? normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]))
      : normalize(cameraPosition - vPosicionMundo);

    float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), uPotencia);

    vec3 L = normalize(uPosicionSol - vPosicionMundo);
    float ladoDiurno = smoothstep(-0.25, 0.45, dot(N, L));

    float alfa = clamp(fresnel * ladoDiurno * uIntensidad, 0.0, 1.0);
    gl_FragColor = vec4(uColor, alfa);

    #include <colorspace_fragment>
  }
`;

/**
 * @param {number} radioPlaneta
 * @param {{ color: number, intensidad: number, potencia: number }} config
 */
export function crearAtmosfera(radioPlaneta, { color, intensidad, potencia }) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uPosicionSol: { value: new THREE.Vector3(0, 0, 0) },
      uIntensidad: { value: intensidad },
      uPotencia: { value: potencia }
    },
    vertexShader: SOMBREADOR_VERTICES,
    fragmentShader: SOMBREADOR_FRAGMENTOS,
    transparent: true,
    blending: THREE.AdditiveBlending, // se suma a lo que hay detrás: brillo, no pintura
    depthWrite: false
  });

  const capa = new THREE.Mesh(new THREE.SphereGeometry(radioPlaneta * ESCALA_CAPA, 64, 64), material);
  capa.name = 'Atmosfera';
  return capa;
}
