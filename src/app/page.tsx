
"use client";

import * as React from "react";
import type { Profile, ProfileFormValues, Attribute, Album, EditorialPost } from "@/lib/types";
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
import { toast } from "@/hooks/use-toast";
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
import { collection, query, orderBy, doc, serverTimestamp } from "firebase/firestore";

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

  const { data: profiles, isLoading: isLoadingProfiles } = useCollection<Profile>(profilesQuery);

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [profileToEdit, setProfileToEdit] = React.useState<Profile | null>(null);
  const [importData, setImportData] = React.useState<Partial<ProfileFormValues> | null>(null);
  const [profileToDelete, setProfileToDelete] = React.useState<Profile | null>(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [viewMode, setViewMode] = React.useState<'netflix' | 'gallery' | 'table' | 'editorial'>('netflix');
  const [hoveredProfileId, setHoveredProfileId] = React.useState<string | null>(null);

  const [globalFilters, setGlobalFilters] = React.useState({
    attributes: new Set<Attribute>(),
    countries: new Set<string>(),
    onlyPotential: false,
  });

  const playClickSound = useSound();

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
    <div className="flex flex-col min-h-screen bg-background">
      <Header 
        searchValue={searchTerm} 
        onSearchChange={setSearchTerm} 
        onAddClick={() => { setProfileToEdit(null); setImportData(null); setIsDialogOpen(true); playClickSound(); }}
        profiles={profiles || []}
        onTogglePotential={handleTogglePotential}
        onEdit={(p) => { setProfileToEdit(p); setImportData(null); setIsDialogOpen(true); }}
        onDelete={setProfileToDelete}
        onImportScout={handleImportScout}
        viewMode={viewMode === 'table' ? 'netflix' : (viewMode === 'editorial' ? 'netflix' : viewMode)}
        onViewChange={(m) => setViewMode(m)}
        extraControls={
          <div className="flex items-center gap-3">
             <button 
                onClick={() => setViewMode('editorial')}
                className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all ${viewMode === 'editorial' ? 'bg-primary border-primary text-white' : 'bg-white/5 border-white/10 text-white/40 hover:text-white'}`}
             >
               Editorial
             </button>
             <button 
                onClick={() => setViewMode(prev => prev === 'table' ? 'netflix' : 'table')}
                className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all ${viewMode === 'table' ? 'bg-primary border-primary text-white' : 'bg-white/5 border-white/10 text-white/40 hover:text-white'}`}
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
          <ProfileHero 
            profiles={heroProfiles} 
            onTogglePotential={handleTogglePotential}
            onMoreInfo={(p) => { setProfileToEdit(p); setImportData(null); setIsDialogOpen(true); }}
          />

          <div className="relative z-20 mt-10 pb-32 space-y-16">
            <ProfileRow 
              title="Ma Liste de Muses" 
              profiles={allProfiles.filter(p => p.potential)} 
              onTogglePotential={handleTogglePotential}
              onEdit={(p) => { setProfileToEdit(p); setImportData(null); setIsDialogOpen(true); }}
              onDelete={setProfileToDelete}
              onHover={setHoveredProfileId}
            />
            
            <ProfileRow 
              title="Dernières Entrées" 
              profiles={allProfiles.slice(0, 12)} 
              onTogglePotential={handleTogglePotential}
              onEdit={(p) => { setProfileToEdit(p); setImportData(null); setIsDialogOpen(true); }}
              onDelete={setProfileToDelete}
              onHover={setHoveredProfileId}
            />

            <ProfileRow 
              title="Tout le Codex" 
              profiles={allProfiles} 
              onTogglePotential={handleTogglePotential}
              onEdit={(p) => { setProfileToEdit(p); setImportData(null); setIsDialogOpen(true); }}
              onDelete={setProfileToDelete}
              onHover={setHoveredProfileId}
            />
          </div>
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
        <div className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center animate-fade-in backdrop-blur-sm">
            <div className="bg-card p-10 rounded-lg max-w-md w-full space-y-8 border border-white/5 shadow-2xl">
               <h3 className="text-2xl font-bold tracking-tight text-white">Retirer du Codex ?</h3>
               <p className="text-sm text-muted-foreground leading-relaxed">Voulez-vous vraiment retirer {profileToDelete.name} ?</p>
               <div className="flex gap-4">
                  <button className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded transition-all" onClick={() => setProfileToDelete(null)}>Annuler</button>
                  <button className="flex-1 bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded transition-all" onClick={handleDeleteProfile}>Supprimer</button>
               </div>
            </div>
        </div>
      )}
    </div>
  );
}
