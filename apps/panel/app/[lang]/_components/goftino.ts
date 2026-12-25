const GOFTINO_ID = "demo";

declare global {
  interface Window {
    Goftino?: {
      open: () => void;
      close: () => void;
      toggle: () => void;
      setWidget: (options: { hasIcon?: boolean }) => void;
      setUser: ({
        metadata,
        phone,
        name,
        forceUpdate,
      }: {
        metadata?: { key: string; value: string }[];
        phone?: string;
        name?: string;
        forceUpdate?: boolean;
      }) => void;
    };
  }
}

/** Load the Goftino widget once and hide its default floating icon. */
export const loadGoftino = () => {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return;
  if (typeof window === "undefined" || document.getElementById("goftino-widget")) return;

  // Radix dialogs/drawers lock the <body> with `pointer-events: none`, which the
  // Goftino iframe inherits — making the chat click-through. Force it back on.
  if (!document.getElementById("goftino-pointer-events")) {
    const style = document.createElement("style");
    style.id = "goftino-pointer-events";
    style.textContent =
      "#goftino_w, #goftino_image_fullscreen { pointer-events: auto !important; }";
    document.head.appendChild(style);
  }

  const handleReady = () => {
    window.Goftino?.setWidget({ hasIcon: false });
  };
  window.addEventListener("goftino_ready", handleReady);

  const i = GOFTINO_ID;
  const s = `https://www.goftino.com/widget/${i}`;
  const l = localStorage.getItem(`goftino_${i}`);
  const g = document.createElement("script");
  g.id = "goftino-widget";
  g.type = "text/javascript";
  g.async = true;
  g.src = l ? `${s}?o=${l}` : s;
  document.getElementsByTagName("head")[0].appendChild(g);
};

export const openGoftino = () => {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return;
  if (typeof window === "undefined") return;
  if (window.Goftino) {
    window.Goftino.open();
  } else {
    window.addEventListener("goftino_ready", () => window.Goftino?.open(), {
      once: true,
    });
    loadGoftino();
  }
};
