
"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Profile, EditorialPost } from "@/lib/types";
import { addDocumentNonBlocking, updateDocumentNonBlocking, useFirestore } from "@/firebase";
import { collection, serverTimestamp, doc } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import Image from "next/image";
import { ImagePlus, Loader2, Film, Camera, Upload, Search, User, Edit2, Link2 } from "lucide-react";
import { cn } from "@/lib/utils";
import ImageEditorDialog from "@/components/profile/image-editor-dialog";

export default function AddEditorialPostDialog({ 
  open, 
  onOpenChange, 
  userId, 
  profiles,
  postToEdit
}: { 
  open: boolean, 
  onOpenChange: (o: boolean) => void, 
  userId: string, 
  profiles: Profile[],
  postToEdit?: EditorialPost | null
}) {
  const firestore = useFirestore();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  
  const [profileId, setProfileId] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [urlInput, setUrlInput] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [nameSearch, setNameSearch] = React.useState("");
  
  // Studio Editor state
  const [isEditorOpen, setIsEditorOpen] = React.useState(false);
  const [imageToEdit, setImageToEdit] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      if (postToEdit) {
        setProfileId(postToEdit.profileId || "");
        setImageUrl(postToEdit.imageUrl);
        setUrlInput(postToEdit.imageUrl.startsWith('http') ? postToEdit.imageUrl : "");
        const profile = profiles.find(p => p.id === postToEdit.profileId);
        setNameSearch(profile ? profile.name : (postToEdit.customName || ""));
      } else {
        reset();
      }
    }
  }, [open, postToEdit, profiles]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImageToEdit(event.target.result as string);
        setIsEditorOpen(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLoadUrl = () => {
    if (urlInput && urlInput.startsWith('http')) {
      setImageUrl(urlInput);
      toast({ title: "Média chargé via URL" });
    } else {
      toast({ variant: "destructive", title: "Lien invalide", description: "Veuillez entrer une URL valide commençant par http" });
    }
  };

  const onImageEdited = (editedImage: string) => {
    setImageUrl(editedImage);
    setIsEditorOpen(false);
  };

  const filteredSuggestions = React.useMemo(() => {
    if (!nameSearch || profiles.find(p => p.name.toLowerCase() === nameSearch.toLowerCase())) return [];
    return profiles.filter(p => p.name.toLowerCase().includes(nameSearch.toLowerCase())).slice(0, 5);
  }, [nameSearch, profiles]);

  const handleSubmit = async () => {
    if (!imageUrl) {
      toast({ variant: "destructive", title: "Visuel requis", description: "Veuillez sélectionner une image, un GIF ou une vidéo." });
      return;
    }
    setIsSubmitting(true);
    try {
      const postsCol = collection(firestore, "users", userId, "posts");
      
      const matchedProfile = profiles.find(p => p.name.toLowerCase() === nameSearch.toLowerCase());
      const finalProfileId = matchedProfile ? matchedProfile.id : "";
      const finalCustomName = matchedProfile ? "" : nameSearch;

      if (postToEdit) {
        const postRef = doc(firestore, "users", userId, "posts", postToEdit.id);
        updateDocumentNonBlocking(postRef, {
          profileId: finalProfileId,
          customName: finalCustomName,
          imageUrl,
        });
        toast({ title: "Chronique Mise à Jour" });
      } else {
        await addDocumentNonBlocking(postsCol, {
          profileId: finalProfileId,
          customName: finalCustomName,
          imageUrl,
          createdAt: serverTimestamp()
        });
        toast({ title: "Chronique Publiée" });
      }
      onOpenChange(false);
      reset();
    } catch (e) { 
      console.error(e); 
    } finally { 
      setIsSubmitting(false); 
    }
  };

  const reset = () => {
    setProfileId("");
    setImageUrl("");
    setUrlInput("");
    setNameSearch("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const isVideo = imageUrl.toLowerCase().endsWith('.mp4') || imageUrl.toLowerCase().endsWith('.webm');

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl bg-[#050505] border-white/5 p-0 overflow-hidden flex flex-col h-[85vh] z-[200]">
          <DialogHeader className="p-8 border-b border-white/5 bg-black">
            <div className="flex items-center justify-between w-full">
              <DialogTitle className="text-4xl font-black uppercase tracking-tighter italic text-primary flex items-center gap-4">
                <Film className="h-8 w-8" />
                {postToEdit ? "Éditer la Chronique" : "Capture Exclusive"}
              </DialogTitle>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-8 space-y-12 no-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
               <div className="space-y-8">
                  <div className="space-y-4">
                     <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 flex items-center gap-2">
                       <Link2 className="h-3 w-3" /> Importer via URL
                     </label>
                     <div className="flex gap-2">
                        <Input 
                          value={urlInput}
                          onChange={(e) => setUrlInput(e.target.value)}
                          placeholder="Lien Image, GIF ou Vidéo (MP4)..."
                          className="bg-white/5 border-white/10 text-xs h-11"
                        />
                        <Button 
                          type="button" 
                          variant="secondary" 
                          onClick={handleLoadUrl}
                          className="h-11 px-6 text-[10px] font-black uppercase tracking-widest"
                        >
                          Charger
                        </Button>
                     </div>
                  </div>

                  <div className="flex items-center gap-4">
                     <div className="h-px flex-1 bg-white/5"></div>
                     <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">OU</span>
                     <div className="h-px flex-1 bg-white/5"></div>
                  </div>

                  <div className="space-y-4">
                     <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 flex items-center gap-2">
                       <ImagePlus className="h-3 w-3" /> Fichier Local
                     </label>
                     
                     <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={cn(
                          "relative aspect-square w-full border-2 border-dashed rounded-none flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden group bg-white/5",
                          imageUrl ? "border-primary/50" : "border-white/10 hover:border-primary/50"
                        )}
                     >
                       {imageUrl ? (
                         <>
                           {isVideo ? (
                             <video src={imageUrl} className="object-cover w-full h-full" autoPlay loop muted playsInline />
                           ) : (
                             <Image 
                                src={imageUrl} 
                                alt="Preview" 
                                fill 
                                className="object-cover" 
                                unoptimized={imageUrl.startsWith('data:image/gif') || imageUrl.includes('.gif')} 
                             />
                           )}
                           <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all gap-4">
                              {!isVideo && (
                                <Button 
                                  type="button"
                                  variant="secondary"
                                  size="icon"
                                  className="h-10 w-10 rounded-full"
                                  onClick={(e) => { e.stopPropagation(); setImageToEdit(imageUrl); setIsEditorOpen(true); }}
                                >
                                  <Edit2 className="h-5 w-5" />
                                </Button>
                              )}
                              <Upload className="h-8 w-8 text-white" />
                           </div>
                         </>
                       ) : (
                         <div className="text-center space-y-4 p-8">
                            <Camera className="h-12 w-12 mx-auto text-white/20" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Parcourir vos fichiers</p>
                         </div>
                       )}
                       <input ref={fileInputRef} type="file" accept="image/*,video/mp4" className="hidden" onChange={handleFileSelect} />
                     </div>
                  </div>
               </div>
               
               <div className="space-y-8">
                  <div className="space-y-4 pt-4">
                     <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Attribuer une Muse</label>
                     <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20" />
                        <Input 
                          value={nameSearch}
                          onChange={(e) => setNameSearch(e.target.value)}
                          placeholder="Chercher ou entrer un nom..."
                          className="pl-12 h-14 bg-white/5 border-white/10 text-white font-bold uppercase tracking-widest"
                        />
                        
                        {filteredSuggestions.length > 0 && (
                          <div className="absolute top-full left-0 w-full mt-2 bg-[#111] border border-white/10 rounded-lg overflow-hidden z-[210] shadow-2xl">
                             {filteredSuggestions.map(p => (
                               <div 
                                 key={p.id}
                                 onClick={() => { setNameSearch(p.name); setProfileId(p.id); }}
                                 className="flex items-center gap-4 p-4 hover:bg-white/10 cursor-pointer transition-all"
                               >
                                  <div className="h-8 w-8 rounded-full overflow-hidden relative border border-white/10">
                                     <Image src={p.imageUrl} alt="" fill className="object-cover" />
                                  </div>
                                  <span className="text-xs font-black uppercase tracking-widest text-white">{p.name}</span>
                               </div>
                             ))}
                          </div>
                        )}
                     </div>
                  </div>

                  {nameSearch && (
                     <div className="p-6 bg-white/5 border border-white/5 rounded-xl animate-fade-in">
                        <div className="flex items-center gap-4">
                           <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                              <User className="h-6 w-6 text-primary" />
                           </div>
                           <div>
                              <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Identité assignée</p>
                              <p className="text-sm font-black uppercase tracking-widest text-white">{nameSearch}</p>
                           </div>
                        </div>
                     </div>
                  )}
               </div>
            </div>
          </div>

          <DialogFooter className="p-8 border-t border-white/5 bg-black">
             <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full h-16 bg-white text-black hover:bg-primary hover:text-white rounded-none font-black uppercase tracking-[0.4em] transition-all text-[11px] shadow-2xl">
               {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : (postToEdit ? "ENREGISTRER LES MODIFICATIONS" : "PUBLIER DANS LE CATALOGUE")}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ImageEditorDialog
        image={imageToEdit}
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        onApply={onImageEdited}
        aspectRatio={undefined} // Free crop for editorial
      />
    </>
  );
}
