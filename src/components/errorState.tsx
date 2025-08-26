import React from "react";
import { AlertCircleIcon } from "lucide-react";

interface props {
  title: string;
  description: string;
}

const ErrorState = ({ title, description }: props) => {
  return (
    <div className="py-4 px-8 flex flex-1 items-center justify-center">
      <div className="flex flex-col items-center justify-center gap-y-6 bg-background rounded-lg p-10 shadow-sm ">
        <AlertCircleIcon className="size-10 text-red-600 " />
        <h6 className="tex-lg font-medium text-red-600">{title}!</h6>
        <p className="text-shadow-amber-200">{description}</p>
      </div>
    </div>
  );
};

export default ErrorState;
