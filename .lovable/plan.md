# Order security, quotation PDF, and custom pack builder

## Scope
Deliver the three agreed improvements in sequence, using the existing external Supabase project and PKR catalog. No Lovable Cloud, payment-provider setup, or unrelated launch recommendations are included.

## Steps
1. **Secure order tracking:** Require customers to sign in before checkout and tracking. Tie every order lookup to the signed-in user's `user_id`; remove anonymous execution of the tracking lookup and update both the base schema and the existing-install upgrade SQL. Keep order pricing and stock enforcement in the existing SQL order function.
2. **Downloadable quotation:** Add a branded, itemized PKR quotation download from cart and checkout, reflecting the current cart, coupon, shipping, and tax estimate. It is an estimate only and does not create an order or charge a customer.
3. **Custom battery pack builder:** Add a storefront page using available cell/BMS catalog products and the existing builder settings. Show a clearly labeled estimate and assembly lead time, plus a WhatsApp request-for-confirmation action; do not convert the estimate into an order automatically. Add tests for the pure sizing/pricing calculations.

## Technical details
- Keep Supabase access in the existing data layer and keep the order lookup scoped by `auth.uid()` in SQL, not just by hiding the page.
- Keep calculator math in a tested pure module; read builder configuration through the existing store settings flow.
- Add the builder to existing storefront navigation and preserve the current design tokens and PKR formatting.
