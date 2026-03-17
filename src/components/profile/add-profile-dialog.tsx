
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Camera, Loader2, Sparkles, Check, X, Layout, ArrowRight, Search, Globe, ChevronDown, Instagram, Link2, FileText, AlertTriangle, Layers, UserPlus } from "lucide-react";
import Image from "next/image";
import Cropper from "react-easy-crop";

import {
  Dialog,
  DialogContent,
  DialogDescription,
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
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from "@/hooks/use-toast";
import type { Attribute, Profile, ProfileFormValues } from "@/lib/types";
import {
  ALL_ATTRIBUTES,
  ATTRIBUTE_CATEGORIES,
  ProfileSchema,
  formatAttribute,
} from "@/lib/types";
import { suggestAttributes } from "@/ai/ai-attribute-suggestion";
import { Textarea } from "@/components/ui/textarea";
import { generateBio } from "@/ai/generate-bio-flow";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { COUNTRIES, getCountryByCode } from "@/lib/countries";
import { cn } from "@/lib/utils";
import MoodboardDisplay from "@/components/profile/moodboard-display";
import { detectDuplicate } from "@/ai/flows/duplicate-detection-flow";
import { useCollection, useMemoFirebase, useFirestore, useUser } from "@/firebase";
import { collection, query } from "firebase/firestore";

type ProfileFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddProfile: (profile: ProfileFormValues) => void;
  onUpdateProfile: (profile: Profile) => void;
  profileToEdit: Profile | null;
};

