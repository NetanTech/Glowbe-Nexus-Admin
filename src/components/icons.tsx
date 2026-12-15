import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 20, ...props }: IconProps) {
  return { width: size, height: size, viewBox: "0 0 24 24", fill: "none", ...props };
}

export function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957C.348 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}

export function EyeIcon({ className }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function EyeOffIcon({ className }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.1 4.1" />
      <path d="M6.1 6.1A17.4 17.4 0 0 0 2 12s3.5 7 10 7a10.3 10.3 0 0 0 4.2-.9" />
    </svg>
  );
}

export function Flag({ currency, size = 18 }: { currency: "USD" | "NGN"; size?: number }) {
  const background =
    currency === "NGN"
      ? "linear-gradient(90deg,#2E9B4F 0 33.3%,#fff 33.3% 66.6%,#2E9B4F 66.6% 100%)"
      : "repeating-linear-gradient(180deg,#D9453D 0 2px,#fff 2px 4px)";

  return (
    <span
      aria-hidden
      className="relative inline-block shrink-0 overflow-hidden rounded-full border border-black/5"
      style={{ width: size, height: size, background }}
    >
      {currency === "USD" && <span className="absolute left-0 top-0 h-1/2 w-1/2 bg-[#3C4B8A]" />}
    </span>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <svg {...base(props)} aria-hidden>
      <path
        d="M9.02 2.84L3.63 7.04C2.73 7.74 2 9.23 2 10.36V17.77C2 20.09 3.89 21.99 6.21 21.99H17.79C20.11 21.99 22 20.09 22 17.78V10.5C22 9.29 21.19 7.74 20.2 7.05L14.02 2.72C12.62 1.74 10.37 1.79 9.02 2.84Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 17.99V14.99" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <svg {...base(props)} aria-hidden>
      <path
        d="M18 7.16C17.94 7.15 17.87 7.15 17.81 7.16C16.43 7.11 15.33 5.98 15.33 4.58C15.33 3.15 16.48 2 17.91 2C19.34 2 20.49 3.16 20.49 4.58C20.48 5.98 19.38 7.11 18 7.16Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.97 14.44C18.34 14.67 19.85 14.43 20.91 13.72C22.32 12.78 22.32 11.24 20.91 10.3C19.84 9.59 18.31 9.35 16.94 9.59"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.97 7.16C6.03 7.15 6.1 7.15 6.16 7.16C7.54 7.11 8.64 5.98 8.64 4.58C8.64 3.15 7.49 2 6.06 2C4.63 2 3.48 3.16 3.48 4.58C3.49 5.98 4.59 7.11 5.97 7.16Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 14.44C5.63 14.67 4.12 14.43 3.06 13.72C1.65 12.78 1.65 11.24 3.06 10.3C4.13 9.59 5.66 9.35 7.03 9.59"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 14.63C11.94 14.62 11.87 14.62 11.81 14.63C10.43 14.58 9.33 13.45 9.33 12.05C9.33 10.62 10.48 9.47 11.91 9.47C13.34 9.47 14.49 10.63 14.49 12.05C14.48 13.45 13.38 14.59 12 14.63Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.09 17.78C7.68 18.72 7.68 20.26 9.09 21.2C10.69 22.27 13.31 22.27 14.91 21.2C16.32 20.26 16.32 18.72 14.91 17.78C13.32 16.72 10.69 16.72 9.09 17.78Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PaymentsIcon(props: IconProps) {
  return (
    <svg {...base(props)} aria-hidden>
      <path d="M2 8.505H22" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 16.505H8" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10.5 16.505H14.5" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M6.44 3.505H17.55C21.11 3.505 22 4.385 22 7.895V16.105C22 19.615 21.11 20.495 17.56 20.495H6.44C2.89 20.505 2 19.625 2 16.115V7.895C2 4.385 2.89 3.505 6.44 3.505Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: chart-2 */
export function InvestmentIcon(props: IconProps) {
  return (
    <svg {...base(props)} aria-hidden>
      <path
        d="M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 18.5c1.1 0 2-.9 2-2v-9c0-1.1-.9-2-2-2s-2 .9-2 2v9a2 2 0 0 0 2 2ZM8.5 18.5c1.1 0 2-.9 2-2V13c0-1.1-.9-2-2-2s-2 .9-2 2v3.5a2 2 0 0 0 2 2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AcademyIcon(props: IconProps) {
  return (
    <svg {...base(props)} aria-hidden>
      <path
        d="M22 16.74V4.67C22 3.47 21.02 2.58 19.83 2.68H19.77C17.67 2.86 14.48 3.93 12.7 5.05L12.53 5.16C12.24 5.34 11.76 5.34 11.47 5.16L11.22 5.01C9.44 3.9 6.26 2.84 4.16 2.67C2.97 2.57 2 3.47 2 4.66V16.74C2 17.7 2.78 18.6 3.74 18.72L4.03 18.76C6.2 19.05 9.55 20.15 11.47 21.2L11.51 21.22C11.78 21.37 12.21 21.37 12.47 21.22C14.39 20.16 17.75 19.05 19.93 18.76L20.26 18.72C21.22 18.6 22 17.7 22 16.74Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 5.49V20.49" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.75 8.49H5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.5 11.49H5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SupportIcon(props: IconProps) {
  return (
    <svg {...base(props)} aria-hidden>
      <path
        d="M17 18.43H13L8.55 21.39C7.89 21.83 7 21.36 7 20.56V18.43C4 18.43 2 16.43 2 13.43V7.43C2 4.43 4 2.43 7 2.43H17C20 2.43 22 4.43 22 7.43V13.43C22 16.43 20 18.43 17 18.43Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 11.36V11.15C12 10.47 12.42 10.11 12.84 9.82C13.25 9.54 13.66 9.18 13.66 8.52C13.66 7.6 12.92 6.86 12 6.86C11.08 6.86 10.34 7.6 10.34 8.52"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M11.9955 13.75H12.0045" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <svg {...base(props)} aria-hidden>
      <path
        d="M3 9.11V14.88C3 17 3 17 5 18.35L10.5 21.53C11.33 22.01 12.68 22.01 13.5 21.53L19 18.35C21 17 21 17 21 14.89V9.11C21 7 21 7 19 5.65L13.5 2.47C12.68 1.99 11.33 1.99 10.5 2.47L5 5.65C3 7 3 7 3 9.11Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 12C15 13.6569 13.6569 15 12 15C10.3431 15 9 13.6569 9 12C9 10.3431 10.3431 9 12 9C13.6569 9 15 10.3431 15 12Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16.2 16.2 21 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function BellIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.2 1.8H4.8L6 16.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M10 19a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function ChevronIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 3.5V7M16 3.5V7M3.5 10h17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg width="94" height="36" viewBox="0 0 94 36" fill="none" className={className} aria-hidden>
      <path
        d="M26.7201 26.5048C27.6159 25.8246 28.0978 24.9899 28.5936 24.1737C29.3372 22.9505 29.7995 21.6212 30.0555 20.2147C30.1454 19.7189 29.7718 19.8654 29.5816 19.863C28.1878 19.8469 26.7928 19.8365 25.4001 19.8723C24.9067 19.885 24.5954 19.7178 24.2057 19.4077C23.3065 18.6929 23.0067 17.8386 23.1381 16.7422C23.1946 16.273 23.1785 15.7853 23.1278 15.3138C23.0863 14.9264 23.2234 14.8561 23.5705 14.8572C26.0838 14.8687 28.597 14.8618 31.1103 14.8618C32.7059 14.8618 34.3027 14.8711 35.8983 14.8549C36.2534 14.8515 36.4228 14.9114 36.4159 15.323C36.3929 16.7722 36.477 18.226 36.3825 19.6682C36.2926 21.0263 35.9248 22.3487 35.4982 23.6457C34.8491 25.6229 33.883 27.4329 32.5953 29.0642C31.5507 30.3877 30.3563 31.5579 28.951 32.5079C28.7146 32.6681 28.6512 32.614 28.5014 32.4376C27.3969 31.1406 26.2924 29.8447 25.1684 28.565C24.2207 27.4859 23.243 26.4345 22.2873 25.3612C21.1217 24.0526 19.9723 22.728 18.8021 21.4218C17.5305 20.0025 16.2439 18.5983 14.963 17.1872C14.7797 16.9854 14.601 16.7791 14.4131 16.5796C14.3151 16.4759 14.2183 16.3087 14.0638 16.3537C13.8839 16.4067 13.9566 16.6061 13.9554 16.7399C13.945 17.6022 13.9473 18.4646 13.9473 19.3258C13.9473 21.876 13.9473 24.425 13.9473 26.9752C13.9473 27.5966 13.945 27.5978 13.432 27.3061C12.1269 26.5659 10.9729 25.6586 10.0909 24.4181C9.83614 24.0607 9.69434 23.7264 9.69664 23.279C9.71048 19.5183 9.70471 15.7588 9.69434 11.9981C9.69434 11.6165 9.91223 11.3478 10.0932 11.0631C10.514 10.4013 11.0928 9.8733 11.6369 9.3176C11.8744 9.0755 12.0785 9.03169 12.3656 9.32222C14.586 11.568 16.8272 13.7931 19.0569 16.0297C20.6998 17.6772 22.3323 19.3339 23.974 20.9813C24.8283 21.8379 25.6826 22.6945 26.5634 23.5235C26.7363 23.686 26.7155 23.837 26.7167 24.0065C26.7236 24.7916 26.7201 25.5779 26.7201 26.5002V26.5048Z"
        fill="currentColor"
      />
      <path
        d="M27.1597 32.976C26.6294 32.3788 23.8094 29.3928 23.8094 29.3928C23.8094 29.3928 23.5339 29.1438 22.9505 29.0988C21.484 29.8044 19.7812 30.1895 17.9055 30.1895C11.2914 30.1895 6.33049 25.2759 6.33049 18.0473C6.33049 10.8187 11.1496 5.85781 17.9527 5.85781C21.6374 5.85781 24.9923 7.51105 27.1654 10.2042L31.6064 5.95235C28.0635 1.88958 23.2917 0 17.9527 0C7.74739 0 0 7.41767 0 18C0 28.5823 7.79581 36 17.9055 36C21.4379 36 24.5853 35.1261 27.1839 33.5178C27.2946 33.3403 27.3176 33.1512 27.1608 32.9748L27.1597 32.976Z"
        fill="currentColor"
      />
      <path d="M40.7715 16.7872C40.7715 13.589 43.0323 11.3582 46.3042 11.3582C47.8214 11.3582 49.1599 11.9081 50.2009 12.9792L49.0112 14.1839C48.3275 13.4853 47.3003 13.0679 46.3042 13.0679C44.1321 13.0679 42.6749 14.5552 42.6749 16.786C42.6749 19.0168 44.0584 20.5041 46.2004 20.5041C47.2265 20.5041 48.06 20.2216 48.7737 19.6417V17.6484H45.873V16.0274H50.4696V20.4752C49.3397 21.65 47.9263 22.2161 46.1854 22.2161C42.9135 22.2161 40.7715 20.059 40.7715 16.7872Z" fill="currentColor" />
      <path d="M52.2256 11.5807H54.0402V21.9924H52.2256V11.5807Z" fill="currentColor" />
      <path d="M55.542 18.3193C55.542 16.0885 57.0742 14.4814 59.4837 14.4814C61.8932 14.4814 63.4254 16.0873 63.4254 18.3193C63.4254 20.5513 61.8932 22.1573 59.4837 22.1573C57.0742 22.1573 55.542 20.5513 55.542 18.3193ZM59.4837 20.5502C60.7922 20.5502 61.6258 19.5541 61.6258 18.3193C61.6258 17.0846 60.7934 16.0885 59.4837 16.0885C58.174 16.0885 57.3416 17.0846 57.3416 18.3193C57.3416 19.5541 58.1752 20.5502 59.4837 20.5502Z" fill="currentColor" />
      <path d="M63.7385 14.6451H65.6718L66.4604 17.2483L67.189 19.8815L69.0337 14.6462H70.4759L72.3205 19.8965L73.0642 17.2495L73.8377 14.6462H75.7561L73.3166 21.9936H71.442L70.7722 19.9553L69.7611 17.1446L68.765 19.9553L68.0664 21.9936H66.1918L63.7373 14.6462L63.7385 14.6451Z" fill="currentColor" />
      <path d="M78.5074 21.0263L78.4774 21.9936H76.8564V11.5819H78.6711V15.4198C79.251 14.8249 80.1283 14.4825 81.1694 14.4825C83.2365 14.4825 84.7537 15.9997 84.7537 18.3205C84.7537 20.6412 83.2365 22.1584 81.1694 22.1584C80.0246 22.1584 79.0723 21.7273 78.5074 21.0274V21.0263ZM80.7982 20.5352C82.0629 20.5352 82.9402 19.6278 82.9402 18.3193C82.9402 17.0108 82.0629 16.1035 80.7982 16.1035C79.5334 16.1035 78.6711 17.0108 78.6711 18.3193C78.6711 19.6278 79.5484 20.5352 80.7982 20.5352Z" fill="currentColor" />
      <path d="M85.7959 18.3193C85.7959 16.0435 87.3431 14.4964 89.6339 14.4964C92.2521 14.4964 93.7093 16.2073 93.4119 18.958H87.6405C87.7742 19.9541 88.6228 20.609 89.8863 20.609C90.6899 20.609 91.5073 20.3265 91.9535 19.8654L93.0095 20.9364C92.2659 21.725 91.0911 22.1861 89.8264 22.1861C87.3569 22.1861 85.7959 20.6839 85.7959 18.3193ZM91.716 17.6495C91.5972 16.6534 90.8536 16.0136 89.6926 16.0136C88.5317 16.0136 87.863 16.6085 87.6693 17.6495H91.7148H91.716Z" fill="currentColor" />
      <path d="M46.1202 25.0753V30.2321H45.6706L42.3549 26.0471V30.2321H41.8096V25.0753H42.2592L45.5818 29.2591V25.0753H46.1191H46.1202Z" fill="currentColor" />
      <path d="M51.4464 29.7606V30.2321H47.7998V25.0753H51.3357V25.5468H48.3451V27.381H51.0117V27.8456H48.3451V29.7606H51.4464Z" fill="currentColor" />
      <path d="M55.8959 30.2321L54.2311 27.9632L52.5733 30.2321H51.9473L53.9072 27.5805L52.0729 25.0753H52.6989L54.253 27.1827L55.8002 25.0753H56.3893L54.562 27.5655L56.5288 30.2321H55.8947H55.8959Z" fill="currentColor" />
      <path d="M57.377 28.0301V25.0764H57.9223V28.0082C57.9223 29.2314 58.4964 29.7906 59.4983 29.7906C60.5001 29.7906 61.0823 29.2303 61.0823 28.0082V25.0764H61.6127V28.0301C61.6127 29.5104 60.8172 30.2771 59.4983 30.2771C58.1794 30.2771 57.377 29.5104 57.377 28.0301Z" fill="currentColor" />
      <path d="M62.7617 29.6061L62.975 29.1864C63.3439 29.5473 63.9988 29.8125 64.6767 29.8125C65.6416 29.8125 66.0613 29.4078 66.0613 28.8994C66.0613 27.4848 62.8862 28.3541 62.8862 26.446C62.8862 25.6874 63.4754 25.0314 64.7873 25.0314C65.3695 25.0314 65.9737 25.2009 66.3864 25.488L66.2019 25.9226C65.7604 25.6356 65.2439 25.4949 64.7873 25.4949C63.8443 25.4949 63.4246 25.9146 63.4246 26.4299C63.4246 27.8445 66.5997 26.9902 66.5997 28.8682C66.5997 29.6268 65.9956 30.2759 64.6767 30.2759C63.9031 30.2759 63.1445 30.0027 62.7617 29.6049V29.6061Z" fill="currentColor" />
    </svg>
  );
}
