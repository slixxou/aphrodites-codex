
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Camera, Loader2, Sparkles, Check, X, Layout, ArrowRight, Search, Globe, ChevronDown, Instagram, Link2, FileText, AlertTriangle, UserPlus, Shield, Edit2, RotateCcw } from "lucide-react";
import Image from "next/image";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";
import type { Attribute, Profile, ProfileFormValues } from "@/lib/types";
import {
  ALL_ATTRIBUTES,
  ATTRIBUTE_CATEGORIES,
  ProfileSchema,
  formatAttribute,
} from "@/lib/types";
import { suggestAttributes } from "@/ai/ai-attribute-suggestion";
import { generateBio } from "@/ai/generate-bio-flow";
import { COUNTRIES, getCountryByCode } from "@/lib/countries";
import { cn } from "@/lib/utils";
import { detectDuplicate } from "@/ai/flows/duplicate-detection-flow";
import { useCollection, useMemoFirebase, useFirestore, useUser } from "@/firebase";
import { collection, query } from "firebase/firestore";
import ImageEditorDialog from "@/components/profile/image-editor-dialog";
import { encryptData, decryptData } from "@/lib/crypto-vault";

type ProfileFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddProfile: (profile: ProfileFormValues) => void;
  onUpdateProfile: (profile: Profile) => void;
  profileToEdit: Profile | null;
  importData?: Partial<ProfileFormValues> | null;
};

const DRAFT_KEY = "aphrodite_profile_draft";

