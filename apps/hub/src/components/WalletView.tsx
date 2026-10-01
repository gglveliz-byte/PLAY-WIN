'use client';

import React, { useState, useEffect } from 'react';
import { IconFlecha, IconRecargar, IconMoneda, IconEscudo } from './UiIcons';

interface WalletViewProps {
  user: any;
  onOpenAuth: () => void;
}

/**
 * Billetera, reparto de premios y pase de temporada.
 *
 * Se rehizo para el armazón de panel: antes eran tres tarjetas grandes apiladas
 * más una tabla larga, así que el contenido no cabía y quedaba cortado por el
 * borde. Ahora es una rejilla de cuatro bloques compactos y el historial ocupa su
 * propia zona con desplazamiento interno, de modo que lo importante (el saldo y
 * las acciones) se ve siempre sin tener que desplazar nada.
 */
export function WalletView({ user, onOpenAuth }: WalletViewProps) {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) fetchTransactions();
  }, [user]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/wallet/transactions');
      const data = await res.json();
      if (data.success) setTransactions(data.transactions);
    } catch (err) {
      console.error('[Transactions error]', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="os-acceso">
        <IconMoneda size={30} />
        <h2 className="os-acceso-title">Billetera y premios eSports</h2>
        <p className="os-acceso-sub">
          Inicia sesión para gestionar tus fondos, los retiros por PayPal y tu pase de temporada.
        </p>
        <button onClick={onOpenAuth} className="btn-pill-3d btn-pill-primary">
          <IconFlecha size={14} /> Iniciar sesión
        </button>
      </div>
    );
  }

  const balance = parseFloat(user.wallet_balance || 0).toFixed(2);

  const nombreMetodo = (provider: string) => {
    if (provider === 'WHOP') return 'Suscripción / Tarjeta';
    if (provider === 'PAYPAL') return 'PayPal Payout';
    if (provider === 'SYSTEM') return 'Bolsa de premios';
    return provider;
  };

  return (
    <div className="wallet-grid">
      {/* Saldo: el dato principal, con las dos acciones a mano. */}
      <section className="os-block wallet-saldo">
        <span className="os-block-title">
          <IconMoneda size={13} /> Saldo disponible
        </span>
        <div className="wallet-cifra">
          ${balance} <em>USD</em>
        </div>
        <p className="wallet-nota">Acumulado por victorias en las micro-ligas semanales.</p>
        <div className="wallet-acciones">
          <button className="btn-pill-3d btn-pill-primary">
            Retirar por PayPal <IconFlecha size={13} />
          </button>
          <button className="btn-pill-light" onClick={fetchTransactions} title="Actualizar movimientos">
            <IconRecargar size={13} /> Actualizar
          </button>
        </div>
      </section>

      {/* Pase de temporada. */}
      <section className="os-block">
        <div className="os-block-head">
          <span className="os-block-title">
            <IconEscudo size={13} /> Pase de temporada
          </span>
          <span className="wallet-chip activo">ACTIVO</span>
        </div>
        <h3 className="wallet-titulo">Play Win Pro Pass</h3>
        <p className="wallet-nota">
          Acceso ilimitado a las micro-ligas premiadas, sin cuota de entrada por partida.
        </p>
        <button className="btn-pill-3d btn-pill-dark wallet-ancho">Gestionar suscripción</button>
      </section>

      {/* Dispersión de premios. */}
      <section className="os-block">
        <span className="os-block-title">Dispersión automática</span>
        <h3 className="wallet-titulo">Retiros por PayPal</h3>
        <p className="wallet-nota">
          Los premios del domingo a las 23:59 UTC se envían a tu correo oficial:
        </p>
        <div className="wallet-correo">{user.paypal_email || user.email}</div>
        <button className="btn-pill-3d btn-pill-light wallet-ancho">Actualizar correo</button>
      </section>

      {/* Historial: ocupa su propia zona y desplaza sólo por dentro. */}
      <section className="os-block wallet-historial">
        <div className="os-block-head">
          <span className="os-block-title">Historial de premios</span>
          <span className="os-block-meta">{transactions.length} movimientos</span>
        </div>

        {loading ? (
          <span className="os-block-meta">Cargando movimientos…</span>
        ) : transactions.length === 0 ? (
          <span className="os-block-meta">Todavía no hay transacciones en tu cuenta.</span>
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
      </section>
    </div>
  );
}