export default function ProfileFormDialog({
  open,
  onOpenChange,
  onAddProfile,
  onUpdateProfile,
  profileToEdit,
}: ProfileFormDialogProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const [pastedImage, setPastedImage] = React.useState<string | null>(null);
  const [pastedBannerImage, setPastedBannerImage] = React.useState<string | null>(null);
  const [isSuggesting, setIsSuggesting] = React.useState(false);
  const [isGeneratingBio, setIsGeneratingBio] = React.useState(false);
  const [isCheckingDuplicate, setIsCheckingDuplicate] = React.useState(false);
  const [duplicateAlert, setDuplicateAlert] = React.useState<string | null>(null);
  
  const [isCountryOpen, setIsCountryOpen] = React.useState(false);
  const [isSecondaryCountryOpen, setIsSecondaryCountryOpen] = React.useState(false);
  const [countrySearch, setCountrySearch] = React.useState("");
  const countryRef = React.useRef<HTMLDivElement>(null);
  const secondaryCountryRef = React.useRef<HTMLDivElement>(null);
  
  const [imageToCrop, setImageToCrop] = React.useState<string | null>(null);
  const [cropTarget, setCropTarget] = React.setCropTarget ? React.useState<'portrait' | 'banner'>('portrait') : React.useState<'portrait' | 'banner'>('portrait');
  const [crop, setCrop] = React.useState({ x: 0, y: 0 });
  const [zoom, setZoom] = React.useState(1);
  const [aspect, setAspect] = React.useState<number | undefined>(undefined);
  const [croppedAreaPixels, setCroppedAreaPixels] = React.useState<any>(null);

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

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (countryRef.current && !countryRef.current.contains(event.target as Node)) {
        setIsCountryOpen(false);
      }
      if (secondaryCountryRef.current && !secondaryCountryRef.current.contains(event.target as Node)) {
        setIsSecondaryCountryOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  React.useEffect(() => {
    if (open) {
      if (profileToEdit) {
        form.reset({
          name: profileToEdit.name,
          otherPseudos: profileToEdit.otherPseudos || "",
          imageUrl: profileToEdit.imageUrl,
          bannerImageUrl: profileToEdit.bannerImageUrl || "",
          attributes: profileToEdit.attributes,
          bio: profileToEdit.bio || "",
          countryCode: profileToEdit.countryCode || "",
          secondaryCountryCode: profileToEdit.secondaryCountryCode || "",
          instagram: profileToEdit.instagram || "",
          simpcity: profileToEdit.simpcity || "",
          privateNotes: profileToEdit.privateNotes || "",
        });
        setPastedImage(profileToEdit.imageUrl);
        setPastedBannerImage(profileToEdit.bannerImageUrl || null);
        setDuplicateAlert(null);
      } else {
        form.reset({ name: "", otherPseudos: "", imageUrl: "", bannerImageUrl: "", attributes: [], bio: "", countryCode: "", secondaryCountryCode: "", instagram: "", simpcity: "", privateNotes: "" });
        setPastedImage(null);
        setPastedBannerImage(null);
        setDuplicateAlert(null);
      }
    }
  }, [profileToEdit, form, open]);

  const handleImageSelect = async (files: FileList | null, target: 'portrait' | 'banner') => {
    if (!files || files.length === 0) return;

    if (target === 'portrait' && files.length > 1) {
      toast({
        title: "Importation par lot",
        description: `Importation de ${files.length} muses en cours...`,
      });

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64 = e.target?.result as string;
          onAddProfile({
            name: `Muse Importée ${new Date().getTime() + i}`,
            imageUrl: base64,
            attributes: [],
            bio: "Profil importé par lot.",
          });
        };
        reader.readAsDataURL(file);
      }
      return;
    }

    const file = files[0];
    if (!file.type.startsWith("image/")) {
      toast({ variant: "destructive", title: "Fichier invalide", description: "Veuillez sélectionner une image." });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setImageToCrop(e.target?.result as string);
      setCropTarget(target);
      setAspect(target === 'banner' ? 16 / 9 : undefined);
    };
    reader.readAsDataURL(file);
  };

  const onCropComplete = React.useCallback((_: any, pixels: any) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleApplyCrop = async () => {
    if (!imageToCrop || !croppedAreaPixels) return;

    try {
      const croppedImage = await getCroppedImg(imageToCrop, croppedAreaPixels);
      if (croppedImage) {
        if (cropTarget === 'portrait') {
          setPastedImage(croppedImage);
          form.setValue("imageUrl", croppedImage, { shouldValidate: true });
          triggerAiAnalysis(croppedImage);
        } else {
          setPastedBannerImage(croppedImage);
          form.setValue("bannerImageUrl", croppedImage, { shouldValidate: true });
        }
        setImageToCrop(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const triggerAiAnalysis = async (imageUrl: string) => {
    if (!imageUrl) return;
    setIsSuggesting(true);
    try {
      const result = await suggestAttributes({ photoDataUri: imageUrl });
      const suggested = result.suggestedAttributes;
      const validSuggested = suggested.filter((attr: string) =>
        (ALL_ATTRIBUTES as readonly string[]).includes(attr)
      ) as Attribute[];

      const currentAttributes = form.getValues("attributes") || [];
      const newAttributes = [...new Set([...currentAttributes, ...validSuggested])];
      form.setValue("attributes", newAttributes);
      toast({ title: "Analyse terminée", description: `${validSuggested.length} attributs détectés.` });
    } catch (err) {
      console.error("AI Error:", err);
      toast({ variant: "destructive", title: "Erreur IA", description: "Impossible d'analyser l'image." });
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
        const res = await detectDuplicate({
          newName: value,
          existingMuses: allMuses.map(p => ({ id: p.id, name: p.name }))
        });
        if (res.isPotentialDuplicate) {
          setDuplicateAlert(`Attention: une muse nommée "${res.matchingId}" ou similaire existe déjà.`);
        } else {
          setDuplicateAlert(null);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsCheckingDuplicate(false);
      }
    }

    const parts = value.split(/[,/]/).map(p => p.trim()).filter(p => p !== "");
    if (parts.length > 1) {
        form.setValue("name", parts[0]);
        const countryCandidate = parts[1];
        const foundCountry = COUNTRIES.find(c => 
            c.name.toLowerCase() === countryCandidate.toLowerCase() || 
            c.code.toLowerCase() === countryCandidate.toLowerCase()
        );
        if (foundCountry) {
            form.setValue("countryCode", foundCountry.code);
            toast({ title: "Magic Split", description: `Nation détectée: ${foundCountry.name}` });
        } else {
            const currentOthers = form.getValues("otherPseudos");
            if (!currentOthers) form.setValue("otherPseudos", countryCandidate);
        }
        handleGenerateBio(parts[0]);
    } else {
      handleGenerateBio(value);
    }
  };

  const handleGenerateBio = async (name: string) => {
    if (name && name.length > 1 && !form.getValues("bio")) {
      setIsGeneratingBio(true);
      try {
        const result = await generateBio({ name });
        if (result.bio) form.setValue("bio", result.bio);
      } catch (error: any) {
        console.error("IA Bio Error:", error);
      } finally {
        setIsGeneratingBio(false);
      }
    }
  };

  const onSubmit = (data: ProfileFormValues) => {
    if (isEditMode) {
      onUpdateProfile({ 
        ...profileToEdit!, 
        ...data, 
        potential: profileToEdit.potential, 
        position: profileToEdit.position, 
        userId: profileToEdit.userId 
      });
    } else {
      onAddProfile(data);
    }
    onOpenChange(false);
  };

  const filteredCountries = React.useMemo(() => {
    if (!countrySearch) return COUNTRIES.slice(0, 50);
    return COUNTRIES.filter((country) =>
      country.name.toLowerCase().includes(countrySearch.toLowerCase())
    );
  }, [countrySearch]);

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        onOpenChange(isOpen);
        if (!isOpen) {
          form.reset();
          setPastedImage(null);
          setPastedBannerImage(null);
          setImageToCrop(null);
          setDuplicateAlert(null);
        }
      }}
    >
      <DialogContent 
        className="w-screen h-screen max-w-none rounded-none flex flex-col p-0 z-[9999] top-0 left-0 translate-x-0 translate-y-0 border-none bg-background overflow-hidden"
      >
        <DialogHeader className="p-8 border-b flex-shrink-0 bg-background/95 backdrop-blur-xl z-20 sticky top-0">
          <div className="flex items-center justify-between max-w-7xl mx-auto w-full">
            <div className="space-y-1">
              <DialogTitle className="text-4xl font-black tracking-tighter uppercase italic">
                {isEditMode ? "Éditer la Muse" : "Nouvelle Muse"}
              </DialogTitle>
              <DialogDescription className="text-lg text-white/60 font-medium">
                Enregistrez l'élégance dans votre Codex.
              </DialogDescription>
            </div>
            <DialogClose className="p-3 hover:bg-white/10 rounded-full transition-colors">
              <X className="h-8 w-8" />
            </DialogClose>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto bg-[#0a0a0a]">
          {imageToCrop ? (
            <div className="h-full relative flex flex-col bg-black">
              <div className="flex-1 relative">
                <Cropper
                  image={imageToCrop}
                  crop={crop}
                  zoom={zoom}
                  aspect={aspect}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                />
              </div>
              <div className="p-8 bg-background/95 backdrop-blur-xl border-t z-[10000] flex flex-col gap-6">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-sm font-bold uppercase tracking-widest text-white/50">Format :</span>
                  <Button variant={aspect === undefined ? "default" : "outline"} size="sm" onClick={() => setAspect(undefined)}>Libre</Button>
                  <Button variant={aspect === 16/9 ? "default" : "outline"} size="sm" onClick={() => setAspect(16/9)}>Cinema (16:9)</Button>
                  <Button variant={aspect === 2/3 ? "default" : "outline"} size="sm" onClick={() => setAspect(2/3)}>Portrait (2:3)</Button>
                  <Button variant={aspect === 1 ? "default" : "outline"} size="sm" onClick={() => setAspect(1)}>Carré (1:1)</Button>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-6 flex-1 max-w-md">
                    <span className="text-sm font-bold uppercase text-white/50">Zoom</span>
                    <input
                      type="range"
                      value={zoom} min={1} max={3} step={0.1}
                      onChange={(e) => setZoom(Number(e.target.value))}
                      className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                  </div>
                  <div className="flex gap-4">
                    <Button variant="ghost" className="text-white hover:bg-white/10" onClick={() => setImageToCrop(null)}>Annuler</Button>
                    <Button className="bg-white text-black font-bold hover:bg-white/90 px-8" onClick={handleApplyCrop}>Appliquer</Button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <Form {...form}>
              <form id={formId} onSubmit={form.handleSubmit(onSubmit)} className="p-8 md:p-16 max-w-7xl mx-auto space-y-16 pb-40">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                  <div className="space-y-12">
                    {duplicateAlert && (
                      <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-center gap-4 animate-fade-in">
                        <AlertTriangle className="h-6 w-6 text-primary" />
                        <span className="text-sm font-bold text-primary">{duplicateAlert}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <div className="input-group">
                              <input {...field} onBlur={handleNameBlur} type="text" className="input-style" placeholder=" " required />
                              <label className="user-label font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                                Nom Principal
                                {isCheckingDuplicate && <Loader2 className="h-3 w-3 animate-spin text-primary" />}
                              </label>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="otherPseudos"
                        render={({ field }) => (
                          <FormItem>
                            <div className="input-group">
                              <input {...field} type="text" className="input-style" placeholder=" " />
                              <label className="user-label font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                                <UserPlus className="h-3 w-3" /> Pseudos
                              </label>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <FormField
                        control={form.control}
                        name="instagram"
                        render={({ field }) => (
                          <FormItem>
                            <div className="input-group">
                              <input {...field} type="text" className="input-style" placeholder=" " />
                              <label className="user-label font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                                <Instagram className="h-3 w-3" /> Instagram
                              </label>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="simpcity"
                        render={({ field }) => (
                          <FormItem>
                            <div className="input-group">
                              <input {...field} type="text" className="input-style" placeholder=" " />
                              <label className="user-label font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                                <Link2 className="h-3 w-3" /> Simpcity
                              </label>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <FormField
                        control={form.control}
                        name="countryCode"
                        render={({ field }) => {
                          const selectedCountry = getCountryByCode(field.value || "");
                          return (
                            <FormItem className="relative" ref={countryRef}>
                              <FormLabel className="font-bold uppercase text-[10px] tracking-widest text-white/50 mb-2 block">Nation Primaire</FormLabel>
                              <div onClick={() => setIsCountryOpen(!isCountryOpen)} className={cn("flex items-center gap-4 h-14 w-full bg-card border-[1.5px] border-border rounded-md px-4 cursor-pointer transition-all hover:border-primary", isCountryOpen && "border-primary ring-1 ring-primary/20", !field.value && "text-muted-foreground")}>
                                <Globe className="h-5 w-5 text-white/40" />
                                <span className="flex-1 text-sm font-semibold truncate">{selectedCountry ? `${selectedCountry.flag} ${selectedCountry.name}` : "Choisir..."}</span>
                                <ChevronDown className={cn("h-4 w-4 opacity-50 transition-transform", isCountryOpen && "rotate-180")} />
                              </div>
                              {isCountryOpen && (
                                <div className="absolute top-full left-0 w-full mt-2 bg-card border border-white/10 shadow-2xl rounded-xl overflow-hidden z-[10005] animate-fade-in">
                                  <div className="p-3 bg-white/5 border-b border-white/5 flex items-center gap-3">
                                    <Search className="h-4 w-4 text-white/40" />
                                    <input className="bg-transparent border-none focus:ring-0 text-sm text-white w-full placeholder:text-white/20 outline-none" placeholder="Chercher..." value={countrySearch} onChange={(e) => setCountrySearch(e.target.value)} onClick={(e) => e.stopPropagation()} autoFocus />
                                  </div>
                                  <ScrollArea className="h-[200px]">
                                    <div className="p-2">
                                      {filteredCountries.map((country) => (
                                        <div key={country.code} onClick={() => { field.onChange(country.code); setIsCountryOpen(false); setCountrySearch(""); }} className={cn("flex items-center justify-between p-3 rounded-md cursor-pointer transition-all hover:bg-white/10", field.value === country.code && "bg-primary/20")}>
                                          <div className="flex items-center gap-3"><span className="text-xl">{country.flag}</span><span className="text-sm font-medium">{country.name}</span></div>
                                          {field.value === country.code && <Check className="h-4 w-4 text-primary" />}
                                        </div>
                                      ))}
                                    </div>
                                  </ScrollArea>
                                </div>
                              )}
                              <FormMessage />
                            </FormItem>
                          );
                        }}
                      />

                      <FormField
                        control={form.control}
                        name="secondaryCountryCode"
                        render={({ field }) => {
                          const selectedCountry = getCountryByCode(field.value || "");
                          return (
                            <FormItem className="relative" ref={secondaryCountryRef}>
                              <FormLabel className="font-bold uppercase text-[10px] tracking-widest text-white/50 mb-2 block">Nation Secondaire</FormLabel>
                              <div onClick={() => setIsSecondaryCountryOpen(!isSecondaryCountryOpen)} className={cn("flex items-center gap-4 h-14 w-full bg-card border-[1.5px] border-border rounded-md px-4 cursor-pointer transition-all hover:border-primary", isSecondaryCountryOpen && "border-primary ring-1 ring-primary/20", !field.value && "text-muted-foreground")}>
                                <Globe className="h-5 w-5 text-white/40 opacity-50" />
                                <span className="flex-1 text-sm font-semibold truncate">{selectedCountry ? `${selectedCountry.flag} ${selectedCountry.name}` : "Optionnel..."}</span>
                                <ChevronDown className={cn("h-4 w-4 opacity-50 transition-transform", isSecondaryCountryOpen && "rotate-180")} />
                              </div>
                              {isSecondaryCountryOpen && (
                                <div className="absolute top-full left-0 w-full mt-2 bg-card border border-white/10 shadow-2xl rounded-xl overflow-hidden z-[10005] animate-fade-in">
                                  <div className="p-3 bg-white/5 border-b border-white/5 flex items-center gap-3">
                                    <Search className="h-4 w-4 text-white/40" />
                                    <input className="bg-transparent border-none focus:ring-0 text-sm text-white w-full placeholder:text-white/20 outline-none" placeholder="Chercher..." value={countrySearch} onChange={(e) => setCountrySearch(e.target.value)} onClick={(e) => e.stopPropagation()} autoFocus />
                                  </div>
                                  <ScrollArea className="h-[200px]">
                                    <div className="p-2">
                                      <div onClick={() => { field.onChange(""); setIsSecondaryCountryOpen(false); setCountrySearch(""); }} className="flex items-center p-3 rounded-md cursor-pointer transition-all hover:bg-white/10 italic text-white/30 text-sm">Aucune</div>
                                      {filteredCountries.map((country) => (
                                        <div key={country.code} onClick={() => { field.onChange(country.code); setIsSecondaryCountryOpen(false); setCountrySearch(""); }} className={cn("flex items-center justify-between p-3 rounded-md cursor-pointer transition-all hover:bg-white/10", field.value === country.code && "bg-primary/20")}>
                                          <div className="flex items-center gap-3"><span className="text-xl">{country.flag}</span><span className="text-sm font-medium">{country.name}</span></div>
                                          {field.value === country.code && <Check className="h-4 w-4 text-primary" />}
                                        </div>
                                      ))}
                                    </div>
                                  </ScrollArea>
                                </div>
                              )}
                              <FormMessage />
                            </FormItem>
                          );
                        }}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="bio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2 font-bold uppercase text-[10px] tracking-widest text-white/50 mb-2">Biographie {isGeneratingBio && <Sparkles className="h-3 w-3 animate-pulse text-primary" />}</FormLabel>
                          <FormControl><Textarea placeholder="L'essence d'une muse résumée..." className="min-h-[150px] text-lg leading-relaxed bg-white/5 border-white/5 focus:border-primary/50 transition-all" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="privateNotes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2 font-bold uppercase text-[10px] tracking-widest text-white/50 mb-2">
                            <FileText className="h-3 w-3" /> Notes Privées
                          </FormLabel>
                          <FormControl>
                            <Textarea placeholder="Observations CRM..." className="min-h-[100px] text-sm bg-primary/5 border-primary/10 focus:border-primary/50 transition-all italic text-primary/80" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    {isEditMode && profileToEdit && <MoodboardDisplay profile={profileToEdit} />}
                  </div>

                  <div className="space-y-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <FormItem>
                          <FormLabel className="font-bold uppercase text-[10px] tracking-widest text-white/50 mb-2 flex items-center justify-between">
                            Portrait
                          </FormLabel>
                          <FormControl>
                            <div className="relative aspect-[2/3] w-full max-w-[300px] mx-auto rounded-lg border-2 border-dashed border-white/10 flex items-center justify-center cursor-pointer hover:border-primary transition-all overflow-hidden group bg-white/5 shadow-2xl" onClick={() => portraitInputRef.current?.click()}>
                              {pastedImage ? (
                                <><Image src={pastedImage} alt="Portrait" fill className="object-cover" /><div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all backdrop-blur-[2px]"><Camera className="text-white h-10 w-10" /></div></>
                              ) : (
                                <div className="flex flex-col items-center gap-4 text-white/20 p-8 text-center"><Camera className="h-14 w-14" /><p className="text-xs font-bold uppercase tracking-tighter">Photo Obligatoire</p></div>
                              )}
                              <input ref={portraitInputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleImageSelect(e.target.files, 'portrait')} />
                            </div>
                          </FormControl>
                        </FormItem>

                        <FormItem>
                          <FormLabel className="font-bold uppercase text-[10px] tracking-widest text-white/50 mb-2">Bannière Hero</FormLabel>
                          <FormControl>
                            <div className="relative aspect-[16/9] w-full rounded-lg border-2 border-dashed border-white/10 flex items-center justify-center cursor-pointer hover:border-primary transition-all overflow-hidden group bg-white/5 shadow-2xl" onClick={() => bannerInputRef.current?.click()}>
                              {pastedBannerImage ? (
                                <><Image src={pastedBannerImage} alt="Banner" fill className="object-cover" /><div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all backdrop-blur-[2px]"><Layout className="text-white h-10 w-10" /></div></>
                              ) : (
                                <div className="flex flex-col items-center gap-4 text-white/20 p-8 text-center"><Layout className="h-14 w-14" /><p className="text-xs font-bold uppercase tracking-tighter">Paysage (16:9)</p></div>
                              )}
                              <input ref={bannerInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageSelect(e.target.files, 'banner')} />
                            </div>
                          </FormControl>
                        </FormItem>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-center justify-between mb-4">
                        <FormLabel className="text-3xl font-black uppercase tracking-tighter">Attributs</FormLabel>
                        {(pastedImage || isEditMode) && (
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm" 
                            disabled={isSuggesting}
                            onClick={() => triggerAiAnalysis(pastedImage || profileToEdit?.imageUrl || "")}
                            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"
                          >
                            {isSuggesting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3 text-primary" />}
                            IA
                          </Button>
                        )}
                      </div>
                      
                      <Accordion type="multiple" className="w-full space-y-4" defaultValue={Object.keys(ATTRIBUTE_CATEGORIES)}>
                        {Object.entries(ATTRIBUTE_CATEGORIES).map(([category, attributes]) => (
                          <AccordionItem value={category} key={category} className="border-none bg-white/5 rounded-lg px-8 py-2 overflow-hidden hover:bg-white/10 transition-colors">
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
          )}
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
  );
}

async function getCroppedImg(imageSrc: string, pixelCrop: any): Promise<string | null> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new (window as any).Image();
    img.src = imageSrc;
    img.onload = () => resolve(img);
    img.onerror = reject;
  });
  const canvas = document.createElement('canvas');
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, pixelCrop.width, pixelCrop.height);
  return canvas.toDataURL('image/jpeg', 0.9);
}
