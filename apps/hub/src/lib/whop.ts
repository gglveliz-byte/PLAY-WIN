/**
 * PLAY WIN — INTEGRACIÓN WHOP PAYMENTS & CHECKOUT (whop.ts)
 * ==============================================================================
 * Gestiona el Hosted Checkout de Whop para suscripciones PRO
 * bajo la regla inviolable de Marca Blanca ("Tarjeta de Crédito / Débito").
 * ==============================================================================
 */

import { serverConfig } from './config';

/**
 * Constantes oficiales del plan Play Win PRO.
 * $10.00 USD neto + $0.84 USD tarifa bancaria Whop (5% + $0.30) = $10.84 USD total a cobrar al cliente.
 */
export const PRO_SUBSCRIPTION_NET_USD = 10.00;
export const PRO_SUBSCRIPTION_SURCHARGE_USD = 0.84;
export const PRO_SUBSCRIPTION_TOTAL_USD = 10.84;

export interface WhopCheckoutParams {
  userId: string;
  email: string;
  redirectUrl: string;
}

/**
 * Crea una sesión de Hosted Checkout en Whop para la suscripción fija mensual al Pase PRO ($10.84 USD).
 */
export async function createWhopCheckoutSession({
  userId,
  email,
  redirectUrl,
}: WhopCheckoutParams): Promise<{ purchaseUrl: string }> {
  const apiKey = process.env.WHOP_API_KEY;
  const planId = process.env.WHOP_PLAN_ID;

  // Si Whop API Key está configurada, creamos checkout mediante la API oficial v5
  if (apiKey && apiKey !== 'whop_api_key_here') {
    try {
      const response = await fetch('https://api.whop.com/api/v2/checkouts', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan_id: planId || undefined,
          redirect_url: redirectUrl,
          metadata: {
            userId,
            email,
            type: 'subscription',
            amount: PRO_SUBSCRIPTION_TOTAL_USD.toString(),
          },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const url = data.url || data.purchase_url || data.checkout_url;
        if (url) return { purchaseUrl: url };
      }
    } catch (err: any) {
      console.warn('[Whop API Warning] Fallback a checkout directo:', err.message);
    }
  }

  // Fallback seguro a checkout hosted por URL directa con metadatos
  const baseUrl = process.env.WHOP_CHECKOUT_BASE_URL || 'https://whop.com/checkout';
  const targetPlan = planId || 'playwin-pro-monthly';
  const purchaseUrl = `${baseUrl}/${targetPlan}?metadata[userId]=${encodeURIComponent(
    userId
  )}&metadata[type]=subscription&redirect_url=${encodeURIComponent(
    redirectUrl
  )}`;

  return { purchaseUrl };
}
