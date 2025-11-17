'use client';

import { useAuth } from '@clerk/nextjs';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Loader from './loaders/loader';
// Hook simple para fetching (puedes reemplazarlo con SWR o React Query)
async function fetchSetupStatus() {
  const res = await fetch('/api/setup-status');
  if (!res.ok) {
    throw new Error('Failed to fetch status');
  }
  return res.json();
}

export function CheckSetup() {
  const router = useRouter();
  const pathname = usePathname();
  const { isSignedIn, isLoaded } = useAuth(); // Usar isLoaded de Clerk

  const [isLoading, setIsLoading] = useState(true);
  
  // La ruta a la que redirigirás (¡debe existir!)
  const setupRoute = '/onboarding/crear-compania'; 

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      // Si Clerk no ha cargado o el usuario no está logueado, no hacer nada
      return;
    }

    // Evitar bucle de redirección si ya estamos en la página de setup
    if (pathname === setupRoute) {
      setIsLoading(false);
      return;
    }

    fetchSetupStatus()
      .then((data) => {
        if (data.needsSetup) {
          // Si necesita setup, redirigir
          router.replace(setupRoute);
        } else {
          // Si no necesita setup, terminar la carga
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error(err);
        // En caso de error, dejar que la app continúe
        setIsLoading(false);
      });
  }, [isLoaded, isSignedIn, pathname, router]);

  // Mostrar un loader a pantalla completa mientras se verifica
  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        <Loader/>
      </div>
    );
  }

  // Si no está cargando (y no redirigió), no renderizar nada
  return null;
}