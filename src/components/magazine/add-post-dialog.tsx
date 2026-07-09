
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
import { Check, ImagePlus, Loader2, Sparkles, ShoppingCart, Film, Diamond } from "lucide-react";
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
  const [profileId, setProfileId] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [caption, setCaption] = React.useState("");
  const [tagsInput, setTagsInput] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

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
        profileId: profileId || "editorial", // Optionnel, peut être indépendant
        imageUrl,
        caption,
        tags,
        createdAt: serverTimestamp()
      });
      toast({ title: "Chronique Publiée", description: "Le nouveau visuel a été ajouté au catalogue." });
      onOpenChange(false);
      reset();
    } catch (e) { console.error(e); }
    finally { setIsSubmitting(false); }
  };

  const reset = () => {
    setProfileId("");
    setImageUrl("");
    setCaption("");
    setTagsInput("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl bg-[#050505] border-white/5 p-0 overflow-hidden flex flex-col h-[90vh] z-[200]">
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
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 flex items-center gap-2">
                     <ImagePlus className="h-3 w-3" /> Lien du Média (Image/GIF)
                   </label>
                   <Input value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="https://..." className="bg-white/5 border-white/10 rounded-none h-12 text-sm focus:border-primary" />
                   <p className="text-[9px] text-white/20 uppercase tracking-widest italic">Les GIFs animés sont supportés pour un effet dynamique.</p>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 flex items-center gap-2">
                     <Sparkles className="h-3 w-3" /> Mots-clés (séparés par virgules)
                   </label>
                   <Input value={tagsInput} onChange={e => setTagsInput(e.target.value)} placeholder="chic, exclusive, style..." className="bg-white/5 border-white/10 rounded-none h-12 text-sm focus:border-primary" />
                </div>
             </div>
             
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 flex items-center gap-2">
                  <Film className="h-3 w-3" /> Récit Editorial
                </label>
                <Textarea value={caption} onChange={e => setCaption(e.target.value)} placeholder="Décrivez l'exclusivité de ce visuel..." className="bg-white/5 border-white/10 rounded-none min-h-[160px] text-lg italic focus:border-primary" />
             </div>
          </div>

          {/* Facultatif: Assigner une Muse */}
          <div className="space-y-4 pt-4 border-t border-white/5">
             <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Assigner à une Muse (Optionnel)</label>
             <ScrollArea className="h-[120px] border border-white/5 bg-black">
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

          {imageUrl && (
            <div className="space-y-4">
               <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Aperçu Catalogue</label>
               <div className="relative aspect-video rounded-none overflow-hidden border border-white/10 group bg-[#111]">
                  <Image src={imageUrl} alt="Preview" fill className="object-cover" unoptimized={imageUrl.toLowerCase().endsWith('.gif')} />
                  
                  {/* Exclusive Ribbon in Preview */}
                  <div className="absolute top-4 left-[-35px] -rotate-45 z-20">
                    <div className="bg-primary text-white text-[8px] font-black uppercase tracking-widest px-10 py-1.5 shadow-xl">
                      EXCLUSIVE
                    </div>
                  </div>

                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                     <div className="bg-white text-black text-[10px] font-black uppercase tracking-widest px-6 py-2 flex items-center gap-3">
                       <Diamond className="h-3 w-3" /> Preview Exclusive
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
