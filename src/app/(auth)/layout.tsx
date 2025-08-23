import React from "react";
interface props {
  children: React.ReactNode;
}

const layout = ({ children }: props) => {
  return (
    <div className="flex flex-col justify-center items-center bg-muted min-h-svh p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-3xl">{children}</div>
    </div>
  );
};

export default layout;
