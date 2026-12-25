import { forwardRef } from "react";

import { formatNumberWithCommas } from "@nargold/utils";

export interface InvoiceData {
  invoiceId: string;
  assetName: string;
  userFullName: string;
  purity: string;
  weight: string;
  price: string;
  fee: string;
  insuranceCosts: string;
  totalValue: string;
  date: string;
  feeWithDiscount?: string;
}

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

const Invoice = forwardRef<HTMLDivElement, { data: InvoiceData }>(({ data }, ref) => {
  return (
    <div
      ref={ref}
      style={{
        width: "100%",
        backgroundColor: "white",
        position: "relative",
        height: "100%",
        fontFamily: '"Vazirmatn", sans-serif',
      }}
    >
      <div
        style={{
          width: "100%",
          height: "160px",
          backgroundColor: "#F1F1F1",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingInline: "64px",
        }}
      >
        <div style={{ display: "flex", columnGap: "20px", alignItems: "center" }}>
          <NargoldLogo />
          <div>
            <div style={{ fontSize: "30px", fontWeight: 700, color: "#2B2B2B" }}>نارگلد</div>
            <div style={{ fontSize: "14px", color: "#2B2B2B" }}>
              پلتفرم خرید و فروش آنلاین طلا و نقره
            </div>
          </div>
        </div>

        <div>
          <div style={{ fontSize: "16px", color: "#2B2B2B" }}>
            تاریخ : {toPersianDigits(data.date)}
          </div>
          <div style={{ fontSize: "16px", color: "#2B2B2B", marginTop: "10px" }}>
            شماره : {toPersianDigits(data.invoiceId)}
          </div>
        </div>
      </div>

      <div style={{ width: "100%", paddingTop: "40px", paddingInline: "64px" }}>
        <div style={{ fontSize: "22px", color: "#2B2B2B", fontWeight: "600" }}>
          {" "}
          فاکتور خرید {data.assetName}
        </div>

        <div
          style={{
            width: "100%",
            border: "2px solid #E1E1E1",
            display: "flex",
            alignItems: "center",
            marginTop: "32px",
          }}
        >
          <div
            style={{
              width: "50%",
              display: "flex",
              alignItems: "center",
              columnGap: "8px",
              borderLeft: "2px solid #E1E1E1",
              padding: "24px",
            }}
          >
            <div
              style={{
                fontSize: "16px",
                color: "#737373",
                fontWeight: "500",
              }}
            >
              خریدار
            </div>
            <div
              style={{
                fontSize: "16px",
                color: "#2E2E2E",
                fontWeight: "500",
              }}
            >
              {data.userFullName}
            </div>
          </div>

          <div
            style={{
              width: "50%",
              display: "flex",
              alignItems: "center",
              columnGap: "8px",
              padding: "24px",
            }}
          >
            <div
              style={{
                fontSize: "16px",
                color: "#737373",
                fontWeight: "500",
              }}
            >
              فروشنده
            </div>
            <div
              style={{
                fontSize: "16px",
                color: "#2E2E2E",
                fontWeight: "500",
              }}
            >
              نارگلد
            </div>
          </div>
        </div>

        <div
          style={{
            width: "100%",
            border: "2px solid #E1E1E1",
            display: "flex",
            alignItems: "center",
            marginTop: "24px",
          }}
        >
          <div style={{ flex: "1" }}>
            <div
              style={{
                width: "100%",
                height: "64px",
                backgroundColor: "#F1F1F1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderLeft: "2px solid #E1E1E1",
              }}
            >
              <div
                style={{
                  fontSize: "16px",
                  color: "#737373",
                  fontWeight: "500",
                }}
              >
                نوع
              </div>
            </div>
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                paddingTop: "30px",
                paddingBottom: "30px",
                borderLeft: "2px solid #E1E1E1",
              }}
            >
              <div
                style={{
                  fontSize: "16px",
                  color: "#2E2E2E",
                  fontWeight: "400",
                }}
              >
                {data.assetName}
              </div>
            </div>
          </div>

          <div style={{ flex: "1" }}>
            <div
              style={{
                width: "100%",
                height: "64px",
                backgroundColor: "#F1F1F1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderLeft: "2px solid #E1E1E1",
              }}
            >
              <div
                style={{
                  fontSize: "16px",
                  color: "#737373",
                  fontWeight: "500",
                }}
              >
                عیار
              </div>
            </div>
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                paddingTop: "30px",
                paddingBottom: "30px",
                borderLeft: "2px solid #E1E1E1",
              }}
            >
              <div
                style={{
                  fontSize: "16px",
                  color: "#2E2E2E",
                  fontWeight: "400",
                }}
              >
                {toPersianDigits(data.purity)}
              </div>
            </div>
          </div>

          <div style={{ flex: "1" }}>
            <div
              style={{
                width: "100%",
                height: "64px",
                backgroundColor: "#F1F1F1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  fontSize: "16px",
                  color: "#737373",
                  fontWeight: "500",
                }}
              >
                وزن
              </div>
            </div>
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                paddingTop: "30px",
                paddingBottom: "30px",
              }}
            >
              <div
                style={{
                  fontSize: "16px",
                  color: "#2E2E2E",
                  fontWeight: "400",
                }}
              >
                {toPersianDigits(formatNumberWithCommas(data.weight))} گرم
              </div>
            </div>
          </div>
        </div>

        <div style={{ width: "100%", display: "flex" }}>
          <div style={{ width: "40%", paddingTop: "48px" }}>
            <div
              style={{
                fontSize: "17px",
                color: "#2E2E2E",
                fontWeight: "400",
              }}
            >
              مهر و امضا
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- printed via react-to-print from a hidden container, where a lazy next/image would never load */}
            <img alt="" src="/assets/images/invoice/Company-Seal.png" className="mt-2 w-[189px]" />
          </div>

          <div
            style={{
              width: "60%",
              border: "2px solid #E1E1E1",
              borderTop: "none",
              borderBottom: "none",
            }}
          >
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "2px solid #E1E1E1",
                paddingTop: "20px",
                paddingBottom: "20px",
                paddingInline: "16px",
              }}
            >
              <div
                style={{
                  fontSize: "16px",
                  color: "#2E2E2E",
                  fontWeight: "400",
                }}
              >
                قیمت هر گرم (تومان)
              </div>
              <div
                style={{
                  fontSize: "16px",
                  color: "#2E2E2E",
                  fontWeight: "600",
                }}
              >
                {toPersianDigits(formatNumberWithCommas(data.price))}
              </div>
            </div>

            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "2px solid #E1E1E1",
                paddingTop: "20px",
                paddingBottom: "20px",
                backgroundColor: "#F9F7F7",
                paddingInline: "16px",
              }}
            >
              <div
                style={{
                  fontSize: "16px",
                  color: "#2E2E2E",
                  fontWeight: "400",
                }}
              >
                کارمزد (تومان)
              </div>
              <div
                style={{
                  fontSize: "16px",
                  color: "#2E2E2E",
                  fontWeight: "600",
                }}
              >
                {toPersianDigits(formatNumberWithCommas(data.fee))}
              </div>
            </div>

            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "2px solid #E1E1E1",
                paddingTop: "20px",
                paddingBottom: "20px",
                paddingInline: "16px",
              }}
            >
              <div
                style={{
                  fontSize: "16px",
                  color: "#2E2E2E",
                  fontWeight: "400",
                }}
              >
                هزینه بیمه و نگهداری در صندوق امانات بانکی
              </div>
              <div
                style={{
                  fontSize: "16px",
                  color: "#2E2E2E",
                  fontWeight: "600",
                }}
              >
                {toPersianDigits(formatNumberWithCommas(data.insuranceCosts))}
              </div>
            </div>

            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "2px solid #E1E1E1",
                paddingTop: "20px",
                paddingBottom: "20px",
                backgroundColor: "#F9F7F7",
                paddingInline: "16px",
              }}
            >
              <div
                style={{
                  fontSize: "16px",
                  color: "#2E2E2E",
                  fontWeight: "600",
                }}
              >
                جمع کل (تومان)
              </div>
              <div
                style={{
                  fontSize: "16px",
                  color: "#2E2E2E",
                  fontWeight: "700",
                }}
              >
                {toPersianDigits(formatNumberWithCommas(data.totalValue))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          width: "100%",
          position: "fixed",
          bottom: "0",
          left: "0",
          backgroundColor: "#F1F1F1",
          paddingInline: "32px",
          paddingTop: "32px",
          paddingBottom: "32px",
        }}
      >
        <div
          style={{
            width: "100%",
            display: "flex",
            alignItems: "start",
            justifyContent: "space-between",
            marginBottom: "30px",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "20px",
                fontWeight: "700",
                color: "#2E2E2E",
              }}
            >
              تبادل جهان آريا زر
            </div>
            <div
              style={{
                fontSize: "12px",
                fontWeight: "400",
                color: "#2E2E2E",
                marginTop: "8px",
              }}
            >
              (با مسئولیت محدود)
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            columnGap: "4px",
          }}
        >
          <LocationIcon />
          <div
            style={{
              fontSize: "15px",
              fontWeight: "400",
              color: "#2E2E2E",
            }}
          >
            <span style={{ fontWeight: "500" }}>دفتر مرکزی:</span> تهران، ﺧﯿﺎﺑﺎن ﺷﻬﯿﺪ ﺳﯿﺪ ﻣﺮﺗﻀﯽ
            ﻓﯿﺎﺿﯽ، ﻣﺠﺘﻤﻊ اﻟﻬﯿﻪ، ﭘﻼک ۳، ﻃﺒﻘﻪ ۲، واﺣﺪ ۷
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            columnGap: "4px",
          }}
        >
          <LocationIcon />
          <div
            style={{
              fontSize: "15px",
              fontWeight: "400",
              color: "#2E2E2E",
              marginTop: "10px",
            }}
          >
            <span style={{ fontWeight: "500" }}>شعبه اصلی:</span>
            تهران، خیابان نمونه، پلاک ۱ — کدپستی
            ۰۰۰۰۰۰۰۰۰۰
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            columnGap: "4px",
          }}
        >
          <PhoneCallIcon />
          <div
            style={{
              fontSize: "15px",
              fontWeight: "400",
              color: "#2E2E2E",
              marginTop: "10px",
            }}
          >
            <span style={{ fontWeight: "500" }}>شماره تماس:</span>
            {toPersianDigits("02122000977 02122000978")}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            columnGap: "4px",
          }}
        >
          <WorldNetworkIcon />
          <div
            style={{
              fontSize: "15px",
              fontWeight: "400",
              color: "#2E2E2E",
              marginTop: "10px",
            }}
          >
            <span style={{ fontWeight: "500" }}>آدرس وبسایت:</span>
            example.com
          </div>
        </div>
      </div>
    </div>
  );
});
Invoice.displayName = "Invoice";

