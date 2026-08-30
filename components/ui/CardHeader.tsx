import Link from "next/link";
import { ChevronRight } from "lucide-react";

type Props = {
  label: string;
  href?: string;
  action?: React.ReactNode;
};

export function CardHeader({ label, href, action }: Props) {
  return (
    <div className="flex items-center justify-between">
      <div className="text-[11px] uppercase tracking-[0.18em] text-neutral-500">
        {label}
      </div>
      <div className="flex items-center gap-3">
        {action}
        {href && (
          <Link href={href} className="text-neutral-700 transition-colors hover:text-neutral-300">
            <ChevronRight size={14} />
          </Link>
        )}
      </div>
    </div>
  );
}
