type IconProps = { className?: string };

export function IconMenu({ className }: IconProps) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconBell({ className }: IconProps) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M6 9a6 6 0 1112 0c0 4 1.5 5.5 2 6.5H4c.5-1 2-2.5 2-6.5zM10 19a2 2 0 004 0"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconCalendar({ className }: IconProps) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="5" width="17" height="15" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 3.5V7M16 3.5V7M3.5 10h17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function IconChevron({ className }: IconProps) {
  return (
    <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconChevronDown({ className }: IconProps) {
  return (
    <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BrandMark({ className }: IconProps) {
  return (
    <span className={`relative inline-flex h-10 w-10 items-center justify-center ${className ?? ""}`}>
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden>
        <path
          d="M20 35s-12-7.4-12-17a7 7 0 0112-4.8A7 7 0 0132 18c0 9.6-12 17-12 17z"
          fill="#ea0066"
        />
      </svg>
      <span className="pointer-events-none absolute top-[11px] text-[9px] font-bold tracking-tight text-white">
        FB
      </span>
    </span>
  );
}

export function IconHeadset({ className }: IconProps) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 13v-1a8 8 0 0116 0v1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M4 13v3.5A1.5 1.5 0 005.5 18H7v-5H5.5A1.5 1.5 0 004 13zM20 13v3.5a1.5 1.5 0 01-1.5 1.5H17v-5h1.5A1.5 1.5 0 0120 13z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M17 18.5c0 1.7-1.6 3-3.5 3H12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function IconBag({ className }: IconProps) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M6.5 8h11l-1 11h-9l-1-11z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 8V7a3 3 0 016 0v1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function NavIcon({ name, className }: { name: string; className?: string }) {
  const common = "currentColor";
  switch (name) {
    case "dashboard":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" stroke={common} strokeWidth="1.7" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" stroke={common} strokeWidth="1.7" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" stroke={common} strokeWidth="1.7" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" stroke={common} strokeWidth="1.7" />
        </svg>
      );
    case "products":
    case "product":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M4 7h16l-1.2 12.2a1 1 0 01-1 .8H6.2a1 1 0 01-1-.8L4 7z" stroke={common} strokeWidth="1.7" />
          <path d="M9 7V6a3 3 0 016 0v1" stroke={common} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "categories":
    case "category":
    case "subcategories":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M4 7h16M4 12h16M4 17h10" stroke={common} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "orders":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M7 4h10l1 16H6L7 4z" stroke={common} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M9 8h6M9 12h6M9 16h4" stroke={common} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "customers":
    case "users":
    case "customer":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <circle cx="9" cy="8" r="3" stroke={common} strokeWidth="1.7" />
          <circle cx="17" cy="9" r="2.5" stroke={common} strokeWidth="1.7" />
          <path d="M3.5 18c1.2-2.5 3.4-3.8 5.5-3.8s4.3 1.3 5.5 3.8M14 14.5c1.4 0 2.9.7 4 2.5" stroke={common} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "coupons":
    case "coupon":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M4 9a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 100 4v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2a2 2 0 100-4V9z" stroke={common} strokeWidth="1.7" />
          <path d="M12 7v10" stroke={common} strokeWidth="1.7" strokeDasharray="2 2" />
        </svg>
      );
    case "sales":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M4 16l5-5 3 3 7-7" stroke={common} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 7h4v4" stroke={common} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "profit":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="8.2" stroke={common} strokeWidth="1.7" />
          <path d="M12 8v8M9.8 10.2c.6-.8 1.4-1.2 2.2-1.2 1.4 0 2.2.8 2.2 1.8s-.8 1.7-2.4 2.1c-1.5.4-2.3 1-2.3 2.1 0 1 .9 1.8 2.4 1.8.9 0 1.7-.3 2.3-1" stroke={common} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "analytics":
    case "traffic":
    case "reports":
    case "reviews":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M4 19V5M4 19h16" stroke={common} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M8 15v-4M12 15V8M16 15v-6" stroke={common} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "logout":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M10 12h10M16 8l4 4-4 4" stroke={common} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 5H7a2 2 0 00-2 2v10a2 2 0 002 2h6" stroke={common} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "contact":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M4 6.5A1.5 1.5 0 015.5 5h13A1.5 1.5 0 0120 6.5v11a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 17.5v-11z" stroke={common} strokeWidth="1.7" />
          <path d="M5 7l7 5 7-5" stroke={common} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "pages":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M7 3.5h7l5 5V20a1.5 1.5 0 01-1.5 1.5H7A1.5 1.5 0 015.5 20V5A1.5 1.5 0 017 3.5z" stroke={common} strokeWidth="1.7" />
          <path d="M14 3.5V9h5.5" stroke={common} strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );
    case "settings":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="3" stroke={common} strokeWidth="1.7" />
          <path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M5.8 5.8l1.4 1.4M16.8 16.8l1.4 1.4M18.2 5.8l-1.4 1.4M7.2 16.8l-1.4 1.4" stroke={common} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "website":
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="8.5" stroke={common} strokeWidth="1.7" />
          <path d="M3.5 12h17M12 3.5c2.5 2.8 3.8 5.5 3.8 8.5S14.5 17.7 12 20.5C9.5 17.7 8.2 15 8.2 12S9.5 6.3 12 3.5z" stroke={common} strokeWidth="1.7" />
        </svg>
      );
    default:
      return (
        <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="7" stroke={common} strokeWidth="1.7" />
        </svg>
      );
  }
}
