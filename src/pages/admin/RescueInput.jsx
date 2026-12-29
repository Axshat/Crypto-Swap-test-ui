import React from "react";

const RescueInput = ({ theme, placeholder, value, setValue }) => {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      className="w-full bg-[#050401]/90 border border-[#7C5A14]/40 text-[#FFF5DC] placeholder:text-[#D4B36A]/70 px-4 py-2.5 mb-2 rounded-2xl text-sm font-mono focus:outline-none focus:border-[#FFE596]/60 transition-all"
      placeholder={`Enter ${placeholder}`}
    />
  );
};

export default RescueInput;