export default Invoice;

const NargoldLogo = () => {
  return (
    <svg width="50" height="50" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M48.0735 19.3606V39.3561L2.85992 8.69435L11.8653 2.5844L25.911 12.1079V9.52345L11.8653 0L0.948327 7.40215L0 8.05199V41.9555L10.9319 49.3726L11.9101 48.7078L12.8659 48.0654L24.0666 40.4691L38.1198 50L49.9776 41.9555V18.0684L48.0735 19.3606ZM38.1123 47.4156L10.9618 28.9961V46.8031L1.91159 40.6558V10.6439L47.1251 41.3056L38.1198 47.4156H38.1123Z"
        fill="#2B2B2B"
      />
      <path
        d="M50 15.4691L40.4346 21.9525L39.0233 21.0039L27.7703 13.3702V8.27607L38.0675 1.2922L39.0532 0.619958L49.9851 8.04452V12.8623L48.0735 11.5701V9.33672L39.0233 3.19689L29.6222 9.59068V12.0332L40.4346 19.3606L46.1768 15.4616L42.3536 12.8697L44.2652 11.5775L48.0735 14.1769L50 15.4691Z"
        fill="#2B2B2B"
      />
      <path
        d="M48.0735 19.3606V39.3561L2.85992 8.69435L11.8653 2.5844L25.911 12.1079V9.52345L11.8653 0L0.948327 7.40215L0 8.05199V41.9555L10.9319 49.3726L11.9101 48.7078L12.8659 48.0654L24.0666 40.4691L38.1198 50L49.9776 41.9555V18.0684L48.0735 19.3606ZM38.1123 47.4156L10.9618 28.9961V46.8031L1.91159 40.6558V10.6439L47.1251 41.3056L38.1198 47.4156H38.1123Z"
        fill="#2B2B2B"
      />
      <path
        d="M50 15.4691L40.4346 21.9525L39.0233 21.0039L27.7703 13.3702V8.27607L38.0675 1.2922L39.0532 0.619958L49.9851 8.04452V12.8623L48.0735 11.5701V9.33672L39.0233 3.19689L29.6222 9.59068V12.0332L40.4346 19.3606L46.1768 15.4616L42.3536 12.8697L44.2652 11.5775L48.0735 14.1769L50 15.4691Z"
        fill="#2B2B2B"
      />
    </svg>
  );
};

