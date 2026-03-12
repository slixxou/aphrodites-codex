
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Camera, Loader2, Sparkles, ChevronsUpDown, Check, X, Maximize2, Layout } from "lucide-react";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { COUNTRIES, getCountryByCode, type Country } from "@/lib/countries";
import { cn } from "@/lib/utils";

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
  const [pastedImage, setPastedImage] = React.useState<string | null>(null);
  const [pastedBannerImage, setPastedBannerImage] = React.useState<string | null>(null);
  const [isSuggesting, setIsSuggesting] = React.useState(false);
  const [isGeneratingBio, setIsGeneratingBio] = React.useState(false);
  const [countryPopoverOpen, setCountryPopoverOpen] = React.useState(false);
  const [countrySearch, setCountrySearch] = React.useState("");
  
  const [imageToCrop, setImageToCrop] = React.useState<string | null>(null);
  const [cropTarget, setCropTarget] = React.useState<'portrait' | 'banner'>('portrait');
  const [crop, setCrop] = React.useState({ x: 0, y: 0 });
  const [zoom, setZoom] = React.useState(1);
  const [aspect, setAspect] = React.useState<number | undefined>(undefined);
  const [croppedAreaPixels, setCroppedAreaPixels] = React.useState<any>(null);

  const portraitInputRef = React.useRef<HTMLInputElement>(null);
  const bannerInputRef = React.useRef<HTMLInputElement>(null);

  const isEditMode = !!profileToEdit;
  const formId = "profile-form";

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
    },
  });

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
        });
        setPastedImage(profileToEdit.imageUrl);
        setPastedBannerImage(profileToEdit.bannerImageUrl || null);
      } else {
        form.reset({ name: "", otherPseudos: "", imageUrl: "", bannerImageUrl: "", attributes: [], bio: "", countryCode: "" });
        setPastedImage(null);
        setPastedBannerImage(null);
      }
    }
  }, [profileToEdit, form, open]);

  const handleImageSelect = (file: File | null, target: 'portrait' | 'banner') => {
    if (!file || !file.type.startsWith("image/")) {
      toast({
        variant: "destructive",
        title: "Invalid file",
        description: "Please select an image.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setImageToCrop(e.target?.result as string);
      setCropTarget(target);
      // For banner, we force 16:9 for cinema effect, for portrait we keep it flexible or free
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
          
          setIsSuggesting(true);
          suggestAttributes({ photoDataUri: croppedImage })
            .then(result => {
              const suggested = result.suggestedAttributes;
              const validSuggested = suggested.filter((attr: string) =>
                (ALL_ATTRIBUTES as readonly string[]).includes(attr)
              ) as Attribute[];

              const currentAttributes = form.getValues("attributes") || [];
              const newAttributes = [
                ...new Set([...currentAttributes, ...validSuggested]),
              ];
              form.setValue("attributes", newAttributes);
            })
            .catch(err => {
              console.error("AI Error:", err);
            })
            .finally(() => setIsSuggesting(false));
        } else {
          setPastedBannerImage(croppedImage);
          form.setValue("bannerImageUrl", croppedImage, { shouldValidate: true });
        }
        setImageToCrop(null);
      }
    } catch (e) {
      console.error(e);
      toast({ variant: "destructive", title: "Crop error", description: "Failed to process image." });
    }
  };

  const handleNameBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const parts = value.split(/[,/]/).map(p => p.trim()).filter(p => p !== "");
    
    if (parts.length > 1) {
      form.setValue("name", parts[0]);
      const others = parts.slice(1).join(", ");
      const currentOthers = form.getValues("otherPseudos");
      if (!currentOthers) {
        form.setValue("otherPseudos", others);
      }
      handleGenerateBio(parts[0]);
    } else if (value) {
      handleGenerateBio(value);
    }
  };

  const handleGenerateBio = async (name: string) => {
    if (name && name.length > 1 && !form.getValues("bio")) {
      setIsGeneratingBio(true);
      try {
        const result = await generateBio({ name });
        if (result.bio) {
          form.setValue("bio", result.bio);
        }
      } catch (error: any) {
        console.error(error);
      } finally {
        setIsGeneratingBio(false);
      }
    }
  };

  const resetDialog = () => {
    form.reset();
    setPastedImage(null);
    setPastedBannerImage(null);
    setImageToCrop(null);
    setIsSuggesting(false);
    setIsGeneratingBio(false);
    setAspect(undefined);
  };

  const onSubmit = (data: ProfileFormValues) => {
    if (isEditMode) {
      onUpdateProfile({ ...profileToEdit!, ...data, potential: profileToEdit.potential, position: profileToEdit.position, userId: profileToEdit.userId });
    } else {
      onAddProfile(data);
    }
    onOpenChange(false);
  };

  const filteredCountries = React.useMemo(() => {
    if (!countrySearch || countrySearch.length === 0) return [];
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
          resetDialog();
        }
      }}
    >
      <DialogContent 
        className="w-screen h-screen max-w-none rounded-none flex flex-col p-0 z-[9999] top-0 left-0 translate-x-0 translate-y-0 border-none bg-background overflow-hidden"
      >
        <DialogHeader className="p-6 border-b flex-shrink-0 bg-background z-10">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="font-headline text-3xl">
                {isEditMode ? "Éditer la Muse" : "Ajouter au Codex"}
              </DialogTitle>
              <DialogDescription className="text-base mt-1 italic">
                L'essence de la beauté féminine immortalisée.
              </DialogDescription>
            </div>
            <DialogClose className="p-2 hover:bg-muted rounded-full transition-colors">
              <X className="h-8 w-8" />
            </DialogClose>
          </div>
        </DialogHeader>

        {imageToCrop ? (
          <div className="flex-1 relative bg-black flex flex-col">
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
            <div className="p-6 bg-background flex flex-col gap-4 border-t z-[10000]">
              {cropTarget === 'portrait' && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold mr-2 text-foreground font-headline">Ratio:</span>
                  <Button variant={aspect === undefined ? "default" : "outline"} size="sm" onClick={() => setAspect(undefined)}>Libre</Button>
                  <Button variant={aspect === 2/3 ? "default" : "outline"} size="sm" onClick={() => setAspect(2/3)}>Portrait (2:3)</Button>
                  <Button variant={aspect === 1 ? "default" : "outline"} size="sm" onClick={() => setAspect(1)}>Carré (1:1)</Button>
                </div>
              )}
              {cropTarget === 'banner' && (
                <p className="text-sm text-muted-foreground font-headline">Format Panoramique (16:9) requis pour l'affichage Hero.</p>
              )}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4 flex-1 max-w-xs">
                  <span className="text-sm font-medium text-foreground">Zoom</span>
                  <input
                    type="range"
                    value={zoom}
                    min={1}
                    max={3}
                    step={0.1}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setImageToCrop(null)}>Annuler</Button>
                  <Button onClick={handleApplyCrop}>Appliquer</Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-y-auto flex-1 p-6 scroll-smooth">
              <Form {...form}>
                <form id={formId} onSubmit={form.handleSubmit(onSubmit)} className="space-y-12 max-w-6xl mx-auto pb-32">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-10">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <div className="input-group">
                              <input
                                {...field}
                                onBlur={handleNameBlur}
                                type="text"
                                className="input-style"
                                required
                              />
                              <label className="user-label font-headline">Nom Principal</label>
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
                              <input
                                {...field}
                                type="text"
                                className="input-style"
                              />
                              <label className="user-label font-headline">Autres Pseudos (Facultatif)</label>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="countryCode"
                        render={({ field }) => {
                          const selectedCountry = getCountryByCode(field.value || "");
                          return (
                            <FormItem className="flex flex-col">
                              <FormLabel className="text-base font-medium font-headline">Pays d'Origine</FormLabel>
                              <Popover open={countryPopoverOpen} onOpenChange={setCountryPopoverOpen}>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant="outline"
                                      className={cn("w-full justify-between font-normal h-14 text-lg bg-card border-muted hover:border-primary transition-colors", !field.value && "text-muted-foreground")}
                                    >
                                      {selectedCountry ? (
                                        <span className="flex items-center gap-2">
                                          {selectedCountry.flag} {selectedCountry.name}
                                        </span>
                                      ) : (
                                        "Rechercher un pays..."
                                      )}
                                      <ChevronsUpDown className="ml-2 h-5 w-5 shrink-0 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent 
                                  className="w-[--radix-popover-trigger-width] p-0 z-[10001] bg-card border-border shadow-2xl" 
                                  align="start"
                                  onOpenAutoFocus={(e) => e.preventDefault()}
                                >
                                  <div className="p-3 border-b bg-background sticky top-0">
                                    <Input
                                      placeholder="Tapez une lettre..."
                                      autoFocus
                                      value={countrySearch}
                                      onChange={(e) => setCountrySearch(e.target.value)}
                                      className="text-lg h-12"
                                    />
                                  </div>
                                  <ScrollArea className="max-h-[300px]">
                                    {countrySearch.length === 0 ? (
                                      <div className="p-6 text-center text-base text-muted-foreground italic">
                                        Commencez à taper pour voir les pays...
                                      </div>
                                    ) : filteredCountries.length === 0 ? (
                                      <div className="p-6 text-center text-base text-muted-foreground italic">
                                        Aucun pays trouvé.
                                      </div>
                                    ) : (
                                      filteredCountries.map((country: Country) => (
                                        <div
                                          key={country.code}
                                          onClick={() => {
                                            form.setValue("countryCode", country.code);
                                            setCountrySearch("");
                                            setCountryPopoverOpen(false);
                                          }}
                                          className="p-4 text-base hover:bg-accent cursor-pointer flex items-center justify-between border-b last:border-none"
                                        >
                                          <span className="flex items-center gap-4">
                                            <span className="text-2xl">{country.flag}</span>
                                            {country.name}
                                          </span>
                                          {field.value === country.code && <Check className="h-5 w-5 text-primary" />}
                                        </div>
                                      ))
                                    )}
                                  </ScrollArea>
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          );
                        }}
                      />

                      <FormField
                        control={form.control}
                        name="bio"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center gap-2 text-base font-medium font-headline">
                              Biographie
                              {isGeneratingBio && <Sparkles className="h-4 w-4 animate-pulse text-primary" />}
                            </FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Décrivez son essence..." 
                                className="min-h-[250px] text-lg leading-relaxed bg-muted/20 border-muted focus:border-primary transition-colors" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-10">
                      <div className="grid grid-cols-1 gap-8">
                         <FormItem>
                            <FormLabel className="text-base font-medium font-headline">Portrait Classique (Codex)</FormLabel>
                            <FormControl>
                              <div
                                className="relative aspect-[2/3] w-full max-w-[280px] mx-auto rounded-xl border-2 border-dashed border-muted flex items-center justify-center cursor-pointer hover:border-primary transition-all overflow-hidden group bg-muted/5 shadow-inner"
                                onClick={() => portraitInputRef.current?.click()}
                              >
                                {pastedImage ? (
                                  <>
                                    <Image src={pastedImage} alt="Portrait" fill className="object-cover" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-[2px]">
                                      <Camera className="text-white h-10 w-10" />
                                    </div>
                                  </>
                                ) : (
                                  <div className="flex flex-col items-center gap-3 text-muted-foreground text-center p-6">
                                    <Camera className="h-12 w-12 opacity-30" />
                                    <p className="font-headline text-lg">Photo de Profil</p>
                                  </div>
                                )}
                                <input
                                  ref={portraitInputRef}
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => handleImageSelect(e.target.files?.[0] || null, 'portrait')}
                                />
                              </div>
                            </FormControl>
                          </FormItem>

                          <FormItem>
                            <FormLabel className="text-base font-medium font-headline flex items-center gap-2">
                              Image Panoramique (Hero)
                              <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded uppercase">Style Netflix</span>
                            </FormLabel>
                            <FormControl>
                              <div
                                className="relative aspect-[16/9] w-full rounded-xl border-2 border-dashed border-muted flex items-center justify-center cursor-pointer hover:border-primary transition-all overflow-hidden group bg-muted/5 shadow-inner"
                                onClick={() => bannerInputRef.current?.click()}
                              >
                                {pastedBannerImage ? (
                                  <>
                                    <Image src={pastedBannerImage} alt="Banner" fill className="object-cover" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-[2px]">
                                      <Layout className="text-white h-10 w-10" />
                                    </div>
                                  </>
                                ) : (
                                  <div className="flex flex-col items-center gap-3 text-muted-foreground text-center p-6">
                                    <Layout className="h-12 w-12 opacity-30" />
                                    <p className="font-headline text-lg">Paysage (16:9)</p>
                                    <p className="text-[10px] opacity-60">Utilisée pour la bannière principale</p>
                                  </div>
                                )}
                                <input
                                  ref={bannerInputRef}
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => handleImageSelect(e.target.files?.[0] || null, 'banner')}
                                />
                              </div>
                            </FormControl>
                          </FormItem>
                      </div>

                      <div className="space-y-6">
                        <FormLabel className="text-2xl font-headline">Attributs Divins</FormLabel>
                        {isSuggesting && (
                          <div className="text-base animate-pulse text-primary flex items-center gap-3 font-medium py-2">
                            <Loader2 className="h-5 w-5 animate-spin"/> 
                            Analyse de la Muse...
                          </div>
                        )}
                        <Accordion type="multiple" className="w-full space-y-4" defaultValue={Object.keys(ATTRIBUTE_CATEGORIES)}>
                          {Object.entries(ATTRIBUTE_CATEGORIES).map(([category, attributes]) => (
                            <AccordionItem value={category} key={category} className="border-none bg-card border-border rounded-xl px-6 overflow-hidden">
                              <AccordionTrigger className="hover:no-underline font-headline text-xl py-4">
                                {formatAttribute(category)}
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="grid grid-cols-2 gap-4 pt-2 pb-6">
                                  {(attributes as readonly Attribute[]).map((attribute) => (
                                    <FormField
                                      key={attribute}
                                      control={form.control}
                                      name="attributes"
                                      render={({ field }) => (
                                        <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-1">
                                          <FormControl>
                                            <Checkbox
                                              checked={field.value?.includes(attribute)}
                                              onCheckedChange={(checked) => {
                                                const current = field.value || [];
                                                return checked
                                                  ? field.onChange([...current, attribute])
                                                  : field.onChange(current.filter((v) => v !== attribute));
                                              }}
                                            />
                                          </FormControl>
                                          <FormLabel className="font-normal cursor-pointer text-base leading-none hover:text-primary transition-colors">
                                            {formatAttribute(attribute)}
                                          </FormLabel>
                                        </FormItem>
                                      )}
                                    />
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

            <DialogFooter className="p-8 border-t bg-background/95 backdrop-blur-xl flex-shrink-0 z-50">
              <div className="max-w-6xl mx-auto w-full flex justify-end">
                <button
                  type="submit"
                  form={formId}
                  disabled={form.formState.isSubmitting || isSuggesting || isGeneratingBio}
                  className="animated-button"
                >
                  {(form.formState.isSubmitting || isGeneratingBio) && (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  )}
                  <svg viewBox="0 0 24 24" className="arr-2" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
                  </svg>
                  <span className="text">Terminer le Codex</span>
                  <span className="circle"></span>
                  <svg viewBox="0 0 24 24" className="arr-1" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
                  </svg>
                </button>
              </div>
            </DialogFooter>
          </>
        )}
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

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return canvas.toDataURL('image/jpeg', 0.85);
}
