'use client';

import React, { useState, useEffect } from 'react';
import { IconFlecha, IconMoneda, IconEscudo, IconRecargar } from './UiIcons';
import { WalletHistoryDetail, WalletWithdrawDetail } from './WalletDetails';

interface WalletViewProps {
  user: any;
  onOpenAuth: () => void;
}

/**
 * Billetera, reparto de premios y pase de temporada.
 * - Desktop: Arquitectura Master-Detail en 2 columnas (hidden md:flex wallet-cockpit).
 * - Móvil: Experiencia compacta con selector de píldoras y detalle visible sin scroll excesivo.
 */
export function WalletView({ user, onOpenAuth }: WalletViewProps) {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'history' | 'withdraw' | 'method' | 'pass'>('history');
  const [currentBalance, setCurrentBalance] = useState<string>(
    parseFloat(user?.wallet_balance || 0).toFixed(2)
  );

  useEffect(() => {
    if (user?.wallet_balance !== undefined) {
      setCurrentBalance(parseFloat(user.wallet_balance || 0).toFixed(2));
    }
  }, [user?.wallet_balance]);

  const handleStartCheckout = async () => {
    try {
      setCheckoutLoading(true);
      const res = await fetch('/api/payments/whop/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data.success && data.purchaseUrl) {
        window.location.href = data.purchaseUrl;
      } else {
        alert(data.error || 'Error al conectar con la pasarela segura.');
      }
    } catch (err: any) {
      alert('Error de conexión con la pasarela de pago.');
    } finally {
      setCheckoutLoading(false);
    }
  };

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
          Inicia sesión para gestionar tus fondos, solicitar retiros a tu medio de preferencia y administrar tu pase de temporada.
        </p>
        <button onClick={onOpenAuth} className="btn-pill-3d btn-pill-primary">
          <IconFlecha size={14} /> Iniciar sesión
        </button>
      </div>
    );
  }

  const balance = currentBalance;

  return (
    <>
      {/* ══════════════════════════════════════════════════════════
          VISTA DESKTOP (hidden md:grid): Master-Detail en 2 columnas
          ══════════════════════════════════════════════════════════ */}
      <div className="hidden md:grid wallet-cockpit">
        {/* ── COLUMNA IZQUIERDA: Menú Maestro de Opciones y Saldo ── */}
        <div className="wallet-sidebar">
          {/* Resumen de Saldo */}
          <div className="hero-card wallet-mini-balance">
            <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Saldo Disponible
            </span>
            <div className="wallet-balance-row">
              <span className="wallet-big-number">${balance}</span>
              <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--orange)' }}>USD</span>
            </div>
            <span style={{ fontSize: '10.5px', color: 'var(--mute)' }}>Acumulado por victorias oficiales</span>
          </div>

          {/* Lista de Opciones */}
          <div className="hero-card wallet-nav-menu">
            <button
              type="button"
              className={`wallet-nav-item ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <div>
                <span className="wallet-nav-item-title">
                  <IconMoneda size={14} /> Historial de Premios
                </span>
                <span className="wallet-nav-item-desc">Movimientos y acreditaciones</span>
              </div>
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--mute)' }}>{transactions.length}</span>
            </button>

            <button
              type="button"
              className={`wallet-nav-item ${activeTab === 'withdraw' ? 'active' : ''}`}
              onClick={() => setActiveTab('withdraw')}
            >
              <div>
                <span className="wallet-nav-item-title">
                  <IconFlecha size={14} /> Solicitar Retiro
                </span>
                <span className="wallet-nav-item-desc">Cobrar fondos a tu cuenta</span>
              </div>
              <span style={{ fontSize: '13px' }}>➔</span>
            </button>

            <button
              type="button"
              className={`wallet-nav-item ${activeTab === 'method' ? 'active' : ''}`}
              onClick={() => setActiveTab('method')}
            >
              <div>
                <span className="wallet-nav-item-title">
                  <IconEscudo size={14} /> Medio de Cobro
                </span>
                <span className="wallet-nav-item-desc">Configuración de PayPal o Banco</span>
              </div>
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--success)' }}>✓</span>
            </button>

            <button
              type="button"
              className={`wallet-nav-item ${activeTab === 'pass' ? 'active' : ''}`}
              onClick={() => setActiveTab('pass')}
            >
              <div>
                <span className="wallet-nav-item-title">
                  <IconEscudo size={14} /> Pase de Temporada
                </span>
                <span className="wallet-nav-item-desc">Play Win Pro Pass [ACTIVO]</span>
              </div>
              <span style={{ fontSize: '9px', fontWeight: 900, background: 'var(--success)', color: 'var(--on-dark)', padding: '2px 6px', borderRadius: '999px' }}>
                PRO
              </span>
            </button>
          </div>
        </div>

        {/* ── COLUMNA DERECHA: Detalle Dinámico de la Opción Seleccionada ── */}
        <div className="hero-card wallet-detail-panel">
          {activeTab === 'history' && (
            <WalletHistoryDetail
              transactions={transactions}
              loading={loading}
              onRefresh={fetchTransactions}
              onGoWithdraw={() => setActiveTab('withdraw')}
            />
          )}

          {activeTab === 'withdraw' && (
            <WalletWithdrawDetail
              balance={currentBalance}
              user={user}
              onWithdrawSuccess={(newBalance) => {
                setCurrentBalance(newBalance);
                fetchTransactions();
              }}
            />
          )}

          {activeTab === 'method' && (
            <>
              <div className="wallet-detail-head">
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 900, color: 'var(--ink)', margin: 0 }}>
                    Medio de Cobro y Preferencias
                  </h3>
                  <p style={{ fontSize: '11.5px', color: 'var(--mute)', margin: '2px 0 0' }}>
                    Elige a dónde transferir tus premios cuando solicites un retiro.
                  </p>
                </div>
              </div>

              <div className="wallet-detail-scroll">
                <div className="wallet-info-card">
                  <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--mute)', textTransform: 'uppercase' }}>
                    Medio Predeterminado Actual
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <h4 style={{ fontSize: '15px', fontWeight: 900, margin: '0 0 2px' }}>Cuenta PayPal</h4>
                      <span style={{ fontSize: '12.5px', color: 'var(--ink-soft)' }}>{user.paypal_email || user.email}</span>
                    </div>
                    <span style={{ fontSize: '10px', fontWeight: 800, background: 'var(--success)', color: 'var(--on-dark)', padding: '3px 8px', borderRadius: '999px' }}>
                      VINCULADO
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--mute)', textTransform: 'uppercase' }}>
                    Cambiar o Añadir Nuevo Medio
                  </span>
                  <input
                    type="email"
                    placeholder="Nuevo correo o identificador de cobro"
                    className="wallet-input"
                  />
                  <button
                    type="button"
                    className="btn-pill-3d btn-pill-dark"
                    style={{ alignSelf: 'flex-start', padding: '8px 18px', fontSize: '12px' }}
                  >
                    Guardar Preferencia
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === 'pass' && (
            <>
              <div className="wallet-detail-head">
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 900, color: 'var(--ink)', margin: 0 }}>
                    Pase de Temporada y Membresía PRO
                  </h3>
                  <p style={{ fontSize: '11.5px', color: 'var(--mute)', margin: '2px 0 0' }}>
                    Sin pausas de entrenamiento entre duelos. Mismo tope diario de 1,000 SP para competencia 100% limpia.
                  </p>
                </div>
                <span style={{
                  fontSize: '10px',
                  fontWeight: 900,
                  background: user.has_premium ? 'var(--success)' : 'var(--mute)',
                  color: 'var(--on-dark)',
                  padding: '4px 10px',
                  borderRadius: '999px',
                }}>
                  {user.has_premium ? 'PRO PASS ACTIVO' : 'PLAN GRATUITO'}
                </span>
              </div>

              <div className="wallet-detail-scroll">
                <div className="wallet-info-card">
                  <h4 style={{ fontSize: '16px', fontWeight: 900, color: 'var(--ink)', margin: '0 0 4px' }}>
                    {user.has_premium ? 'Play Win Pro Pass · Temporada Activa' : 'Membresía Play Win PRO · Acceso Continuo'}
                  </h4>
                  <p style={{ fontSize: '12px', color: 'var(--ink-soft)', lineHeight: 1.45, margin: 0 }}>
                    {user.has_premium
                      ? 'Tu membresía te permite jugar tus partidas del día de forma continua sin pausas de enfriamiento. Recuerda que el tope diario de 1,000 SP y la Ley del Reloj aplican con total igualdad deportiva.'
                      : 'En el plan Free disfrutas de 10 partidas continuas en ráfaga gratis y luego descansos dinámicos. Activa PRO para jugar tus partidas de corrido en ~20 minutos netos sin pausas.'}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                  <button
                    type="button"
                    onClick={handleStartCheckout}
                    disabled={checkoutLoading}
                    className="btn-pill-3d btn-pill-primary"
                    style={{ padding: '9px 20px', fontSize: '12.5px', fontWeight: 800 }}
                  >
                    {checkoutLoading
                      ? 'Conectando...'
                      : user.has_premium
                      ? 'Administrar Suscripción con Tarjeta'
                      : 'Activar Play Win PRO ($10.84/mes con Tarjeta)'}
                  </button>
                  <button
                    type="button"
                    className="btn-pill-light"
                    style={{ padding: '9px 16px', fontSize: '12px', fontWeight: 700 }}
                    onClick={() => setActiveTab('history')}
                  >
                    Ver mis premios
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          VISTA MÓVIL (block md:hidden): Formato compacto con pestañas
          ══════════════════════════════════════════════════════════ */}
      <div className="block md:hidden space-y-2.5 pb-2">
        {/* 1. Tarjeta de Saldo Disponible Ultra Compacta */}
        <section className="bg-white rounded-2xl p-3.5 border border-[#eae3d6] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[9.5px] font-black uppercase tracking-wider text-stone-500 block leading-tight">
              Saldo Disponible
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-black text-stone-900 font-mono tracking-tight">
                ${balance}
              </span>
              <span className="text-xs font-black text-[#f0621a] font-mono">USD</span>
            </div>
            <span className="text-[9.5px] text-stone-500 font-medium block">
              Premios oficiales acumulados
            </span>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('withdraw')}
            className="tap-press bg-gradient-to-r from-[#f0621a] to-[#e65c00] text-white px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider shadow-sm flex items-center gap-1 cursor-pointer border-0"
          >
            <span>Retirar</span>
            <span className="text-sm">→</span>
          </button>
        </section>

        {/* 2. Selector Horizontal de Opciones (Píldoras Compactas) */}
        <section className="grid grid-cols-2 gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`tap-press p-2.5 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
              activeTab === 'history'
                ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                : 'bg-white text-stone-800 border-[#eae3d6] hover:bg-stone-50'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm shrink-0">🪙</span>
              <div className="truncate">
                <span className="text-[10.5px] font-black uppercase tracking-tight block leading-tight truncate">
                  Historial
                </span>
                <span className={`text-[9px] font-semibold block truncate ${activeTab === 'history' ? 'text-stone-300' : 'text-stone-500'}`}>
                  Movimientos
                </span>
              </div>
            </div>
            <span className={`text-[10px] font-black font-mono px-1.5 py-0.2 rounded-full shrink-0 ${
              activeTab === 'history' ? 'bg-[#f0621a] text-white' : 'bg-stone-100 text-stone-600'
            }`}>
              {transactions.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('withdraw')}
            className={`tap-press p-2.5 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
              activeTab === 'withdraw'
                ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                : 'bg-white text-stone-800 border-[#eae3d6] hover:bg-stone-50'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm shrink-0">💸</span>
              <div className="truncate">
                <span className="text-[10.5px] font-black uppercase tracking-tight block leading-tight truncate">
                  Retirar
                </span>
                <span className={`text-[9px] font-semibold block truncate ${activeTab === 'withdraw' ? 'text-stone-300' : 'text-stone-500'}`}>
                  Cobrar fondos
                </span>
              </div>
            </div>
            <span className={`text-xs font-bold shrink-0 ${activeTab === 'withdraw' ? 'text-[#f0621a]' : 'text-stone-400'}`}>
              →
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('method')}
            className={`tap-press p-2.5 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
              activeTab === 'method'
                ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                : 'bg-white text-stone-800 border-[#eae3d6] hover:bg-stone-50'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm shrink-0">💳</span>
              <div className="truncate">
                <span className="text-[10.5px] font-black uppercase tracking-tight block leading-tight truncate">
                  Medio Cobro
                </span>
                <span className={`text-[9px] font-semibold block truncate ${activeTab === 'method' ? 'text-stone-300' : 'text-stone-500'}`}>
                  PayPal / Banco
                </span>
              </div>
            </div>
            <span className="text-xs font-black text-emerald-500 shrink-0">✓</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pass')}
            className={`tap-press p-2.5 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
              activeTab === 'pass'
                ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                : 'bg-white text-stone-800 border-[#eae3d6] hover:bg-stone-50'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm shrink-0">⚡</span>
              <div className="truncate">
                <span className="text-[10.5px] font-black uppercase tracking-tight block leading-tight truncate">
                  Pase PRO
                </span>
                <span className={`text-[9px] font-semibold block truncate ${activeTab === 'pass' ? 'text-stone-300' : 'text-stone-500'}`}>
                  Sin esperas
                </span>
              </div>
            </div>
            <span className="text-[8.5px] font-black bg-emerald-500 text-white px-1.5 py-0.2 rounded-full shrink-0">
              PRO
            </span>
          </button>
        </section>

        {/* 3. Panel de Detalle Dinámico Directo (A la vista en pantalla) */}
        <section className="bg-white rounded-2xl p-3.5 border border-[#eae3d6] shadow-xs space-y-3">
          {/* TAB 1: HISTORIAL DE PREMIOS */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#f3eee7] pb-2">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                    Ledger Financiero
                  </h3>
                  <span className="text-[10px] text-stone-500 font-medium block">
                    Premios de liga y retiros procesados
                  </span>
                </div>
                <button
                  type="button"
                  onClick={fetchTransactions}
                  className="tap-press bg-stone-100 hover:bg-stone-200 text-stone-700 px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer border-0"
                >
                  <IconRecargar size={10} /> Actualizar
                </button>
              </div>

              {loading ? (
                <div className="text-center py-8 text-xs text-stone-500">
                  Cargando movimientos…
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-6 space-y-2">
                  <div className="text-2xl">💳</div>
                  <h4 className="text-xs font-black text-stone-900">Sin movimientos aún</h4>
                  <p className="text-[11px] text-stone-500 max-w-xs mx-auto">
                    Los premios se acreditan automáticamente al concluir las ligas semanales los domingos.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('withdraw')}
                    className="bg-[#f0621a] text-white px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer border-0"
                  >
                    Ver Opciones de Retiro
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-2.5 rounded-xl border border-[#eae3d6] flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="text-xs font-extrabold text-stone-900 block leading-tight">
                          {tx.type}
                        </span>
                        <span className="text-[9.5px] text-stone-500 font-medium block mt-0.5">
                          {tx.provider === 'WHOP' ? 'Suscripción / Tarjeta' : tx.provider === 'PAYPAL' ? 'PayPal Payout' : 'Premio de Liga'} · <span suppressHydrationWarning>{new Date(tx.created_at).toLocaleDateString()}</span>
                        </span>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-black font-mono ${tx.amount >= 0 ? 'text-emerald-600' : 'text-stone-900'}`}>
                          {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} {tx.currency}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SOLICITAR RETIRO */}
          {activeTab === 'withdraw' && (
            <div className="space-y-3">
              <div className="border-b border-[#f3eee7] pb-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                  Solicitar Retiro
                </h3>
                <span className="text-[10px] text-stone-500 font-medium block">
                  Dispersión segura a tu cuenta PayPal
                </span>
              </div>

              <WalletWithdrawDetail
                balance={currentBalance}
                user={user}
                onWithdrawSuccess={(newBalance) => {
                  setCurrentBalance(newBalance);
                  fetchTransactions();
                }}
              />
            </div>
          )}

          {/* TAB 3: MEDIO DE COBRO */}
          {activeTab === 'method' && (
            <div className="space-y-3">
              <div className="border-b border-[#f3eee7] pb-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                  Medio de Cobro Predeterminado
                </h3>
                <span className="text-[10px] text-stone-500 font-medium block">
                  Configuración para retiros de premios
                </span>
              </div>

              <div className="bg-[#fffdfa] border border-amber-200/80 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 block">
                    Cuenta PayPal Vinculada
                  </span>
                  <span className="text-xs font-black text-stone-900 block mt-0.5">
                    {user.paypal_email || user.email}
                  </span>
                </div>
                <span className="text-[9px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                  VINCULADO
                </span>
              </div>

              <div className="space-y-2 pt-1">
                <label className="text-[10.5px] font-extrabold uppercase tracking-wider text-stone-600 block">
                  Cambiar Correo de Cobro
                </label>
                <input
                  type="email"
                  placeholder="nuevo-correo@ejemplo.com"
                  className="w-full bg-[#fcfaf7] border border-[#eae3d6] rounded-xl px-3 py-2 text-xs font-medium text-stone-900 outline-none focus:border-[#f0621a]"
                />
                <button
                  type="button"
                  className="w-full bg-stone-900 hover:bg-stone-800 text-white py-2 rounded-xl text-xs font-bold tap-press cursor-pointer border-0"
                >
                  Guardar Preferencia
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: PASE DE TEMPORADA */}
          {activeTab === 'pass' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#f3eee7] pb-2">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                    Pase de Temporada PRO
                  </h3>
                  <span className="text-[10px] text-stone-500 font-medium block">
                    Competencia sin descansos dinámicos
                  </span>
                </div>
                <span className="text-[9px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                  {user.has_premium ? 'PRO ACTIVO' : 'PLAN GRATUITO'}
                </span>
              </div>

              <div className="bg-[#fffdfa] border border-amber-200/80 rounded-xl p-3 space-y-1.5">
                <span className="text-xs font-black text-stone-900 block">
                  {user.has_premium ? 'Play Win Pro Pass · Activo' : 'Membresía Play Win PRO'}
                </span>
                <p className="text-[11px] text-stone-600 leading-snug">
                  {user.has_premium
                    ? 'Tu cuenta juega sin tiempos de enfriamiento. Recuerda que el tope diario de 1,000 SP mantiene la igualdad deportiva para todos.'
                    : 'Activa PRO para disputar tus partidas del día de corrido sin pausas de enfriamiento entre duelos.'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleStartCheckout}
                disabled={checkoutLoading}
                className="w-full bg-gradient-to-r from-[#f0621a] via-[#e65c00] to-[#f0621a] text-white py-2.5 px-4 rounded-xl font-black text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 shadow-sm tap-press cursor-pointer border-0"
              >
                {checkoutLoading
                  ? 'Conectando...'
                  : user.has_premium
                  ? 'Administrar Suscripción con Tarjeta'
                  : 'Activar Play Win PRO ($10.84/mes con Tarjeta)'}
              </button>
            </div>
          )}
        </section>

        {/* 4. Pie de Página */}
        <footer className="pt-2 pb-4 text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ede7dc] text-stone-600 text-[10px] font-semibold">
            <span className="text-emerald-700 font-bold">🛡️</span>
            <span>Retiros auditados vía PayPal Payouts · Ledger contable inmutable</span>
          </div>
        </footer>
      </div>
    </>
  );
}
