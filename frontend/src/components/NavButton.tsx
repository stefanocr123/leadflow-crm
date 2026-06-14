import type { ReactNode } from "react";

type NavButtonProps = {
  icon: ReactNode;
  active: boolean;
  onClick: () => void;
  label: string;
};

function NavButton({ icon, active, onClick, label }: NavButtonProps) {
  return (
    <button
      type="button"
      className={`
        relative flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-300 ease-apple w-full text-left group
        ${active
          ? "bg-white/80 text-blue font-semibold shadow-sm ring-1 ring-black/5"
          : "bg-transparent text-gray-500 hover:bg-white/50 hover:text-ink hover:translate-x-0.5"
        }
      `}
      onClick={onClick}
    >
      <div className={`transition-colors duration-300 ${active ? "text-blue" : "text-gray-400 group-hover:text-ink"}`}>
        {icon}
      </div>
      <span className="text-sm">{label}</span>
      {active && (
        <div className="absolute left-[-7px] w-[3px] h-4 bg-blue rounded-r-full" />
      )}
    </button>
  );
}

export default NavButton;
