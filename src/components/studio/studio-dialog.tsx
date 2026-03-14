
'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Search, Sparkles, BarChart3, Layout, X, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import CodexDashboard from '@/components/analytics/codex-dashboard';
import CompareMuses from '@/components/studio/compare-muses';
import WorldMap from '@/components/studio/world-map';
import { semanticSearch } from '@/ai/flows/semantic-search-flow';
import type { Profile } from '@/lib/types';
import ProfileCard from '@/components/profile/profile-card';

export default function StudioDialog({ profiles, onTogglePotential, onEdit, onDelete }: { 
  profiles: Profile[],
  onTogglePotential: (id: string, current: boolean) => void,
  onEdit: (p: Profile) => void,
  onDelete: (p: Profile) => void
}) {
  const [activeTab, setActiveTab] = React.useState<'search' | 'compare' | 'stats' | 'map'>('search');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isSearching, setIsSearching] = React.useState(false);
  const [searchResult, setSearchResult] = React.useState<{ matchedIds: string[], explanation: string } | null>(null);

  const handleSemanticSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    setIsSearching(true);
    try {
      const result = await semanticSearch({
        query: searchQuery,
        muses: profiles.map(p => ({
          id: p.id,
          name: p.name,
          bio: p.bio || '',
          attributes: p.attributes
        }))
      });
      setSearchResult(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  const matchedProfiles = profiles.filter(p => searchResult?.matchedIds.includes(p.id));

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="flex items-center gap-2 text-white/70 hover:text-white transition-colors text-sm font-semibold">
          <Sparkles className="h-4 w-4 text-primary" />
          Studio Lab
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[95vw] w-full h-[90vh] bg-background/95 backdrop-blur-2xl border-white/5 p-0 flex flex-col overflow-hidden">
        <DialogHeader className="p-8 border-b border-white/5 bg-black/20 shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-3xl font-black uppercase tracking-tighter italic text-primary">Codex Studio Lab</DialogTitle>
          </div>
          <div className="flex flex-wrap gap-8 mt-6">
            <button 
              onClick={() => setActiveTab('search')}
              className={cn("flex items-center gap-2 text-sm font-bold uppercase tracking-widest pb-2 border-b-2 transition-all", activeTab === 'search' ? "border-primary text-white" : "border-transparent text-white/40 hover:text-white")}
            >
              <Search className="h-4 w-4" /> Recherche IA
            </button>
            <button 
              onClick={() => setActiveTab('compare')}
              className={cn("flex items-center gap-2 text-sm font-bold uppercase tracking-widest pb-2 border-b-2 transition-all", activeTab === 'compare' ? "border-primary text-white" : "border-transparent text-white/40 hover:text-white")}
            >
              <Layout className="h-4 w-4" /> Comparaison
            </button>
            <button 
              onClick={() => setActiveTab('map')}
              className={cn("flex items-center gap-2 text-sm font-bold uppercase tracking-widest pb-2 border-b-2 transition-all", activeTab === 'map' ? "border-primary text-white" : "border-transparent text-white/40 hover:text-white")}
            >
              <Globe className="h-4 w-4" /> Carte du Monde
            </button>
            <button 
              onClick={() => setActiveTab('stats')}
              className={cn("flex items-center gap-2 text-sm font-bold uppercase tracking-widest pb-2 border-b-2 transition-all", activeTab === 'stats' ? "border-primary text-white" : "border-transparent text-white/40 hover:text-white")}
            >
              <BarChart3 className="h-4 w-4" /> Statistiques
            </button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-8 bg-[#0a0a0a]">
          {activeTab === 'search' && (
            <div className="max-w-4xl mx-auto space-y-12">
              <form onSubmit={handleSemanticSearch} className="relative group">
                <input 
                  type="text" 
                  placeholder="Ex: 'Une muse mystérieuse aux yeux clairs venue d'Europe'..."
                  className="w-full h-20 bg-white/5 border-2 border-white/10 rounded-2xl px-8 text-xl focus:outline-none focus:border-primary transition-all pr-20"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button 
                  type="submit"
                  disabled={isSearching}
                  className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 bg-primary rounded-xl flex items-center justify-center hover:scale-105 transition-all shadow-xl"
                >
                  {isSearching ? <Sparkles className="h-6 w-6 animate-pulse" /> : <Search className="h-6 w-6" />}
                </button>
              </form>

              {searchResult && (
                <div className="space-y-8 animate-fade-in">
                  <div className="p-6 bg-primary/10 border border-primary/20 rounded-2xl text-lg italic text-white/90">
                    " {searchResult.explanation} "
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {matchedProfiles.map(p => (
                      <ProfileCard key={p.id} profile={p} onTogglePotential={onTogglePotential} onEdit={onEdit} onDelete={onDelete} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'compare' && <CompareMuses profiles={profiles} />}
          {activeTab === 'map' && <WorldMap profiles={profiles} />}
          {activeTab === 'stats' && <CodexDashboard profiles={profiles} />}
        </div>
      </DialogContent>
    </Dialog>
  );
}
