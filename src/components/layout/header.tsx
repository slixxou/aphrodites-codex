
'use client';

import { cn } from "@/lib/utils";
import { Search, Bell, User, Plus, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import StudioDialog from "@/components/studio/studio-dialog";
import type { Profile } from "@/lib/types";

export default function Header({
  className,
  searchValue,
  onSearchChange,
  onAddClick,
  profiles,
  onTogglePotential,
  onEdit,
  onDelete
}: {
  className?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onAddClick?: () => void;
  profiles: Profile[];
  onTogglePotential: (id: string, current: boolean) => void;
  onEdit: (p: Profile) => void;
  onDelete: (p: Profile) => void;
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
        "fixed top-0 z-[100] w-full transition-all duration-500 h-16 md:h-20 flex items-center",
        isScrolled ? "bg-background/95 backdrop-blur-xl border-b border-white/5" : "bg-gradient-to-b from-black/70 to-transparent",
        className
      )}
    >
      <div className="container h-full flex items-center justify-between px-4 md:px-12 max-w-none">
        <div className="flex items-center gap-6 md:gap-12">
          <a href="/" className="flex items-center">
            <span className="text-primary font-black text-2xl md:text-3xl tracking-tighter uppercase italic">
              Aphrodite
            </span>
          </a>
          
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-white/70">
            <a href="#" className="hover:text-white transition-colors">Accueil</a>
            <StudioDialog profiles={profiles} onTogglePotential={onTogglePotential} onEdit={onEdit} onDelete={onDelete} />
            <a href="#" className="hover:text-white transition-colors">Ma Liste</a>
            <a href="#" className="hover:text-white transition-colors">Parcourir</a>
          </nav>
        </div>

        <div className="flex items-center gap-4 md:gap-6">
          <div className="relative flex items-center group bg-black/20 border border-white/10 rounded-full px-4 py-1.5 focus-within:border-white/40 transition-all">
            <Search className="h-4 w-4 text-white/70 group-focus-within:text-white" />
            <input
              type="text"
              placeholder="Titres, pseudos..."
              className="bg-transparent text-white text-xs md:text-sm pl-2 focus:outline-none w-24 md:w-48"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-5">
            <Bell className="h-5 w-5 text-white/80 cursor-pointer hover:text-white transition-colors" />
            <button 
              onClick={onAddClick}
              className="hidden sm:flex items-center gap-2 bg-white text-black text-xs font-bold px-4 py-2 rounded-md hover:bg-white/90 transition-all"
            >
              <Plus className="h-4 w-4" />
              Ajouter
            </button>
            <div className="h-8 w-8 rounded overflow-hidden cursor-pointer border border-white/20">
              <div className="h-full w-full bg-primary flex items-center justify-center text-xs font-bold text-white">
                <User className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
