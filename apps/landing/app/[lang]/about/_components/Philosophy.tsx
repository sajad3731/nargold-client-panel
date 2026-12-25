import React from "react";
import Image from "next/image";
import { Dna } from "lucide-react";

const Philosophy = () => {
  return (
    <section className="w-full py-12 lg:py-[72px]">
      <div className="mx-auto flex w-full flex-col items-center justify-between gap-y-6 px-4 lg:max-w-[1072px] lg:flex-row lg:gap-x-[100px]">
        <div>
          <div className="flex items-center gap-x-2">
            <Dna className="h-5 w-5 text-brand lg:h-6 lg:w-6" />
            <span className="text-xs font-medium text-brand lg:text-sm">فلسفه نارگلد</span>
          </div>
          <h2 className="mt-3 text-xl font-bold text-foreground lg:mt-6 lg:text-3xl">
            طلا نباید پشت ویترین‌ها بماند
          </h2>
          <p className="mt-3 w-full text-xs font-medium text-muted-foreground lg:mt-5 lg:max-w-[506px] lg:text-sm">
            سال‌ها طلا به‌عنوان یک دارایی ارزشمند شناخته شده است؛ اما دسترسی به آن همیشه برای همه
            یکسان نبوده است.باور ما این است که هر فرد باید بتواند متناسب با توان مالی خود، مالک بخشی
            از این دارایی ارزشمند باشد. فناوری این امکان را فراهم کرده تا موانع قدیمی کنار بروند و
            سرمایه‌گذاری روی طلا ساده‌تر، شفاف‌تر و در دسترس‌تر از گذشته شود. نارگلد حاصل همین نگاه
            است.
          </p>
        </div>
        <Image
          src="/assets/images/about/dark/home-about-philosophy.webp"
          alt="home-about-philosophy"
          width={374}
          height={325}
          className="h-auto w-full lg:w-[374px]"
          style={{ height: "auto" }}
          sizes="(max-width: 1024px) 100vw, 374px"
        />
      </div>
    </section>
  );
};

export default Philosophy;
