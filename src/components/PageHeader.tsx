import type { ReactNode } from "react";

const PageHeader = ({ title, text, children }: { title: string; text?: string; children?: ReactNode }) => (
  <header className="bg-primary text-white">
    <div className="wrap py-14 md:py-20">
      <h1 className="max-w-3xl text-4xl md:text-6xl">{title}</h1>
      {text && <p className="mt-4 max-w-2xl text-lg text-white/85 md:text-xl">{text}</p>}
      {children}
    </div>
  </header>
);

export default PageHeader;
