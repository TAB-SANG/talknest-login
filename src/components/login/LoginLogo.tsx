
import React from 'react';

const LoginLogo = () => (
  <div className="flex flex-col justify-center items-center mb-8">
    <div className="w-16 h-16 bg-[#8a4fff] rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition">
      <img src="/favicon.ico" alt="神作助手" className="w-8 h-8" />
    </div>
    <div className="mt-3 text-center">
      <div className="text-2xl font-extrabold tracking-wider text-[#8a4fff] drop-shadow-sm mb-1">神作助手</div>
      <span className="text-xs font-semibold rounded-full px-2 bg-[#efe5ff] text-[#8a4fff]">AI小说创作神器</span>
    </div>
  </div>
);

export default LoginLogo;
