'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Search, Sparkles, BarChart3, Layout, X, Globe, Database, Loader2, Plus, ArrowRight, ShieldCheck, Link, Target, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import CodexDashboard from '@/components/analytics/codex-dashboard';
import CompareMuses from '@/components/studio/compare-muses';
import WorldMap from '@/components/studio/world-map';
import { semanticSearch } from '@/ai/flows/semantic-search-flow';
import { deepScout, type DeepScoutOutput } from '@/ai/flows/sourcing-flow';
import type { Profile, ProfileFormValues } from '@/lib/types';
import ProfileCard from '@/components/profile/profile-card';
import { toast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function StudioDialog({ 
  profiles, 
  onTogglePotential, 
  onEdit, 
  onDelete,
  onImportScout
}: { 
  profiles: Profile[],
  onTogglePotential: (id: string, current: boolean) => void,
  onEdit: (p: Profile) => void,
  onDelete: (p: Profile) => void,
  onImportScout?: (data: Partial<ProfileFormValues>) => void
}) {
  const [activeTab, setActiveTab] = React.useState<'search' | 'compare' | 'stats' | 'map' | 'scout'>('search');
  
  // Semantic Search State
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isSearching, setIsSearching] = React.useState(false);
  const [searchResult, setSearchResult] = React.useState<{ matchedIds: string[], explanation: string } | null>(null);

  // Deep Scout State
  const [scoutQuery, setScoutQuery] = React.useState('');
  const [isScouting, setIsScouting] = React.useState(false);
  const [scoutResult, setScoutResult] = React.useState<DeepScoutOutput | null>(null);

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

  const handleDeepScout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scoutQuery) return;
    setIsScouting(true);
    setScoutResult(null);
    try {
      const result = await deepScout({ query: scoutQuery });
      setScoutResult(result);
      toast({ title: "Scan Terminé", description: `${result.findings.length} points d'entrée identifiés.` });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "Erreur Scout", description: "Le scan a échoué." });
    } finally {
      setIsScouting(false);
    }
  };

  const handleImport = (finding: any) => {
    if (!onImportScout) return;
    
    const importData: Partial<ProfileFormValues> = {
      name: scoutQuery,
      bio: scoutResult?.suggestedBio || "",
      attributes: (scoutResult?.suggestedAttributes as any) || [],
    };

    // Map platform to specific fields
    if (finding.platform.toLowerCase().includes('instagram')) importData.instagram = finding.url;
    if (finding.platform.toLowerCase().includes('simpcity')) importData.simpcity = finding.url;

    onImportScout(importData);
    toast({ title: "Données Importées", description: "Le formulaire a été pré-rempli." });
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
      <DialogContent className="max-w-[95vw] w-full h-[90vh] bg-background/95 backdrop-blur-2xl border-white/5 p-0 flex flex-col overflow-hidden z-[9999]">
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
              onClick={() => setActiveTab('scout')}
              className={cn("flex items-center gap-2 text-sm font-bold uppercase tracking-widest pb-2 border-b-2 transition-all", activeTab === 'scout' ? "border-primary text-white" : "border-transparent text-white/40 hover:text-white")}
            >
              <Target className="h-4 w-4" /> Deep Scout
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

        <div className="flex-1 overflow-hidden bg-[#0a0a0a]">
          <ScrollArea className="h-full p-8">
            {activeTab === 'search' && (
              <div className="max-w-4xl mx-auto space-y-12 pb-20">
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      {matchedProfiles.map(p => (
                        <ProfileCard key={p.id} profile={p} onTogglePotential={onTogglePotential} onEdit={onEdit} onDelete={onDelete} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'scout' && (
              <div className="max-w-5xl mx-auto space-y-12 pb-20">
                 <div className="space-y-4">
                    <h3 className="text-xl font-black uppercase tracking-tighter flex items-center gap-3">
                       <Target className="h-6 w-6 text-primary" />
                       Assistant Scout OSINT
                    </h3>
                    <p className="text-sm text-white/40 max-w-2xl">L'IA analyse l'empreinte numérique via des patterns prédictifs et sa connaissance du web pour compiler les points d'entrée officiels.</p>
                 </div>

                 <form onSubmit={handleDeepScout} className="relative group">
                  <input 
                    type="text" 
                    placeholder="Entrez le nom de la créatrice..."
                    className="w-full h-20 bg-white/5 border-2 border-white/10 rounded-2xl px-8 text-xl focus:outline-none focus:border-primary transition-all pr-20"
                    value={scoutQuery}
                    onChange={(e) => setScoutQuery(e.target.value)}
                  />
                  <button 
                    type="submit"
                    disabled={isScouting}
                    className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 bg-primary rounded-xl flex items-center justify-center hover:scale-105 transition-all shadow-xl"
                  >
                    {isScouting ? <Loader2 className="h-6 w-6 animate-spin" /> : <Database className="h-6 w-6" />}
                  </button>
                </form>

                {isScouting && (
                  <div className="flex flex-col items-center justify-center py-20 gap-4 animate-pulse">
                     <Loader2 className="h-12 w-12 text-primary animate-spin" />
                     <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Analyse prédictive en cours...</p>
                  </div>
                )}

                {scoutResult && (
                  <div className="space-y-10 animate-fade-in">
                    <div className="p-6 bg-white/5 border border-white/5 rounded-2xl italic text-sm text-white/70 leading-relaxed">
                       {scoutResult.summary}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {scoutResult.findings.map((finding, idx) => (
                        <div key={idx} className="group p-6 bg-card border border-white/5 rounded-2xl space-y-4 hover:border-primary/50 transition-all relative overflow-hidden">
                           <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-100 transition-opacity">
                              <Link className="h-12 w-12 text-white" />
                           </div>
                           
                           <div className="flex justify-between items-start">
                              <div>
                                 <span className="text-[10px] font-black uppercase tracking-widest text-primary mb-1 block">{finding.platform}</span>
                                 <h4 className="text-xl font-bold italic tracking-tighter">{scoutQuery}</h4>
                              </div>
                              <div className={cn(
                                "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
                                finding.confidence > 80 ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" : "bg-primary/10 border-primary/30 text-primary"
                              )}>
                                 {finding.confidence}% Certitude
                              </div>
                           </div>

                           <p className="text-sm text-white/50 leading-relaxed pr-8">{finding.details}</p>

                           <div className="flex flex-wrap gap-2">
                             {finding.tags?.map(t => (
                               <span key={t} className="px-2 py-0.5 bg-white/5 rounded text-[8px] font-bold uppercase tracking-widest text-white/30">{t}</span>
                             ))}
                           </div>

                           <div className="pt-4 flex items-center justify-between">
                              <a href={finding.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/20 hover:text-white transition-colors">
                                 Lien Direct <ExternalLink className="h-3 w-3" />
                              </a>
                              <DialogClose asChild>
                                <button 
                                  onClick={() => handleImport(finding)}
                                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-[9px] font-black uppercase tracking-widest rounded-md hover:scale-105 transition-all"
                                >
                                  <Plus className="h-3 w-3" /> Importer
                                </button>
                              </DialogClose>
                           </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'compare' && <div className="pb-20"><CompareMuses profiles={profiles} /></div>}
            {activeTab === 'map' && <div className="pb-20"><WorldMap profiles={profiles} /></div>}
            {activeTab === 'stats' && <div className="pb-20"><CodexDashboard profiles={profiles} /></div>}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
