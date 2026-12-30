import React from "react";

const RescueInput = ({ theme = "dark", placeholder, value, setValue }) => {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      className="w-full px-4 py-3 mb-2 rounded-2xl text-sm font-mono focus:outline-none transition-all border-2 border-[#141B4D] bg-white text-[#141B4D] placeholder:text-[#141B4D]/45 focus:bg-[#FAF6EC] focus:shadow-[3px_3px_0px_#141B4D]"
      placeholder={`Enter ${placeholder}`}
    />
  );
};

export default RescueInput;
