import { IconBell, IconChevronDown, IconMenu } from "./icons";

type HeaderProps = {
  onMenuClick: () => void;
};

export default function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-fb-line bg-white">
      <div className="flex h-[60px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-7">
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={onMenuClick}
          className="flex h-9 w-9 items-center justify-center rounded-md text-[#4b5563] transition hover:bg-[#f3f4f6]"
        >
          <IconMenu />
        </button>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#4b5563] transition hover:bg-[#f3f4f6]"
          >
            <IconBell />
            <span className="absolute top-0.5 right-0.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[9px] font-bold text-white">
              5
            </span>
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-2.5 rounded-full py-1 pr-1 pl-1 transition hover:bg-[#f9fafb] sm:pr-2"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e5e7eb] text-[11px] font-bold text-[#4b5563]">
              A
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-sm leading-none font-semibold text-fb-ink">
                Admin
              </span>
              <span className="mt-1 block text-[11px] leading-none text-fb-mute">
                Super Admin
              </span>
            </span>
            <IconChevronDown className="hidden text-fb-mute sm:block" />
          </button>
        </div>
      </div>
    </header>
  );
}
