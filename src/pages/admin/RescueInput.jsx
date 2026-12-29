import React from "react";

const RescueInput = ({ theme, placeholder, value, setValue }) => {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      className="w-full bg-[#061112]/90 border border-[#42d6ac]/30 text-[#e6f4f0] placeholder:text-[#86b8ac]/60 px-4 py-2.5 mb-2 rounded-2xl text-sm font-mono focus:outline-none focus:border-[#42d6ac]/75 focus:ring-1 focus:ring-[#42d6ac]/40 transition-all"
      placeholder={`Enter ${placeholder}`}
    />
  );
};

export default RescueInput;
