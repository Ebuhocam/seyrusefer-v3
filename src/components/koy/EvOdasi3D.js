"use client";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { grafikProfili } from "./grafikProfili";
import { aciFarkiNormalize, kareZamanlayiciOlustur, yazilimGlTespit, zamanOlcerKur } from "./sahneTemeli";
import YurumeCubugu from "./YurumeCubugu";
import { odaKur } from "./ev3d/oda";
import { YER_3B } from "./ev3d/esyalar";
import { engeldenCikar, yolBul } from "./ev3d/yol";

// =============================================================
// KENDİ EVİM — 3B ODA (öğrencinin gözünden)
// - Çubuk / WASD / ok tuşlarıyla yürünür, sürükleyerek etrafa bakılır
// - Yere dokununca oraya, eşyaya dokununca yanına gidilir (eşyaların çevresinden dolaşır)
// - tasarimYeri verilince kamera o eşyanın karşısına geçer (eşya seçme ekranı)
// =============================================================

const GOZ = 1.48;
const BAKIS_ACISI = 66;
const TUSLAR = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

const _fare = new THREE.Vector2();
const _nokta = new THREE.Vector3();
const _zemin = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _euler = new THREE.Euler(0, 0, 0, "YXZ");
const _hedefKonum = new THREE.Vector3();
const _hedefDonus = new THREE.Quaternion();
const _ek = new THREE.Quaternion();
const _bakis = new THREE.Matrix4();
const _yukari = new THREE.Vector3(0, 1, 0);

/**
 * @param esyalar      { hali: 1, sedir: 0, … } odada görünecek eşyalar (önizleme dahil)
 * @param tasarimYeri  eşya seçme ekranında bakılan yer; geziniyorsa null
 * @param panelPay     panelin kapladığı yer { alt, sag } (px): eşya panelin arkasında kalmasın
 * @param mektupVar    sofranın üstünde zarf dursun mu
 * @param etiketler    { sofra: düğme içeriği, … } eşyanın üstünde yüzen düğmeler
 * @param onVar        (yer, islem) => eşyanın yanına varınca; uzaklaşınca (null). islem: üstündeki düğmeyle gelindi
 * @param onDokun      (yer) => odadaki eşyaya dokunulunca
 * @param onAcilamadi  cihaz 3B çizemiyorsa
 */
