// Imports de React y Next.js
import type React from "react";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { ClerkProvider } from '@clerk/nextjs'
import { PayrollProvider } from "@/lib/payroll-context"
import { Toaster } from "@/components/ui/toaster"

// Estilos Globales
import "./globals.css";
import { ReactNode, Suspense } from "react";
import { UserProvider } from "@/lib/user-context";
import { CheckSetup } from "@/components/CheckSetup";
import { SidebarNav } from "@/components/sidebar-nav";
import Loader from "@/components/loaders/loader";
import { getLayoutData } from "@/lib/data";
import { NoAccessPage } from "@/components/no-access-page";

// Metadata de la página
export const metadata: Metadata = {
  title: "Sistema de Planilla - Panamá",
  description: "Sistema completo de gestión de nómina y planilla para Panamá",
  generator: "v0.app",
};

interface LayoutProps {
  children: ReactNode;
  params: Promise<{  // ← CAMBIO 1: params es Promise
    name: string;
  }>;
}

// Layout Principal
export default async function RootLayout({ children, params }: LayoutProps) {
  const resolvedParams = await params; // ← CAMBIO 2: await params
  
  const { initialUser, initialCompanies, currentCompanyId, error } = 
    await getLayoutData(resolvedParams.name)
  if (error === 'no-access' || !initialUser || !initialCompanies) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <NoAccessPage />
        <Toaster />
      </div>
    );
  }

  return (
    <ClerkProvider>
      <html lang="es">
        <body
          className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}
        >
          <PayrollProvider
            initialUser={null}
            initialCompanies={[]}
            currentCompanyId={null}
          >
            <Suspense fallback={<div className="h-screen"><Loader/></div>}>
              {/* Actualiza el Provider con los datos del servidor */}
              {/* <PayrollUpdater 
                user={initialUser} 
                companies={initialCompanies} 
                companyId={currentCompanyId} 
              /> */}
              <UserProvider>
                <CheckSetup />
                <div className="flex h-screen bg-background overflow-hidden">
                  <SidebarNav />
                  <main className="flex-1 p-8 overflow-auto">
                    <div>{children}</div>
                  </main>
                </div>
              </UserProvider>
            </Suspense>
            <Toaster />
          </PayrollProvider>
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  );
}