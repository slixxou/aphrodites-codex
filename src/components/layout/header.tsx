
"use client";

import { cn } from "@/lib/utils";
import { Search, Bell, Plus, LayoutGrid, MonitorPlay, ShieldCheck, Menu, Table as TableIcon, Film, Sparkles } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import StudioDialog from "@/components/studio/studio-dialog";
import AuthDialog from "@/components/auth/auth-dialog";
import type { Profile } from "@/lib/types";
import { toast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
  extraControls,
  onImportScout
}: {
  className?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onAddClick?: () => void;
  profiles: Profile[];
  onTogglePotential: (id: string, current: boolean) => void;
  onEdit: (p: Profile) => void;
  onDelete: (p: Profile) => void;
  viewMode: 'netflix' | 'gallery' | 'table' | 'editorial';
  onViewChange: (mode: 'netflix' | 'gallery' | 'table' | 'editorial') => void;
  extraControls?: React.ReactNode;
  onImportScout: (data: any) => void;
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const pressTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener("scroll", handleScroll);
    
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
        isScrolled || viewMode === 'gallery' ? "bg-background/95 backdrop-blur-xl border-b border-white/5 shadow-2xl" : "bg-gradient-to-b from-black/80 to-transparent",
        viewMode === 'gallery' && "bg-white border-black/5",
        className
      )}
    >
      <div className="container h-full flex items-center justify-between px-4 md:px-12 max-w-none">
        <div className="flex items-center gap-4 md:gap-12">
          {/* Menu Mobile / Mini Fenêtre */}
          <div className="lg:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className={cn(
                  "p-2 rounded-full bg-white/5 border border-white/10 transition-all",
                  viewMode === 'gallery' ? "text-black border-black/10" : "text-white"
                )}>
                  <Menu className="h-5 w-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56 bg-background/95 backdrop-blur-2xl border-white/10 p-2">
                <DropdownMenuItem onClick={() => onViewChange('netflix')} className="gap-3 py-3 font-bold uppercase text-[10px] tracking-widest cursor-pointer">
                  <MonitorPlay className="h-4 w-4" /> Accueil Streaming
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onViewChange('editorial')} className="gap-3 py-3 font-bold uppercase text-[10px] tracking-widest cursor-pointer text-primary">
                  <Film className="h-4 w-4" /> Mode Editorial
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onViewChange('table')} className="gap-3 py-3 font-bold uppercase text-[10px] tracking-widest cursor-pointer">
                  <TableIcon className="h-4 w-4" /> Focus Tableur
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onViewChange('gallery')} className="gap-3 py-3 font-bold uppercase text-[10px] tracking-widest cursor-pointer">
                  <LayoutGrid className="h-4 w-4" /> Mode Galerie
                </DropdownMenuItem>
                <div className="h-px bg-white/10 my-2" />
                <div className="px-2 py-2">
                   <StudioDialog 
                    profiles={profiles} 
                    onTogglePotential={onTogglePotential} 
                    onEdit={onEdit} 
                    onDelete={onDelete} 
                    onImportScout={onImportScout}
                  />
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div 
            className="flex items-center cursor-pointer select-none group"
            onMouseDown={handleVaultStart}
            onMouseUp={handleVaultEnd}
            onMouseLeave={handleVaultEnd}
            onTouchStart={handleVaultStart}
            onTouchEnd={handleVaultEnd}
          >
            <span className={cn(
              "font-black text-xl md:text-3xl tracking-tighter uppercase italic transition-all active:scale-95 group-hover:text-primary",
              viewMode === 'gallery' ? "text-black" : "text-white",
              vaultUnlocked && "text-emerald-500"
            )}>
              Aphrodite
            </span>
            {vaultUnlocked && <ShieldCheck className="h-4 w-4 ml-2 text-emerald-500 animate-pulse" />}
          </div>
          
          {/* Desktop Nav */}
          <nav className={cn(
            "hidden lg:flex items-center gap-8 text-[10px] font-black uppercase tracking-[0.2em]",
            viewMode === 'gallery' ? "text-black/40" : "text-white/40"
          )}>
            <button onClick={() => onViewChange('netflix')} className={cn("hover:text-primary transition-colors", viewMode === 'netflix' && "text-primary")}>Accueil</button>
            <StudioDialog 
              profiles={profiles} 
              onTogglePotential={onTogglePotential} 
              onEdit={onEdit} 
              onDelete={onDelete} 
              onImportScout={onImportScout}
            />
            <button 
              onClick={() => onViewChange(viewMode === 'netflix' ? 'gallery' : 'netflix')}
              className={cn("flex items-center gap-2 transition-colors hover:text-white", viewMode === 'gallery' && "text-black hover:text-black/60")}
            >
              {viewMode === 'netflix' ? <LayoutGrid className="h-4 w-4" /> : <MonitorPlay className="h-4 w-4" />}
              {viewMode === 'netflix' ? 'Galerie' : 'Streaming'}
            </button>
            {extraControls}
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-8">
          <div className={cn(
            "relative hidden sm:flex items-center group border rounded-full px-5 py-2 transition-all",
            viewMode === 'gallery' ? "bg-black/5 border-black/10 focus-within:border-black/30" : "bg-white/5 border-white/10 focus-within:border-primary/40 focus-within:bg-white/10"
          )}>
            <Search className={cn("h-3.5 w-3.5", viewMode === 'gallery' ? "text-black/40" : "text-white/40")} />
            <input
              id="global-search"
              type="text"
              placeholder="Chercher (S)..."
              className={cn(
                "bg-transparent text-[10px] font-bold uppercase tracking-widest pl-3 focus:outline-none w-24 md:w-48 placeholder:opacity-30",
                viewMode === 'gallery' ? "text-black" : "text-white"
              )}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-3 md:gap-6">
            <button className="relative hidden xs:block">
              <Bell className={cn("h-5 w-5 cursor-pointer hover:text-primary transition-colors", viewMode === 'gallery' ? "text-black/60" : "text-white/60")} />
              <span className="absolute -top-1 -right-1 h-2 w-2 bg-primary rounded-full"></span>
            </button>
            
            <AuthDialog />

            <button 
              onClick={onAddClick}
              className={cn(
                "flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] px-3 md:px-5 py-2 md:py-2.5 rounded-md transition-all hover:scale-105 active:scale-95 shadow-xl",
                viewMode === 'gallery' ? "bg-black text-white hover:bg-black/80" : "bg-white text-black hover:bg-primary hover:text-white"
              )}
            >
              <Plus className="h-4 w-4" />
              <span className="hidden xs:inline">Ajouter</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
