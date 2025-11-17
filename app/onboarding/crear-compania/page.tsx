
'use client'

import { useState } from "react"
// Asegúrate que la ruta a tu diálogo es correcta
import CompanyDialog from "@/components/company-dialog" 
// Asegúrate que la ruta a tus tipos es correcta
import { Company } from "@/lib/types" 

export default function OnboardingPage() {
  // 1. El diálogo se mostrará abierto por defecto
  const [isOpen, setIsOpen] = useState(true) 
  
  // 2. No estamos editando, así que pasamos 'null'
  const [companyToEdit, setCompanyToEdit] = useState<Company | null>(null)

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <div className="max-w-md space-y-4 text-center">
        <h1 className="text-3xl font-bold">¡Bienvenido!</h1>
        <p className="text-muted-foreground">
          Eres el primer administrador. Para comenzar, por favor
          crea la primera compañía en el sistema.
        </p>
      </div>

      <CompanyDialog
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        companyToEdit={companyToEdit}
        setCompanyToEdit={setCompanyToEdit}
        allowClose={false}
        onSuccessRedirect="/dashboard" // <-- CAMBIA ESTO A TU RUTA DE DASHBOARD
      />
    </div>
  )
}