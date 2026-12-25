"use client";

import Image from "next/image";

/** Decorative auth marketing banner — deferred via next/dynamic from the layout. */
export function AuthBanner() {
  return (
    <div className="hidden lg:flex lg:h-full lg:min-h-[568px] lg:w-full lg:max-w-[597px]">
      <Image
        src="/assets/images/global/nargold-auth-banner-low.webp"
        alt="Sign Up"
        width={597}
        height={568}
        className="h-full w-full object-contain"
        priority
      />
    </div>
  );
}
