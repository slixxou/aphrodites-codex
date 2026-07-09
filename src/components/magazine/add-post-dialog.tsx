
"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Profile } from "@/lib/types";
import { addDocumentNonBlocking, useFirestore } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import Image from "next/image";
import { Check, ImagePlus, Loader2, Sparkles, Diamond, Film, Camera, Upload, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AddEditorialPostDialog({ 
  open, 
  onOpenChange, 
  userId, 
  profiles 
}: { 
  open: boolean, 
  onOpenChange: (o: boolean) => void, 
  userId: string, 
  profiles: Profile[] 
}) {
  const firestore = useFirestore();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  
  const [profileId, setProfileId] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [caption, setCaption] = React.useState("");
  const [tagsInput, setTagsInput] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImageUrl(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!imageUrl || !caption) {
      toast({ variant: "destructive", title: "Champs requis", description: "Visuel et récit obligatoires." });
      return;
    }
    setIsSubmitting(true);
    try {
      const postsCol = collection(firestore, "users", userId, "posts");
      const tags = tagsInput.split(',').map(t => t.trim().toLowerCase()).filter(t => t !== "");
      await addDocumentNonBlocking(postsCol, {
        profileId: profileId || "editorial",
        imageUrl,
        caption,
        tags,
        createdAt: serverTimestamp()
      });
      toast({ title: "Chronique Publiée", description: "Le nouveau visuel a été ajouté au catalogue." });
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
    setCaption("");
    setTagsInput("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl bg-[#050505] border-white/5 p-0 overflow-hidden flex flex-col h-[90vh] z-[200]">
        <DialogHeader className="p-8 border-b border-white/5 bg-black">
          <div className="flex items-center justify-between w-full">
            <DialogTitle className="text-4xl font-black uppercase tracking-tighter italic text-primary flex items-center gap-4">
              <Film className="h-8 w-8" />
              Capture Exclusive
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-8 space-y-12 no-scrollbar">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
             <div className="space-y-8">
                <div className="space-y-4">
                   <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 flex items-center gap-2">
                     <ImagePlus className="h-3 w-3" /> Média de la Chronique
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
                         <Image src={imageUrl} alt="Preview" fill className="object-cover" unoptimized={imageUrl.startsWith('data:image/gif')} />
                         <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all gap-4">
                            <div className="bg-white text-black p-3 rounded-full hover:bg-primary hover:text-white transition-all">
                               <Upload className="h-6 w-6" />
                            </div>
                            <div 
                              onClick={(e) => { e.stopPropagation(); setImageUrl(""); if(fileInputRef.current) fileInputRef.current.value=""; }}
                              className="bg-destructive text-white p-3 rounded-full hover:bg-destructive/80 transition-all"
                            >
                               <Trash2 className="h-6 w-6" />
                            </div>
                         </div>
                       </>
                     ) : (
                       <div className="text-center space-y-4 p-8">
                          <Camera className="h-12 w-12 mx-auto text-white/20" />
                          <div className="space-y-1">
                             <p className="text-xs font-black uppercase tracking-widest text-white/40">Importer Image/GIF</p>
                             <p className="text-[9px] text-white/20 uppercase tracking-widest italic">Formats acceptés : JPG, PNG, GIF</p>
                          </div>
                       </div>
                     )}
                     <input 
                        ref={fileInputRef} 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleFileSelect} 
                     />
                     
                     {/* Luxury Ribbon always present in corner of upload if image exists */}
                     {imageUrl && (
                        <div className="absolute top-4 left-[-35px] -rotate-45 z-20">
                          <div className="bg-primary text-white text-[8px] font-black uppercase tracking-widest px-10 py-1.5 shadow-xl border-y border-white/10">
                            EXCLUSIVE
                          </div>
                        </div>
                     )}
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 flex items-center gap-2">
                     <Sparkles className="h-3 w-3" /> Mots-clés (séparés par virgules)
                   </label>
                   <Input value={tagsInput} onChange={e => setTagsInput(e.target.value)} placeholder="chic, exclusive, style..." className="bg-white/5 border-white/10 rounded-none h-12 text-sm focus:border-primary" />
                </div>
             </div>
             
             <div className="flex flex-col space-y-8">
                <div className="space-y-2 flex-1 flex flex-col">
                   <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 flex items-center gap-2">
                     <Film className="h-3 w-3" /> Récit Editorial
                   </label>
                   <Textarea value={caption} onChange={e => setCaption(e.target.value)} placeholder="Décrivez l'exclusivité de ce visuel..." className="bg-white/5 border-white/10 rounded-none flex-1 min-h-[160px] text-lg italic focus:border-primary p-6" />
                </div>

                {/* Facultatif: Assigner une Muse */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                   <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Assigner à une Muse (Optionnel)</label>
                   <ScrollArea className="h-[150px] border border-white/5 bg-black">
                      <div className="flex flex-wrap gap-4 p-4">
                         {profiles.map(p => (
                           <div 
                             key={p.id} 
                             onClick={() => setProfileId(p.id)}
                             className={cn("flex items-center gap-4 p-2 border transition-all cursor-pointer min-w-[160px]", profileId === p.id ? "bg-primary/20 border-primary" : "bg-white/5 border-transparent hover:border-white/20")}
                           >
                             <div className="h-8 w-8 border border-white/10 relative overflow-hidden grayscale">
                                <Image src={p.imageUrl} alt="" fill className="object-cover" />
                             </div>
                             <span className="text-[9px] font-black uppercase tracking-widest truncate">{p.name}</span>
                             {profileId === p.id && <Check className="h-3 w-3 text-primary ml-auto" />}
                           </div>
                         ))}
                      </div>
                   </ScrollArea>
                </div>
             </div>
          </div>

          {imageUrl && (
            <div className="space-y-4 pt-8 border-t border-white/5">
               <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 flex items-center gap-2"><Diamond className="h-3 w-3" /> Aperçu Catalogue</label>
               <div className="relative aspect-video rounded-none overflow-hidden border border-white/10 group bg-[#111] shadow-2xl">
                  <Image src={imageUrl} alt="Preview" fill className="object-cover" unoptimized={imageUrl.startsWith('data:image/gif')} />
                  
                  {/* Exclusive Ribbon in Preview */}
                  <div className="absolute top-6 left-[-35px] -rotate-45 z-20">
                    <div className="bg-primary text-white text-[10px] font-black uppercase tracking-[0.4em] px-12 py-2 shadow-2xl border-y border-white/10">
                      EXCLUSIVE
                    </div>
                  </div>

                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                     <div className="bg-white text-black text-[10px] font-black uppercase tracking-widest px-8 py-3 flex items-center gap-3 shadow-2xl">
                       <Diamond className="h-4 w-4" /> Publication de Luxe
                     </div>
                  </div>
               </div>
            </div>
          )}
        </div>

        <DialogFooter className="p-8 border-t border-white/5 bg-black">
           <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full h-16 bg-white text-black hover:bg-primary hover:text-white rounded-none font-black uppercase tracking-[0.4em] transition-all text-[11px] shadow-2xl">
             {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "PUBLIER DANS LE CATALOGUE"}
           </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

