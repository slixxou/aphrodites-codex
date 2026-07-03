
"use client";

import { cn } from "@/lib/utils";
import { Search, Bell, User, Plus, Sparkles, LayoutGrid, MonitorPlay, Shield, ShieldCheck } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import StudioDialog from "@/components/studio/studio-dialog";
import type { Profile } from "@/lib/types";
import { toast } from "@/hooks/use-toast";

export default function Header({
  className,
  searchValue,
  onSearchChange,
  onAddClick,
  profiles,
  onTogglePotential,
  onEdit,
  onDelete,
  viewMode,
  onViewChange,
  extraControls
}: {
  className?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onAddClick?: () => void;
  profiles: Profile[];
  onTogglePotential: (id: string, current: boolean) => void;
  onEdit: (p: Profile) => void;
  onDelete: (p: Profile) => void;
  viewMode: 'netflix' | 'gallery' | 'table';
  onViewChange: (mode: 'netflix' | 'gallery' | 'table') => void;
  extraControls?: React.ReactNode;
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const pressTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener("scroll", handleScroll);
    
    // Accès sécurisé à localStorage
    if (typeof window !== 'undefined') {
      const key = localStorage.getItem('shadow_vault_key');
      if (key) setVaultUnlocked(true);
    }

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleVaultStart = () => {
    pressTimer.current = setTimeout(() => {
      const password = window.prompt("Mot de passe du Shadow Codex :");
      if (password && typeof window !== 'undefined') {
        localStorage.setItem('shadow_vault_key', password);
        setVaultUnlocked(true);
        window.dispatchEvent(new Event('vault-status-change'));
        toast({ title: "Shadow Codex Déverrouillé", description: "Les données chiffrées sont maintenant lisibles." });
      }
    }, 2000);
  };

  const handleVaultEnd = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
  };

  return (
    <header
      className={cn(
        "fixed top-0 z-[100] w-full transition-all duration-500 h-16 md:h-20 flex items-center",
        isScrolled || viewMode === 'gallery' ? "bg-background/95 backdrop-blur-xl border-b border-white/5" : "bg-gradient-to-b from-black/70 to-transparent",
        viewMode === 'gallery' && "bg-white border-black/5",
        className
      )}
    >
      <div className="container h-full flex items-center justify-between px-4 md:px-12 max-w-none">
        <div className="flex items-center gap-6 md:gap-12">
          <div 
            className="flex items-center cursor-pointer select-none"
            onMouseDown={handleVaultStart}
            onMouseUp={handleVaultEnd}
            onMouseLeave={handleVaultEnd}
            onTouchStart={handleVaultStart}
            onTouchEnd={handleVaultEnd}
          >
            <span className={cn(
              "font-black text-2xl md:text-3xl tracking-tighter uppercase italic transition-all active:scale-95",
              viewMode === 'gallery' ? "text-black" : "text-primary",
              vaultUnlocked && "text-emerald-500"
            )}>
              Aphrodite
            </span>
            {vaultUnlocked && <ShieldCheck className="h-4 w-4 ml-2 text-emerald-500 animate-pulse" />}
          </div>
          
          <nav className={cn(
            "hidden lg:flex items-center gap-6 text-sm font-semibold",
            viewMode === 'gallery' ? "text-black/50" : "text-white/70"
          )}>
            <a href="#" className={cn("hover:text-primary transition-colors", viewMode === 'gallery' && "hover:text-black")}>Accueil</a>
            <StudioDialog profiles={profiles} onTogglePotential={onTogglePotential} onEdit={onEdit} onDelete={onDelete} />
            <button 
              onClick={() => onViewChange(viewMode === 'netflix' ? 'gallery' : 'netflix')}
              className={cn("flex items-center gap-2 transition-colors", viewMode === 'gallery' ? "text-black" : "hover:text-white")}
            >
              {viewMode === 'netflix' ? <LayoutGrid className="h-4 w-4" /> : <MonitorPlay className="h-4 w-4" />}
              {viewMode === 'netflix' ? 'Galerie' : 'Streaming'}
            </button>
            {extraControls}
          </nav>
        </div>

        <div className="flex items-center gap-4 md:gap-6">
          <div className={cn(
            "relative flex items-center group border rounded-full px-4 py-1.5 transition-all",
            viewMode === 'gallery' ? "bg-black/5 border-black/10 focus-within:border-black/30" : "bg-black/20 border-white/10 focus-within:border-white/40"
          )}>
            <Search className={cn("h-4 w-4", viewMode === 'gallery' ? "text-black/40" : "text-white/70")} />
            <input
              id="global-search"
              type="text"
              placeholder="Chercher (S)..."
              className={cn(
                "bg-transparent text-xs md:text-sm pl-2 focus:outline-none w-24 md:w-48 placeholder:opacity-50",
                viewMode === 'gallery' ? "text-black" : "text-white"
              )}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-5">
            <Bell className={cn("h-5 w-5 cursor-pointer hover:opacity-100 transition-colors", viewMode === 'gallery' ? "text-black/60" : "text-white/80")} />
            <button 
              onClick={onAddClick}
              className={cn(
                "hidden sm:flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-md transition-all",
                viewMode === 'gallery' ? "bg-black text-white hover:bg-black/80" : "bg-white text-black hover:bg-white/90"
              )}
            >
              <Plus className="h-4 w-4" />
              Ajouter (N)
            </button>
            <div className={cn("h-8 w-8 rounded overflow-hidden cursor-pointer border", viewMode === 'gallery' ? "border-black/10" : "border-white/20")}>
              <div className={cn("h-full w-full flex items-center justify-center text-xs font-bold text-white", viewMode === 'gallery' ? "bg-black" : "bg-primary")}>
                <User className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
