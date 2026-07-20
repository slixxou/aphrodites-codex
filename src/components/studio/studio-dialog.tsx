
'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Search, Sparkles, BarChart3, Layout, Globe, Database, 
  Loader2, Target, User, Ruler, Calendar, Fingerprint, 
  LifeBuoy, Download, CheckCircle2, AlertCircle, Trash2
} from 'lucide-react';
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
import { useFirestore, useUser, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collectionGroup, getDocs, query, collection, serverTimestamp, doc } from 'firebase/firestore';
import Image from 'next/image';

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
  const firestore = useFirestore();
  const { user } = useUser();
  const [activeTab, setActiveTab] = React.useState<'search' | 'compare' | 'stats' | 'map' | 'scout' | 'rescue'>('search');
  const [scoutMode, setScoutMode] = React.useState<'footprint' | 'dossier'>('footprint');
  
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isSearching, setIsSearching] = React.useState(false);
  const [searchResult, setSearchResult] = React.useState<{ matchedIds: string[], explanation: string } | null>(null);

  const [scoutQuery, setScoutQuery] = React.useState('');
  const [isScouting, setIsScouting] = React.useState(false);
  const [scoutResult, setScoutResult] = React.useState<DeepScoutOutput | null>(null);

  // Recovery State
  const [isScanning, setIsScanning] = React.useState(false);
  const [isCleaning, setIsCleaning] = React.useState(false);
  const [lostMuses, setLostMuses] = React.useState<any[]>([]);
  const [migratedIds, setMigratedIds] = React.useState<Set<string>>(new Set());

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
    } catch (error) { console.error(error); } finally { setIsSearching(false); }
  };

  const handleDeepScout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scoutQuery) return;
    setIsScouting(true);
    setScoutResult(null);
    try {
      const result = await deepScout({ query: scoutQuery, mode: scoutMode });
      setScoutResult(result);
      toast({ title: "Scan Terminé", description: "Données récupérées." });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "Erreur Scout", description: "Le scan a échoué." });
    } finally { setIsScouting(false); }
  };

  const scanLostMuses = async () => {
    if (!user) return;
    setIsScanning(true);
    setLostMuses([]);
    try {
      const q = query(collectionGroup(firestore, 'profiles'));
      const snapshot = await getDocs(q);
      const found: any[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        if (data.userId !== user.uid) {
          found.push({ ...data, id: doc.id });
        }
      });
      setLostMuses(found);
      if (found.length === 0) {
        toast({ title: "Aucune muse perdue trouvée", description: "La base de données semble propre." });
      } else {
        toast({ title: `${found.length} muses détectées`, description: "Tu peux maintenant les rapatrier." });
      }
    } catch (error: any) {
      console.error(error);
      toast({ variant: "destructive", title: "Erreur de scan", description: "Vérifie les permissions Firestore." });
    } finally {
      setIsScanning(false);
    }
  };

  // NOUVEAUTÉ : Nettoyage physique des doublons dans Firestore
  const cleanupDuplicates = async () => {
    if (!user || profiles.length === 0) return;
    setIsCleaning(true);
    try {
      const seenNames = new Set<string>();
      let deleteCount = 0;
      
      // Trier par date pour garder la plus récente
      const sorted = [...profiles].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      
      for (const p of sorted) {
        if (seenNames.has(p.name)) {
          const docRef = doc(firestore, "users", user.uid, "profiles", p.id);
          deleteDocumentNonBlocking(docRef);
          deleteCount++;
        } else {
          seenNames.add(p.name);
        }
      }
      
      toast({ title: "Nettoyage Terminé", description: `${deleteCount} doublons supprimés de la base de données.` });
    } catch (error) {
      console.error(error);
    } finally {
      setIsCleaning(false);
    }
  };

  const migrateMuse = (muse: any) => {
    if (!user) return;
    const { id, ...cleanData } = muse;
    
    // Vérifier si elle existe déjà dans les profils chargés pour éviter le double
    if (profiles.some(p => p.name === muse.name)) {
      toast({ variant: "destructive", title: "Déjà présente", description: `${muse.name} est déjà dans ton Codex.` });
      setMigratedIds(prev => new Set([...prev, id]));
      return;
    }

    const profilesCol = collection(firestore, "users", user.uid, "profiles");
    addDocumentNonBlocking(profilesCol, {
      ...cleanData,
      userId: user.uid,
      createdAt: serverTimestamp(),
      position: profiles.length + migratedIds.size + 1
    });

    setMigratedIds(prev => new Set([...prev, id]));
    toast({ title: "Muse Rapatriée !", description: `${muse.name} est de retour dans ton Codex.` });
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
            <button onClick={() => setActiveTab('search')} className={cn("flex items-center gap-2 text-sm font-bold uppercase tracking-widest pb-2 border-b-2 transition-all", activeTab === 'search' ? "border-primary text-white" : "border-transparent text-white/40 hover:text-white")}>
              <Search className="h-4 w-4" /> Recherche IA
            </button>
            <button onClick={() => setActiveTab('scout')} className={cn("flex items-center gap-2 text-sm font-bold uppercase tracking-widest pb-2 border-b-2 transition-all", activeTab === 'scout' ? "border-primary text-white" : "border-transparent text-white/40 hover:text-white")}>
              <Target className="h-4 w-4" /> Deep Scout
            </button>
            <button onClick={() => setActiveTab('compare')} className={cn("flex items-center gap-2 text-sm font-bold uppercase tracking-widest pb-2 border-b-2 transition-all", activeTab === 'compare' ? "border-primary text-white" : "border-transparent text-white/40 hover:text-white")}>
              <Layout className="h-4 w-4" /> Comparaison
            </button>
            <button onClick={() => setActiveTab('map')} className={cn("flex items-center gap-2 text-sm font-bold uppercase tracking-widest pb-2 border-b-2 transition-all", activeTab === 'map' ? "border-primary text-white" : "border-transparent text-white/40 hover:text-white")}>
              <Globe className="h-4 w-4" /> Carte du Monde
            </button>
            <button onClick={() => setActiveTab('stats')} className={cn("flex items-center gap-2 text-sm font-bold uppercase tracking-widest pb-2 border-b-2 transition-all", activeTab === 'stats' ? "border-primary text-white" : "border-transparent text-white/40 hover:text-white")}>
              <BarChart3 className="h-4 w-4" /> Statistiques
            </button>
            <button onClick={() => setActiveTab('rescue')} className={cn("flex items-center gap-2 text-sm font-bold uppercase tracking-widest pb-2 border-b-2 transition-all text-emerald-500", activeTab === 'rescue' ? "border-emerald-500 bg-emerald-500/10 px-4" : "border-transparent opacity-60 hover:opacity-100")}>
              <LifeBuoy className="h-4 w-4" /> Cellule de Crise
            </button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden bg-[#0a0a0a]">
          <ScrollArea className="h-full p-8">
            {activeTab === 'search' && (
              <div className="max-w-4xl mx-auto space-y-12 pb-20">
                <form onSubmit={handleSemanticSearch} className="relative group">
                  <input type="text" placeholder="Ex: 'Une muse mystérieuse aux yeux clairs'..." className="w-full h-20 bg-white/5 border-2 border-white/10 rounded-2xl px-8 text-xl focus:outline-none focus:border-primary transition-all pr-20" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                  <button type="submit" disabled={isSearching} className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 bg-primary rounded-xl flex items-center justify-center hover:scale-105 transition-all shadow-xl">
                    {isSearching ? <Sparkles className="h-6 w-6 animate-pulse" /> : <Search className="h-6 w-6" />}
                  </button>
                </form>
                {searchResult && (
                  <div className="space-y-8 animate-fade-in">
                    <div className="p-6 bg-primary/10 border border-primary/20 rounded-2xl text-lg italic text-white/90">" {searchResult.explanation} "</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      {matchedProfiles.map(p => <ProfileCard key={p.id} profile={p} onTogglePotential={onTogglePotential} onEdit={onEdit} onDelete={onDelete} />)}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'rescue' && (
              <div className="max-w-5xl mx-auto space-y-12 pb-20">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="p-8 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl space-y-4">
                        <div className="flex items-center gap-4 text-emerald-500">
                          <LifeBuoy className="h-8 w-8 animate-pulse" />
                          <h3 className="text-2xl font-black uppercase tracking-tighter italic">Rapatriement</h3>
                        </div>
                        <p className="text-sm text-white/70 leading-relaxed">Scannez la base globale pour retrouver des muses liées à d'anciens identifiants anonymes.</p>
                        <button 
                          onClick={scanLostMuses}
                          disabled={isScanning}
                          className="mt-4 flex items-center gap-3 bg-emerald-500 hover:bg-emerald-600 text-black px-8 py-3 rounded-full font-black uppercase tracking-widest text-[10px] transition-all shadow-xl"
                        >
                          {isScanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
                          Lancer le Scan
                        </button>
                    </div>

                    <div className="p-8 bg-primary/10 border border-primary/20 rounded-3xl space-y-4">
                        <div className="flex items-center gap-4 text-primary">
                          <Trash2 className="h-8 w-8" />
                          <h3 className="text-2xl font-black uppercase tracking-tighter italic">Dédoublonnage</h3>
                        </div>
                        <p className="text-sm text-white/70 leading-relaxed">Supprimez définitivement les muses identiques (même nom) créées par erreur lors de la migration.</p>
                        <button 
                          onClick={cleanupDuplicates}
                          disabled={isCleaning}
                          className="mt-4 flex items-center gap-3 bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-full font-black uppercase tracking-widest text-[10px] transition-all shadow-xl"
                        >
                          {isCleaning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                          Nettoyer les Doublons
                        </button>
                    </div>
                 </div>

                 {lostMuses.length > 0 && (
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                      {lostMuses.map((muse) => (
                        <div key={muse.id} className="bg-card border border-white/5 rounded-2xl overflow-hidden group">
                           <div className="aspect-[3/4] relative">
                              <Image src={muse.imageUrl} alt={muse.name} fill className="object-cover grayscale group-hover:grayscale-0 transition-all" />
                              <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                 {migratedIds.has(muse.id) ? (
                                   <div className="flex flex-col items-center gap-2 text-emerald-500">
                                      <CheckCircle2 className="h-12 w-12" />
                                      <span className="text-[10px] font-black uppercase">Rapatriée</span>
                                   </div>
                                 ) : (
                                   <button 
                                     onClick={() => migrateMuse(muse)}
                                     className="flex flex-col items-center gap-2 text-white hover:text-emerald-400 transition-colors"
                                   >
                                      <Download className="h-12 w-12" />
                                      <span className="text-[10px] font-black uppercase">Rapatrier au Codex</span>
                                   </button>
                                 )}
                              </div>
                           </div>
                           <div className="p-4 border-t border-white/5">
                              <h4 className="font-bold uppercase tracking-widest text-sm">{muse.name}</h4>
                              <p className="text-[9px] text-white/30 truncate mt-1">Ancien UID: {muse.userId}</p>
                           </div>
                        </div>
                      ))}
                   </div>
                 )}

                 {!isScanning && lostMuses.length === 0 && activeTab === 'rescue' && (
                   <div className="py-20 text-center space-y-6 opacity-20">
                      <AlertCircle className="h-16 w-16 mx-auto" />
                      <p className="text-[10px] font-black uppercase tracking-[0.3em]">En attente d'action...</p>
                   </div>
                 )}
              </div>
            )}

            {activeTab === 'scout' && (
              <div className="max-w-5xl mx-auto space-y-12 pb-20">
                 <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-4">
                        <h3 className="text-xl font-black uppercase tracking-tighter flex items-center gap-3"><Target className="h-6 w-6 text-primary" /> Assistant Scout OSINT</h3>
                        <p className="text-sm text-white/40 max-w-xl">Analyse Google en temps réel via Serper.dev pour reconstituer l'identité d'une créatrice.</p>
                    </div>
                    <div className="flex p-1 bg-white/5 rounded-lg border border-white/10">
                       <button onClick={() => setScoutMode('footprint')} className={cn("px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded transition-all", scoutMode === 'footprint' ? "bg-primary text-white" : "text-white/40 hover:text-white")}>Empreinte</button>
                       <button onClick={() => setScoutMode('dossier')} className={cn("px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded transition-all", scoutMode === 'dossier' ? "bg-primary text-white" : "text-white/40 hover:text-white")}>Dossier Bio</button>
                    </div>
                 </div>

                 <form onSubmit={handleDeepScout} className="relative group">
                  <input type="text" placeholder="Nom de la créatrice..." className="w-full h-20 bg-white/5 border-2 border-white/10 rounded-2xl px-8 text-xl focus:outline-none focus:border-primary transition-all pr-20" value={scoutQuery} onChange={(e) => setScoutQuery(e.target.value)} />
                  <button type="submit" disabled={isScouting} className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 bg-primary rounded-xl flex items-center justify-center hover:scale-105 transition-all shadow-xl">
                    {isScouting ? <Loader2 className="h-6 w-6 animate-spin" /> : <Database className="h-6 w-6" />}
                  </button>
                </form>

                {isScouting && (
                  <div className="flex flex-col items-center justify-center py-20 gap-4 animate-pulse">
                     <Loader2 className="h-12 w-12 text-primary animate-spin" />
                     <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Scan approfondi en cours...</p>
                  </div>
                )}

                {scoutResult && (
                  <div className="animate-fade-in space-y-10">
                    <div className="p-6 bg-white/5 border border-white/5 rounded-2xl italic text-sm text-white/70 leading-relaxed">{scoutResult.summary}</div>

                    {scoutMode === 'footprint' && scoutResult.findings && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {scoutResult.findings.map((f, i) => (
                          <div key={i} className="p-6 bg-card border border-white/5 rounded-2xl space-y-4">
                            <div className="flex justify-between items-start">
                               <span className="text-[10px] font-black uppercase tracking-widest text-primary">{f.platform}</span>
                               <span className="text-[9px] font-bold px-2 py-0.5 bg-white/10 rounded">{f.confidence}%</span>
                            </div>
                            <p className="text-sm font-bold truncate">{f.url}</p>
                            <p className="text-xs text-white/40 italic">{f.details}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {scoutMode === 'dossier' && scoutResult.dossier && (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        <div className="space-y-8 p-8 bg-card border border-white/5 rounded-3xl relative overflow-hidden">
                           <div className="absolute top-0 right-0 p-6 opacity-5"><User className="h-32 w-32" /></div>
                           <h4 className="text-3xl font-black italic uppercase tracking-tighter text-primary">{scoutResult.dossier.fullName || scoutQuery}</h4>
                           
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-1">
                                 <span className="text-[10px] font-bold uppercase text-white/30 flex items-center gap-2"><Globe className="h-3 w-3" /> Origine</span>
                                 <p className="text-sm font-semibold">{scoutResult.dossier.nationalities || 'Inconnue'}</p>
                              </div>
                              <div className="space-y-1">
                                 <span className="text-[10px] font-bold uppercase text-white/30 flex items-center gap-2"><Calendar className="h-3 w-3" /> Anniversaire</span>
                                 <p className="text-sm font-semibold">{scoutResult.dossier.birthday || 'N/A'}</p>
                              </div>
                              <div className="space-y-1">
                                 <span className="text-[10px] font-bold uppercase text-white/30 flex items-center gap-2"><Ruler className="h-3 w-3" /> Taille / Poids</span>
                                 <p className="text-sm font-semibold">{scoutResult.dossier.height || '-'} / {scoutResult.dossier.weight || '-'}</p>
                              </div>
                              <div className="space-y-1">
                                 <span className="text-[10px] font-bold uppercase text-white/30 flex items-center gap-2"><Fingerprint className="h-3 w-3" /> Mensurations</span>
                                 <p className="text-sm font-semibold">{scoutResult.dossier.measurements || 'N/A'}</p>
                              </div>
                              <div className="space-y-1">
                                 <span className="text-[10px] font-bold uppercase text-white/30">Poitrine</span>
                                 <p className="text-sm font-semibold text-primary">{scoutResult.dossier.boobs || 'Inconnu'}</p>
                              </div>
                              <div className="space-y-1">
                                 <span className="text-[10px] font-bold uppercase text-white/30">Cheveux / Yeux</span>
                                 <p className="text-sm font-semibold">{scoutResult.dossier.hairColor || '-'} / {scoutResult.dossier.eyeColor || '-'}</p>
                              </div>
                              <div className="space-y-1">
                                 <span className="text-[10px] font-bold uppercase text-white/30">Zodiaque</span>
                                 <p className="text-sm font-semibold">{scoutResult.dossier.zodiac || 'N/A'}</p>
                              </div>
                              <div className="space-y-1">
                                 <span className="text-[10px] font-bold uppercase text-white/30">Caste / Religion</span>
                                 <p className="text-sm font-semibold">{scoutResult.dossier.religion || 'N/A'}</p>
                              </div>
                           </div>
                        </div>

                        <div className="space-y-8">
                           <div className="p-8 bg-white/5 rounded-3xl border border-white/5">
                              <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-4">Biographie Extraite</h5>
                              <p className="text-sm leading-relaxed text-white/70 italic">"{scoutResult.dossier.biography || "Aucune biographie détaillée n'a pu être reconstituée."}"</p>
                           </div>
                           <div className="p-8 bg-primary/5 rounded-3xl border border-primary/10">
                              <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-4">Liens Identifiés</h5>
                              <p className="text-xs font-code text-primary/80 leading-loose">{scoutResult.dossier.linksSummary || 'Aucun lien trouvé.'}</p>
                           </div>
                        </div>
                      </div>
                    )}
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
