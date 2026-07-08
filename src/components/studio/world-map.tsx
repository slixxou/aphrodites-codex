
'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import type { Profile } from '@/lib/types';
import { getCountryByCode } from '@/lib/countries';
import { cn } from '@/lib/utils';
import { Globe as GlobeIcon, Users, Trophy, Loader2 } from 'lucide-react';

// Importation dynamique de Globe pour éviter les erreurs SSR et isoler le contexte Three.js
const Globe = dynamic(() => import('react-globe.gl'), { 
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex flex-col items-center justify-center gap-4 bg-black/20 rounded-3xl">
      <Loader2 className="h-10 w-10 text-primary animate-spin" />
      <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Chargement du Globe...</span>
    </div>
  )
});

export default function WorldMap({ profiles }: { profiles: Profile[] }) {
  const [countriesGeo, setCountriesGeo] = React.useState<any>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = React.useState({ width: 0, height: 0 });

  // Récupération des données GeoJSON avec plusieurs sources de secours
  React.useEffect(() => {
    const geoUrls = [
      'https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson',
      'https://unpkg.com/three-globe/example/data/ne_110m_admin_0_countries.geojson'
    ];

    const loadGeoData = async (index = 0) => {
      if (index >= geoUrls.length) return;
      try {
        const res = await fetch(geoUrls[index]);
        if (!res.ok) throw new Error();
        const data = await res.json();
        setCountriesGeo(data);
      } catch (err) {
        loadGeoData(index + 1);
      }
    };

    loadGeoData();
  }, []);

  // Synchronisation de la taille pour la réactivité
  React.useEffect(() => {
    if (containerRef.current) {
      const resizeObserver = new ResizeObserver(entries => {
        for (let entry of entries) {
          setDimensions({
            width: entry.contentRect.width,
            height: entry.contentRect.height
          });
        }
      });
      resizeObserver.observe(containerRef.current);
      return () => resizeObserver.disconnect();
    }
  }, []);

  const countryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    profiles.forEach((p) => {
      if (p.countryCode) counts[p.countryCode] = (counts[p.countryCode] || 0) + 1;
      if (p.secondaryCountryCode) counts[p.secondaryCountryCode] = (counts[p.secondaryCountryCode] || 0) + 1;
    });
    return counts;
  }, [profiles]);

  return (
    <div className="space-y-12 animate-fade-in">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-4xl font-black uppercase tracking-tighter italic flex items-center gap-4">
            <GlobeIcon className="h-10 w-10 text-primary" />
            Surveillance Globale
          </h2>
          <p className="text-sm text-white/40 font-bold uppercase tracking-widest">Code : Vert (Muse) | Rouge (Néant)</p>
        </div>
      </header>

      <div 
        ref={containerRef}
        className="bg-black border border-white/5 rounded-3xl relative overflow-hidden h-[70vh] min-h-[500px]"
      >
        {countriesGeo && dimensions.width > 0 && (
          <Globe
            width={dimensions.width}
            height={dimensions.height}
            backgroundColor="rgba(0,0,0,0)"
            globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
            bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
            
            polygonsData={countriesGeo.features}
            polygonCapColor={(d: any) => {
              const count = countryCounts[d.properties.ISO_A2] || 0;
              // Vert si présence de muse, Rouge si néant
              return count > 0 ? 'rgba(34, 197, 94, 0.7)' : 'rgba(239, 68, 68, 0.4)';
            }}
            polygonSideColor={() => 'rgba(0, 0, 0, 0.1)'}
            polygonStrokeColor={() => '#000'}
            polygonLabel={(d: any) => {
              const count = countryCounts[d.properties.ISO_A2] || 0;
              return `
                <div class="bg-black/90 border border-white/10 p-3 rounded-lg backdrop-blur-md shadow-2xl">
                  <b class="text-white uppercase tracking-widest text-xs">${d.properties.NAME}</b>
                  <div class="h-px bg-white/10 my-2"></div>
                  <div class="text-[10px] font-bold uppercase ${count > 0 ? 'text-green-500' : 'text-red-500'}">
                    Muses : <span>${count}</span>
                  </div>
                </div>
              `;
            }}
            
            showAtmosphere={true}
            atmosphereColor="#fff"
            atmosphereAltitude={0.1}
          />
        )}

        <div className="absolute bottom-6 left-6 z-20 pointer-events-none">
           <div className="bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-xl flex gap-6">
              <div className="flex items-center gap-2">
                 <div className="h-3 w-3 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e]" />
                 <span className="text-[9px] font-black uppercase tracking-widest text-white/80">Présence (Muse)</span>
              </div>
              <div className="flex items-center gap-2">
                 <div className="h-3 w-3 rounded-full bg-red-500 shadow-[0_0_10px_#ef4444]" />
                 <span className="text-[9px] font-black uppercase tracking-widest text-white/80">Néant (Vide)</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
