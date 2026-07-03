
'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import type { Profile } from '@/lib/types';
import { getCountryByCode } from '@/lib/countries';
import { cn } from '@/lib/utils';
import { Globe as GlobeIcon, Users, Trophy, Loader2 } from 'lucide-react';

// Importation dynamique de Globe pour éviter les erreurs SSR liées à Three.js
const Globe = dynamic(() => import('react-globe.gl'), { 
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex flex-col items-center justify-center gap-4 bg-black/20 rounded-3xl">
      <Loader2 className="h-10 w-10 text-primary animate-spin" />
      <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Initialisation du Globe 3D...</span>
    </div>
  )
});

export default function WorldMap({ profiles }: { profiles: Profile[] }) {
  const [countriesGeo, setCountriesGeo] = React.useState<any>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = React.useState({ width: 0, height: 0 });

  // Récupération des données GeoJSON pour les frontières des pays avec fallback
  React.useEffect(() => {
    const geoUrls = [
      'https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson',
      'https://unpkg.com/three-globe/example/data/ne_110m_admin_0_countries.geojson'
    ];

    const loadGeoData = async (index = 0) => {
      if (index >= geoUrls.length) {
        console.error("Impossible de charger les données géographiques du globe.");
        return;
      }
      try {
        const res = await fetch(geoUrls[index]);
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        setCountriesGeo(data);
      } catch (err) {
        console.warn(`Échec du chargement GeoJSON depuis ${geoUrls[index]}, tentative suivante...`);
        loadGeoData(index + 1);
      }
    };

    loadGeoData();
  }, []);

  // Gestion de la taille du conteneur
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
      if (p.countryCode) {
        counts[p.countryCode] = (counts[p.countryCode] || 0) + 1;
      }
      if (p.secondaryCountryCode) {
        counts[p.secondaryCountryCode] = (counts[p.secondaryCountryCode] || 0) + 1;
      }
    });
    return counts;
  }, [profiles]);

  const sortedCountries = React.useMemo(() => {
    return Object.entries(countryCounts)
      .map(([code, count]) => ({
        ...getCountryByCode(code),
        count,
      }))
      .filter(c => c && c.name)
      .sort((a, b) => (b?.count || 0) - (a?.count || 0));
  }, [countryCounts]);

  const maxCount = Math.max(...Object.values(countryCounts), 1);

  return (
    <div className="space-y-12 animate-fade-in">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-4xl font-black uppercase tracking-tighter italic flex items-center gap-4">
            <GlobeIcon className="h-10 w-10 text-primary animate-pulse" />
            Expansion Géographique
          </h2>
          <p className="text-sm text-white/40 font-bold uppercase tracking-widest">Visualisation 3D du Codex</p>
        </div>
        <div className="flex gap-4">
          <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
            <Users className="h-5 w-5 text-primary" />
            <span className="text-xl font-black italic">{profiles.length}</span>
            <span className="text-[10px] font-bold uppercase opacity-40">Muses</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Liste des pays */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-6 flex items-center gap-2">
            <Trophy className="h-3 w-3" /> Classement des Nations
          </h3>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2 no-scrollbar">
            {sortedCountries.slice(0, 20).map((c, idx) => (
              <div 
                key={c?.code}
                className="group flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 hover:border-primary/30 transition-all cursor-default"
              >
                <div className="flex items-center gap-4">
                  {c?.code && <img src={`https://flagcdn.com/w40/${c.code.toLowerCase()}.png`} alt="" className="h-5 w-auto rounded-sm" />}
                  <div className="flex flex-col">
                    <span className="text-xs font-black uppercase tracking-widest">{c?.name}</span>
                    <span className="text-[9px] text-white/30 font-bold uppercase italic">Zone {idx + 1}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                   <div className="h-1 w-12 bg-white/5 rounded-full overflow-hidden">
                     <div 
                        className="h-full bg-primary transition-all duration-1000"
                        style={{ width: `${((c?.count || 0) / maxCount) * 100}%` }}
                     />
                   </div>
                   <span className="text-sm font-black italic text-primary">{c?.count}</span>
                </div>
              </div>
            ))}
            {sortedCountries.length === 0 && (
              <div className="py-20 text-center text-white/20 italic text-[10px] uppercase tracking-widest">
                Aucune nation enregistrée
              </div>
            )}
          </div>
        </div>

        {/* Globe 3D interactif */}
        <div 
          ref={containerRef}
          className="lg:col-span-2 bg-black border border-white/5 rounded-3xl relative overflow-hidden h-[60vh] lg:h-auto min-h-[500px]"
        >
          {countriesGeo && dimensions.width > 0 && (
            <Globe
              width={dimensions.width}
              height={dimensions.height}
              backgroundColor="rgba(0,0,0,0)"
              backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
              globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
              bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
              
              polygonsData={countriesGeo.features}
              polygonCapColor={(d: any) => {
                const count = countryCounts[d.properties.ISO_A2] || 0;
                return count > 0 ? 'rgba(229, 9, 20, 0.7)' : 'rgba(255, 255, 255, 0.05)';
              }}
              polygonSideColor={() => 'rgba(0, 0, 0, 0.2)'}
              polygonStrokeColor={() => '#111'}
              polygonLabel={(d: any) => {
                const count = countryCounts[d.properties.ISO_A2] || 0;
                return `
                  <div class="bg-black/90 border border-primary/50 p-3 rounded-lg backdrop-blur-md shadow-2xl">
                    <b class="text-primary uppercase tracking-widest text-xs">${d.properties.NAME}</b>
                    <div class="h-px bg-white/10 my-2"></div>
                    <div class="text-[10px] font-bold text-white/70 uppercase">Muses : <span class="text-primary">${count}</span></div>
                  </div>
                `;
              }}
              
              // Effets atmosphériques
              showAtmosphere={true}
              atmosphereColor="#E50914"
              atmosphereAltitude={0.15}
            />
          )}

          {/* Overlay de contrôle */}
          <div className="absolute top-6 left-6 z-20 pointer-events-none">
             <div className="bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-xl space-y-2">
                <div className="flex items-center gap-2">
                   <div className="h-2 w-2 rounded-full bg-primary animate-ping" />
                   <span className="text-[9px] font-black uppercase tracking-widest text-white/80">Système de Surveillance Global</span>
                </div>
                <p className="text-[8px] text-white/40 uppercase tracking-widest">Cliquez et glissez pour explorer</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
