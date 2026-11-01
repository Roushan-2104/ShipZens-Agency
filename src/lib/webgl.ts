/** Whether this device should get the 3D scenes: WebGL, and not a low-memory, low-core or Save-Data device. */
let webglCache: boolean | null = null;
export function canRender3D() {
  if (webglCache !== null) return webglCache;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) < 4 || (navigator.hardwareConcurrency ?? 8) < 4) {
    return (webglCache = false);
  }
  try {
    const c = document.createElement("canvas");
    webglCache = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    webglCache = false;
  }
  return webglCache;
}
