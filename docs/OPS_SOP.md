# alamanca — Daily operations SOP

Manual playbook for running the Jomashop proxy-buy service until automation is added.

## Daily admin checklist (15–20 min)

1. **Update USD → AZN rate** in Admin → Settings  
   - Check [CBAR official rate](https://www.cbar.az/currency/rates)  
   - Add a small buffer (0.02–0.05 ₼) for FX volatility  
   - Save and verify homepage footer shows the new rate  

2. **Spot-check top SKUs** (3–5 bestsellers)  
   - Open each product’s Jomashop URL from Admin → Products  
   - Compare USD price; if change > 5%, update `usd` in admin  
   - Set stock to `low` or `out` if Jomashop shows unavailable  

3. **Process paid orders** (`status: ordered`)  
   - Target: purchase on Jomashop within **24 hours** of payment  
   - Verify final Jomashop price ≤ catalog price + 5%  
   - If price jumped > 5%, call customer before buying  

4. **Update tracking** within **2 hours** of each milestone  
   - `purchased` — same day as Jomashop order  
   - `shipped` — add carrier + tracking number  
   - `customs` — parcel landed in Baku  
   - `delivery` — handed to local courier  
   - `delivered` — customer signed  

## Jomashop purchase workflow

1. Open order in Admin → Orders  
2. Confirm payment status is **paid**  
3. Open each product’s Jomashop link  
4. Purchase to your US forwarder address  
5. Save Jomashop order # in admin note (internal)  
6. Set status → **Purchased from Jomashop**  
7. Customer receives SMS/WhatsApp automatically  

## Price dispute handling

| Situation | Action |
|-----------|--------|
| Jomashop +5% vs catalog | Call customer; offer pay difference or cancel with full refund |
| Customer claims wrong bottle | Compare Jomashop SKU vs order; replace if our error |
| Customs delay > 21 days | Proactive WhatsApp update; no extra charge |
| Payment failed but customer says paid | Check gateway dashboard; reconcile `paymentRef` |

## Unit economics review (weekly)

```
Revenue  = product AZN + customs fee
Costs    = Jomashop USD + US ship + forwarder + AZ duty + courier + gateway fee (~2%) + FX spread
Target   = 15–25% gross margin on niche; higher flat markup on budget EDTs
```

## Notifications

Configured via `.env`:

- `TWILIO_*` — SMS and WhatsApp to customers on payment + status changes  
- `NOTIFY_WHATSAPP_NUMBER` — admin alert on new paid order  

If Twilio is not configured, messages are logged to the API console (development).

## Staging / go-live test

Run before soft launch:

```bash
npm run db:setup
npm run dev:all
npm run test:e2e
```

Manual test: browse → cart → checkout → mock payment → admin status update → `/track`.
