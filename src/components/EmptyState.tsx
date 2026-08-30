import React from "react";
import Image from "next/image";


interface props {
  title: string;
  description: string;
  image?:string
}
 const EmptyState = ({ title, description , image="/empty.svg" }: props) => {
  return (
    <div className="flex flex-col items-center justify-center gap-y-6 bg-background rounded-lg p-10 shadow-sm">
      <Image src="/empty.svg" alt="Empty" width={240} height={240} />
      <h6 className="text-lg font-medium text-foreground">{title}</h6>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
};

export default EmptyState;

