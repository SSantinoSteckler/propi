"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { demoProfile, demoProperties } from "@/lib/demo";
import { price } from "@/lib/utils";
import { BrandMark } from "@/components/BrandMark";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => 1 - (1 - t) ** 3;
const phone = demoProperties[0];

const captions = [
  { title: "Tu vidriera, ordenada.", text: "Cargás tus productos una vez y quedan en un catálogo con tu nombre, tu link y buscador." },
  { title: "Cada equipo, con su verdad.", text: "Fotos, capacidad, batería, estado y garantía. El cliente ya llega sabiendo qué está mirando." },
  { title: "La venta sigue en WhatsApp.", text: "Te escriben con el link del producto que quieren. Sin intermediarios y sin comisión por venta." },
];

/** Celular en 3D que gira con el scroll. Con movimiento reducido queda fijo, de frente. */
export function PhoneStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    const still = matchMedia("(prefers-reduced-motion: reduce), (max-height: 560px)");
    let frame = 0, tilt = 0, target = 0;
    const draw = () => {
      frame = 0;
      if (still.matches) { stage.removeAttribute("style"); stage.dataset.step = "0"; return; }
      const box = stage.getBoundingClientRect();
      const p = clamp(-box.top / Math.max(1, box.height - innerHeight));
      const turn = ease(clamp(p / 0.32)), rest = clamp((p - 0.32) / 0.68);
      tilt += (target - tilt) * 0.12;
      stage.style.setProperty("--ry", `${(-206 + 186 * turn + 36 * rest + tilt).toFixed(2)}deg`);
      stage.style.setProperty("--rx", `${(14 - 10 * turn).toFixed(2)}deg`);
      stage.style.setProperty("--rise", (1 - turn).toFixed(4));
      stage.style.setProperty("--intro", (1 - clamp(p / 0.06)).toFixed(4));
      stage.dataset.step = p < 0.22 ? "0" : p < 0.52 ? "1" : p < 0.76 ? "2" : "3";
      if (Math.abs(target - tilt) > 0.05) ask();
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target = (event.clientX / innerWidth - 0.5) * 14;
      ask();
    };
    draw();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    still.addEventListener("change", ask);
    stage.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
      still.removeEventListener("change", ask);
      stage.removeEventListener("pointermove", move);
    };
  }, []);
  return (
    <section className="stage" id="como-funciona" data-step="0" ref={ref}>
      <div className="stage-pin">
        <div className="stage-intro">{children}</div>
        <div className="phone-space" aria-hidden="true">
          <div className="phone">
            {Array.from({ length: 11 }, (_, i) => <i key={i} className="phone-slice" style={{ transform: `translateZ(${i * 1.8 - 9}px)` }} />)}
            <div className="phone-back"><div className="phone-camera"><b /><b /><b /><em /></div><BrandMark size={54} /></div>
            <div className="phone-front"><div className="phone-screen">
              <div className="screen screen-catalog">
                <img className="screen-cover" src="/demo/portada.webp" alt="" />
                <img className="screen-logo" src="/demo/logo.svg" alt="" />
                <strong>{demoProfile.agency}</strong><small>{demoProfile.city}</small>
                <div className="screen-grid">{demoProperties.slice(0, 6).map((item) => <div key={item.id}><img src={item.images[0].url} alt="" /><span>{item.model}</span><b>{price(item.price, item.currency)}</b></div>)}</div>
              </div>
              <div className="screen screen-product">
                <img src={phone.images[0].url} alt="" />
                <strong>{phone.model}</strong><span className="screen-price">{price(phone.price, phone.currency)}</span>
                <dl><div><dt>Estado</dt><dd>Semitester</dd></div><div><dt>Batería</dt><dd>{phone.battery_health}%</dd></div><div><dt>Capacidad</dt><dd>{phone.storage_gb} GB</dd></div><div><dt>Garantía</dt><dd>{phone.warranty_months} meses</dd></div></dl>
                <span className="screen-button">Consultar por WhatsApp</span>
              </div>
              <div className="screen screen-chat">
                <strong>Martina</strong>
                <p className="chat-in">Hola, vi este en tu catálogo. ¿Sigue disponible?<span className="chat-card"><img src={phone.images[0].url} alt="" /><span>{phone.model}<b>{price(phone.price, phone.currency)}</b></span></span></p>
                <p className="chat-out">¡Hola! Sí, lo tengo acá. ¿Lo querés retirar hoy?</p>
                <p className="chat-in">Dale, paso a las 18.</p>
              </div>
            </div></div>
          </div>
          <div className="phone-shadow" />
        </div>
        <ol className="stage-captions">{captions.map((item, i) => <li key={item.title} data-caption={i + 1}><h2>{item.title}</h2><p>{item.text}</p></li>)}</ol>
      </div>
    </section>
  );
}
