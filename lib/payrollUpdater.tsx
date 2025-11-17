// components/PayrollUpdater.tsx
'use client'

import { useEffect } from 'react'
import { usePayroll } from '@/lib/payroll-context'
import { User, Company } from '@/lib/types'

interface PayrollUpdaterProps {
  user: User
  companies: Company[]
  companyId: string | null
}

export function PayrollUpdater({ user, companies, companyId }: PayrollUpdaterProps) {
  const { setCurrentCompanyId } = usePayroll()
  
  useEffect(() => {
    // Actualizar el contexto con los datos del servidor
    if (companyId) {
      setCurrentCompanyId(companyId)
    }
  }, [user, companies, companyId, setCurrentCompanyId])
  
  return null
}