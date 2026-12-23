import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeader({ title, icon: Icon, tag, children }: {
  title: string;
  icon: LucideIcon;
  tag?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="container">
        <div className="page-header-copy">{tag}<h1>{title}</h1>{children}</div>
        <span className="page-sign" aria-hidden="true"><Icon strokeWidth={2.2} /></span>
      </div>
    </header>
  );
}
