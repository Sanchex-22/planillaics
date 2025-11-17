"use client";

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useToast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"
import { Company } from "@/lib/types"
import { usePayroll } from "@/lib/payroll-context"
import { useState, useEffect, useRef } from "react"

// Esquema de validación
const companySchema = z.object({
  nombre: z.string().min(2, { message: "El nombre es requerido." }),
  ruc: z.string().min(5, { message: "El RUC es requerido." }),
  direccion: z.string().optional(),
  telefono: z.string().optional(),
  email: z.string().email({ message: "Email inválido." }).optional().or(z.literal("")),
  representanteLegal: z.string().optional(),
  activo: z.boolean().default(true),
})

type CompanyFormValues = z.infer<typeof companySchema>

const EMPTY_VALUES: CompanyFormValues = {
  nombre: "",
  ruc: "",
  direccion: "",
  telefono: "",
  email: "",
  representanteLegal: "",
  activo: true,
}

interface CompanyDialogProps {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  companyToEdit: Company | null
  setCompanyToEdit: (company: Company | null) => void
  onSuccessRedirect?: string
  allowClose?: boolean
}

export default function CompanyDialog({
  isOpen,
  setIsOpen,
  companyToEdit,
  setCompanyToEdit,
  onSuccessRedirect,
  allowClose = true,
}: CompanyDialogProps) {

  const { addCompany, updateCompany } = usePayroll()
  const { toast } = useToast()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const modalRef = useRef<HTMLDivElement | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: EMPTY_VALUES,
  })

  // Resetear el formulario cuando se abre el modal
  useEffect(() => {
    if (isOpen) {
      reset(companyToEdit ?? EMPTY_VALUES)
    }
  }, [isOpen, companyToEdit, reset])

  // Cerrar modal al presionar Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && allowClose) {
        handleClose()
      }
    }
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      return () => document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, allowClose])

  const handleClose = () => {
    if (allowClose && !isSubmitting) {
      setCompanyToEdit(null)
      setIsOpen(false)
      reset(EMPTY_VALUES)
    }
  }

  // Cerrar al hacer clic fuera del modal
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && allowClose && !isSubmitting) {
      handleClose()
    }
  }

  async function onSubmit(values: CompanyFormValues) {
    try {
      setIsSubmitting(true)

      if (companyToEdit) {
        await updateCompany(companyToEdit.id, values)
        toast({ title: "✓ Empresa actualizada exitosamente" })
      } else {
        await addCompany(values)
        toast({ title: "✓ Empresa creada exitosamente" })
      }

      setCompanyToEdit(null)
      setIsOpen(false)
      reset(EMPTY_VALUES)

      if (onSuccessRedirect) {
        router.push(onSuccessRedirect)
      }
    } catch (err: any) {
      console.error('Error al guardar empresa:', err)
      toast({
        title: "Error al guardar",
        description: err?.message ?? "Ocurrió un error inesperado.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-lg shadow-2xl w-full max-w-lg mx-4 p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            {companyToEdit ? "Editar Empresa" : "Nueva Empresa"}
          </h2>
          {allowClose && (
            <button
              type="button"
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              disabled={isSubmitting}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

          {/* Nombre */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre <span className="text-red-500">*</span>
            </label>
            <input 
              {...register("nombre")} 
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              placeholder="Mi Compañía S.A."
              disabled={isSubmitting}
            />
            {errors.nombre && (
              <p className="text-red-500 text-sm mt-1">{errors.nombre.message}</p>
            )}
          </div>

          {/* RUC */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              RUC/Dígito <span className="text-red-500">*</span>
            </label>
            <input 
              {...register("ruc")} 
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              placeholder="000-0-000000"
              disabled={isSubmitting}
            />
            {errors.ruc && (
              <p className="text-red-500 text-sm mt-1">{errors.ruc.message}</p>
            )}
          </div>

          {/* Dirección */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dirección
            </label>
            <input 
              {...register("direccion")} 
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              placeholder="Calle Principal, Ciudad"
              disabled={isSubmitting}
            />
          </div>

          {/* Teléfono */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Teléfono
            </label>
            <input 
              {...register("telefono")} 
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              placeholder="+507 6xx-xxxx"
              disabled={isSubmitting}
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input 
              {...register("email")} 
              type="email"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              placeholder="correo@empresa.com"
              disabled={isSubmitting}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
            )}
          </div>

          {/* Representante Legal */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Representante Legal
            </label>
            <input 
              {...register("representanteLegal")} 
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              placeholder="Nombre del representante"
              disabled={isSubmitting}
            />
          </div>

          {/* Empresa Activa */}
          <div className="flex items-center justify-between border border-gray-300 rounded-md p-3 bg-gray-50">
            <span className="text-sm font-medium text-gray-700">Empresa activa</span>
            <input 
              type="checkbox" 
              {...register("activo")}
              className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer disabled:cursor-not-allowed"
              disabled={isSubmitting}
            />
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            {allowClose && (
              <button 
                type="button" 
                onClick={handleClose}
                disabled={isSubmitting}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancelar
              </button>
            )}
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting && (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              )}
              {isSubmitting ? "Guardando..." : "Guardar"}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}