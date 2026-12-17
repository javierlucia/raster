"use client";

import { useEffect, useState } from "react";
import { PixelIcon, type IconName } from "@/components/PixelIcon";
import { RollingValue } from "@/components/RollingValue";

/**
 * Columna izquierda de "Qué hacemos" en escritorio: un panel fijo que
 * acompaña al scroll y muestra en grande el icono pixelado del servicio que
 * se está leyendo, con un contador que rueda ("01 / 03") y su nombre.
 * Los iconos cambian con una disolución. En móvil solo se ve la introducción.
 *
 * El servicio activo es el último cuya parte superior ha pasado del 45 %
 * de la pantalla; se calcula en requestAnimationFrame al hacer scroll.
 */
export function ServicesAside({ intro, items }: { intro: string; items: { title: string; icon: IconName }[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".services .service"));
    if (!els.length) return;
    let raf = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      const probe = window.innerHeight * 0.45;
      let current = 0;
      els.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= probe) current = i;
      });
      if (current !== last) {
        last = current;
        setActive(current);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="saside">
      <p className="aside__text" data-reveal>
        {intro}
      </p>
      <div className="saside__panel raster-bg" aria-hidden="true">
        <div className="saside__head">
          <span className="saside__count">
            <RollingValue value={String(active + 1).padStart(2, "0")} />
            <span className="saside__total">/{String(items.length).padStart(2, "0")}</span>
          </span>
          <span key={items[active].title} className="saside__title">
            {items[active].title}
          </span>
        </div>
        <div className="saside__stage">
          {items.map((it, i) => (
            <PixelIcon key={it.icon} name={it.icon} className="saside__icon" data-on={i === active} />
          ))}
        </div>
        <ol className="saside__steps">
          {items.map((it, i) => (
            <li key={it.icon} data-on={i <= active} />
          ))}
        </ol>
      </div>
    </div>
  );
}
