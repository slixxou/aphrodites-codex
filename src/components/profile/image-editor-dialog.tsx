"use client";

import * as React from "react";
import Cropper from "react-easy-crop";
import { 
  X, Check, RotateCcw, RotateCw, FlipHorizontal, FlipVertical, 
  Maximize, Minimize, Sun, Contrast, Droplets, Image as ImageIcon,
  Zap, Wind, Snowflake, Ghost, ArrowRight, RefreshCw, Save
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type FilterSettings = {
  brightness: number;
  contrast: number;
  saturation: number;
};

type ImageEditorProps = {
  image: string | null;
  isOpen: boolean;
  onClose: () => void;
  onApply: (editedImage: string) => void;
  aspectRatio?: number;
};

const PRESETS = [
  { id: 'none', label: 'Original', icon: ImageIcon, filters: { brightness: 100, contrast: 100, saturation: 100 } },
  { id: 'modern', label: 'Cinéma', icon: Zap, filters: { brightness: 110, contrast: 120, saturation: 90 } },
  { id: 'warm', label: 'Chaud', icon: Wind, filters: { brightness: 105, contrast: 105, saturation: 130 } },
  { id: 'cool', label: 'Froid', icon: Snowflake, filters: { brightness: 100, contrast: 110, saturation: 70 } },
  { id: 'bw', label: 'N&B', icon: Ghost, filters: { brightness: 100, contrast: 130, saturation: 0 } },
];

export default function ImageEditorDialog({ 
  image, 
  isOpen, 
  onClose, 
  onApply,
  aspectRatio: initialAspect 
}: ImageEditorProps) {
  const [crop, setCrop] = React.useState({ x: 0, y: 0 });
  const [zoom, setZoom] = React.useState(1);
  const [rotation, setRotation] = React.useState(0);
  const [flip, setFlip] = React.useState({ horizontal: false, vertical: false });
  const [aspect, setAspect] = React.useState<number | undefined>(initialAspect || 2/3);
  const [croppedAreaPixels, setCroppedAreaPixels] = React.useState<any>(null);
  const [filters, setFilters] = React.useState<FilterSettings>({ brightness: 100, contrast: 100, saturation: 100 });
  const [exportFormat, setExportFormat] = React.useState('image/webp');
  const [isProcessing, setIsProcessing] = React.useState(false);

  const onCropComplete = React.useCallback((_: any, pixels: any) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleReset = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setFlip({ horizontal: false, vertical: false });
    setFilters({ brightness: 100, contrast: 100, saturation: 100 });
  };

  const applyPreset = (presetFilters: FilterSettings) => {
    setFilters(presetFilters);
  };

  const handleApplyChanges = async () => {
    if (!image || !croppedAreaPixels) return;
    setIsProcessing(true);
    try {
      const result = await getProcessedImage(
        image, 
        croppedAreaPixels, 
        rotation, 
        flip, 
        filters,
        exportFormat
      );
      if (result) onApply(result);
    } catch (e) {
      console.error("Image Processing Error:", e);
    } finally {
      setIsProcessing(false);
      onClose();
    }
  };

  if (!image) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] w-full h-[90vh] p-0 border-none bg-background/95 backdrop-blur-3xl overflow-hidden flex flex-col z-[10000]">
        <DialogHeader className="p-6 border-b border-white/5 bg-black/20 shrink-0">
          <div className="flex items-center justify-between max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-4">
              <DialogTitle className="text-2xl font-black uppercase tracking-tighter italic text-primary">
                Studio de Retouche
              </DialogTitle>
              <div className="h-4 w-px bg-white/10" />
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => setRotation(r => (r - 90) % 360)}><RotateCcw className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => setRotation(r => (r + 90) % 360)}><RotateCw className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => setFlip(f => ({ ...f, horizontal: !f.horizontal }))}><FlipHorizontal className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => setFlip(f => ({ ...f, vertical: !f.vertical }))}><FlipVertical className="h-4 w-4" /></Button>
              </div>
            </div>
            <div className="flex items-center gap-4">
               <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger className="w-[100px] h-8 text-[10px] font-bold uppercase border-white/10 bg-white/5">
                  <SelectValue placeholder="Format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="image/webp">WEBP</SelectItem>
                  <SelectItem value="image/jpeg">JPEG</SelectItem>
                  <SelectItem value="image/png">PNG</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={handleReset} className="text-[10px] font-black uppercase tracking-widest gap-2">
                <RefreshCw className="h-3 w-3" /> Reset
              </Button>
              <Button onClick={handleApplyChanges} disabled={isProcessing} className="bg-primary hover:bg-primary/90 text-white text-[10px] font-black uppercase tracking-widest gap-2 px-6">
                {isProcessing ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                Appliquer
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 relative bg-black/50 overflow-hidden flex">
          <div className="flex-1 relative">
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspect}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
              style={{
                containerStyle: {
                  backgroundColor: 'rgba(0,0,0,0.5)'
                },
                mediaStyle: {
                  filter: `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%)`,
                  transform: `scaleX(${flip.horizontal ? -1 : 1}) scaleY(${flip.vertical ? -1 : 1})`,
                  transition: 'filter 0.2s ease-out'
                }
              }}
            />
          </div>

          <div className="w-80 shrink-0 border-l border-white/5 bg-black/40 backdrop-blur-xl p-8 space-y-10 overflow-y-auto no-scrollbar">
            <section className="space-y-4">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Cadrage</h4>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Libre', val: undefined },
                  { label: 'Carré', val: 1 },
                  { label: 'Portrait', val: 2/3 },
                  { label: 'Story', val: 9/16 },
                  { label: 'Cinéma', val: 16/9 },
                  { label: 'Photo', val: 4/5 },
                ].map(r => (
                  <Button 
                    key={r.label} 
                    variant={aspect === r.val ? "default" : "outline"} 
                    size="sm" 
                    onClick={() => setAspect(r.val)}
                    className="text-[9px] font-bold uppercase"
                  >
                    {r.label}
                  </Button>
                ))}
              </div>
            </section>

            <section className="space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Zoom</h4>
              <Slider 
                value={[zoom]} 
                min={1} max={3} step={0.1} 
                onValueChange={([v]) => setZoom(v)}
                className="accent-primary"
              />
            </section>

            <section className="space-y-8">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Filtres</h4>
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-white/60">
                    <span className="flex items-center gap-2"><Sun className="h-3 w-3" /> Luminosité</span>
                    <span>{filters.brightness}%</span>
                  </div>
                  <Slider value={[filters.brightness]} min={50} max={150} step={1} onValueChange={([v]) => setFilters(f => ({ ...f, brightness: v }))} />
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-white/60">
                    <span className="flex items-center gap-2"><Contrast className="h-3 w-3" /> Contraste</span>
                    <span>{filters.contrast}%</span>
                  </div>
                  <Slider value={[filters.contrast]} min={50} max={150} step={1} onValueChange={([v]) => setFilters(f => ({ ...f, contrast: v }))} />
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-white/60">
                    <span className="flex items-center gap-2"><Droplets className="h-3 w-3" /> Saturation</span>
                    <span>{filters.saturation}%</span>
                  </div>
                  <Slider value={[filters.saturation]} min={0} max={200} step={1} onValueChange={([v]) => setFilters(f => ({ ...f, saturation: v }))} />
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Presets Signature</h4>
              <div className="grid grid-cols-1 gap-2">
                {PRESETS.map(p => (
                  <Button 
                    key={p.id} 
                    variant="outline" 
                    size="sm" 
                    onClick={() => applyPreset(p.filters)}
                    className="justify-start gap-4 text-[10px] font-bold uppercase h-12 border-white/5 hover:border-primary/50 transition-all bg-white/5"
                  >
                    <p.icon className="h-4 w-4 text-primary" />
                    {p.label}
                  </Button>
                ))}
              </div>
            </section>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

async function getProcessedImage(
  imageSrc: string, 
  pixelCrop: any, 
  rotation = 0, 
  flip = { horizontal: false, vertical: false },
  filters: FilterSettings,
  format = 'image/webp'
): Promise<string | null> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
    img.onload = () => resolve(img);
    img.onerror = reject;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  // Appliquer les filtres CSS au contexte canvas
  ctx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%)`;

  // Translation pour la rotation et le flip
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.scale(flip.horizontal ? -1 : 1, flip.vertical ? -1 : 1);
  ctx.translate(-canvas.width / 2, -canvas.height / 2);

  // Dessiner l'image avec les coordonnées du crop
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

  return canvas.toDataURL(format, 0.95);
}