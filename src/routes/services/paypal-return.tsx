import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { capturePaypalServiceOrderFn, getPage } from "@/lib/news/api-functions";

export const Route = createFileRoute("/services/paypal-return")({
  validateSearch: (s: Record<string, any>) => ({
    token: typeof s.token === "string" ? s.token : "",
  }),
  loader: async () => {
    const page = await getPage({ data: "about" });
    return { chrome: page?.chrome };
  },
  component: PaypalReturnPage,
});

function PaypalReturnPage() {
  const { chrome } = Route.useLoaderData();
  const { token } = Route.useSearch();
  const [msg, setMsg] = useState("Confirming PayPal payment…");
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!token) {
      setMsg("Missing PayPal token.");
      return;
    }
    void (async () => {
      try {
        const res = await capturePaypalServiceOrderFn({ data: { paypalOrderId: token } });
        if (res.status === "COMPLETED") {
          setOk(true);
          setMsg("Payment confirmed. You can return to the CV builder and download your file.");
        } else if (res.status === "AWAITING_APPROVAL") {
          setOk(true);
          setMsg("Payment received. Once our team approves it, your CV will be emailed to you.");
        } else {
          setMsg(`PayPal status: ${res.status}. If you completed payment, the desk will confirm shortly.`);
        }
      } catch (e) {
        setMsg(e instanceof Error ? e.message : "Could not capture PayPal payment.");
      }
    })();
  }, [token]);

  /* chrome optional — SiteFrame supplies defaults */
  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-lg py-12 text-center">
        <h1 className="font-serif text-3xl">{ok ? "Payment successful" : "PayPal"}</h1>
        <p className="mt-4 text-mute">{msg}</p>
        <Link to="/services/cv-builder" className="mt-8 inline-block font-semibold text-claret">
          Back to CV builder
        </Link>
        <Link to="/services" className="mt-4 block text-sm text-mute">
          All services
        </Link>
      </div>
    </SiteFrame>
  );
}
