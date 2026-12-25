"use client";

import { useState } from "react";
import { AuthenticatedCheckoutLink, purchasesEnabled } from "@/components/AuthenticatedCheckoutLink";
import { pricingPlans } from "@/lib/catalog";

const checkoutUrl = "https://buy.stripe.com/8x29ALdMMeKmcSs60q1wY01";

export function License() {
  const [planId, setPlanId] = useState<(typeof pricingPlans)[number]["id"]>(pricingPlans[0].id);

  return (
    <section className="z-license" id="licencia" data-thread="#d3202a" data-thread-x="0.5" data-thread-y="0">
      <svg className="z-stitched" aria-hidden="true">
        <rect x="1.5" y="1.5" rx="7" />
      </svg>
      <div>
        <h2>Una licencia para todo lo premium</h2>
        <p>
          Con la misma licencia usas Zentux v7 y Optimizer Pro. Macro se sumará cuando esté listo, sin pagar aparte.
        </p>
      </div>
      <div>
        <fieldset className="z-plans">
          <legend className="sr-only">Duración de la licencia</legend>
          {pricingPlans.map((plan) => (
            <label key={plan.id}>
              <input type="radio" name="plan" value={plan.id} checked={plan.id === planId} onChange={() => setPlanId(plan.id)} />
              <span>{plan.label}</span>
              <strong>{plan.price}</strong>
            </label>
          ))}
        </fieldset>
        {purchasesEnabled ? (
          <>
            <div className="z-actions">
              <AuthenticatedCheckoutLink href={checkoutUrl} planId={planId} className="z-button">
                Suscribirme con Stripe
              </AuthenticatedCheckoutLink>
              <AuthenticatedCheckoutLink href="#paypal" planId={planId} provider="paypal" className="z-button z-button-quiet">
                Pagar una vez con PayPal
              </AuthenticatedCheckoutLink>
            </div>
            <p className="z-note">Precios en USD. Stripe se renueva solo hasta que canceles; PayPal es un pago único.</p>
          </>
        ) : (
          <p className="z-paused">
            Las compras están en pausa por ahora. Si ya tienes una licencia, puedes seguir descargando tus programas.
          </p>
        )}
      </div>
    </section>
  );
}
