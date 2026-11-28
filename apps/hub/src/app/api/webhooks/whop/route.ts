import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { query, ledgerService } from '@/lib/db';
import { serverConfig } from '@/lib/config';

/**
 * Valida la firma del webhook según la especificación Standard Webhooks (Svix)
 * de Whop, con fallback a HMAC SHA-256 directo.
 */
function verifyWhopSignature(rawBody: string, headers: Headers, secret: string): boolean {
  const msgId = headers.get('webhook-id') || headers.get('svix-id');
  const msgTimestamp = headers.get('webhook-timestamp') || headers.get('svix-timestamp');
  const svixSignature = headers.get('webhook-signature') || headers.get('svix-signature');

  // 1. Verificación Standard Webhooks (Svix)
  if (msgId && msgTimestamp && svixSignature) {
    const toSign = `${msgId}.${msgTimestamp}.${rawBody}`;
    const calculatedSig = crypto
      .createHmac('sha256', Buffer.from(secret, 'utf8'))
      .update(toSign)
      .digest('base64');

    const sigList = svixSignature.split(' ');
    for (const item of sigList) {
      const [version, sig] = item.split(',');
      if (version === 'v1' && sig) {
        const a = Buffer.from(sig, 'utf8');
        const b = Buffer.from(calculatedSig, 'utf8');
        if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
          return true;
        }
      }
    }
    return false;
  }

  // 2. Verificación directa tradicional (whop-signature hex)
  const directSig = headers.get('whop-signature') || headers.get('x-whop-signature');
  if (!directSig) return false;

  const expectedDigest = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const normalizedSignature = directSig.startsWith('sha256=') ? directSig.slice(7) : directSig;

  const a = Buffer.from(normalizedSignature, 'utf8');
  const b = Buffer.from(expectedDigest, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  try {
    const webhookSecret = serverConfig.whopWebhookSecret;
    if (!webhookSecret) {
      console.error('[Whop Webhook] WHOP_WEBHOOK_SECRET no configurado. Webhook rechazado.');
      return NextResponse.json({ error: 'Webhook no configurado.' }, { status: 503 });
    }

    const rawBody = await req.text();

    if (!verifyWhopSignature(rawBody, req.headers, webhookSecret)) {
      return NextResponse.json({ error: 'Firma HMAC inválida.' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const action = payload.action || payload.type || '';
    const data = payload.data || {};
    const metadata = data.metadata || {};

    // Si es un evento de prueba o ping del dashboard sin datos
    if (!data.id && !metadata.userId && !data.user?.email) {
      return NextResponse.json({ success: true, message: 'Ping de prueba recibido.' });
    }

    const txId = data.id || data.payment_id || `whop_${Date.now()}`;
    const providerTxId = `whop_tx_${txId}`;

    // 3. Idempotencia estricta en wallet_ledger
    const existing = await query('SELECT id FROM wallet_ledger WHERE provider_tx_id = $1;', [providerTxId]);
    if (existing.rows.length > 0) {
      return NextResponse.json({ success: true, message: 'Transacción ya procesada.' });
    }

    // 4. Identificar al usuario (por metadata.userId o por email)
    let userId = metadata.userId || null;
    if (!userId) {
      const email = (data.user?.email || data.email || '').trim().toLowerCase();
      if (email) {
        const uRes = await query('SELECT id FROM users WHERE LOWER(email) = LOWER($1);', [email]);
        if (uRes.rows.length > 0) userId = uRes.rows[0].id;
      }
    }

    if (!userId) {
      console.warn('[Whop Webhook] Usuario no encontrado en base de datos para evento:', action);
      return NextResponse.json({ success: true, note: 'Usuario no encontrado' });
    }

    // 5. Procesar eventos de Suscripción o Pago
    const isPayment = action === 'payment.succeeded' || action === 'app_payment.succeeded';
    const isMembershipValid = action === 'membership.went_valid';
    const isMembershipInvalid = action === 'membership.went_invalid';

    if (isMembershipValid || isPayment) {
      // Activar membresía PRO
      await query('UPDATE users SET has_premium = TRUE, updated_at = NOW() WHERE id = $1;', [userId]);
      await ledgerService.recordTransaction({
        userId,
        amount: 10.84,
        currency: 'USD',
        type: 'WHOP_MEMBERSHIP_ACTIVATED',
        status: 'COMPLETED',
        provider: 'WHOP',
        providerTxId,
        metadata: { action, planId: data.plan_id || 'pro_monthly' },
      });
      console.log(`[Whop Webhook] Membresía PRO activada para usuario ${userId}`);
    } else if (isMembershipInvalid) {
      // Cancelar membresía PRO
      await query('UPDATE users SET has_premium = FALSE, updated_at = NOW() WHERE id = $1;', [userId]);
      console.log(`[Whop Webhook] Membresía PRO cancelada para usuario ${userId}`);
    }

    return NextResponse.json({ success: true, action });
  } catch (err: any) {
    console.error('[Whop Webhook Error]', err);
    return NextResponse.json({ error: 'Error procesando webhook.' }, { status: 500 });
  }
}
