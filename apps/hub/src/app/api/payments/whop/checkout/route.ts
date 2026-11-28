import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { userService } from '@/lib/db';
import { authLib } from '@/lib/auth';
import { createWhopCheckoutSession, PRO_SUBSCRIPTION_TOTAL_USD } from '@/lib/whop';

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('playwin_session')?.value;
    const payload = token ? authLib.verifyToken(token) : null;

    if (!payload?.userId) {
      return NextResponse.json(
        { success: false, error: 'Debes iniciar sesión para activar tu membresía PRO.' },
        { status: 401 }
      );
    }

    const user = await userService.getUserById(payload.userId);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Usuario no encontrado.' }, { status: 404 });
    }

    const body = await req.json().catch(() => ({}));
    const reqUrl = new URL(req.url);
    const redirectUrl = body.returnUrl || `${reqUrl.origin}/?wallet=1&status=success`;

    const { purchaseUrl } = await createWhopCheckoutSession({
      userId: user.id,
      email: user.email,
      redirectUrl,
    });

    return NextResponse.json({
      success: true,
      purchaseUrl,
    });
  } catch (err: any) {
    console.error('[Whop Checkout API Error]', err);
    return NextResponse.json(
      { success: false, error: 'Error al iniciar pasarela de pago seguro con tarjeta.' },
      { status: 500 }
    );
  }
}