const LocationIcon = () => {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.2291 12.3704C9.8459 12.3704 8.72025 11.2457 8.72025 9.86241C8.72025 8.47916 9.8459 7.35349 11.2291 7.35349C12.6124 7.35349 13.7371 8.47916 13.7371 9.86241C13.7371 11.2457 12.6124 12.3704 11.2291 12.3704ZM16.3753 4.26433C14.9719 2.81691 13.1441 2.01941 11.2291 2.01941C9.3124 2.01941 7.48458 2.81691 6.08025 4.26524C4.65483 5.73558 3.872 7.71099 3.93341 9.68549C4.10666 15.2808 10.6975 19.6377 10.9789 19.8202L11.2255 19.9806L11.4748 19.8229C11.7553 19.6451 18.3507 15.3936 18.5249 9.68458C18.5854 7.71099 17.8016 5.73466 16.3753 4.26433Z"
        fill="#D5D5D5"
      />
    </svg>
  );
};

const PhoneCallIcon = () => {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17.6936 13.6682C17.4727 13.4583 17.2344 13.2318 16.9832 12.9816C15.8099 11.8092 14.797 12.2061 13.9839 12.526C13.0104 12.9073 12.091 13.2685 10.4125 11.5883C8.73502 9.91351 9.09435 8.99321 9.47571 8.01879C9.7938 7.20296 10.1898 6.18821 9.01827 5.01671C8.76069 4.75821 8.52785 4.51437 8.31519 4.28979C7.45535 3.38596 6.83385 2.73237 5.95935 2.72229H5.93735C5.18569 2.72229 4.39735 3.20262 3.22585 4.37412C3.21394 4.38604 3.15435 4.44562 3.14427 4.45846C2.8821 4.71421 2.18544 5.39621 2.17719 6.72629C2.16527 8.80346 3.84002 11.5369 7.15377 14.8488C10.4547 18.1498 13.179 19.8227 15.2516 19.8227C15.259 19.8227 15.2663 19.8218 15.2736 19.8218C16.6037 19.8144 17.2848 19.1168 17.5415 18.8547L17.6267 18.7722C18.8083 17.5915 19.2859 16.7995 19.2767 16.0405C19.2648 15.1614 18.6057 14.5344 17.6936 13.6682Z"
        fill="#D5D5D5"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.5916 5.42249C12.9711 5.42249 13.2791 5.11449 13.2791 4.73499V2.86499C13.2791 2.48549 12.9711 2.17749 12.5916 2.17749C12.2121 2.17749 11.9041 2.48549 11.9041 2.86499V4.73499C11.9041 5.11449 12.2121 5.42249 12.5916 5.42249Z"
        fill="#D5D5D5"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M15.9363 6.75149C16.1123 6.75149 16.2874 6.68457 16.4221 6.55074L17.7449 5.23074C18.0135 4.96215 18.0144 4.52674 17.7458 4.25724C17.4781 3.98866 17.0427 3.98957 16.7741 4.25632L15.4505 5.57724C15.1819 5.84582 15.1819 6.28032 15.4495 6.54982C15.5843 6.68457 15.7603 6.75149 15.9363 6.75149Z"
        fill="#D5D5D5"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M19.1357 8.72217H17.2657C16.8862 8.72217 16.5782 9.03017 16.5782 9.40963C16.5782 9.78913 16.8862 10.0971 17.2657 10.0971H19.1357C19.5152 10.0971 19.8232 9.78913 19.8232 9.40963C19.8232 9.03017 19.5152 8.72217 19.1357 8.72217Z"
        fill="#D5D5D5"
      />
    </svg>
  );
};

