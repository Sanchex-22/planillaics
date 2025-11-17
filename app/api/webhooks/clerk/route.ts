// Ruta: app/api/webhooks/clerk/route.ts
// --- CÓDIGO CORREGIDO ---

import { Webhook } from 'svix'
import { headers } from 'next/headers'
import { db } from '@/lib/db/db' 
// Importamos 'clerkClient' (cliente del servidor) desde Clerk para operaciones de usuario
import { clerkClient, WebhookEvent } from '@clerk/nextjs/server' 

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET

  if (!WEBHOOK_SECRET) {
    throw new Error('Por favor añade CLERK_WEBHOOK_SECRET a tu .env')
  }

  // 2. Validar la firma
  const headerPayload = headers()
  const svix_id = (await headerPayload).get("svix-id")
  const svix_timestamp = (await headerPayload).get("svix-timestamp")
  const svix_signature = (await headerPayload).get("svix-signature")

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error: Faltan cabeceras svix', { status: 400 })
  }

  const payload = await req.json()
  const body = JSON.stringify(payload)
  const wh = new Webhook(WEBHOOK_SECRET)

  let evt: WebhookEvent
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent
  } catch (err) {
    console.error('Error verificando webhook:', err)
    return new Response('Error: Webhook inválido', { status: 400 })
  }

  // 3. Obtener el tipo de evento
  const eventType = evt.type

  // ---
  // 4. ¡ACCIÓN PRINCIPAL! Manejar la creación de usuario
  // ---
  if (eventType === 'user.created') {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data
    
    try {
      // 4a. Lógica de Superadmin
      const userCount = await db.user.count();
      const userRole = userCount === 0 ? 'super_admin' : 'user';

      // 4b. Crear el usuario en tu base de datos Prisma
      await db.user.create({
        data: {
          clerkId: id,
          email: email_addresses[0].email_address,
          nombre: `${first_name || ''} ${last_name || ''}`.trim() || 'Usuario Nuevo',
          image: image_url,
          rol: userRole, 
        },
      })
      
      console.log(`Usuario ${id} creado en Prisma con rol: ${userRole}`)

      // 4c. Sincroniza el rol con los metadatos de Clerk
      // Usamos el cliente de servidor 'clerkClient' para actualizar metadata pública
      const clerk = await clerkClient()
      await clerk.users.updateUser(id, {
        publicMetadata: {
          role: userRole
        }
      })
      
      console.log(`Metadatos de Clerk actualizados para ${id} con rol: ${userRole}`)

    } catch (e) {
       console.error('Error creando usuario en DB o actualizando Clerk:', e)
       return new Response('Error procesando user.created', { status: 500 })
    }
  }
  
  return new Response('Webhook procesado', { status: 200 })
}