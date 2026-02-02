
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Camera, Loader2, Sparkles, ChevronsUpDown, Check } from "lucide-react";
import Image from "next/image";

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
  const imageInputRef = React.useRef<HTMLInputElement>(null);

  const isEditMode = !!profileToEdit;
  const formId = "profile-form";

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: isEditMode
      ? {
          name: profileToEdit.name,
          imageUrl: profileToEdit.imageUrl,
          attributes: profileToEdit.attributes,
          bio: profileToEdit.bio,
          countryCode: profileToEdit.countryCode,
        }
      : {
          name: "",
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
        imageUrl: profileToEdit.imageUrl,
        attributes: profileToEdit.attributes,
        bio: profileToEdit.bio || "",
        countryCode: profileToEdit.countryCode || "",
      });
      setPastedImage(profileToEdit.imageUrl);
    } else {
      form.reset({ name: "", imageUrl: "", attributes: [], bio: "", countryCode: "" });
      setPastedImage(null);
    }
  }, [profileToEdit, form, open]);

  const handleImageChange = (file: File | null) => {
    if (!file || !file.type.startsWith("image/")) {
      toast({
        variant: "destructive",
        title: "Invalid File",
        description: "Please paste or select an image file.",
      });
      return;
    }
  
    const reader = new FileReader();
    reader.onload = (e) => {
      const originalDataUrl = e.target?.result as string;
      if (!originalDataUrl) return;
  
      const img = document.createElement('img');
      img.onload = () => {
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 1200;
        let width = img.width;
        let height = img.height;
  
        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }
  
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
  
        ctx.drawImage(img, 0, 0, width, height);
  
        const resizedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
  
        setPastedImage(resizedDataUrl);
        form.setValue("imageUrl", resizedDataUrl, { shouldValidate: true });
  
        setIsSuggesting(true);
        suggestAttributes({ photoDataUri: resizedDataUrl })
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
  
            toast({
              title: "AI Suggestions Added",
              description: "The AI has suggested some attributes for you.",
            });
          })
          .catch(error => {
            console.error("AI suggestion error:", error);
            toast({
              variant: "destructive",
              title: "AI Error",
              description: "Could not get AI suggestions.",
            });
          })
          .finally(() => {
            setIsSuggesting(false);
          });
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handlePaste = (event: ClipboardEvent) => {
    if (!open) return;
    const file = event.clipboardData?.files[0];
    if (file) {
      event.preventDefault();
      handleImageChange(file);
    }
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (open && event.key && event.key.toLowerCase() === "p" && event.target === document.body) {
      event.preventDefault();
      navigator.clipboard
        .read()
        .then((clipboardItems) => {
          for (const item of clipboardItems) {
            if (item.types.some((type) => type.startsWith("image/"))) {
              item.getType("image/png").then((blob) => {
                if (blob)
                  handleImageChange(
                    new File([blob], "pasted_image.png", { type: "image/png" })
                  );
              });
              return;
            }
          }
          toast({
            title: "No image in clipboard",
            description: "Copy an image and press 'P' to paste.",
          });
        })
        .catch((err) => {
          console.error("Clipboard read failed: ", err);
          toast({
            variant: "destructive",
            title: "Clipboard Error",
            description: "Could not read from clipboard. Please use the button.",
          });
        });
    }
  };

  const handleGenerateBio = async () => {
    const name = form.getValues("name");
    if (name && name.length > 1 && !form.getValues("bio")) {
      setIsGeneratingBio(true);
      try {
        const result = await generateBio({ name });
        if (result.bio) {
          form.setValue("bio", result.bio);
          toast({
            title: "AI Bio Generated",
            description: "A bio has been generated for you.",
          });
        }
      } catch (error) {
        console.error("AI bio generation error:", error);
        toast({
          variant: "destructive",
          title: "AI Bio Error",
          description: "Could not get AI bio suggestion.",
        });
      } finally {
        setIsGeneratingBio(false);
      }
    }
  };

  React.useEffect(() => {
    document.addEventListener("paste", handlePaste);
    document.addEventListener("keydown", handleKeydown);
    return () => {
      document.removeEventListener("paste", handlePaste);
      document.removeEventListener("keydown", handleKeydown);
    };
  }, [open]);

  const resetDialog = () => {
    form.reset();
    setPastedImage(null);
    setIsSuggesting(false);
    setIsGeneratingBio(false);
  };

  const onSubmit = (data: ProfileFormValues) => {
    if (isEditMode) {
      onUpdateProfile({ ...profileToEdit!, ...data });
      toast({
        title: "Profile Updated",
        description: `${data.name}'s profile has been updated.`,
      });
    } else {
      onAddProfile(data);
      toast({
        title: "Profile Added",
        description: `${data.name} has been added to the codex.`,
      });
    }
    onOpenChange(false);
  };

  const filteredCountries = React.useMemo(() => {
    if (!countrySearch) return COUNTRIES;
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
      <DialogContent className="w-screen h-screen max-w-full rounded-none flex flex-col p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="font-headline text-2xl">
            {isEditMode ? "Edit Muse" : "Add a New Muse"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Update the details of this profile."
              : "Enter the details of the new profile. Press 'P' to paste a copied image."}
          </DialogDescription>
          <DialogClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>
        <div className="overflow-y-auto flex-1 px-6">
          <Form {...form}>
            <form
              id={formId}
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <div className="input-group pt-2">
                          <input
                            {...field}
                            onBlur={handleGenerateBio}
                            type="text"
                            className="input-style"
                            required
                          />
                          <label className="user-label">Name</label>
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
                          <FormLabel>Country</FormLabel>
                          <Popover
                            open={countryPopoverOpen}
                            onOpenChange={setCountryPopoverOpen}
                            modal={true}
                          >
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  className={cn(
                                    "w-full justify-between font-normal",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  {selectedCountry ? (
                                    <span className="flex items-center gap-2">
                                      {selectedCountry.flag} {selectedCountry.name}
                                    </span>
                                  ) : (
                                    "Select country"
                                  )}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-[--radix-popover-trigger-width] p-0"
                              align="start"
                              onOpenAutoFocus={(e) => e.preventDefault()}
                            >
                              <div className="p-2">
                                <Input
                                  placeholder="Search country..."
                                  value={countrySearch}
                                  onChange={(e) =>
                                    setCountrySearch(e.target.value)
                                  }
                                  className="text-base"
                                />
                              </div>
                              <ScrollArea className="h-72">
                                {filteredCountries.map((country: Country) => (
                                  <div
                                    key={country.code}
                                    onClick={() => {
                                      form.setValue("countryCode", country.code);
                                      setCountrySearch("");
                                      setCountryPopoverOpen(false);
                                    }}
                                    className="p-2 text-base hover:bg-accent cursor-pointer flex items-center justify-between"
                                  >
                                    <span className="flex items-center gap-2">{country.flag} {country.name}</span>
                                    {field.value === country.code && (
                                      <Check className="h-4 w-4" />
                                    )}
                                  </div>
                                ))}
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
                          Bio
                          {isGeneratingBio && (
                            <span className="flex items-center text-sm text-primary animate-pulse">
                              <Sparkles className="h-4 w-4 mr-1" />
                              AI is writing...
                            </span>
                          )}
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter a name and click outside to generate a bio."
                            className="min-h-[120px] text-base"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormItem>
                    <FormLabel>Profile Picture</FormLabel>
                    <FormControl>
                      <div
                        className="relative aspect-[2/3] w-full rounded-md border-2 border-dashed border-muted-foreground/50 flex items-center justify-center text-center p-4 cursor-pointer hover:border-primary transition-colors"
                        onClick={() => imageInputRef.current?.click()}
                      >
                        {pastedImage ? (
                          <Image
                            src={pastedImage}
                            alt="Pasted"
                            fill
                            className="object-cover rounded-md"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <Camera className="h-8 w-8" />
                            <span>Click to upload</span>
                            <span className="text-xs">
                              or paste an image (Ctrl+V)
                            </span>
                            <span className="text-xs font-bold">
                              or press 'P'
                            </span>
                          </div>
                        )}
                        <input
                          ref={imageInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageChange(e.target.files?.[0] || null)
                          }
                        />
                      </div>
                    </FormControl>
                    <FormMessage {...form.getFieldState("imageUrl")} />
                  </FormItem>
                </div>
                <div className="space-y-2">
                  <FormLabel className="text-base">Attributes</FormLabel>
                  {isSuggesting && (
                    <div className="flex items-center text-sm text-primary animate-pulse py-2">
                      <Sparkles className="mr-2 h-4 w-4" />
                      AI is analyzing...
                    </div>
                  )}
                  <Accordion
                    type="multiple"
                    className="w-full"
                    defaultValue={Object.keys(ATTRIBUTE_CATEGORIES)}
                  >
                    {Object.entries(ATTRIBUTE_CATEGORIES).map(
                      ([category, attributes]) => (
                        <AccordionItem value={category} key={category}>
                          <AccordionTrigger className="py-3 text-base">
                            {formatAttribute(category)}
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-2 pt-2 pl-2">
                              {(attributes as readonly Attribute[]).map(
                                (attribute) => (
                                  <FormField
                                    key={attribute}
                                    control={form.control}
                                    name="attributes"
                                    render={({ field }) => {
                                      return (
                                        <FormItem
                                          key={attribute}
                                          className="flex flex-row items-start space-x-3 space-y-0"
                                        >
                                          <FormControl>
                                            <Checkbox
                                              checked={field.value?.includes(
                                                attribute
                                              )}
                                              onCheckedChange={(checked) => {
                                                return checked
                                                  ? field.onChange([
                                                      ...(field.value || []),
                                                      attribute,
                                                    ])
                                                  : field.onChange(
                                                      field.value?.filter(
                                                        (value) =>
                                                          value !== attribute
                                                      )
                                                    );
                                              }}
                                            />
                                          </FormControl>
                                          <FormLabel className="font-normal">
                                            {formatAttribute(attribute)}
                                          </FormLabel>
                                        </FormItem>
                                      );
                                    }}
                                  />
                                )
                              )}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      )
                    )}
                  </Accordion>
                </div>
              </div>
            </form>
          </Form>
        </div>
        <DialogFooter className="p-6 pt-4 border-t mt-auto">
          <button
            type="submit"
            form={formId}
            disabled={
              form.formState.isSubmitting || isSuggesting || isGeneratingBio
            }
            className="animated-button"
          >
            {(form.formState.isSubmitting || isGeneratingBio) && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            <svg
              viewBox="0 0 24 24"
              className="arr-2"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
            </svg>
            <span className="text">Terminer</span>
            <span className="circle"></span>
            <svg
              viewBox="0 0 24 24"
              className="arr-1"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"></path>
            </svg>
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
