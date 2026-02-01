import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export default function Header({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
        className
      )}
    >
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
        <div className="mr-4 flex">
          <a href="/" className="mr-6 flex items-center space-x-2">
            <span className="font-bold sm:inline-block font-headline text-2xl tracking-wide">
              Aphrodite's Codex
            </span>
          </a>
        </div>
        <div className="flex items-center justify-end">{children}</div>
      </div>
    </header>
  );
}
