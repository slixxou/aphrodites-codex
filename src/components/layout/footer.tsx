
'use client';

import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#141414] text-muted-foreground pt-16 pb-8 px-4 md:px-12 border-t border-white/5">
      <div className="max-w-7xl mx-auto">
        <div className="flex gap-6 mb-8">
          <Facebook className="h-6 w-6 text-white cursor-pointer hover:opacity-80 transition-opacity" />
          <Instagram className="h-6 w-6 text-white cursor-pointer hover:opacity-80 transition-opacity" />
          <Twitter className="h-6 w-6 text-white cursor-pointer hover:opacity-80 transition-opacity" />
          <Youtube className="h-6 w-6 text-white cursor-pointer hover:opacity-80 transition-opacity" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div className="space-y-3">
            <h4 className="text-white font-medium mb-4">Plateforme</h4>
            <ul className="text-sm space-y-2">
              <li className="hover:underline cursor-pointer">À propos</li>
              <li className="hover:underline cursor-pointer">Carrières</li>
              <li className="hover:underline cursor-pointer">Presse</li>
              <li className="hover:underline cursor-pointer">Boutique</li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-white font-medium mb-4">Support</h4>
            <ul className="text-sm space-y-2">
              <li className="hover:underline cursor-pointer">Centre d'aide</li>
              <li className="hover:underline cursor-pointer">Nous contacter</li>
              <li className="hover:underline cursor-pointer">FAQ</li>
              <li className="hover:underline cursor-pointer">Accessibilité</li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-white font-medium mb-4">Légal</h4>
            <ul className="text-sm space-y-2">
              <li className="hover:underline cursor-pointer">Confidentialité</li>
              <li className="hover:underline cursor-pointer">Conditions d'utilisation</li>
              <li className="hover:underline cursor-pointer">Mentions légales</li>
              <li className="hover:underline cursor-pointer">Cookies</li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-white font-medium mb-4">Codex</h4>
            <ul className="text-sm space-y-2">
              <li className="hover:underline cursor-pointer">Muses en vedette</li>
              <li className="hover:underline cursor-pointer">Nouvelles arrivées</li>
              <li className="hover:underline cursor-pointer">Recherche avancée</li>
              <li className="hover:underline cursor-pointer">Données et API</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 text-xs flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© {currentYear} Aphrodite's Codex. Tous droits réservés.</p>
          <div className="flex gap-4">
            <span className="bg-primary/20 text-primary px-2 py-1 rounded text-[10px] uppercase font-bold tracking-widest">
              Premium Experience
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
