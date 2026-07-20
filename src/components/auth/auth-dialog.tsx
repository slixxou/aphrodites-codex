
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
  const { user, isUserLoading } = useUser();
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
        toast({ title: "Connexion en cours..." });
      } else {
        initiateEmailSignUp(auth, values.email, values.password);
        toast({ title: "Création du compte..." });
      }
      setIsOpen(false);
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Erreur d'authentification", 
        description: error.message 
      });
    }
  };

  const handleSignOut = () => {
    signOut(auth);
    toast({ title: "Déconnexion réussie" });
  };

  if (user && !user.isAnonymous) {
    return (
      <div className="flex items-center gap-4">
        <div className="hidden md:flex flex-col items-end">
          <span className="text-[10px] font-black uppercase tracking-widest text-primary">Membre Premium</span>
          <span className="text-[9px] text-white/40 truncate max-w-[120px]">{user.email}</span>
        </div>
        <button 
          onClick={handleSignOut}
          className="p-2 rounded-full bg-white/5 border border-white/10 text-white/60 hover:text-primary hover:border-primary transition-all"
          title="Se déconnecter"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-white transition-all">
          <User className="h-3 w-3" />
          Se Connecter
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px] bg-background/95 backdrop-blur-2xl border-white/5 p-8">
        <DialogHeader className="space-y-4 mb-8">
          <DialogTitle className="text-3xl font-black uppercase tracking-tighter italic text-center">
            {mode === 'signin' ? "Content de vous revoir" : "Rejoindre le Codex"}
          </DialogTitle>
          <p className="text-center text-xs text-white/40 uppercase tracking-widest leading-relaxed">
            Identifiez-vous pour sauvegarder vos muses et vos chroniques éditoriales.
          </p>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/40">Email</FormLabel>
                  <FormControl>
                    <Input placeholder="votre@email.com" className="bg-white/5 border-white/10 h-12" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/40">Mot de passe</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" className="bg-white/5 border-white/10 h-12" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button type="submit" className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-[0.2em]">
              {mode === 'signin' ? "Se Connecter" : "Créer mon Compte"}
            </Button>
          </form>
        </Form>

        <div className="mt-8 pt-8 border-t border-white/5 text-center space-y-4">
          <p className="text-xs text-white/40">
            {mode === 'signin' ? "Nouveau ici ?" : "Déjà membre ?"}
            <button 
              onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
              className="ml-2 text-primary font-bold uppercase tracking-widest hover:underline"
            >
              {mode === 'signin' ? "S'inscrire" : "Se connecter"}
            </button>
          </p>
          <div className="flex items-center justify-center gap-2 text-[9px] font-bold uppercase tracking-tighter text-white/20">
            <ShieldCheck className="h-3 w-3" />
            Données Chiffrées de Bout en Bout
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