const WorldNetworkIcon = () => {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.9999 3.43689C10.0777 3.43689 8.76139 6.09431 8.62939 10.3119H13.3704C13.2384 6.09431 11.922 3.43689 10.9999 3.43689Z"
        fill="#D5D5D5"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.62964 11.6869C8.76164 15.9045 10.078 18.5619 11.0001 18.5619C11.9223 18.5619 13.2386 15.9045 13.3706 11.6869H8.62964Z"
        fill="#D5D5D5"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.7459 10.3118H19.6739C19.3476 6.17033 16.1173 2.83733 12.0198 2.35608C13.711 3.34516 14.6396 6.76616 14.7459 10.3118Z"
        fill="#D5D5D5"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.25405 10.3118C7.36038 6.76616 8.28897 3.34516 9.98023 2.35608C5.88272 2.83733 2.65238 6.17033 2.32605 10.3118H7.25405Z"
        fill="#D5D5D5"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.7459 11.6869C14.6396 15.2326 13.711 18.6536 12.0198 19.6426C16.1173 19.1614 19.3476 15.8284 19.6739 11.6869H14.7459Z"
        fill="#D5D5D5"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.25405 11.6869H2.32605C2.65238 15.8284 5.88272 19.1614 9.98023 19.6426C8.28897 18.6536 7.36038 15.2326 7.25405 11.6869Z"
        fill="#D5D5D5"
      />
    </svg>
  );
};
