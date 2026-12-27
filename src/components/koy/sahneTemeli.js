import * as THREE from "three";
import { grafikProfili } from "./grafikProfili";

// =============================================================
// Birinci şahıs 3B sahnelerin ortak temeli (Köy Meydanı ve Kendi Evim)
// =============================================================

export function yazilimGlTespit(gl) {
  try {
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const param = dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function kareZamanlayiciOlustur(gl, yazilimGl) {
  let rafId = 0;
  let timerId = 0;
  let durdu = false;
  let sonCizim = 0;
  const gl2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext ? gl : null;

  const sonraki = (fn) => {
    if (durdu) return;
    if (!yazilimGl) {
      const fps = grafikProfili().fps;
      if (fps >= 60) {
        rafId = requestAnimationFrame(fn);
        return;
      }
      // Telefonda 30 kare/sn
      const aralik = 1000 / fps - 2;
      const bekle = (t) => {
        if (durdu) return;
        if (t - sonCizim >= aralik) {
          sonCizim = t;
          fn(t);
          return;
        }
        rafId = requestAnimationFrame(bekle);
      };
      rafId = requestAnimationFrame(bekle);
      return;
    }
    if (gl2) {
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl2.flush();
      const yokla = () => {
        if (durdu) {
          gl2.deleteSync(sync);
          return;
        }
        const durum = gl2.clientWaitSync(sync, 0, 0);
        if (durum === gl2.TIMEOUT_EXPIRED) {
          timerId = window.setTimeout(yokla, 14);
          return;
        }
        gl2.deleteSync(sync);
        timerId = window.setTimeout(fn, 75);
      };
      timerId = window.setTimeout(yokla, 14);
    } else {
      timerId = window.setTimeout(fn, 80);
    }
  };

  const iptal = () => {
    durdu = true;
    cancelAnimationFrame(rafId);
    clearTimeout(timerId);
  };

  return { sonraki, iptal };
}

export function aciFarkiNormalize(hedef, mevcut) {
  let fark = (hedef - mevcut) % (Math.PI * 2);
  if (fark > Math.PI) fark -= Math.PI * 2;
  if (fark < -Math.PI) fark += Math.PI * 2;
  return fark;
}


// THREE.Clock yerine THREE.Timer (sekme gizlenince dt sıçramaz)
export function zamanOlcerKur() {
  const timer = new THREE.Timer();
  timer.connect(document);
  return {
    guncelle() {
      timer.update();
      return THREE.MathUtils.clamp(timer.getDelta(), 0.001, 0.12);
    },
    gecen: () => timer.getElapsed(),
    birak() {
      timer.disconnect();
      timer.dispose();
    },
  };
}
