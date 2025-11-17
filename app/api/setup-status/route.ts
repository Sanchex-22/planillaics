import { NextResponse } from 'next/server';
import { db } from '@/lib/db/db'; // Asegúrate que esta ruta a tu db sea correcta
import { auth } from '@clerk/nextjs/server';

// GET /api/setup-status
// Verifica si la configuración inicial (crear compañía) está pendiente.
export async function GET(request: Request) {
  try {
    // 1. Asegurarse de que el usuario esté logueado en Clerk
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // 2. Verificar que el usuario exista en tu DB (opcional pero recomendado)
    const user = await db.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      // Esto puede pasar si el webhook aún no se ha procesado
      return new NextResponse('User not found in DB', { status: 404 });
    }

    // 3. Contar cuántas compañías existen
    const companyCount = await db.company.count();

    // 4. Si no hay compañías, el setup es necesario
    //    Solo el super_admin debe ver la pantalla de setup.
    const needsSetup = companyCount === 0 && user.rol === 'super_admin';

    return NextResponse.json({
      needsSetup: needsSetup,
    });
  } catch (error) {
    console.error('Error checking setup status:', error);
    return NextResponse.json(
      { error: 'Failed to check setup status' },
      { status: 500 },
    );
  }
}