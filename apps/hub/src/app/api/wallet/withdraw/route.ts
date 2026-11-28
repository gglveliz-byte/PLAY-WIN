import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { authLib } from '@/lib/auth';
import { userService, withTransaction } from '@/lib/db';
import { serverError } from '@/lib/api-response';

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('playwin_session')?.value;
    const payload = token ? authLib.verifyToken(token) : null;

    if (!payload?.userId) {
      return NextResponse.json(
        { success: false, error: 'Debes iniciar sesión para solicitar un retiro.' },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const amount = parseFloat(body.amount);
    const destination = (body.destination || '').trim();
    const method = body.method === 'bank' ? 'BANK' : 'PAYPAL';

    if (!amount || isNaN(amount) || amount < 1.00) {
      return NextResponse.json(
        { success: false, error: 'El monto mínimo de retiro es de $1.00 USD.' },
        { status: 400 }
      );
    }

    if (!destination || destination.length < 5) {
      return NextResponse.json(
        { success: false, error: 'Debes proporcionar una cuenta o correo de destino válido.' },
        { status: 400 }
      );
    }

    // Transacción atómica de retiro
    const result = await withTransaction(async (client) => {
      // 1. Bloquear y verificar saldo del usuario con FOR UPDATE
      const userRes = await client.query(
        'SELECT id, wallet_balance, email, username FROM users WHERE id = $1 FOR UPDATE;',
        [payload.userId]
      );
      const user = userRes.rows[0];
      if (!user) {
        throw new Error('USUARIO_NO_ENCONTRADO');
      }

      const currentBalance = parseFloat(user.wallet_balance || '0');
      if (currentBalance < amount) {
        throw new Error('SALDO_INSUFICIENTE');
      }

      // 2. Descontar saldo inmediatamente para evitar doble retiro
      const newBalance = currentBalance - amount;
      await client.query(
        'UPDATE users SET wallet_balance = $1, updated_at = NOW() WHERE id = $2;',
        [newBalance, user.id]
      );

      // 3. Registrar el débito en el libro contable (Ledger)
      const providerTxId = `payout_${Date.now()}_${user.id.slice(0, 8)}`;
      const ledgerSql = `
        INSERT INTO wallet_ledger (
          user_id, amount, currency, type, status, provider, provider_tx_id, metadata
        )
        VALUES ($1, $2, 'USD', 'WITHDRAWAL', 'PENDING', $3, $4, $5)
        RETURNING id, created_at;
      `;
      const metadata = {
        destination,
        method,
        requestedAt: new Date().toISOString(),
        username: user.username,
        userEmail: user.email,
      };

      const ledgerRes = await client.query(ledgerSql, [
        user.id,
        -amount,
        method,
        providerTxId,
        JSON.stringify(metadata),
      ]);

      return {
        txId: ledgerRes.rows[0]?.id,
        newBalance: newBalance.toFixed(2),
        providerTxId,
      };
    });

    return NextResponse.json({
      success: true,
      message: `Solicitud de retiro por $${amount.toFixed(2)} USD registrada con éxito. Pasa a verificación de auditoría anti-trampas.`,
      newBalance: result.newBalance,
      txId: result.txId,
    });
  } catch (err: any) {
    if (err.message === 'SALDO_INSUFICIENTE') {
      return NextResponse.json(
        { success: false, error: 'El monto solicitado excede tu saldo disponible.' },
        { status: 400 }
      );
    }
    if (err.message === 'USUARIO_NO_ENCONTRADO') {
      return NextResponse.json(
        { success: false, error: 'Usuario no encontrado en la base de datos.' },
        { status: 404 }
      );
    }
    return serverError(err, 'POST /api/wallet/withdraw');
  }
}
