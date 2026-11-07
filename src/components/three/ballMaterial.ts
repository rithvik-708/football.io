import * as THREE from "three";

/**
 * Procedural football material.
 *
 * A truncated icosahedron (12 pentagons + 20 hexagons) is projected radially
 * onto a sphere entirely in the fragment shader: for each fragment we find the
 * face plane the ray from the centre hits first (max dot(dir, n) / inradius).
 * The ratio between the best and second-best face gives a resolution-
 * independent distance to the nearest seam, used for colour, a bump groove,
 * roughness and the spec highlights. No textures to download.
 */

const PENTA_INRADIUS = 2.32509; // for edge length 1
const HEXA_INRADIUS = 2.26728;

function faceNormals() {
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const pos = geo.getAttribute("position");
  const verts: THREE.Vector3[] = [];
  const faces: THREE.Vector3[] = [];
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    if (!verts.some((p) => p.distanceToSquared(v) < 1e-6)) verts.push(v.clone());
  }
  for (let i = 0; i < pos.count; i += 3) {
    const c = new THREE.Vector3();
    for (let k = 0; k < 3; k++) c.add(v.fromBufferAttribute(pos, i + k));
    faces.push(c.normalize());
  }
  geo.dispose();

  // Icosahedron vertices -> pentagons (first 12); face centres -> hexagons.
  const centers = [...verts, ...faces];
  const invH = centers.map((_, i) => 1 / (i < 12 ? PENTA_INRADIUS : HEXA_INRADIUS));
  return { centers, invH };
}

const FRAG_HEAD = /* glsl */ `
varying vec3 vObjPos;
uniform vec3 uCenters[32];
uniform float uInvH[32];
uniform float uSeam;
uniform float uSkin;
uniform float uCore;
uniform float uBalance;
uniform vec3 uAccent;

// Derivative-based bump (same maths as three's perturbNormalArb).
vec3 stagPerturb(vec3 surfPos, vec3 surfNorm, vec2 dHdxy, float faceDir) {
  vec3 sigX = normalize(dFdx(surfPos));
  vec3 sigY = normalize(dFdy(surfPos));
  vec3 r1 = cross(sigY, surfNorm);
  vec3 r2 = cross(surfNorm, sigX);
  float det = dot(sigX, r1) * faceDir;
  vec3 grad = sign(det) * (dHdxy.x * r1 + dHdxy.y * r2);
  return normalize(abs(det) * surfNorm - grad);
}
`;

const FRAG_COLOR = /* glsl */ `
vec3 sDir = normalize(vObjPos);
float sBest = -1.0;
float sSecond = -1.0;
int sIdx = 0;
for (int i = 0; i < 32; i++) {
  float s = dot(sDir, uCenters[i]) * uInvH[i];
  if (s > sBest) { sSecond = sBest; sBest = s; sIdx = i; }
  else if (s > sSecond) { sSecond = s; }
}
// ~0.4 * angular distance (rad) to the nearest seam.
float sEdge = 1.0 - sSecond / sBest;
float sAA = fwidth(sEdge) * 1.25;
float sSeam = 1.0 - smoothstep(0.0042 - sAA, 0.0042 + sAA, sEdge);
float sPenta = sIdx < 12 ? 1.0 : 0.0;
float sRing = sPenta
  * smoothstep(0.0125 - sAA, 0.0125 + sAA, sEdge)
  * (1.0 - smoothstep(0.0165 - sAA, 0.0165 + sAA, sEdge));
float sDimple = sin(sDir.x * 170.0) * sin(sDir.y * 170.0) * sin(sDir.z * 170.0);

vec3 sBase = mix(vec3(0.86), vec3(0.016), sPenta);
sBase = mix(sBase, uAccent, sRing);
sBase = mix(sBase, uAccent, sPenta * uBalance * 0.92);
sBase = mix(sBase, vec3(0.008), sSeam);
sBase = mix(sBase, uAccent, sSeam * uSeam);
diffuseColor.rgb = sBase;
diffuseColor.a *= 1.0 - uCore * 0.82;

// Height in world units (radius = 1): seam groove + micro dimples.
float sHeight = 0.006 * smoothstep(0.0, 0.011, sEdge)
  + 0.0011 * (0.25 + uSkin * 0.9) * sDimple * (1.0 - sSeam);
`;

const FRAG_ROUGHNESS = /* glsl */ `
roughnessFactor = mix(roughnessFactor, 0.92, sSeam);
roughnessFactor = mix(roughnessFactor, 0.5, sPenta * 0.5);
`;

const FRAG_NORMAL = /* glsl */ `
normal = stagPerturb(-vViewPosition, normal, vec2(dFdx(sHeight), dFdy(sHeight)), faceDirection);
`;

const FRAG_EMISSIVE = /* glsl */ `
totalEmissiveRadiance += uAccent * (
  sSeam * uSeam * 1.6 +
  sPenta * uBalance * 0.45 +
  sRing * 0.22 +
  uSkin * 0.06 * max(sDimple, 0.0) * (1.0 - sPenta)
);
`;

export type BallUniforms = {
  uSeam: { value: number };
  uSkin: { value: number };
  uCore: { value: number };
  uBalance: { value: number };
};

export function createBallMaterial() {
  const { centers, invH } = faceNormals();

  const uniforms = {
    uCenters: { value: centers },
    uInvH: { value: invH },
    uSeam: { value: 0 },
    uSkin: { value: 0 },
    uCore: { value: 0 },
    uBalance: { value: 0 },
    uAccent: { value: new THREE.Color("#c7ff00") },
  };

  const material = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: 0.36,
    clearcoat: 0.65,
    clearcoatRoughness: 0.25,
    transparent: true,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObjPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObjPos = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAG_HEAD}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${FRAG_COLOR}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${FRAG_ROUGHNESS}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${FRAG_NORMAL}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${FRAG_EMISSIVE}`);
  };
  material.customProgramCacheKey = () => "stag-ball-v1";
  material.userData.uniforms = uniforms;

  return material;
}

/** Live uniforms of a material made by createBallMaterial(). */
export function ballUniforms(material: THREE.Material): BallUniforms | undefined {
  return material.userData.uniforms as BallUniforms | undefined;
}
