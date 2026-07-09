
'use client';

import * as React from 'react';
import { ComposableMap, Geographies, Geography, Sphere, Graticule } from 'react-simple-maps';
import type { Profile } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Globe as GlobeIcon, Crosshair, Loader2, RotateCw } from 'lucide-react';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export default function WorldMap({ profiles }: { profiles: Profile[] }) {
  const [mounted, setMounted] = React.useState(false);
  const [rotation, setRotation] = React.useState([0, 0, 0]);
  const [isAutoRotate, setIsAutoRotate] = React.useState(true);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Animation de rotation automatique
  React.useEffect(() => {
    if (!isAutoRotate) return;
    const interval = setInterval(() => {
      setRotation(prev => [prev[0] + 0.5, prev[1], prev[2]]);
    }, 50);
    return () => clearInterval(interval);
  }, [isAutoRotate]);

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
            Globe de Surveillance
          </h2>
          <p className="text-sm text-white/40 font-bold uppercase tracking-widest">
            Statut : <span className="text-emerald-500">Muses Détectées</span> | <span className="text-red-500">Zone de Néant</span>
          </p>
        </div>
        <button 
          onClick={() => setIsAutoRotate(!isAutoRotate)}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full border text-[10px] font-bold uppercase tracking-widest transition-all",
            isAutoRotate ? "bg-primary border-primary text-white" : "bg-white/5 border-white/10 text-white/40"
          )}
        >
          <RotateCw className={cn("h-3 w-3", isAutoRotate && "animate-spin")} />
          Rotation Auto
        </button>
      </header>

      <div className="bg-black/60 border border-white/5 rounded-3xl relative overflow-hidden h-[75vh] min-h-[550px] shadow-2xl backdrop-blur-xl flex items-center justify-center group cursor-grab active:cursor-grabbing">
        <div className="w-full h-full max-w-[800px] max-h-[800px]">
          <ComposableMap
            projection="geoOrthographic"
            projectionConfig={{ scale: 280, rotate: rotation as [number, number, number] }}
            style={{ width: "100%", height: "100%" }}
            onMouseDown={() => setIsAutoRotate(false)}
          >
            <Sphere stroke="rgba(255,255,255,0.05)" strokeWidth={0.5} fill="rgba(0,0,0,0.5)" id="sphere" />
            <Graticule stroke="rgba(255,255,255,0.05)" strokeWidth={0.5} />
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const countryCode = geo.properties.ISO_A2 || geo.id;
                  const isPresent = countryCounts[countryCode] > 0;

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      style={{
                        default: {
                          fill: isPresent ? "#10b981" : "#450a0a",
                          outline: "none",
                          stroke: "#000",
                          strokeWidth: 0.2,
                        },
                        hover: {
                          fill: isPresent ? "#059669" : "#7f1d1d",
                          outline: "none",
                          stroke: "#fff",
                          strokeWidth: 0.5,
                          cursor: "pointer"
                        },
                        pressed: {
                          fill: isPresent ? "#047857" : "#991b1b",
                          outline: "none",
                        },
                      }}
                    />
                  );
                })
              }
            </Geographies>
          </ComposableMap>
        </div>

        {/* Légende flottante */}
        <div className="absolute bottom-8 left-8 z-20">
           <div className="bg-black/80 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col gap-4 shadow-2xl">
              <div className="flex items-center gap-3 text-emerald-500">
                 <div className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_15px_#10b981]" />
                 <span className="text-[10px] font-black uppercase tracking-widest">Présence (Muses)</span>
              </div>
              <div className="flex items-center gap-3 text-red-500">
                 <div className="h-3 w-3 rounded-full bg-red-900 border border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]" />
                 <span className="text-[10px] font-black uppercase tracking-widest">Zone de Néant</span>
              </div>
              <div className="h-px bg-white/5 my-1" />
              <div className="flex items-center gap-3 text-primary">
                 <Crosshair className="h-4 w-4" />
                 <span className="text-[9px] font-bold uppercase tracking-tighter">Manipulez le globe à la souris</span>
              </div>
           </div>
        </div>

        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
      </div>
    </div>
  );
}
