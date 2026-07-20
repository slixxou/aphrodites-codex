
"use client";

import * as React from "react";
import type { Profile, ProfileFormValues, Attribute } from "@/lib/types";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import ProfileHero from "@/components/profile/profile-hero";
import ProfileRow from "@/components/profile/profile-row";
import ProfileFormDialog from "@/components/profile/add-profile-dialog";
import GalleryMode from "@/components/gallery/gallery-mode";
import ProfileTableView from "@/components/profile/profile-table-view";
import GlobalSidebar from "@/components/layout/global-sidebar";
import EditorialView from "@/components/magazine/editorial-view";
import { useSound } from "@/hooks/use-sound";
import {
  useUser,
  useAuth,
  useFirestore,
  useCollection,
  useMemoFirebase,
  initiateAnonymousSignIn,
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking
} from "@/firebase";
import { collection, query, orderBy, doc, serverTimestamp, collectionGroup, getDocs, addDoc, where } from "firebase/firestore";
import { ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export default function Home() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const profilesCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, "users", user.uid, "profiles");
  }, [firestore, user]);

  const profilesQuery = useMemoFirebase(
    () => (profilesCollection ? query(profilesCollection, orderBy("position", "desc")) : null),
    [profilesCollection]
  );

  const { data: profiles } = useCollection<Profile>(profilesQuery);

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [profileToEdit, setProfileToEdit] = React.useState<Profile | null>(null);
  const [importData, setImportData] = React.useState<Partial<ProfileFormValues> | null>(null);
  const [profileToDelete, setProfileToDelete] = React.useState<Profile | null>(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [viewMode, setViewMode] = React.useState<'netflix' | 'gallery' | 'table' | 'editorial'>('netflix');
  const [hoveredProfileId, setHoveredProfileId] = React.useState<string | null>(null);
  const [isRecovering, setIsRecovering] = React.useState(false);

  const [globalFilters, setGlobalFilters] = React.useState({
    attributes: new Set<Attribute>(),
    countries: new Set<string>(),
    onlyPotential: false,
  });

  const playClickSound = useSound();

  // PROTOCOLE DE SAUVETAGE INTELLIGENT (S'exécute à chaque changement de session/UID)
  // Mise à jour : Évite les doublons lors de la migration
  React.useEffect(() => {
    async function autoSalvage() {
      if (!user || isUserLoading) return;
      
      const lastRecoveredUid = localStorage.getItem('aphrodite_last_recovered_uid');
      if (lastRecoveredUid === user.uid) return;

      setIsRecovering(true);
      try {
        const collectionsToRecover = ['profiles', 'albums', 'posts'];
        let recoveredCount = 0;

        for (const colName of collectionsToRecover) {
          // 1. Scanner les éléments orphelins
          const q = query(collectionGroup(firestore, colName));
          const snapshot = await getDocs(q);
          
          // 2. Récupérer les éléments déjà présents pour éviter les doublons
          const targetCol = collection(firestore, "users", user.uid, colName);
          const existingSnap = await getDocs(targetCol);
          const existingNames = new Set(existingSnap.docs.map(d => d.data().name || d.data().title || d.data().imageUrl));

          for (const docSnap of snapshot.docs) {
            const data = docSnap.data();
            const identifier = data.name || data.title || data.imageUrl;
            
            if (data.userId !== user.uid && !existingNames.has(identifier)) {
              const { id, ...cleanData } = data;
              
              await addDoc(targetCol, {
                ...cleanData,
                userId: user.uid,
                recoveredAt: serverTimestamp()
              });
              recoveredCount++;
            }
          }
        }

        if (recoveredCount > 0) {
          toast({ 
            title: "Migration Terminée", 
            description: `${recoveredCount} nouveaux éléments rapatriés sans doublons !` 
          });
        }
        localStorage.setItem('aphrodite_last_recovered_uid', user.uid);
      } catch (error) {
        console.error("Auto-recovery error:", error);
      } finally {
        setIsRecovering(false);
      }
    }

    autoSalvage();
  }, [user, isUserLoading, firestore]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setProfileToEdit(null);
        setImportData(null);
        setIsDialogOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  React.useEffect(() => {
    if (!user && !isUserLoading) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  const handleAddProfile = (data: ProfileFormValues) => {
    if (!user || !profilesCollection) return;
    const newProfile = {
      ...data,
      userId: user.uid,
      potential: false,
      position: (profiles?.length || 0) + 1,
      createdAt: serverTimestamp(),
    };
    addDocumentNonBlocking(profilesCollection, newProfile);
    playClickSound();
  };

  const handleUpdateProfile = (updatedProfile: Profile) => {
    if (!user || !profilesCollection) return;
    const docRef = doc(profilesCollection, updatedProfile.id);
    const { id, ...dataToUpdate } = updatedProfile;
    updateDocumentNonBlocking(docRef, dataToUpdate);
    playClickSound();
  };

  const handleDeleteProfile = () => {
    if (!user || !profilesCollection || !profileToDelete) return;
    const docRef = doc(profilesCollection, profileToDelete.id);
    deleteDocumentNonBlocking(docRef);
    setProfileToDelete(null);
    playClickSound();
  };

  const handleTogglePotential = (profileId: string, currentPotential: boolean) => {
    if (!user) return;
    const docRef = doc(firestore, "users", user.uid, "profiles", profileId);
    updateDocumentNonBlocking(docRef, { potential: !currentPotential });
    playClickSound();
  };

  const handleImportScout = (data: Partial<ProfileFormValues>) => {
    setProfileToEdit(null);
    setImportData(data);
    setIsDialogOpen(true);
  };

  const allProfiles = React.useMemo(() => {
    let result = profiles || [];
    
    // DEDOUBLONNAGE VISUEL : Garde seulement la première occurrence d'un nom
    const seen = new Set();
    result = result.filter(p => {
      const duplicate = seen.has(p.name);
      seen.add(p.name);
      return !duplicate;
    });

    if (searchTerm) {
        const lowerSearch = searchTerm.toLowerCase();
        result = result.filter(profile => 
            profile.name.toLowerCase().includes(lowerSearch) ||
            (profile.otherPseudos && profile.otherPseudos.toLowerCase().includes(lowerSearch))
        );
    }
    if (globalFilters.onlyPotential) result = result.filter(p => p.potential);
    if (globalFilters.attributes.size > 0) {
      result = result.filter(p => Array.from(globalFilters.attributes).every(attr => p.attributes.includes(attr)));
    }
    if (globalFilters.countries.size > 0) {
      result = result.filter(p => p.countryCode && globalFilters.countries.has(p.countryCode));
    }
    return result;
  }, [profiles, searchTerm, globalFilters]);

  const heroProfiles = React.useMemo(() => {
    if (!allProfiles.length) return [];
    return shuffleArray([...allProfiles]).slice(0, 10);
  }, [allProfiles]);

  return (
    <div className="flex flex-col min-h-screen bg-background selection:bg-primary/30">
      <Header 
        searchValue={searchTerm} 
        onSearchChange={setSearchTerm} 
        onAddClick={() => { setProfileToEdit(null); setImportData(null); setIsDialogOpen(true); playClickSound(); }}
        profiles={profiles || []}
        onTogglePotential={handleTogglePotential}
        onEdit={(p) => { setProfileToEdit(p); setImportData(null); setIsDialogOpen(true); }}
        onDelete={setProfileToDelete}
        onImportScout={handleImportScout}
        viewMode={viewMode}
        onViewChange={(m) => setViewMode(m)}
        extraControls={
          <div className="flex items-center gap-4">
             <button 
                onClick={() => setViewMode('editorial')}
                className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border transition-all shadow-sm ${viewMode === 'editorial' ? 'bg-primary border-primary text-white shadow-primary/20' : 'bg-white/5 border-white/10 text-white/40 hover:text-white'}`}
             >
               Editorial
             </button>
             <button 
                onClick={() => setViewMode(prev => prev === 'table' ? 'netflix' : 'table')}
                className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border transition-all shadow-sm ${viewMode === 'table' ? 'bg-primary border-primary text-white shadow-primary/20' : 'bg-white/5 border-white/10 text-white/40 hover:text-white'}`}
             >
               Tableur
             </button>
             <GlobalSidebar filters={globalFilters} onFilterChange={setGlobalFilters} />
          </div>
        }
      />

      {viewMode === 'gallery' ? (
        <GalleryMode profiles={allProfiles} />
      ) : viewMode === 'table' ? (
        <ProfileTableView profiles={allProfiles} db={firestore} userId={user?.uid || ""} />
      ) : viewMode === 'editorial' ? (
        <EditorialView profiles={allProfiles} userId={user?.uid || ""} />
      ) : (
        <main className="flex-1 pt-16 md:pt-20 overflow-x-hidden">
          {allProfiles.length > 0 ? (
            <>
              <ProfileHero 
                profiles={heroProfiles} 
                onTogglePotential={handleTogglePotential}
                onMoreInfo={(p) => { setProfileToEdit(p); setImportData(null); setIsDialogOpen(true); }}
              />

              <div className="relative z-20 mt-10 pb-32 space-y-20">
                <ProfileRow 
                  title="Ma Sélection Unitaire" 
                  profiles={allProfiles.filter(p => p.potential)} 
                  onTogglePotential={handleTogglePotential}
                  onEdit={(p) => { setProfileToEdit(p); setImportData(null); setIsDialogOpen(true); }}
                  onDelete={setProfileToDelete}
                  onHover={setHoveredProfileId}
                />
                
                <ProfileRow 
                  title="Dernières Archives" 
                  profiles={allProfiles.slice(0, 12)} 
                  onTogglePotential={handleTogglePotential}
                  onEdit={(p) => { setProfileToEdit(p); setImportData(null); setIsDialogOpen(true); }}
                  onDelete={setProfileToDelete}
                  onHover={setHoveredProfileId}
                />

                <ProfileRow 
                  title="L'Intégrale du Codex" 
                  profiles={allProfiles} 
                  onTogglePotential={handleTogglePotential}
                  onEdit={(p) => { setProfileToEdit(p); setImportData(null); setIsDialogOpen(true); }}
                  onDelete={setProfileToDelete}
                  onHover={setHoveredProfileId}
                />
              </div>
            </>
          ) : (
            <div className="h-[70vh] flex flex-col items-center justify-center p-8 text-center space-y-8 animate-fade-in">
              <div className="h-32 w-32 rounded-full border-2 border-white/5 flex items-center justify-center bg-white/5">
                {isRecovering ? (
                  <Loader2 className="h-16 w-16 text-primary animate-spin" />
                ) : (
                  <ShieldCheck className="h-16 w-16 text-white/10" />
                )}
              </div>
              <div className="space-y-4 max-w-md">
                <h2 className="text-3xl font-black uppercase tracking-tighter italic">
                  {isRecovering ? "Opération de Sauvetage..." : "Codex Vierge"}
                </h2>
                <p className="text-sm text-white/40 uppercase tracking-[0.2em] leading-relaxed">
                  {isRecovering 
                    ? "Nous fouillons les archives profondes pour retrouver vos muses. Ne fermez pas cette fenêtre."
                    : "Votre bibliothèque privée est vide ou votre session a expiré. Identifiez-vous pour retrouver vos archives ou commencez une nouvelle collection."
                  }
                </p>
              </div>
              {!isRecovering && (
                <button 
                  onClick={() => setIsDialogOpen(true)}
                  className="bg-primary text-white font-black uppercase tracking-[0.3em] px-10 py-4 text-xs shadow-2xl hover:scale-105 transition-all"
                >
                  Initialiser une Muse
                </button>
              )}
            </div>
          )}
        </main>
      )}

      <Footer />

      <ProfileFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onAddProfile={handleAddProfile}
        onUpdateProfile={handleUpdateProfile}
        profileToEdit={profileToEdit}
        importData={importData}
      />

      {profileToDelete && (
        <div className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center animate-fade-in backdrop-blur-md">
            <div className="bg-card p-12 rounded-lg max-w-md w-full space-y-10 border border-white/5 shadow-[0_0_100px_rgba(229,9,20,0.1)]">
               <h3 className="text-3xl font-black uppercase tracking-tighter italic text-white text-center">Révoquer la Muse ?</h3>
               <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] leading-relaxed text-center">Cette action est irréversible. Voulez-vous vraiment retirer {profileToDelete.name} des archives du Codex ?</p>
               <div className="flex gap-4">
                  <button className="flex-1 bg-white/10 hover:bg-white/20 text-white font-black uppercase tracking-widest py-4 text-[10px] transition-all" onClick={() => setProfileToDelete(null)}>ANNULER</button>
                  <button className="flex-1 bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest py-4 text-[10px] transition-all" onClick={handleDeleteProfile}>RÉVOQUER</button>
               </div>
            </div>
        </div>
      )}
    </div>
  );
}
