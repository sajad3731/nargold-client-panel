// HeroLightRays.tsx
export function HeroLightRays() {
  return (
    <div className="pointer-events-none absolute top-1/2 -right-1/2 isolate z-1000 h-full w-[500px] lg:top-0 lg:right-1/2">
      <div className="mix-blend-[plus-lighter] absolute -top-1/5 right-1/5 h-[300px] w-[200px] rounded-full bg-[radial-gradient(50.98%_50.98%_at_67.71%_62.12%,#FFFFFF_0%,#E68805_50%,#5B4C0F_100%)] blur-[100px] lg:-top-2/3 lg:-right-1/3 lg:h-[650px] lg:w-[500px] lg:blur-[70px]" />

      <div className="mix-blend-[plus-lighter] absolute -top-3/5 right-20 h-[720px] w-8 rotate-45 bg-linear-to-b from-white to-white/0 opacity-40 blur-md lg:-top-2/5 lg:right-0" />
      <div className="mix-blend-[plus-lighter] absolute -top-[65%] right-20 h-[720px] w-8 rotate-45 bg-linear-to-b from-white to-white/0 opacity-40 blur-lg lg:-top-[45%] lg:right-3" />
      <div className="mix-blend-[plus-lighter] absolute -top-[70%] right-20 h-[720px] w-8 rotate-45 bg-linear-to-b from-white to-white/0 opacity-40 blur-md lg:-top-1/2 lg:right-6" />
      <div className="mix-blend-[plus-lighter] absolute -top-[75%] right-20 h-[720px] w-8 rotate-45 bg-linear-to-b from-white to-white/0 opacity-40 blur-lg lg:-top-[55%] lg:right-9" />

      <div className="mix-blend-[plus-lighter] absolute -top-[70%] right-10 h-[544px] w-[70px] rotate-45 rounded-full bg-white/50 opacity-50 blur-3xl lg:-top-[25%]" />
      <div className="absolute -top-[70%] right-10 h-[544px] w-[70px] rotate-45 rounded-full lg:-top-[25%]">
        <div className="absolute -bottom-24 left-8 h-1 w-1 rounded-full bg-white opacity-30 lg:bottom-10 lg:left-0" />
        <div className="absolute -bottom-24 left-18 h-1.5 w-1.5 rounded-full bg-white opacity-60 lg:bottom-36 lg:left-14" />
        <div className="absolute -bottom-24 left-32 h-1 w-1 rounded-full bg-white lg:bottom-60 lg:left-8" />
        <div className="absolute -bottom-10 left-28 h-1 w-1 rounded-full bg-white opacity-40 lg:bottom-72 lg:left-2" />
        <div className="absolute -bottom-4 left-28 h-1 w-1 rounded-full bg-white lg:bottom-80 lg:left-10" />
        <div className="absolute bottom-0 left-32 h-1.5 w-1.5 rounded-full bg-white opacity-60 lg:bottom-96 lg:left-1" />
      </div>
    </div>
  );
}