export default function ProfileFormDialog({
  open,
  onOpenChange,
  onAddProfile,
  onUpdateProfile,
  profileToEdit,
  importData,
}: ProfileFormDialogProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const [pastedImage, setPastedImage] = React.useState<string | null>(null);
  const [pastedBannerImage, setPastedBannerImage] = React.useState<string | null>(null);
  const [isSuggesting, setIsSuggesting] = React.useState(false);
  const [isGeneratingBio, setIsGeneratingBio] = React.useState(false);
  const [isCheckingDuplicate, setIsCheckingDuplicate] = React.useState(false);
  const [duplicateAlert, setDuplicateAlert] = React.useState<string | null>(null);
  const [isShadowMode, setIsShadowMode] = React.useState(false);
  const [hasDraft, setHasDraft] = React.useState(false);
  
  const [isCountryOpen, setIsCountryOpen] = React.useState(false);
  const [isSecondaryCountryOpen, setIsSecondaryCountryOpen] = React.useState(false);
  const [countrySearch, setCountrySearch] = React.useState("");
  
  const [imageToEdit, setImageToEdit] = React.useState<string | null>(null);
  const [editTarget, setEditTarget] = React.useState<'portrait' | 'banner'>('portrait');
  const [isEditorOpen, setIsEditorOpen] = React.useState(false);

  const portraitInputRef = React.useRef<HTMLInputElement>(null);
  const bannerInputRef = React.useRef<HTMLInputElement>(null);

  const isEditMode = !!profileToEdit;
  const formId = "profile-form-full";

  const profilesCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, "users", user.uid, "profiles");
  }, [firestore, user]);

  const { data: allMuses } = useCollection<Profile>(profilesCollection ? query(profilesCollection) : null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      name: "",
      otherPseudos: "",
      imageUrl: "",
      bannerImageUrl: "",
      attributes: [],
      bio: "",
      countryCode: "",
      secondaryCountryCode: "",
      instagram: "",
      simpcity: "",
      privateNotes: "",
    },
  });

  // Load initial draft status only once on mount
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const draft = localStorage.getItem(DRAFT_KEY);
      setHasDraft(!!draft);
    }
  }, []);

  // Load draft or initial data
  React.useEffect(() => {
    const handleLoad = async () => {
      if (!open) return;

      if (profileToEdit) {
        const key = typeof window !== 'undefined' ? localStorage.getItem('shadow_vault_key') : null;
        const isEncrypted = profileToEdit.name.length > 20 && !profileToEdit.name.includes(" ");
        setIsShadowMode(isEncrypted);

        let name = profileToEdit.name;
        let pseudos = profileToEdit.otherPseudos || "";
        let notes = profileToEdit.privateNotes || "";

        if (isEncrypted && key) {
          name = await decryptData(name, key);
          pseudos = await decryptData(pseudos, key);
          notes = await decryptData(notes, key);
        }

        form.reset({
          name,
          otherPseudos: pseudos,
          imageUrl: profileToEdit.imageUrl,
          bannerImageUrl: profileToEdit.bannerImageUrl || "",
          attributes: profileToEdit.attributes || [],
          bio: profileToEdit.bio || "",
          countryCode: profileToEdit.countryCode || "",
          secondaryCountryCode: profileToEdit.secondaryCountryCode || "",
          instagram: profileToEdit.instagram || "",
          simpcity: profileToEdit.simpcity || "",
          privateNotes: notes,
        });
        setPastedImage(profileToEdit.imageUrl);
        setPastedBannerImage(profileToEdit.bannerImageUrl || null);
      } else if (importData) {
        form.reset({
          name: importData.name || "",
          otherPseudos: importData.otherPseudos || "",
          imageUrl: importData.imageUrl || "",
          bannerImageUrl: importData.bannerImageUrl || "",
          attributes: importData.attributes || [],
          bio: importData.bio || "",
          countryCode: importData.countryCode || "",
          secondaryCountryCode: importData.secondaryCountryCode || "",
          instagram: importData.instagram || "",
          simpcity: importData.simpcity || "",
          privateNotes: importData.privateNotes || "",
        });
        setPastedImage(importData.imageUrl || null);
        setPastedBannerImage(importData.bannerImageUrl || null);
      } else {
        const draft = typeof window !== 'undefined' ? localStorage.getItem(DRAFT_KEY) : null;
        if (draft) {
          try {
            const parsed = JSON.parse(draft);
            form.reset(parsed);
            setPastedImage(parsed.imageUrl || null);
            setPastedBannerImage(parsed.bannerImageUrl || null);
            toast({ title: "Brouillon Restauré", description: "Vous avez repris votre saisie précédente." });
          } catch (e) {
            console.error("Failed to parse draft", e);
          }
        } else {
          form.reset({ 
            name: "", 
            otherPseudos: "", 
            imageUrl: "", 
            bannerImageUrl: "", 
            attributes: [], 
            bio: "", 
            countryCode: "", 
            secondaryCountryCode: "", 
            instagram: "", 
            simpcity: "", 
            privateNotes: "" 
          });
          setPastedImage(null);
          setPastedBannerImage(null);
        }
        setIsShadowMode(false);
        setCountrySearch("");
      }
    };
    handleLoad();
  }, [profileToEdit, importData, open, form]);

  // Auto-save draft
  React.useEffect(() => {
    if (open && !isEditMode && !importData) {
      const subscription = form.watch((value) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem(DRAFT_KEY, JSON.stringify(value));
          setHasDraft(true);
        }
      });
      return () => subscription.unsubscribe();
    }
  }, [open, isEditMode, importData, form]);

  const clearDraft = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(DRAFT_KEY);
      setHasDraft(false);
    }
  };

  const handleImageSelect = async (files: FileList | null, target: 'portrait' | 'banner') => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageToEdit(e.target?.result as string);
      setEditTarget(target);
      setIsEditorOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const onImageEdited = (editedImage: string) => {
    if (editTarget === 'portrait') {
      setPastedImage(editedImage);
      form.setValue("imageUrl", editedImage, { shouldValidate: true });
      triggerAiAnalysis(editedImage);
    } else {
      setPastedBannerImage(editedImage);
      form.setValue("bannerImageUrl", editedImage, { shouldValidate: true });
    }
    setImageToEdit(null);
  };

  const triggerAiAnalysis = async (imageUrl: string) => {
    if (!imageUrl) return;
    setIsSuggesting(true);
    try {
      const result = await suggestAttributes({ photoDataUri: imageUrl });
      const currentAttributes = form.getValues("attributes") || [];
      const newAttributes = [...new Set([...currentAttributes, ...result.suggestedAttributes.filter(a => (ALL_ATTRIBUTES as readonly string[]).includes(a)) as Attribute[]])];
      form.setValue("attributes", newAttributes);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleNameBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (!value) return;

    if (allMuses && allMuses.length > 0 && !isEditMode) {
      setIsCheckingDuplicate(true);
      try {
        const res = await detectDuplicate({ newName: value, existingMuses: allMuses.map(p => ({ id: p.id, name: p.name })) });
        if (res.isPotentialDuplicate) setDuplicateAlert(`Doublon possible : "${res.matchingId}" existe déjà.`);
        else setDuplicateAlert(null);
      } catch (err) { console.error(err); }
      finally { setIsCheckingDuplicate(false); }
    }

    const parts = value.split(/[,/]/).map(p => p.trim());
    if (parts.length > 1) {
        form.setValue("name", parts[0]);
        const found = COUNTRIES.find(c => c.name.toLowerCase() === parts[1].toLowerCase() || c.code.toLowerCase() === parts[1].toLowerCase());
        if (found) form.setValue("countryCode", found.code);
        handleGenerateBio(parts[0]);
    } else {
      if (!form.getValues("bio")) handleGenerateBio(value);
    }
  };

  const handleGenerateBio = async (name: string) => {
    if (name && name.length > 1) {
      setIsGeneratingBio(true);
      try {
        const result = await generateBio({ name });
        if (result.bio) form.setValue("bio", result.bio);
      } catch (error) { console.error(error); }
      finally { setIsGeneratingBio(false); }
    }
  };

  const handleSubmitInternal = async (values: ProfileFormValues) => {
    const key = typeof window !== 'undefined' ? localStorage.getItem('shadow_vault_key') : null;
    let finalValues = { ...values };

    if (isShadowMode && key) {
      finalValues.name = await encryptData(values.name, key);
      if (values.otherPseudos) finalValues.otherPseudos = await encryptData(values.otherPseudos, key);
      if (values.privateNotes) finalValues.privateNotes = await encryptData(values.privateNotes, key);
    }

    if (isEditMode) {
      onUpdateProfile({ ...profileToEdit!, ...finalValues });
    } else {
      onAddProfile(finalValues);
      clearDraft(); 
    }
    onOpenChange(false);
  };

  const filteredCountries = React.useMemo(() => {
    if (!countrySearch) return COUNTRIES;
    return COUNTRIES.filter(c => c.name.toLowerCase().includes(countrySearch.toLowerCase()));
  }, [countrySearch]);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent 
          className="w-screen h-screen max-w-none rounded-none flex flex-col p-0 z-[9999] top-0 left-0 translate-x-0 translate-y-0 border-none bg-background overflow-hidden"
          onInteractOutside={(e) => e.preventDefault()} 
        >
          <DialogHeader className="p-8 border-b flex-shrink-0 bg-background/95 backdrop-blur-xl z-20 sticky top-0">
            <div className="flex items-center justify-between max-w-7xl mx-auto w-full">
              <div className="space-y-1">
                <DialogTitle className="text-4xl font-black tracking-tighter uppercase italic">
                  {isEditMode ? "Éditer la Muse" : "Nouvelle Muse"}
                </DialogTitle>
                <div className="flex items-center gap-4 mt-2">
                   <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                      <Shield className={cn("h-4 w-4", isShadowMode ? "text-emerald-500" : "text-white/20")} />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500/80">Shadow Codex</span>
                      <Switch checked={isShadowMode} onCheckedChange={setIsShadowMode} className="scale-75 data-[state=checked]:bg-emerald-500" />
                   </div>
                   {!isEditMode && hasDraft && (
                     <Button 
                       variant="ghost" 
                       size="sm" 
                       onClick={() => { clearDraft(); form.reset(); setPastedImage(null); setPastedBannerImage(null); }}
                       className="text-[9px] font-bold uppercase tracking-widest text-white/40 hover:text-primary"
                     >
                       <RotateCcw className="h-3 w-3 mr-2" /> Effacer le brouillon
                     </Button>
                   )}
                </div>
              </div>
              <DialogClose className="p-3 hover:bg-white/10 rounded-full transition-colors"><X className="h-8 w-8" /></DialogClose>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto bg-[#0a0a0a]">
            <Form {...form}>
              <form id={formId} onSubmit={form.handleSubmit(handleSubmitInternal)} className="p-8 md:p-16 max-w-7xl mx-auto space-y-16 pb-40">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                  <div className="space-y-12">
                    {duplicateAlert && (
                      <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-center gap-4">
                        <AlertTriangle className="h-6 w-6 text-primary" />
                        <span className="text-sm font-bold text-primary">{duplicateAlert}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <FormField control={form.control} name="name" render={({ field }) => (
                        <FormItem>
                          <div className="input-group">
                            <input {...field} onBlur={handleNameBlur} type="text" className="input-style" placeholder=" " required />
                            <label className="user-label font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                              Nom Principal {isCheckingDuplicate && <Loader2 className="h-3 w-3 animate-spin text-primary" />}
                            </label>
                          </div>
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="otherPseudos" render={({ field }) => (
                        <FormItem>
                          <div className="input-group">
                            <input {...field} type="text" className="input-style" placeholder=" " />
                            <label className="user-label font-bold uppercase text-[10px] tracking-widest flex items-center gap-2"><UserPlus className="h-3 w-3" /> Pseudos</label>
                          </div>
                        </FormItem>
                      )} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <FormField control={form.control} name="instagram" render={({ field }) => (
                        <FormItem>
                          <div className="input-group">
                            <input {...field} type="text" className="input-style" placeholder=" " />
                            <label className="user-label font-bold uppercase text-[10px] tracking-widest flex items-center gap-2"><Instagram className="h-3 w-3" /> Instagram</label>
                          </div>
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="simpcity" render={({ field }) => (
                        <FormItem>
                          <div className="input-group">
                            <input {...field} type="text" className="input-style" placeholder=" " />
                            <label className="user-label font-bold uppercase text-[10px] tracking-widest flex items-center gap-2"><Link2 className="h-3 w-3" /> Simpcity</label>
                          </div>
                        </FormItem>
                      )} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <FormField control={form.control} name="countryCode" render={({ field }) => {
                        const selected = getCountryByCode(field.value || "");
                        return (
                          <FormItem className="relative">
                            <FormLabel className="font-bold uppercase text-[10px] tracking-widest text-white/50 mb-2 block">Nation Primaire</FormLabel>
                            <div onClick={() => setIsCountryOpen(!isCountryOpen)} className={cn("flex items-center gap-4 h-14 w-full bg-card border-[1.5px] border-border rounded-md px-4 cursor-pointer hover:border-primary transition-all", isCountryOpen && "border-primary")}>
                              <div className="w-8 flex justify-center">
                                {selected ? <img src={`https://flagcdn.com/w40/${selected.code.toLowerCase()}.png`} alt="" className="h-5 w-auto rounded-sm" /> : <Globe className="h-5 w-5 opacity-40" />}
                              </div>
                              <span className="flex-1 text-sm font-semibold truncate">{selected ? selected.name : "Choisir..."}</span>
                              <ChevronDown className={cn("h-4 w-4 transition-transform", isCountryOpen && "rotate-180")} />
                            </div>
                            {isCountryOpen && (
                              <div className="absolute top-full left-0 w-full mt-2 bg-card border border-white/10 shadow-2xl rounded-xl z-[10005] overflow-hidden">
                                <div className="p-3 border-b border-white/5 bg-white/5">
                                  <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-white/40" />
                                    <Input 
                                      placeholder="Chercher un pays..." 
                                      className="h-9 pl-9 text-xs bg-black/40 border-white/10 focus:ring-1 focus:ring-primary/50"
                                      value={countrySearch}
                                      onChange={(e) => setCountrySearch(e.target.value)}
                                      onClick={(e) => e.stopPropagation()}
                                      autoFocus
                                    />
                                  </div>
                                </div>
                                <ScrollArea className="h-[300px]">
                                  <div className="p-2">
                                    {filteredCountries.map(c => (
                                      <div key={c.code} onClick={() => { field.onChange(c.code); setIsCountryOpen(false); setCountrySearch(""); }} className={cn("flex items-center justify-between p-3 rounded-md cursor-pointer hover:bg-white/10", field.value === c.code && "bg-primary/20")}>
                                        <div className="flex items-center gap-3">
                                          <img src={`https://flagcdn.com/w20/${c.code.toLowerCase()}.png`} alt="" className="h-3 w-auto" />
                                          <span className="text-sm">{c.name}</span>
                                        </div>
                                        {field.value === c.code && <Check className="h-4 w-4 text-primary" />}
                                      </div>
                                    ))}
                                    {filteredCountries.length === 0 && (
                                      <div className="p-8 text-center text-xs text-white/20 uppercase font-bold">Aucun pays trouvé</div>
                                    )}
                                  </div>
                                </ScrollArea>
                              </div>
                            )}
                          </FormItem>
                        );
                      }} />
                      <FormField control={form.control} name="secondaryCountryCode" render={({ field }) => {
                        const selected = getCountryByCode(field.value || "");
                        return (
                          <FormItem className="relative">
                            <FormLabel className="font-bold uppercase text-[10px] tracking-widest text-white/50 mb-2 block">Nation Secondaire</FormLabel>
                            <div onClick={() => setIsSecondaryCountryOpen(!isSecondaryCountryOpen)} className={cn("flex items-center gap-4 h-14 w-full bg-card border-[1.5px] border-border rounded-md px-4 cursor-pointer hover:border-primary transition-all", isSecondaryCountryOpen && "border-primary")}>
                              <div className="w-8 flex justify-center">
                                {selected ? <img src={`https://flagcdn.com/w40/${selected.code.toLowerCase()}.png`} alt="" className="h-5 w-auto rounded-sm" /> : <Globe className="h-5 w-5 opacity-40" />}
                              </div>
                              <span className="flex-1 text-sm font-semibold truncate">{selected ? selected.name : "Optionnel..."}</span>
                              <ChevronDown className={cn("h-4 w-4 transition-transform", isSecondaryCountryOpen && "rotate-180")} />
                            </div>
                            {isSecondaryCountryOpen && (
                              <div className="absolute top-full left-0 w-full mt-2 bg-card border border-white/10 shadow-2xl rounded-xl z-[10005] overflow-hidden">
                                <div className="p-3 border-b border-white/5 bg-white/5">
                                  <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-white/40" />
                                    <Input 
                                      placeholder="Chercher un pays..." 
                                      className="h-9 pl-9 text-xs bg-black/40 border-white/10 focus:ring-1 focus:ring-primary/50"
                                      value={countrySearch}
                                      onChange={(e) => setCountrySearch(e.target.value)}
                                      onClick={(e) => e.stopPropagation()}
                                      autoFocus
                                    />
                                  </div>
                                </div>
                                <ScrollArea className="h-[300px]">
                                  <div className="p-2">
                                    {filteredCountries.map(c => (
                                      <div key={c.code} onClick={() => { field.onChange(c.code); setIsSecondaryCountryOpen(false); setCountrySearch(""); }} className={cn("flex items-center justify-between p-3 rounded-md cursor-pointer hover:bg-white/10", field.value === c.code && "bg-primary/20")}>
                                        <div className="flex items-center gap-3">
                                          <img src={`https://flagcdn.com/w20/${c.code.toLowerCase()}.png`} alt="" className="h-3 w-auto" />
                                          <span className="text-sm">{c.name}</span>
                                        </div>
                                        {field.value === c.code && <Check className="h-4 w-4 text-primary" />}
                                      </div>
                                    ))}
                                    {filteredCountries.length === 0 && (
                                      <div className="p-8 text-center text-xs text-white/20 uppercase font-bold">Aucun pays trouvé</div>
                                    )}
                                  </div>
                                </ScrollArea>
                              </div>
                            )}
                          </FormItem>
                        );
                      }} />
                    </div>

                    <FormField control={form.control} name="bio" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2 font-bold uppercase text-[10px] tracking-widest text-white/50 mb-2">Biographie {isGeneratingBio && <Sparkles className="h-3 w-3 animate-pulse text-primary" />}</FormLabel>
                        <FormControl><Textarea placeholder="L'essence d'une muse..." className="min-h-[150px] text-lg bg-white/5 border-white/5 focus:border-primary/50 transition-all" {...field} /></FormControl>
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="privateNotes" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2 font-bold uppercase text-[10px] tracking-widest text-white/50 mb-2"><FileText className="h-3 w-3" /> Notes Privées</FormLabel>
                        <FormControl><Textarea placeholder="..." className="min-h-[100px] text-sm bg-primary/5 border-primary/10 italic" {...field} /></FormControl>
                      </FormItem>
                    )} />
                  </div>

                  <div className="space-y-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <FormItem>
                          <FormLabel className="font-bold uppercase text-[10px] tracking-widest text-white/50 mb-2">Portrait</FormLabel>
                          <div className="relative aspect-[2/3] w-full max-w-[300px] mx-auto rounded-lg border-2 border-dashed border-white/10 flex items-center justify-center cursor-pointer hover:border-primary transition-all overflow-hidden group bg-white/5">
                            {pastedImage ? (
                              <>
                                <Image src={pastedImage} alt="Portrait" fill className="object-cover" />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all gap-4">
                                  <Button 
                                    type="button" 
                                    variant="secondary" 
                                    size="icon" 
                                    className="h-10 w-10 rounded-full" 
                                    onClick={(e) => { e.stopPropagation(); setImageToEdit(pastedImage); setEditTarget('portrait'); setIsEditorOpen(true); }}
                                  >
                                    <Edit2 className="h-5 w-5" />
                                  </Button>
                                  <Button 
                                    type="button" 
                                    variant="secondary" 
                                    size="icon" 
                                    className="h-10 w-10 rounded-full" 
                                    onClick={(e) => { e.stopPropagation(); portraitInputRef.current?.click(); }}
                                  >
                                    <Camera className="h-5 w-5" />
                                  </Button>
                                </div>
                              </>
                            ) : (
                              <div className="flex flex-col items-center gap-4 text-white/20 p-8 text-center" onClick={() => portraitInputRef.current?.click()}>
                                <Camera className="h-14 w-14" />
                                <p className="text-xs font-bold uppercase tracking-tighter">Photo Obligatoire</p>
                              </div>
                            )}
                            <input ref={portraitInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageSelect(e.target.files, 'portrait')} />
                          </div>
                        </FormItem>

                        <FormItem>
                          <FormLabel className="font-bold uppercase text-[10px] tracking-widest text-white/50 mb-2">Bannière Hero</FormLabel>
                          <div className="relative aspect-[16/9] w-full rounded-lg border-2 border-dashed border-white/10 flex items-center justify-center cursor-pointer hover:border-primary transition-all overflow-hidden group bg-white/5">
                            {pastedBannerImage ? (
                              <>
                                <Image src={pastedBannerImage} alt="Banner" fill className="object-cover" />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all gap-4">
                                  <Button 
                                    type="button" 
                                    variant="secondary" 
                                    size="icon" 
                                    className="h-10 w-10 rounded-full" 
                                    onClick={(e) => { e.stopPropagation(); setImageToEdit(pastedBannerImage); setEditTarget('banner'); setIsEditorOpen(true); }}
                                  >
                                    <Edit2 className="h-5 w-5" />
                                  </Button>
                                  <Button 
                                    type="button" 
                                    variant="secondary" 
                                    size="icon" 
                                    className="h-10 w-10 rounded-full" 
                                    onClick={(e) => { e.stopPropagation(); bannerInputRef.current?.click(); }}
                                  >
                                    <Layout className="h-5 w-5" />
                                  </Button>
                                </div>
                              </>
                            ) : (
                              <div className="flex flex-col items-center gap-4 text-white/20 p-8 text-center" onClick={() => bannerInputRef.current?.click()}>
                                <Layout className="h-14 w-14" />
                                <p className="text-xs font-bold uppercase tracking-tighter">Paysage (16:9)</p>
                              </div>
                            )}
                            <input ref={bannerInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageSelect(e.target.files, 'banner')} />
                          </div>
                        </FormItem>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-center justify-between mb-4">
                        <FormLabel className="text-3xl font-black uppercase tracking-tighter">Attributs</FormLabel>
                        {(pastedImage || isEditMode) && (
                          <Button type="button" variant="outline" size="sm" disabled={isSuggesting} onClick={() => triggerAiAnalysis(pastedImage || profileToEdit?.imageUrl || "")} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                            {isSuggesting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3 text-primary" />} IA
                          </Button>
                        )}
                      </div>
                      
                      <Accordion type="multiple" className="w-full space-y-4" defaultValue={Object.keys(ATTRIBUTE_CATEGORIES)}>
                        {Object.entries(ATTRIBUTE_CATEGORIES).map(([category, attributes]) => (
                          <AccordionItem value={category} key={category} className="border-none bg-white/5 rounded-lg px-8 py-2 hover:bg-white/10 transition-colors">
                            <AccordionTrigger className="hover:no-underline font-bold uppercase text-[12px] tracking-widest py-4">{formatAttribute(category)}</AccordionTrigger>
                            <AccordionContent>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-4 pb-8">
                                {(attributes as readonly Attribute[]).map((attribute) => (
                                  <FormField key={attribute} control={form.control} name="attributes" render={({ field }) => (
                                    <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                                      <FormControl><Checkbox checked={field.value?.includes(attribute)} onCheckedChange={(checked) => { const current = field.value || []; return checked ? field.onChange([...current, attribute]) : field.onChange(current.filter((v) => v !== attribute)); }} className="h-5 w-5 border-white/20" /></FormControl>
                                      <FormLabel className="font-semibold text-sm cursor-pointer hover:text-primary transition-colors">{formatAttribute(attribute)}</FormLabel>
                                    </FormItem>
                                  )} />
                                ))}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                  </div>
                </div>
              </form>
            </Form>
          </div>

          <DialogFooter className="p-8 border-t bg-background/95 backdrop-blur-xl flex-shrink-0 z-50 sticky bottom-0">
            <div className="max-w-7xl mx-auto w-full flex justify-end">
              <button type="submit" form={formId} disabled={form.formState.isSubmitting || isSuggesting || isGeneratingBio} className="animated-button shadow-2xl">
                {(form.formState.isSubmitting || isGeneratingBio) && <Loader2 className="h-5 w-5 animate-spin" />}
                <span className="uppercase tracking-widest text-sm flex items-center gap-4">{isEditMode ? "Mettre à jour" : "Enregistrer"}<ArrowRight className="h-5 w-5" /></span>
              </button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ImageEditorDialog
        image={imageToEdit}
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        onApply={onImageEdited}
        aspectRatio={editTarget === 'banner' ? 16 / 9 : undefined}
      />
    </>
  );
}
