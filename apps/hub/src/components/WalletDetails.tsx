'use client';

import React from 'react';
import { IconMoneda, IconRecargar, IconFlecha } from './UiIcons';

export function WalletHistoryDetail({
  transactions,
  loading,
  onRefresh,
  onGoWithdraw,
}: {
  transactions: any[];
  loading: boolean;
  onRefresh: () => void;
  onGoWithdraw: () => void;
}) {
  const nombreMetodo = (provider: string) => {
    if (provider === 'WHOP') return 'Suscripción / Tarjeta';
    if (provider === 'PAYPAL') return 'PayPal Payout';
    if (provider === 'SYSTEM') return 'Premio de Liga';
    return provider;
  };

  return (
    <>
      <div className="wallet-detail-head">
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 900, color: 'var(--ink)', margin: 0 }}>
            Movimientos del Ledger Financiero
          </h3>
          <p style={{ fontSize: '11.5px', color: 'var(--mute)', margin: '2px 0 0' }}>
            Registro auditable de premios obtenidos en micro-ligas y retiros procesados.
          </p>
        </div>
        <button
          type="button"
          className="btn-pill-light"
          onClick={onRefresh}
          style={{ padding: '5px 12px', fontSize: '11px', fontWeight: 700 }}
        >
          <IconRecargar size={12} /> Actualizar
        </button>
      </div>

      <div className="wallet-detail-scroll">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '36px', color: 'var(--mute)', fontSize: '12.5px' }}>
            Cargando movimientos…
          </div>
        ) : transactions.length === 0 ? (
          <div className="wallet-empty-box">
            <div style={{ fontSize: '28px', marginBottom: '6px' }}>💳</div>
            <h4 style={{ fontSize: '14px', fontWeight: 800, margin: '0 0 4px' }}>Sin transacciones registradas</h4>
            <p style={{ fontSize: '11.5px', color: 'var(--mute)', maxWidth: '42ch', margin: '0 0 12px' }}>
              Los premios se acumulan automáticamente en tu saldo al ganar micro-ligas semanales.
            </p>
            <button
              type="button"
              className="btn-pill-3d btn-pill-primary"
              onClick={onGoWithdraw}
              style={{ padding: '6px 16px', fontSize: '12px' }}
            >
              Ver Opciones de Retiro
            </button>
          </div>
        ) : (
          <div className="wallet-tabla-scroll">
            <table className="wallet-tabla">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Concepto</th>
                  <th>Método</th>
                  <th className="der">Monto</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td suppressHydrationWarning>{new Date(tx.created_at).toLocaleDateString()}</td>
                    <td className="fuerte">{tx.type}</td>
                    <td>{nombreMetodo(tx.provider)}</td>
                    <td className={tx.amount >= 0 ? 'der positivo' : 'der negativo'}>
                      {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} {tx.currency}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export function WalletWithdrawDetail({
  balance,
  user,
  onWithdrawSuccess,
}: {
  balance: string;
  user: any;
  onWithdrawSuccess?: (newBalance: string) => void;
}) {
  const [amount, setAmount] = React.useState('');
  const [method, setMethod] = React.useState<'paypal' | 'bank'>('paypal');
  const [destination, setDestination] = React.useState(user?.paypal_email || user?.email || '');
  const [loading, setLoading] = React.useState(false);
  const [status, setStatus] = React.useState<{ text: string; isError: boolean } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cant = parseFloat(amount);
    if (!cant || cant <= 0 || cant > parseFloat(balance)) {
      setStatus({ text: 'El monto ingresado excede tu saldo disponible.', isError: true });
      return;
    }

    try {
      setLoading(true);
      setStatus(null);
      const res = await fetch('/api/wallet/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: cant,
          destination,
          method,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStatus({ text: data.message || 'Solicitud de retiro registrada con éxito.', isError: false });
        setAmount('');
        if (data.newBalance && onWithdrawSuccess) {
          onWithdrawSuccess(data.newBalance);
        }
      } else {
        setStatus({ text: data.error || 'Error al procesar el retiro.', isError: true });
      }
    } catch (err: any) {
      setStatus({ text: 'Error de conexión con el servidor de pagos.', isError: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="wallet-detail-head">
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 900, color: 'var(--ink)', margin: 0 }}>
            Solicitud de Retiro de Premios
          </h3>
          <p style={{ fontSize: '11.5px', color: 'var(--mute)', margin: '2px 0 0' }}>
            Retira tus ganancias acumuladas a tu cuenta de PayPal o cuenta bancaria.
          </p>
        </div>
      </div>

      <div className="wallet-detail-scroll">
        <div className="wallet-info-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)' }}>Saldo Disponible para Retiro:</span>
            <span style={{ fontSize: '17px', fontWeight: 900, color: 'var(--orange)' }}>${balance} USD</span>
          </div>
          <span style={{ fontSize: '10.5px', color: 'var(--mute)' }}>
            ✓ Los retiros se aprueban tras verificación anti-trampas de tus partidas.
          </span>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="wallet-form-group">
            <label>Selecciona el medio de retiro</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setMethod('paypal')}
                className={`btn-pill-light ${method === 'paypal' ? 'active' : ''}`}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  fontSize: '12px',
                  fontWeight: 800,
                  borderColor: method === 'paypal' ? 'var(--orange)' : 'var(--line)',
                  background: method === 'paypal' ? 'color-mix(in srgb, var(--orange) 10%, var(--card))' : 'var(--pill-light)',
                }}
              >
                PayPal Payouts
              </button>
              <button
                type="button"
                onClick={() => setMethod('bank')}
                className={`btn-pill-light ${method === 'bank' ? 'active' : ''}`}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  fontSize: '12px',
                  fontWeight: 800,
                  borderColor: method === 'bank' ? 'var(--orange)' : 'var(--line)',
                  background: method === 'bank' ? 'color-mix(in srgb, var(--orange) 10%, var(--card))' : 'var(--pill-light)',
                }}
              >
                Transferencia / Banco
              </button>
            </div>
          </div>

          <div className="wallet-form-group">
            <label>Monto a retirar (USD)</label>
            <input
              type="number"
              step="0.01"
              min="1"
              max={balance}
              placeholder={`Máximo $${balance}`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="wallet-input"
              required
            />
          </div>

          <div className="wallet-form-group">
            <label>Destino ({method === 'paypal' ? 'Correo de PayPal' : 'Número de Cuenta / IBAN'})</label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="wallet-input"
              placeholder={method === 'paypal' ? 'usuario@paypal.com' : 'IBAN o número de cuenta'}
              required
            />
          </div>

          {status && (
            <div
              style={{
                fontSize: '11.5px',
                fontWeight: 800,
                color: status.isError ? 'var(--danger, #dc2626)' : 'var(--orange)',
                background: status.isError ? 'rgba(220, 38, 38, 0.08)' : 'color-mix(in srgb, var(--orange) 10%, var(--card))',
                padding: '8px 12px',
                borderRadius: '10px',
                border: `1px solid ${status.isError ? 'var(--danger, #dc2626)' : 'var(--orange)'}`,
              }}
            >
              {status.text}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-pill-3d btn-pill-primary"
            style={{ padding: '10px 18px', fontSize: '13px', fontWeight: 800, marginTop: '4px' }}
          >
            {loading ? 'Procesando retiro...' : 'SOLICITAR RETIRO INMEDIATO ➔'}
          </button>
        </form>
      </div>
    </>
  );
}
