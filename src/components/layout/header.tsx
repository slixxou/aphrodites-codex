import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export default function Header({
  children,
  className,
  searchValue,
  onSearchChange,
}: {
  children?: ReactNode;
  className?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
        className
      )}
    >
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
        <div className="mr-4 flex items-center gap-4">
          <a href="/" className="mr-6 flex items-center space-x-2">
            <span className="font-bold sm:inline-block font-headline text-2xl tracking-wide">
              Aphrodite's Codex
            </span>
          </a>
            <div
                className="p-3 overflow-hidden w-[45px] h-[45px] hover:w-[270px] bg-primary shadow-[2px_2px_20px_rgba(0,0,0,0.08)] rounded-full flex group items-center hover:duration-300 duration-300"
                >
                <div className="flex items-center justify-center fill-primary-foreground">
                    <svg
                    xmlns="http://www.w3.org/2000/svg"
                    id="Isolation_Mode"
                    data-name="Isolation Mode"
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    >
                    <path
                        d="M18.9,16.776A10.539,10.539,0,1,0,16.776,18.9l5.1,5.1L24,21.88ZM10.5,18A7.5,7.5,0,1,1,18,10.5,7.507,7.507,0,0,1,10.5,18Z"
                    ></path>
                    </svg>
                </div>
                <input
                    type="text"
                    placeholder="Search..."
                    className="outline-none text-lg bg-transparent w-full text-primary-foreground font-normal px-4 placeholder:text-primary-foreground/50"
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                />
            </div>
        </div>
        <div className="flex items-center justify-end">{children}</div>
      </div>
    </header>
  );
}
