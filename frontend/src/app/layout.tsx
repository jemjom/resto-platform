import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Le Bistro Gourmand | Restaurant en ligne",
  description: "Découvrez notre menu raffiné et commandez en ligne. Livraison rapide et paiement sécurisé. Le Bistro Gourmand — Cuisine française authentique.",
  keywords: "restaurant, bistro, livraison, commande en ligne, cuisine française",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1c1c28',
              color: '#f0f0f5',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
            },
          }}
        />
      </body>
    </html>
  );
}
