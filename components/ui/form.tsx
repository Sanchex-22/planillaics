"use client"

import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useState, useEffect } from "react"
import { useToast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Company } from "@/lib/types"
import { usePayroll } from "@/lib/payroll-context"

const companySchema = z.object({
  nombre: z.string().min(2, { message: "El nombre es requerido." }),
  ruc: z.string().min(5, { message: "El RUC es requerido." }),
  direccion: z.string().optional(),
  telefono: z.string().optional(),
  email: z.string().email("Email inválido.").optional().or(z.literal("")),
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
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: EMPTY_VALUES,
  })

  /** Cargar datos al abrir el modal */
  useEffect(() => {
    if (!isOpen) return

    form.reset(companyToEdit ?? EMPTY_VALUES)
  }, [isOpen, companyToEdit, form])

  async function onSubmit(values: CompanyFormValues) {
    if (isSubmitting) return

    setIsSubmitting(true)

    try {
      if (companyToEdit) {
        await updateCompany(companyToEdit.id, values)
        toast({ title: "Empresa actualizada" })
      } else {
        await addCompany(values)
        toast({ title: "Empresa creada" })
      }

      setCompanyToEdit(null)
      setIsOpen(false)

      if (onSuccessRedirect) router.push(onSuccessRedirect)

    } catch (error: any) {
      console.error("Error saving company:", error)
      toast({
        title: "Error al Guardar",
        description: error.message || "Ocurrió un error inesperado.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!allowClose && !open) return
        setIsOpen(open)
        if (!open) setCompanyToEdit(null)
      }}
    >
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{companyToEdit ? "Editar Empresa" : "Nueva Empresa"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          
          <div>
            <label className="block text-sm font-medium">Nombre *</label>
            <Input placeholder="Mi Compañía S.A." {...form.register("nombre")} />
            {form.formState.errors.nombre && (
              <p className="mt-1 text-sm text-destructive">{String(form.formState.errors.nombre?.message)}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium">RUC/Dígito *</label>
            <Input placeholder="000-0-000000" {...form.register("ruc")} />
            {form.formState.errors.ruc && (
              <p className="mt-1 text-sm text-destructive">{String(form.formState.errors.ruc?.message)}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium">Representante Legal</label>
            <Input placeholder="John Doe" {...form.register("representanteLegal")} />
            {form.formState.errors.representanteLegal && (
              <p className="mt-1 text-sm text-destructive">{String(form.formState.errors.representanteLegal?.message)}</p>
            )}
          </div>

          <div className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
            <label className="text-sm font-medium">Activa</label>
            <Controller
              control={form.control}
              name="activo"
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

          <DialogFooter className="mt-6">
            {allowClose && (
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={isSubmitting}>
                  Cancelar
                </Button>
              </DialogClose>
            )}

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <span className="mr-2 animate-spin">⏳</span>}
              {companyToEdit ? "Guardar Cambios" : "Crear Empresa"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
