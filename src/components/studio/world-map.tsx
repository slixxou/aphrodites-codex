
'use client';

import * as React from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import type { Profile } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Globe as GlobeIcon, Users, Crosshair, Loader2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

// URL pour le topojson du monde (robuste et léger)
const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export default function WorldMap({ profiles }: { profiles: Profile[] }) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const countryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    profiles.forEach((p) => {
      if (p.countryCode) counts[p.countryCode] = (counts[p.countryCode] || 0) + 1;
      if (p.secondaryCountryCode) counts[p.secondaryCountryCode] = (counts[p.secondaryCountryCode] || 0) + 1;
    });
    return counts;
  }, [profiles]);

  if (!mounted) {
    return (
      <div className="h-[70vh] w-full flex items-center justify-center bg-black/20 rounded-3xl">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-fade-in">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-4xl font-black uppercase tracking-tighter italic flex items-center gap-4">
            <GlobeIcon className="h-10 w-10 text-primary" />
            Surveillance Géopolitique
          </h2>
          <p className="text-sm text-white/40 font-bold uppercase tracking-widest">
            Statut : <span className="text-emerald-500">Muses Détectées</span> | <span className="text-red-500">Zone de Néant</span>
          </p>
        </div>
      </header>

      <div className="bg-black/40 border border-white/5 rounded-3xl relative overflow-hidden h-[70vh] min-h-[500px] shadow-2xl backdrop-blur-xl">
        <ComposableMap
          projectionConfig={{ scale: 180 }}
          style={{ width: "100%", height: "100%" }}
        >
          <ZoomableGroup>
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const countryCode = geo.properties.ISO_A2 || geo.id; // Certains fichiers utilisent l'un ou l'autre
                  const count = countryCounts[countryCode] || 0;
                  const isPresent = count > 0;

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      style={{
                        default: {
                          fill: isPresent ? "rgba(34, 197, 94, 0.6)" : "rgba(239, 68, 68, 0.2)",
                          outline: "none",
                          stroke: "#111",
                          strokeWidth: 0.5,
                        },
                        hover: {
                          fill: isPresent ? "rgba(34, 197, 94, 0.9)" : "rgba(239, 68, 68, 0.5)",
                          outline: "none",
                          stroke: isPresent ? "#22c55e" : "#ef4444",
                          strokeWidth: 1,
                          cursor: "pointer"
                        },
                        pressed: {
                          fill: isPresent ? "#22c55e" : "#ef4444",
                          outline: "none",
                        },
                      }}
                    />
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>

        {/* Légende flottante */}
        <div className="absolute bottom-8 left-8 z-20">
           <div className="bg-black/80 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col gap-4 shadow-2xl">
              <div className="flex items-center gap-3">
                 <div className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_15px_#10b981]" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-white">Présence (Muses)</span>
              </div>
              <div className="flex items-center gap-3">
                 <div className="h-3 w-3 rounded-full bg-red-500/50 border border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Zone de Néant</span>
              </div>
              <div className="h-px bg-white/5 my-1" />
              <div className="flex items-center gap-3 text-primary">
                 <Crosshair className="h-4 w-4" />
                 <span className="text-[9px] font-bold uppercase tracking-tighter">Utilisez la souris pour zoomer/naviguer</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
