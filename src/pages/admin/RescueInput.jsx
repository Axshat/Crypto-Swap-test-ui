import React from "react";

const RescueInput = ({ theme = "dark", placeholder, value, setValue, label }) => {
  const isDark = theme === "dark";
  const fieldLabel = label || placeholder;

  return (
    <div className="space-y-1.5">
      {fieldLabel && (
        <label
          className={`block text-[11px] font-bold uppercase tracking-wider pl-0.5 ${
            isDark ? "text-slate-300" : "text-slate-700"
          }`}
        >
          {fieldLabel}
        </label>
      )}
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label={fieldLabel}
        className={`w-full min-h-[44px] border px-4 py-2.5 rounded-xl text-sm font-mono transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
          isDark
            ? "bg-[#0B1220] border-slate-700/80 text-slate-100 placeholder:text-slate-500 focus:border-sky-400"
            : "bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white"
        }`}
        placeholder={`Enter ${placeholder}`}
      />
    </div>
  );
};

export default RescueInput;
