import Image from "next/image";

const Beginning = () => {
  return (
    <section className="relative w-full overflow-hidden bg-neutral-900 pt-[60px] lg:pt-[90px]">
      <div className="mx-auto flex w-full flex-col items-center lg:max-w-[1072px] lg:px-4">
        <h2 className="px-4 text-2xl font-bold text-white lg:px-0 lg:text-3xl">
          این فقط آغاز راه است
        </h2>
        <p className="mt-5 px-4 text-center text-sm leading-loose font-medium text-white/90 lg:max-w-[820px] lg:px-0">
          نارگلد با هدف ایجاد تجربه‌ای نوین برای خرید، فروش و نگهداری طلا و نقره شکل گرفته است؛ اما
          آنچه امروز می‌بینید تنها نقطه شروع این مسیر است.ما در تلاشیم زیرساختی بسازیم که دسترسی به
          فلزات گران‌بها را ساده‌تر، شفاف‌تر و امن‌تر کند و در آینده خدمات بیشتری را در اختیار
          کاربران قرار دهد.مسیر پیش رو طولانی است، اما باور داریم آینده سرمایه‌گذاری روی دارایی‌های
          ارزشمند، شفاف‌تر و در دسترس‌تر از همیشه خواهد بود.
        </p>
        <Image
          src="/assets/images/about/dark/home-about-beginnig.webp"
          alt="home-about-beginnig"
          width={900}
          height={200}
          className="mt-[70px] hidden h-auto w-[1000px] lg:block"
          style={{ height: "auto" }}
        />
        <Image
          src="/assets/images/about/dark/home-about-beginnig-mobile.png"
          alt="home-about-beginnig"
          width={500}
          height={200}
          className="mt-[70px] h-auto w-full lg:hidden"
          style={{ height: "auto" }}
        />
      </div>
      <div className="absolute -right-40 bottom-[-400px] h-[500px] w-[500px] rounded-full bg-white/20 blur-[100px]" />
      <div className="absolute top-[-400px] -left-40 h-[500px] w-[500px] rounded-full bg-white/20 blur-[100px]" />
      <Image
        src="/assets/images/about/dark/home-about-beginnig-2.png"
        alt="home-about-beginnig-2"
        width={160}
        height={85}
        className="absolute top-0 left-0 h-auto w-40 lg:left-[50%] lg:translate-x-[-300%]"
        style={{ height: "auto" }}
      />
    </section>
  );
};

export default Beginning;
