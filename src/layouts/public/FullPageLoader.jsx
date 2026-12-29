import React from "react";

const FullPageLoader = () => {
  return (
    // Changed z-40 to z-[9999] to override headers/sidebars, and added flex to center content
    <div className="fixed inset-0 w-screen h-screen bg-black/40 flex items-center justify-center z-[9999]">
      <div className="flex items-center gap-1.5">
        {/* Added inline-block so the element can actually rotate */}
        <div className="w-5 h-5 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full inline-block animate-spin flex-shrink-0" />
        <span className="text-slate-200 font-mono text-xs">
          Loading...
        </span>
      </div>
    </div>
  );
};

export default FullPageLoader;
