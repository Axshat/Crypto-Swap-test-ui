export default function Toggle({ enabled, onToggle, theme = "dark", label }) {
  const isDark = theme === "dark";

  return (
    <div className="flex items-center justify-center mt-2">
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={label}
        onClick={() => onToggle(!enabled)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 ${
          isDark
            ? "focus-visible:ring-offset-[#090E1A]"
            : "focus-visible:ring-offset-white"
        } ${
          enabled
            ? "bg-gradient-to-r from-[#00D4FF] to-[#1E88FF] border-sky-300/60 shadow-[0_0_14px_rgba(0,212,255,0.35)]"
            : isDark
              ? "bg-slate-800 border-slate-700 hover:border-slate-600"
              : "bg-slate-200 border-slate-300 hover:border-slate-400"
        }`}
      >
        <span
          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
            enabled ? "translate-x-[22px]" : "translate-x-[3px]"
          }`}
        />
      </button>
    </div>
  );
}
