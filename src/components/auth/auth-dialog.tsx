
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth, initiateEmailSignIn, initiateEmailSignUp, useUser } from '@/firebase';
import { Loader2, User, LogOut, ShieldCheck } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { toast } from '@/hooks/use-toast';

const authSchema = z.object({
  email: z.string().email({ message: "Email invalide" }),
  password: z.string().min(6, { message: "6 caractères minimum" }),
});

type AuthFormValues = z.infer<typeof authSchema>;

export default function AuthDialog() {
  const auth = useAuth();
  const { user } = useUser();
  const [mode, setMode] = React.useState<'signin' | 'signup'>('signin');
  const [isOpen, setIsOpen] = React.useState(false);

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: AuthFormValues) => {
    try {
      if (mode === 'signin') {
        initiateEmailSignIn(auth, values.email, values.password);
        toast({ title: "Connexion en cours...", description: "Vérification de vos accès au Codex." });
      } else {
        initiateEmailSignUp(auth, values.email, values.password);
        toast({ title: "Création du compte...", description: "Votre espace privé est en cours d'initialisation." });
      }
      setIsOpen(false);
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Erreur d'authentification", 
        description: "Impossible de vous identifier. Vérifiez vos identifiants." 
      });
    }
  };

  const handleSignOut = () => {
    signOut(auth);
    toast({ title: "Déconnexion réussie", description: "Votre session a été fermée en toute sécurité." });
  };

  if (user && !user.isAnonymous) {
    return (
      <div className="flex items-center gap-4 animate-fade-in">
        <div className="hidden md:flex flex-col items-end">
          <span className="text-[10px] font-black uppercase tracking-widest text-primary">Membre Premium</span>
          <span className="text-[9px] text-white/40 truncate max-w-[120px]">{user.email}</span>
        </div>
        <button 
          onClick={handleSignOut}
          className="p-2 rounded-full bg-white/5 border border-white/10 text-white/60 hover:text-primary hover:border-primary transition-all group"
          title="Se déconnecter"
        >
          <LogOut className="h-4 w-4 group-hover:scale-110 transition-transform" />
        </button>
      </div>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-white text-black rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary hover:text-white transition-all shadow-xl hover:scale-105 active:scale-95">
          <User className="h-3.5 w-3.5" />
          Se Connecter
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px] bg-background/95 backdrop-blur-3xl border-white/5 p-10 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <DialogHeader className="space-y-4 mb-10">
          <DialogTitle className="text-4xl font-black uppercase tracking-tighter italic text-center">
            {mode === 'signin' ? "Accès Codex" : "Rejoindre l'Élite"}
          </DialogTitle>
          <p className="text-center text-[10px] text-white/40 uppercase tracking-[0.2em] leading-relaxed">
            Identifiez-vous pour que vos muses et chroniques soient sauvegardées éternellement.
          </p>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/30">Identifiant Email</FormLabel>
                  <FormControl>
                    <Input placeholder="votre@codex.com" className="bg-white/5 border-white/10 h-14 text-sm font-bold tracking-wider focus:border-primary/50 transition-all" {...field} />
                  </FormControl>
                  <FormMessage className="text-[10px] font-bold" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/30">Mot de Passe</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" className="bg-white/5 border-white/10 h-14 text-sm font-bold focus:border-primary/50 transition-all" {...field} />
                  </FormControl>
                  <FormMessage className="text-[10px] font-bold" />
                </FormItem>
              )}
            />
            
            <Button type="submit" className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-[0.4em] text-[11px] shadow-2xl transition-all hover:scale-[1.02] active:scale-95">
              {mode === 'signin' ? "S'IDENTIFIER" : "CRÉER LE COMPTE"}
            </Button>
          </form>
        </Form>

        <div className="mt-10 pt-8 border-t border-white/5 text-center space-y-6">
          <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">
            {mode === 'signin' ? "PAS ENCORE DE COMPTE ?" : "DÉJÀ PARMI NOUS ?"}
            <button 
              onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
              className="ml-2 text-primary hover:underline"
            >
              {mode === 'signin' ? "S'INSCRIRE" : "SE CONNECTER"}
            </button>
          </p>
          <div className="flex items-center justify-center gap-3 text-[9px] font-black uppercase tracking-[0.2em] text-white/10 italic">
            <ShieldCheck className="h-3 w-3" />
            VOTRE CODEX EST CHIFFRÉ
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
