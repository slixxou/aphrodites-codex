
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Camera, Loader2, Sparkles, ChevronsUpDown, Check, X, Maximize2 } from "lucide-react";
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
  const [isSuggesting, setIsSuggesting] = React.useState(false);
  const [isGeneratingBio, setIsGeneratingBio] = React.useState(false);
  const [countryPopoverOpen, setCountryPopoverOpen] = React.useState(false);
  const [countrySearch, setCountrySearch] = React.useState("");
  
  // Crop state
  const [imageToCrop, setImageToCrop] = React.useState<string | null>(null);
  const [crop, setCrop] = React.useState({ x: 0, y: 0 });
  const [zoom, setZoom] = React.useState(1);
  const [aspect, setAspect] = React.useState<number | undefined>(undefined);
  const [croppedAreaPixels, setCroppedAreaPixels] = React.useState<any>(null);

  const imageInputRef = React.useRef<HTMLInputElement>(null);

  const isEditMode = !!profileToEdit;
  const formId = "profile-form";

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: isEditMode
      ? {
          name: profileToEdit.name,
          otherPseudos: profileToEdit.otherPseudos || "",
          imageUrl: profileToEdit.imageUrl,
          attributes: profileToEdit.attributes,
          bio: profileToEdit.bio,
          countryCode: profileToEdit.countryCode,
        }
      : {
          name: "",
          otherPseudos: "",
          imageUrl: "",
          attributes: [],
          bio: "",
          countryCode: "",
        },
  });

  React.useEffect(() => {
    if (profileToEdit) {
      form.reset({
        name: profileToEdit.name,
        otherPseudos: profileToEdit.otherPseudos || "",
        imageUrl: profileToEdit.imageUrl,
        attributes: profileToEdit.attributes,
        bio: profileToEdit.bio || "",
        countryCode: profileToEdit.countryCode || "",
      });
      setPastedImage(profileToEdit.imageUrl);
    } else {
      form.reset({ name: "", otherPseudos: "", imageUrl: "", attributes: [], bio: "", countryCode: "" });
      setPastedImage(null);
    }
  }, [profileToEdit, form, open]);

  const handleImageSelect = (file: File | null) => {
    if (!file || !file.type.startsWith("image/")) {
      toast({
        variant: "destructive",
        title: "Fichier invalide",
        description: "Veuillez sélectionner une image.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setImageToCrop(e.target?.result as string);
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
        setPastedImage(croppedImage);
        form.setValue("imageUrl", croppedImage, { shouldValidate: true });
        setImageToCrop(null);
        
        // Auto-suggest attributes after crop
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
            console.error("AI Suggest Error:", err);
            if (err.message?.includes("429") || err.message?.includes("quota")) {
              toast({
                variant: "destructive",
                title: "Quota IA dépassé",
                description: "L'analyse d'image est temporairement indisponible.",
              });
            }
          })
          .finally(() => setIsSuggesting(false));
      }
    } catch (e) {
      console.error(e);
      toast({ variant: "destructive", title: "Erreur de recadrage", description: "Échec du traitement de l'image." });
    }
  };

  const handlePaste = (event: ClipboardEvent) => {
    if (!open || imageToCrop) return;
    const file = event.clipboardData?.files[0];
    if (file) {
      event.preventDefault();
      handleImageSelect(file);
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
        if (error.message?.includes("429") || error.message?.includes("quota")) {
          toast({
            variant: "destructive",
            title: "Quota IA dépassé",
            description: "La génération de bio est temporairement indisponible (limite atteinte).",
          });
        }
      } finally {
        setIsGeneratingBio(false);
      }
    }
  };

  React.useEffect(() => {
    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, [open, imageToCrop]);

  const resetDialog = () => {
    form.reset();
    setPastedImage(null);
    setImageToCrop(null);
    setIsSuggesting(false);
    setIsGeneratingBio(false);
    setAspect(undefined);
  };

  const onSubmit = (data: ProfileFormValues) => {
    if (isEditMode) {
      onUpdateProfile({ ...profileToEdit!, ...data });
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
      <DialogContent className="w-screen h-screen max-w-full rounded-none flex flex-col p-0 z-[9999]">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="font-headline text-2xl flex items-center justify-between">
            {isEditMode ? "Éditer la Muse" : "Ajouter une Muse"}
            <DialogClose className="opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
              <X className="h-6 w-6" />
            </DialogClose>
          </DialogTitle>
          <DialogDescription>
            Remplissez les détails. Utilisez des virgules pour les pseudonymes dans le nom.
          </DialogDescription>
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
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold mr-2">Formats :</span>
                <Button variant={aspect === undefined ? "default" : "outline"} size="sm" onClick={() => setAspect(undefined)}>Libre</Button>
                <Button variant={aspect === 16/9 ? "default" : "outline"} size="sm" onClick={() => setAspect(16/9)}>16:9</Button>
                <Button variant={aspect === 9/16 ? "default" : "outline"} size="sm" onClick={() => setAspect(9/16)}>9:16</Button>
                <Button variant={aspect === 1 ? "default" : "outline"} size="sm" onClick={() => setAspect(1)}>1:1</Button>
                <Button variant={aspect === 2/3 ? "default" : "outline"} size="sm" onClick={() => setAspect(2/3)}>2:3</Button>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4 flex-1 max-w-xs">
                  <span className="text-sm font-medium">Zoom</span>
                  <input
                    type="range"
                    value={zoom}
                    min={1}
                    max={3}
                    step={0.1}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full"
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
          <div className="overflow-y-auto flex-1 px-6">
            <Form {...form}>
              <form id={formId} onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-6">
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
                            <label className="user-label">Nom Principal</label>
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
                              required
                            />
                            <label className="user-label">Autres Pseudos</label>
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
                            <FormLabel>Pays d'origine</FormLabel>
                            <Popover open={countryPopoverOpen} onOpenChange={setCountryPopoverOpen}>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant="outline"
                                    className={cn("w-full justify-between font-normal h-12", !field.value && "text-muted-foreground")}
                                  >
                                    {selectedCountry ? (
                                      <span className="flex items-center gap-2">
                                        {selectedCountry.flag} {selectedCountry.name}
                                      </span>
                                    ) : (
                                      "Rechercher un pays..."
                                    )}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-[--radix-popover-trigger-width] p-0 z-[10001]" align="start">
                                <div className="p-2 border-b bg-background sticky top-0">
                                  <Input
                                    placeholder="Tapez une lettre..."
                                    autoFocus
                                    value={countrySearch}
                                    onChange={(e) => setCountrySearch(e.target.value)}
                                  />
                                </div>
                                <ScrollArea className="max-h-60 overflow-y-auto">
                                  {countrySearch.length === 0 ? (
                                    <div className="p-4 text-center text-sm text-muted-foreground">
                                      Commencez à taper pour voir les pays...
                                    </div>
                                  ) : filteredCountries.length === 0 ? (
                                    <div className="p-4 text-center text-sm text-muted-foreground">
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
                                        className="p-3 text-sm hover:bg-accent cursor-pointer flex items-center justify-between"
                                      >
                                        <span className="flex items-center gap-3">
                                          <span className="text-xl">{country.flag}</span>
                                          {country.name}
                                        </span>
                                        {field.value === country.code && <Check className="h-4 w-4 text-primary" />}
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
                          <FormLabel className="flex items-center gap-2">
                            Biographie
                            {isGeneratingBio && <Sparkles className="h-4 w-4 animate-pulse text-primary" />}
                          </FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Biographie détaillée..." 
                              className="min-h-[200px] text-base leading-relaxed" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormItem>
                      <FormLabel>Photo de Profil</FormLabel>
                      <FormControl>
                        <div
                          className="relative aspect-[2/3] w-full rounded-md border-2 border-dashed flex items-center justify-center cursor-pointer hover:border-primary transition-colors overflow-hidden group"
                          onClick={() => imageInputRef.current?.click()}
                        >
                          {pastedImage ? (
                            <>
                              <Image src={pastedImage} alt="Preview" fill className="object-cover" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                <Maximize2 className="text-white h-8 w-8" />
                              </div>
                            </>
                          ) : (
                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                              <Camera className="h-8 w-8" />
                              <span>Sélectionner ou coller l'image</span>
                              <span className="text-xs opacity-60">(Ctrl+V supporté)</span>
                            </div>
                          )}
                          <input
                            ref={imageInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageSelect(e.target.files?.[0] || null)}
                          />
                        </div>
                      </FormControl>
                    </FormItem>
                  </div>

                  <div className="space-y-4">
                    <FormLabel className="text-base">Attributs de la Muse</FormLabel>
                    {isSuggesting && <div className="text-sm animate-pulse text-primary flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin"/> Analyse IA en cours...</div>}
                    <Accordion type="multiple" className="w-full" defaultValue={Object.keys(ATTRIBUTE_CATEGORIES)}>
                      {Object.entries(ATTRIBUTE_CATEGORIES).map(([category, attributes]) => (
                        <AccordionItem value={category} key={category} className="border-none bg-muted/30 rounded-lg px-4 mb-2">
                          <AccordionTrigger className="hover:no-underline">{formatAttribute(category)}</AccordionTrigger>
                          <AccordionContent>
                            <div className="grid grid-cols-2 gap-4 pt-2 pb-4">
                              {(attributes as readonly Attribute[]).map((attribute) => (
                                <FormField
                                  key={attribute}
                                  control={form.control}
                                  name="attributes"
                                  render={({ field }) => (
                                    <FormItem className="flex flex-row items-center space-x-3 space-y-0">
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
                                      <FormLabel className="font-normal cursor-pointer">{formatAttribute(attribute)}</FormLabel>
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
              </form>
            </Form>
          </div>
        )}

        {!imageToCrop && (
          <DialogFooter className="p-6 border-t mt-auto bg-background sticky bottom-0">
            <button
              type="submit"
              form={formId}
              disabled={form.formState.isSubmitting || isSuggesting || isGeneratingBio}
              className="animated-button"
            >
              {(form.formState.isSubmitting || isGeneratingBio) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              <svg viewBox="0 0 24 24" className="arr-2" xmlns="http://www.w3.org/2000/svg">
                <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
              </svg>
              <span className="text">Terminer</span>
              <span className="circle"></span>
              <svg viewBox="0 0 24 24" className="arr-1" xmlns="http://www.w3.org/2000/svg">
                <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
              </svg>
            </button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

// Utility to crop image - uses native Image object to avoid conflict with Next.js Image component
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
