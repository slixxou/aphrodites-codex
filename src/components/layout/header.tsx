
'use client';

import { cn } from "@/lib/utils";
import { Search, Bell, User } from "lucide-react";
import { useState, useEffect } from "react";

export default function Header({
  children,
  className,
  searchValue,
  onSearchChange,
}: {
  children?: React.ReactNode;
  className?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
}) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 z-[100] w-full transition-colors duration-500 h-16 md:h-20",
        isScrolled ? "bg-[#141414]" : "bg-gradient-to-b from-black/80 to-transparent",
        className
      )}
    >
      <div className="container h-full flex items-center justify-between px-4 md:px-12">
        <div className="flex items-center gap-4 md:gap-12">
          <a href="/" className="flex items-center">
            <span className="text-primary font-bold text-xl md:text-3xl font-headline tracking-tighter uppercase">
              Aphrodite
            </span>
          </a>
          
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-white/90">
            <a href="#" className="hover:text-white transition-colors">Accueil</a>
            <a href="#" className="hover:text-white transition-colors">Nouveautés</a>
            <a href="#" className="hover:text-white transition-colors">Ma Liste</a>
            <a href="#" className="hover:text-white transition-colors">Parcourir par pays</a>
          </nav>
        </div>

        <div className="flex items-center gap-3 md:gap-6">
          <div className="relative flex items-center group">
            <Search className="h-5 w-5 text-white cursor-pointer group-hover:text-white/70 transition-colors" />
            <input
              type="text"
              placeholder="Titres, pseudos..."
              className="bg-black/40 border border-white/20 text-white text-xs md:text-sm pl-8 pr-3 py-1.5 focus:outline-none focus:border-white w-0 group-hover:w-40 md:group-hover:w-64 transition-all duration-300 opacity-0 group-hover:opacity-100 absolute right-0 rounded"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          
          <div className="hidden sm:flex items-center gap-4">
            <Bell className="h-5 w-5 text-white cursor-pointer" />
            {children}
            <div className="h-8 w-8 rounded bg-primary flex items-center justify-center text-xs font-bold">
              <User className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
