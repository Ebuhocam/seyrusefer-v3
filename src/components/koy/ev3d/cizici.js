import * as THREE from "three";
import { yazilimGlTespit } from "../sahneTemeli";
import { malzemeCesitleri } from "./malzemeler";

// =============================================================
// Odaların ortak çizicisi (ekran kartı bağlantısı)
// Ekran kartı her malzeme çeşidini ilk görüşünde derler ve o sırada oyun donar (bilgisayarda 1-3 sn).
// Bu yüzden çizici bir kez kurulur, bütün çeşitleri "odaya giriyorsun" perdesi kapalıyken ısıtır ve
// odadan odaya geçerken elden ele verilir. Evden çıkınca kısa süre sonra bırakılır.
// =============================================================

const BEKLEME_MS = 5000; // evden çıkıldıktan sonra bu süre içinde girilen oda aynı çiziciyi kullanır
const EN_UZUN_ISINMA_MS = 4000;

let bostaki = null; // { cizici, zamanlayici }
let yazilim = null;

/** Cihaz 3B çizebiliyor mu, ekran kartı yerine işlemciyle mi çiziyor (bir kez bakılır) */
export function cihazaBak() {
  if (yazilim) return yazilim;
  const gl = document.createElement("canvas").getContext("webgl2");
  const sonuc = { var: Boolean(gl), yazilimGl: gl ? yazilimGlTespit(gl) : true };
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  if (gl) yazilim = sonuc;
  return sonuc;
}

function yokEt(c) {
  c.yansitici?.dispose();
  c.yansimaHedefi?.dispose();
  c.ilkYansima?.dispose();
  c.ornekGeo.dispose();
  for (const { material: m } of c.ornekler.children) {
    m.map?.dispose();
    m.normalMap?.dispose();
    m.dispose();
  }
  c.renderer.dispose();
  c.renderer.forceContextLoss?.();
}

/** Çizici ister; az önce bırakılan varsa ısınmış hâliyle onu verir. 3B açılamıyorsa hata fırlatır. */
export function ciziciAl(profil) {
  if (bostaki) {
    const { cizici, zamanlayici } = bostaki;
    clearTimeout(zamanlayici);
    bostaki = null;
    if (cizici.profilAd === profil.ad && !cizici.renderer.getContext().isContextLost()) return cizici;
    yokEt(cizici);
  }
  const hafif = profil.ad === "dusuk";
  // Oda düz çizgilerle dolu ve hafif: orta telefonda da kenar yumuşatma açık (tırtıklı pervaz görünmesin)
  const renderer = new THREE.WebGLRenderer({ antialias: !hafif, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = profil.golge;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // eşya değişmedikçe gölge yeniden hesaplanmaz
  Object.assign(renderer.domElement.style, { width: "100%", height: "100%", display: "block", touchAction: "none" });

  // Her malzeme çeşidinden zeminin altında duran küçük bir örnek
  const ornekGeo = new THREE.PlaneGeometry(0.01, 0.01);
  ornekGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(12).fill(1), 3));
  const ornekler = new THREE.Group();
  ornekler.position.y = -4;
  for (const m of malzemeCesitleri(profil.ad, { value: 0 })) {
    const n = new THREE.Mesh(ornekGeo, m);
    n.frustumCulled = false;
    n.castShadow = !m.transparent;
    ornekler.add(n);
  }
  return {
    renderer,
    profilAd: profil.ad,
    pikselOrani: Math.min(window.devicePixelRatio || 1, profil.ad === "orta" ? 1.5 : profil.dpr),
    // Tek üretici: her seferinde yenisi kurulursa programları baştan derlenir
    yansitici: hafif ? null : new THREE.PMREMGenerator(renderer),
    yansimaHedefi: hafif ? null : new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace }),
    ilkYansima: null,
    ornekGeo,
    ornekler,
    durum: "yeni", // yeni → derleniyor → ciziliyor → hazir
    basladi: 0,
  };
}

/** @param bozuk ekran kartı bağlantısı koptuysa yeniden kullanılmaz */
export function ciziciBirak(cizici, bozuk = false) {
  cizici.renderer.domElement.remove();
  // Isınma yarıda kaldıysa sonraki oda baştan başlatır (derlenenler boşa gitmez)
  if (cizici.durum !== "hazir") {
    cizici.ornekler.removeFromParent();
    cizici.durum = "yeni";
  }
  if (bozuk || bostaki) return yokEt(cizici);
  const zamanlayici = setTimeout(() => {
    bostaki = null;
    yokEt(cizici);
  }, BEKLEME_MS);
  bostaki = { cizici, zamanlayici };
}

/**
 * Her karede çizimden önce çağrılır; sahne çizilebilir durumdaysa true döner.
 * Önce bütün çeşitler oyunu bekletmeden, birlikte derlenir; hazır olunca örnekler bir kare boyunca
 * gerçekten çizilir (Windows'ta son derleme ancak ilk çizimde olur).
 */
export function isit(c, scene, yansimaCek) {
  if (c.durum === "hazir") return true;
  const { renderer } = c;
  if (c.durum === "yeni") {
    c.durum = "derleniyor";
    c.basladi = performance.now();
    const kamera = new THREE.PerspectiveCamera();
    if (c.yansitici) {
      // Yansıma çekilirken malzemelerin başka bir hâli kullanılır: ikisi de derlenir
      scene.environment = null;
      renderer.setRenderTarget(c.yansimaHedefi);
      renderer.compile(c.ornekler, kamera, scene);
      renderer.setRenderTarget(null);
      c.ilkYansima ??= c.yansitici.fromScene(new THREE.Scene(), 0.02, 0.1, 40, { size: 128 });
      scene.environment = c.ilkYansima.texture;
    }
    renderer.compile(c.ornekler, kamera, scene);
    return false;
  }
  if (c.durum === "derleniyor") {
    if (!renderer.info.programs.every((p) => p.isReady()) && performance.now() - c.basladi < EN_UZUN_ISINMA_MS) return false;
    scene.add(c.ornekler);
    renderer.shadowMap.needsUpdate = true;
    yansimaCek();
    c.durum = "ciziliyor";
    return true;
  }
  scene.remove(c.ornekler);
  c.durum = "hazir";
  return true;
}
