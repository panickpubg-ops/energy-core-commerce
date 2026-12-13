import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { actions, money, useDb } from "@/lib/db";
import { Field, PageTitle } from "@/components/site/Field";
import { OrderTimeline } from "@/components/site/OrderStatus";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { whatsappConfirmationUrl } from "@/lib/payment-links";
import { canUseSignedInOrderFlow } from "@/lib/order-access";
import { Link } from "@tanstack/react-router";
import { useSession } from "@/lib/db";
import type { Order } from "@/lib/types";

type S = { number?: string | undefined; placed?: boolean | undefined };
type Tracked = NonNullable<Awaited<ReturnType<typeof actions.trackOrder>>>;

export const Route = createFileRoute("/track")({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  validateSearch: (s: any): S => ({ number: typeof s.number === "string" ? s.number : undefined, placed: s.placed ? true : undefined }),
  head: () => ({ meta: [{ title: "Track your order — Voltarc" }, { name: "description", content: "View your order progress and shipment updates in your Voltarc account." }, { property: "og:title", content: "Track order — Voltarc" }, { property: "og:description", content: "View your Voltarc order progress and shipment updates." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: T,
});

function T() {
  const s = Route.useSearch();
  const { whatsappNumber, sessionReady } = useDb((state) => ({ whatsappNumber: state.config.payments.whatsappNumber, sessionReady: state.sessionReady }));
  const user = useSession();
  const [number, setNumber] = useState(s.number ?? "");
  const [res, setRes] = useState<Tracked | null | "none">(null);
  const [busy, setBusy] = useState(false);

  const lookup = async () => {
    if (!canUseSignedInOrderFlow(user?.id) || !number.trim()) return;
    setBusy(true);
    try { setRes((await actions.trackOrder(number.trim())) ?? "none"); }
    catch { setRes("none"); }
    finally { setBusy(false); }
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (sessionReady && user && s.number) void lookup(); }, [sessionReady, user?.id, s.number]);

  if (!sessionReady) return <div className="mx-auto max-w-3xl px-4 py-12"><p className="text-sm text-muted-foreground">Checking your account…</p></div>;

  if (!canUseSignedInOrderFlow(user?.id)) {
    const signInSearch = { redirect: "/track" as const, ...(s.number ? { number: s.number } : {}), ...(s.placed ? { placed: true } : {}) };
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <PageTitle title="Sign in to track your order">Order progress and shipping details are available to the account that placed the order.</PageTitle>
        <Button asChild className="mt-8"><Link to="/auth" search={signInSearch}>Sign in or create an account</Link></Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <PageTitle title={s.placed ? "Thank you — order confirmed" : "Track your order"}>
        {s.placed && `Order ${s.number ?? ""} has been placed. You can check its progress here anytime.`}
      </PageTitle>
      <form onSubmit={(e) => { e.preventDefault(); void lookup(); }} className="mt-8 grid items-end gap-4 sm:grid-cols-[1fr_auto]">
        <Field label="Order number" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="VA-10500" />
        <Button disabled={busy}>{busy ? "Checking…" : "Track"}</Button>
      </form>
      {res === "none" && <p className="mt-6 text-sm text-destructive">We couldn't find an order with that number and email.</p>}
      {res && res !== "none" && (
        <div className="mt-8 rounded-3xl border bg-card p-6">
          <div className="flex justify-between"><b>{res.number}</b><span>{money(res.total)}</span></div>
          <div className="mt-6"><OrderTimeline order={{ status: res.status, timeline: res.timeline } as unknown as Order} /></div>
          {res.trackingNumber && <p className="mt-4 font-mono text-sm">{res.carrier} · {res.trackingNumber}</p>}
          {whatsappConfirmationUrl(whatsappNumber, `Hello, I would like to confirm payment for order ${res.number} (${money(res.total)}).`) && (
            <Button asChild className="mt-5">
              <a href={whatsappConfirmationUrl(whatsappNumber, `Hello, I would like to confirm payment for order ${res.number} (${money(res.total)}).`) ?? undefined} target="_blank" rel="noopener noreferrer">
                <MessageCircle /> Confirm payment on WhatsApp
              </a>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
