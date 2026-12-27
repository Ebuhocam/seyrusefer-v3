"use client";
import { useState } from "react";

/** Sol alttaki yürüme çubuğu (dokunmatik ve fare). Yönü joystickRef içine yazar: { aktif, pointerId, dx, dy } */
export default function YurumeCubugu({ joystickRef }) {
  const [joyTopuz, setJoyTopuz] = useState({ x: 0, y: 0, aktif: false });

  const joystickMerkezGuncelle = (e, tabanEl) => {
    const rect = tabanEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maksR = rect.width * 0.36;

    let vx = e.clientX - cx;
    let vy = e.clientY - cy;
    const uz = Math.hypot(vx, vy);
    if (uz > maksR) {
      vx = (vx / uz) * maksR;
      vy = (vy / uz) * maksR;
    }

    joystickRef.current.dx = vx / maksR;
    joystickRef.current.dy = vy / maksR;
    setJoyTopuz({ x: vx, y: vy, aktif: true });
  };

  const joyBaslat = (e) => {
    e.stopPropagation();
    const tabanEl = e.currentTarget;
    joystickRef.current.aktif = true;
    joystickRef.current.pointerId = e.pointerId;
    tabanEl.setPointerCapture?.(e.pointerId);
    joystickMerkezGuncelle(e, tabanEl);
  };

  const joyHareket = (e) => {
    if (!joystickRef.current.aktif || e.pointerId !== joystickRef.current.pointerId) return;
    e.stopPropagation();
    joystickMerkezGuncelle(e, e.currentTarget);
  };

  const joyBirak = (e) => {
    if (!joystickRef.current.aktif || e.pointerId !== joystickRef.current.pointerId) return;
    e.stopPropagation();
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    joystickRef.current = { aktif: false, pointerId: null, dx: 0, dy: 0 };
    setJoyTopuz({ x: 0, y: 0, aktif: false });
  };

  return (
    <div className="absolute bottom-4 left-4 z-30 flex items-center gap-3">
      <div
        role="slider"
        aria-label="Yürüme Joystick Kontrolü"
        aria-valuenow={Math.round(joyTopuz.y)}
        tabIndex={0}
        onPointerDown={joyBaslat}
        onPointerMove={joyHareket}
        onPointerUp={joyBirak}
        onPointerCancel={joyBirak}
        style={{ touchAction: "none" }}
        className="ust-levha relative grid h-28 w-28 cursor-pointer place-items-center rounded-full ring-2 ring-amber-400/60"
      >
        <span className="pointer-events-none absolute top-1.5 text-[10px] font-black text-amber-300/75">▲</span>
        <span className="pointer-events-none absolute bottom-1.5 text-[10px] font-black text-amber-300/75">▼</span>
        <span className="pointer-events-none absolute left-2 text-[10px] font-black text-amber-300/75">◀</span>
        <span className="pointer-events-none absolute right-2 text-[10px] font-black text-amber-300/75">▶</span>

        <div className="pointer-events-none absolute h-14 w-14 rounded-full border border-amber-400/25 bg-stone-900/60" />

        <div
          style={{
            transform: `translate3d(${joyTopuz.x.toFixed(1)}px, ${joyTopuz.y.toFixed(1)}px, 0)`,
          }}
          className={`pointer-events-none grid h-11 w-11 place-items-center rounded-full shadow-lg ring-2 transition-colors ${
            joyTopuz.aktif
              ? "bg-amber-400 text-stone-950 ring-white"
              : "bg-amber-500/90 text-stone-950 ring-amber-200"
          }`}
        >
          <span className="text-xs font-black">👣</span>
        </div>
      </div>
    </div>
  );
}
