
"use client";

import * as React from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Filter, X, Check, Search, Globe, Sparkles, Plus } from "lucide-react";
import { ALL_ATTRIBUTES, ATTRIBUTE_CATEGORIES, formatAttribute, type Attribute } from "@/lib/types";
import { COUNTRIES } from "@/lib/countries";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

type GlobalFilters = {
  attributes: Set<Attribute>;
  countries: Set<string>;
  onlyPotential: boolean;
};

export default function GlobalSidebar({
  filters,
  onFilterChange,
}: {
  filters: GlobalFilters;
  onFilterChange: (newFilters: GlobalFilters) => void;
}) {
  const toggleAttribute = (attr: Attribute) => {
    const newAttrs = new Set(filters.attributes);
    if (newAttrs.has(attr)) newAttrs.delete(attr);
    else newAttrs.add(attr);
    onFilterChange({ ...filters, attributes: newAttrs });
  };

  const toggleCountry = (code: string) => {
    const newCountries = new Set(filters.countries);
    if (newCountries.has(code)) newCountries.delete(code);
    else newCountries.add(code);
    onFilterChange({ ...filters, countries: newCountries });
  };

  const clearFilters = () => {
    onFilterChange({ attributes: new Set(), countries: new Set(), onlyPotential: false });
  };

  const activeCount = filters.attributes.size + filters.countries.size + (filters.onlyPotential ? 1 : 0);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button className="relative flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all group">
          <Filter className="h-4 w-4 text-white/60 group-hover:text-primary" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Filtres</span>
          {activeCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-primary text-white text-[8px] font-black rounded-full flex items-center justify-center animate-fade-in shadow-lg">
              {activeCount}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md bg-background/95 backdrop-blur-2xl border-white/5 p-0 flex flex-col">
        <SheetHeader className="p-8 border-b border-white/5">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-2xl font-black uppercase tracking-tighter italic text-white flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-primary" />
              Filtrage Codex
            </SheetTitle>
            {activeCount > 0 && (
              <button onClick={clearFilters} className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline">
                Réinitialiser
              </button>
            )}
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="p-8 space-y-12 pb-32">
            <section className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/5"></div>
                Statut
                <div className="h-px flex-1 bg-white/5"></div>
              </h3>
              <button 
                onClick={() => onFilterChange({ ...filters, onlyPotential: !filters.onlyPotential })}
                className={cn(
                  "w-full p-4 rounded-xl border transition-all flex items-center justify-between",
                  filters.onlyPotential ? "bg-primary/10 border-primary/50 text-white" : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
                )}
              >
                <span className="text-sm font-bold uppercase tracking-widest">Ma Liste Uniquement</span>
                {filters.onlyPotential ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </button>
            </section>

            <section className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/5"></div>
                Attributs Visuels
                <div className="h-px flex-1 bg-white/5"></div>
              </h3>
              <div className="space-y-8">
                {Object.entries(ATTRIBUTE_CATEGORIES).map(([cat, attrs]) => (
                  <div key={cat} className="space-y-3">
                    <h4 className="text-[9px] font-bold uppercase text-white/20">{formatAttribute(cat)}</h4>
                    <div className="flex flex-wrap gap-2">
                      {attrs.map((attr) => (
                        <button
                          key={attr}
                          onClick={() => toggleAttribute(attr as Attribute)}
                          className={cn(
                            "px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all",
                            filters.attributes.has(attr as Attribute) 
                              ? "bg-primary border-primary text-white shadow-[0_0_15px_rgba(229,9,20,0.3)]" 
                              : "bg-white/5 border-white/5 text-white/40 hover:border-white/20 hover:text-white"
                          )}
                        >
                          {formatAttribute(attr)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/5"></div>
                Territoires
                <div className="h-px flex-1 bg-white/5"></div>
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {COUNTRIES.slice(0, 100).map((c) => (
                  <button
                    key={c.code}
                    onClick={() => toggleCountry(c.code)}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl border transition-all",
                      filters.countries.has(c.code)
                        ? "bg-white/10 border-white/20 text-white"
                        : "bg-transparent border-transparent text-white/40 hover:bg-white/5"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <img src={`https://flagcdn.com/w40/${c.code.toLowerCase()}.png`} alt="" className="h-4 w-auto rounded-sm" />
                      <span className="text-xs font-bold uppercase tracking-widest">{c.name}</span>
                    </div>
                    {filters.countries.has(c.code) && <Check className="h-3 w-3 text-primary" />}
                  </button>
                ))}
              </div>
            </section>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