export default function EvOdasi3D({ ref, esyalar, tasarimYeri = null, panelPay = null, mektupVar, etiketler = {}, onVar, onDokun, onAcilamadi, className = "", children }) {
  const kapsayiciRef = useRef(null);
  const joystickRef = useRef({ aktif: false, pointerId: null, dx: 0, dy: 0 });
  const etiketRef = useRef({});
  const sahneRef = useRef(null);
  const [hazir, setHazir] = useState(false);

  // Sahne bir kez kurulur; değişen bilgiler buradan okunur
  const guncel = useRef({});
  useEffect(() => {
    guncel.current = { esyalar, tasarimYeri, panelPay, mektupVar, onVar, onDokun, onAcilamadi };
    sahneRef.current?.esitle();
  });

  useImperativeHandle(ref, () => ({ git: (yer, islem) => sahneRef.current?.git(yer, islem) }), []);

  useEffect(() => {
    const kapsayici = kapsayiciRef.current;
    const testGl = document.createElement("canvas").getContext("webgl2");
    const yazilimGl = testGl ? yazilimGlTespit(testGl) : true;
    testGl?.getExtension("WEBGL_lose_context")?.loseContext();
    const profil = yazilimGl ? { ...grafikProfili(), ad: "dusuk", golge: false, aa: false, dpr: 1 } : grafikProfili();

    let renderer;
    try {
      if (!testGl) throw new Error("webgl2 yok");
      // Oda düz çizgilerle dolu ve hafif: orta telefonda da kenar yumuşatma açık (tırtıklı pervaz görünmesin)
      renderer = new THREE.WebGLRenderer({ antialias: profil.ad !== "dusuk", powerPreference: "high-performance" });
    } catch {
      guncel.current.onAcilamadi?.();
      return;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    let pikselOrani = Math.min(window.devicePixelRatio || 1, profil.ad === "orta" ? 1.5 : profil.dpr);
    renderer.setPixelRatio(pikselOrani);
    renderer.shadowMap.enabled = profil.golge;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false; // eşya değişmedikçe gölge yeniden hesaplanmaz
    const tuval = renderer.domElement;
    Object.assign(tuval.style, { width: "100%", height: "100%", display: "block", touchAction: "none" });
    kapsayici.appendChild(tuval);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe9e2cf);
    const camera = new THREE.PerspectiveCamera(BAKIS_ACISI, 1, 0.05, 40);
    const kurmaBasi = performance.now();
    const oda = odaKur({ scene, renderer, profil });

    const hedefHalka = new THREE.Mesh(
      new THREE.RingGeometry(0.13, 0.19, 28).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.9, depthWrite: false })
    );
    hedefHalka.position.y = 0.045;
    hedefHalka.visible = false;
    scene.add(hedefHalka);

    // Kapıdan yeni girmiş gibi: ocağa ve halıya bakarak başlar
    const oyuncu = { x: 0.75, z: 2.2, yaw: 0.17, pitch: -0.1, hedefYaw: 0.17, hedefPitch: -0.1, adim: 0, yol: null, varilacak: null, islem: false, takildi: 0, varis: null };
    const tasarim = { yer: null, ekYaw: 0, ekPitch: 0, donuyor: false };
    const pay = { alt: 0, sag: 0 };
    let engeller = oda.engeller();

    // ---------- Eşyalar sırayla (kare kare) yerleşir: zayıf cihaz açılışta donmaz ----------
    const kuyruk = ["boya", "hali", "ocak", "sofra", "sedir", "kandil", "perde", "masa", "duvar", "raf", "kose"];
    let kurmaMs = 0;
    const esitle = () => {
      const g = guncel.current;
      if (kuyruk.length === 0) {
        let degisti = false;
        for (const [yer, i] of Object.entries(g.esyalar ?? {})) {
          if (oda.gosterilen[yer] === i) continue;
          oda.esyaGoster(yer, i, true);
          degisti = true;
        }
        if (degisti) engeller = oda.engeller();
      }
      oda.mektupGoster(Boolean(g.mektupVar) && kuyruk.length === 0);
      if (tasarim.yer !== (g.tasarimYeri ?? null)) {
        tasarim.donuyor = !g.tasarimYeri;
        tasarim.yer = g.tasarimYeri ?? null;
        tasarim.ekYaw = tasarim.ekPitch = 0;
        oyuncu.yol = null;
        hedefHalka.visible = false;
      }
    };

    // ---------- Yürüme ----------
    const yuru = (x, z, varilacak = null, islem = false) => {
      oyuncu.yol = yolBul(oyuncu, { x, z }, engeller, oda.zemin);
      oyuncu.varilacak = varilacak;
      oyuncu.islem = islem;
      oyuncu.takildi = 0;
      const son = oyuncu.yol.at(-1);
      if (son && !varilacak) {
        hedefHalka.position.set(son.x, 0.045, son.z);
        hedefHalka.visible = true;
      } else hedefHalka.visible = false;
    };
    const git = (yer, islem = false) => {
      const b = YER_3B[yer];
      if (b?.yanina) return yuru(...b.yanina, yer, islem);
      oyuncu.varis = { x: oyuncu.x, z: oyuncu.z };
      guncel.current.onVar?.(yer, islem);
    };
    sahneRef.current = { esitle, git };

    // ---------- Dokunma ve bakış ----------
    const surukle = { id: null, x: 0, y: 0, yol: 0 };
    const isin = new THREE.Raycaster();
    const basildi = (e) => {
      if (surukle.id !== null) return;
      Object.assign(surukle, { id: e.pointerId, x: e.clientX, y: e.clientY, yol: 0 });
      tuval.setPointerCapture?.(e.pointerId);
    };
    const kaydi = (e) => {
      if (e.pointerId !== surukle.id) return;
      const dx = e.clientX - surukle.x;
      const dy = e.clientY - surukle.y;
      surukle.x = e.clientX;
      surukle.y = e.clientY;
      surukle.yol += Math.hypot(dx, dy);
      if (surukle.yol < 5) return;
      if (tasarim.yer) {
        tasarim.ekYaw = THREE.MathUtils.clamp(tasarim.ekYaw - dx * 0.0035, -0.7, 0.7);
        tasarim.ekPitch = THREE.MathUtils.clamp(tasarim.ekPitch - dy * 0.003, -0.4, 0.4);
        return;
      }
      oyuncu.hedefYaw -= dx * 0.0046; // Köy Meydanı ile aynı yön
      oyuncu.hedefPitch = THREE.MathUtils.clamp(oyuncu.hedefPitch - dy * 0.0038, -1.05, 0.85);
    };
    const birakildi = (e) => {
      if (e.pointerId !== surukle.id) return;
      surukle.id = null;
      tuval.releasePointerCapture?.(e.pointerId);
      if (e.type === "pointercancel" || surukle.yol >= 9 || tasarim.yer) return;
      const r = tuval.getBoundingClientRect();
      _fare.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      isin.setFromCamera(_fare, camera);
      const yer = oda.dokunulan(isin.ray);
      if (yer) {
        if (guncel.current.onDokun) guncel.current.onDokun(yer);
        else git(yer);
        return;
      }
      if (isin.ray.intersectPlane(_zemin, _nokta) && Math.abs(_nokta.x) < oda.zemin.x + 0.3 && Math.abs(_nokta.z) < oda.zemin.z + 0.3) yuru(_nokta.x, _nokta.z);
    };

    const tuslar = {};
    const tusBas = (e) => {
      // Yazı yazarken (ders notu gibi) tuşlar odada yürütmesin
      if (e.target?.closest?.("input, textarea, select, [contenteditable=true]")) return;
      if (TUSLAR.includes(e.code) && gorunur) tuslar[e.code] = true;
    };
    const tusBirak = (e) => (tuslar[e.code] = false);
    const tuslariBirak = () => Object.keys(tuslar).forEach((k) => (tuslar[k] = false));

    // ---------- Boyut ----------
    let en = 0;
    let boy = 0;
    const boyutla = () => {
      en = Math.max(200, kapsayici.clientWidth);
      boy = Math.max(200, kapsayici.clientHeight);
      camera.aspect = en / boy;
      camera.fov = camera.aspect < 1 ? Math.min(86, BAKIS_ACISI / Math.max(0.55, camera.aspect) ** 0.6) : BAKIS_ACISI;
      camera.updateProjectionMatrix();
      renderer.setSize(en, boy, false);
    };
    boyutla();
    const boyutGozcu = new ResizeObserver(boyutla);
    boyutGozcu.observe(kapsayici);

    // Ekranda görünmüyorsa çizme (öğrenci aşağıda oyun oynarken pil yemesin)
    let gorunur = true;
    let bekliyor = false;
    const gorunurluk = new IntersectionObserver(([k]) => {
      gorunur = k.isIntersecting;
      if (!gorunur) tuslariBirak();
      if (gorunur && bekliyor) {
        bekliyor = false;
        zamanlayici.sonraki(kareCiz);
      }
    });
    gorunurluk.observe(kapsayici);

    tuval.addEventListener("pointerdown", basildi);
    tuval.addEventListener("pointermove", kaydi);
    tuval.addEventListener("pointerup", birakildi);
    tuval.addEventListener("pointercancel", birakildi);
    window.addEventListener("keydown", tusBas);
    window.addEventListener("keyup", tusBirak);
    window.addEventListener("blur", tuslariBirak);
    let koptu = false;
    const baglamKoptu = (e) => {
      e.preventDefault();
      if (koptu) return;
      koptu = true;
      zamanlayici.iptal();
      guncel.current.onAcilamadi?.();
    };
    tuval.addEventListener("webglcontextlost", baglamKoptu);

    // ---------- Hız emniyeti: yetişemeyen cihazda çözünürlük kademe kademe düşer ----------
    const hedefKareMs = 1000 / profil.fps;
    let kareSayisi = 0;
    let kareToplam = 0;
    const hiziDenetle = (dt) => {
      if (yazilimGl || kuyruk.length || !oda.hazirMi() || pikselOrani <= 0.75 || dt > 0.1) return;
      kareToplam += dt * 1000;
      if (++kareSayisi < 90) return;
      const ortalama = kareToplam / kareSayisi;
      kareSayisi = kareToplam = 0;
      if (ortalama < hedefKareMs * 1.45) return;
      pikselOrani = Math.max(0.75, pikselOrani * 0.82);
      renderer.setPixelRatio(pikselOrani);
      boyutla();
    };

    const olcer = zamanOlcerKur();
    const zamanlayici = kareZamanlayiciOlustur(renderer.getContext(), yazilimGl);

    const oyuncuyuYurut = (dt) => {
      const j = joystickRef.current;
      let ileri = 0;
      let yan = 0;
      if (j.aktif && (Math.abs(j.dx) > 0.05 || Math.abs(j.dy) > 0.05)) {
        ileri = -j.dy;
        yan = j.dx * 0.35;
        oyuncu.hedefYaw -= j.dx * 1.75 * dt;
      } else {
        if (tuslar.KeyW || tuslar.ArrowUp) ileri += 1;
        if (tuslar.KeyS || tuslar.ArrowDown) ileri -= 1;
        if (tuslar.KeyA) yan -= 1;
        if (tuslar.KeyD) yan += 1;
        if (tuslar.ArrowLeft) oyuncu.hedefYaw += 1.8 * dt;
        if (tuslar.ArrowRight) oyuncu.hedefYaw -= 1.8 * dt;
      }
      let yurudu = false;
      if (ileri || yan) {
        oyuncu.yol = null;
        hedefHalka.visible = false;
        const uz = Math.max(1, Math.hypot(ileri, yan));
        const s = Math.sin(oyuncu.yaw);
        const c = Math.cos(oyuncu.yaw);
        oyuncu.x += ((-s * ileri + c * yan) / uz) * 2.1 * dt;
        oyuncu.z += ((-c * ileri - s * yan) / uz) * 2.1 * dt;
        yurudu = true;
      } else if (oyuncu.yol) {
        const varilacak = oyuncu.varilacak;
        const bak = varilacak ? YER_3B[varilacak].bak : null;
        const n = oyuncu.yol[0];
        const uz = n ? Math.hypot(n.x - oyuncu.x, n.z - oyuncu.z) : 0;
        oyuncu.takildi += dt;
        if (n && uz > 0.04 && oyuncu.takildi < 7) {
          const adim = Math.min(uz, 2.5 * dt);
          oyuncu.x += ((n.x - oyuncu.x) / uz) * adim;
          oyuncu.z += ((n.z - oyuncu.z) / uz) * adim;
          yurudu = true;
          // Yolda gittiği yöne, son adımda eşyaya bakar
          const sonAdim = oyuncu.yol.length === 1 && bak;
          const bx = sonAdim ? bak[3] - oyuncu.x : n.x - oyuncu.x;
          const bz = sonAdim ? bak[5] - oyuncu.z : n.z - oyuncu.z;
          if ((sonAdim || uz > 0.45) && surukle.id === null) {
            oyuncu.hedefYaw = oyuncu.yaw + aciFarkiNormalize(Math.atan2(-bx, -bz), oyuncu.yaw);
            oyuncu.hedefPitch = sonAdim ? Math.atan2(bak[4] - GOZ, Math.hypot(bx, bz)) * 0.75 : -0.1;
          }
        } else if (oyuncu.yol.length > 1 && oyuncu.takildi < 7) oyuncu.yol.shift();
        else {
          oyuncu.yol = null;
          oyuncu.varilacak = null;
          hedefHalka.visible = false;
          if (varilacak) {
            const bx = bak[3] - oyuncu.x;
            const bz = bak[5] - oyuncu.z;
            oyuncu.hedefYaw = oyuncu.yaw + aciFarkiNormalize(Math.atan2(-bx, -bz), oyuncu.yaw);
            oyuncu.hedefPitch = Math.atan2(bak[4] - GOZ, Math.hypot(bx, bz)) * 0.75;
            oyuncu.varis = { x: oyuncu.x, z: oyuncu.z };
            guncel.current.onVar?.(varilacak, oyuncu.islem);
          }
        }
      }
      engeldenCikar(oyuncu, engeller, oda.zemin);
      if (oyuncu.varis && Math.hypot(oyuncu.x - oyuncu.varis.x, oyuncu.z - oyuncu.varis.z) > 0.7) {
        oyuncu.varis = null;
        guncel.current.onVar?.(null);
      }
      return yurudu;
    };

    const kamerayiKoy = (dt, yurudu) => {
      oyuncu.yaw = THREE.MathUtils.damp(oyuncu.yaw, oyuncu.hedefYaw, 10, dt);
      oyuncu.pitch = THREE.MathUtils.damp(oyuncu.pitch, oyuncu.hedefPitch, 10, dt);
      if (yurudu) oyuncu.adim += dt * 8.2;
      if (tasarim.yer) {
        const b = YER_3B[tasarim.yer].bak;
        _hedefKonum.set(b[0], b[1], b[2]);
        _bakis.lookAt(_hedefKonum, _nokta.set(b[3], b[4], b[5]), _yukari);
        _hedefDonus.setFromRotationMatrix(_bakis);
        _hedefDonus.multiply(_ek.setFromEuler(_euler.set(tasarim.ekPitch, tasarim.ekYaw, 0)));
      } else {
        const salinim = yurudu ? Math.sin(oyuncu.adim) * 0.022 : 0;
        _hedefKonum.set(oyuncu.x, GOZ + salinim, oyuncu.z);
        _hedefDonus.setFromEuler(_euler.set(oyuncu.pitch, oyuncu.yaw, 0));
      }
      if (tasarim.yer || tasarim.donuyor) {
        const k = 1 - Math.exp(-5.5 * dt);
        camera.position.lerp(_hedefKonum, k);
        camera.quaternion.slerp(_hedefDonus, k);
        if (tasarim.donuyor && camera.position.distanceTo(_hedefKonum) < 0.03) tasarim.donuyor = false;
      } else {
        camera.position.copy(_hedefKonum);
        camera.quaternion.copy(_hedefDonus);
      }
      // Panel açıkken eşya, panelin üstünde kalan boşluğun ortasında görünür
      for (const k of ["alt", "sag"]) {
        const hedef = tasarim.yer ? guncel.current.panelPay?.[k] ?? 0 : 0;
        pay[k] = Math.abs(hedef - pay[k]) < 0.5 ? hedef : THREE.MathUtils.damp(pay[k], hedef, 7, dt);
      }
      if (pay.alt || pay.sag) camera.setViewOffset(en, boy, pay.sag / 2, pay.alt / 2, en, boy);
      else if (camera.view) camera.clearViewOffset();
    };

    const etiketleriKoy = () => {
      for (const [yer, el] of Object.entries(etiketRef.current)) {
        const k = YER_3B[yer]?.etiket;
        if (!el || !k) continue;
        _nokta.set(...k).project(camera);
        const x = (_nokta.x * 0.5 + 0.5) * en;
        const y = (-_nokta.y * 0.5 + 0.5) * boy;
        const g = !tasarim.yer && !tasarim.donuyor && _nokta.z < 1 && x > 30 && x < en - 30 && y > 40 && y < boy - 20;
        el.style.opacity = g ? "1" : "0";
        el.style.pointerEvents = g ? "auto" : "none";
        if (g) el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    };

    let acildi = false;
    let bitti = false;
    function kareCiz() {
      if (bitti) return;
      if (!gorunur) {
        bekliyor = true;
        return;
      }
      const dt = olcer.guncelle();
      const t = olcer.gecen();
      if (kuyruk.length) {
        const b = performance.now();
        // Bir karede en çok ~12 ms eşya kurulur
        while (kuyruk.length && performance.now() - b < 12) {
          const yer = kuyruk.shift();
          oda.esyaGoster(yer, guncel.current.esyalar?.[yer] ?? 0);
        }
        kurmaMs += performance.now() - b;
        if (!kuyruk.length) {
          engeller = oda.engeller();
          esitle();
        }
      }
      hiziDenetle(dt);
      const yurudu = tasarim.yer ? false : oyuncuyuYurut(dt);
      kamerayiKoy(dt, yurudu);
      if (hedefHalka.visible) hedefHalka.scale.setScalar(0.92 + Math.sin(t * 5) * 0.12);
      oda.guncelle(t, dt);
      renderer.render(scene, camera);
      etiketleriKoy();
      if (!acildi && !kuyruk.length && (oda.hazirMi() || t > 2.5)) {
        acildi = true;
        setHazir(true);
      }
      zamanlayici.sonraki(kareCiz);
    }
    const odaMs = performance.now() - kurmaBasi;
    esitle();
    zamanlayici.sonraki(kareCiz);

    // Yalnızca geliştirmede: hız ölçümü ve görüntü karşılaştırması için
    if (process.env.NODE_ENV !== "production") {
      window.__ev3B = { renderer, scene, camera, oyuncu, tasarim, oda, profil, odaMs, get kurmaMs() { return kurmaMs; }, get hazir() { return acildi && oda.hazirMi(); }, get engeller() { return engeller; } };
    }

    return () => {
      bitti = true;
      zamanlayici.iptal();
      sahneRef.current = null;
      if (process.env.NODE_ENV !== "production") delete window.__ev3B;
      tuval.removeEventListener("webglcontextlost", baglamKoptu);
      tuval.removeEventListener("pointerdown", basildi);
      tuval.removeEventListener("pointermove", kaydi);
      tuval.removeEventListener("pointerup", birakildi);
      tuval.removeEventListener("pointercancel", birakildi);
      window.removeEventListener("keydown", tusBas);
      window.removeEventListener("keyup", tusBirak);
      window.removeEventListener("blur", tuslariBirak);
      boyutGozcu.disconnect();
      gorunurluk.disconnect();
      olcer.birak();
      scene.traverse((n) => n.geometry?.dispose?.());
      hedefHalka.material.dispose();
      oda.birak();
      renderer.dispose();
      renderer.forceContextLoss?.();
      tuval.remove();
    };
  }, []);

  return (
    <div className={`relative w-full overflow-hidden rounded-3xl bg-stone-950 shadow-2xl ring-2 ring-amber-500/40 select-none ${className}`}>
      <div ref={kapsayiciRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Eşyaların üstünde yüzen düğmeler */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {Object.entries(etiketler).map(([yer, icerik]) => (
          <button
            key={yer}
            type="button"
            ref={(el) => {
              etiketRef.current[yer] = el;
              return () => delete etiketRef.current[yer];
            }}
            onClick={() => sahneRef.current?.git(yer, true)}
            style={{ left: 0, top: 0, opacity: 0 }}
            className="absolute transition-opacity duration-150"
          >
            {icerik}
          </button>
        ))}
      </div>

      {!tasarimYeri && <YurumeCubugu joystickRef={joystickRef} />}

      {/* Dokular inene kadar kapı aralığı */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 grid place-items-center bg-stone-950 transition-opacity duration-700 ${hazir ? "opacity-0" : "opacity-100"}`}
        aria-hidden={hazir}
      >
        <span className="text-sm font-black text-amber-200">🚪 Evine giriyorsun…</span>
      </div>

      {children}
    </div>
  );
}
