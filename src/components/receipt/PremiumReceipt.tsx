import { som, type PublicReceipt, type ReceiptLabels } from "@/components/receipt/ThermalReceipt";

/**
 * The phone / PDF e-receipt: the same frozen record as the thermal slip (ThermalReceipt), laid out like a
 * printed invoice -- brand header, order and branch details, an itemised table, totals, and a verification
 * panel (QR to this page + the server's check code). Amounts come only from the receipt snapshot.
 * The tax-office block appears only when a fiscal provider really registered the receipt.
 */

export type PremiumLabels = ReceiptLabels &
  Record<
    | "eReceipt" | "tagline" | "orderNo" | "branch" | "fulfilment" | "courier" | "pickupWay" | "gift" | "free" | "paid" | "item" | "qty" | "price"
    | "sum" | "verifyTitle" | "verifyCode" | "verifyHint" | "seller" | "hours" | "fiscalTitle" | "fiscalOpen" | "issuedBy" | "earnedHint",
    string
  >;

export type RichReceipt = PublicReceipt & {
  seller: PublicReceipt["seller"] & { website?: string | null; telegram?: string | null; hours?: string | null };
  items: (PublicReceipt["items"][number] & { gift?: boolean })[];
  verify_code?: string | null;
  source?: string;
  order_number?: string | null;
  order?: { number: string; method: "delivery" | "pickup"; branch: string | null; city: string | null; carrier: string | null } | null;
  vat?: { payer: boolean; rate: string; amount: string } | null;
  requisites?: { legal_name: string; tin: string; address: string; phone: string } | null;
  footer?: string | null;
  fiscal?: { number: string; sign: string; terminal_id: string; url: string; at: string | null } | null;
};

function when(iso: string | null): string {
  if (!iso) return "—";
  const t = new Date(new Date(iso).toLocaleString("en-US", { timeZone: "Asia/Tashkent" }));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(t.getDate())}.${p(t.getMonth() + 1)}.${t.getFullYear()} · ${p(t.getHours())}:${p(t.getMinutes())}`;
}

function Meta({ k, v }: { k: string; v: string | null | undefined }) {
  if (!v) return null;
  return (
    <div className="pr-meta-cell">
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

export default function PremiumReceipt({ r, l, qrSvg, url, brand }: { r: RichReceipt; l: PremiumLabels; qrSvg: string; url: string; brand: string }) {
  const cur = r.currency === "UZS" ? "so'm" : r.currency;
  const discount = Number(r.discount);
  const coins = Number(r.coins);
  const delivery = Number(r.delivery);
  const method = (m: string) => l[`method.${m}` as keyof ReceiptLabels] ?? m;
  const refunded = r.status === "refunded";
  const order = r.order;
  const way = order ? (order.method === "pickup" ? l.pickupWay : [l.courier, order.carrier, order.city].filter(Boolean).join(" · ")) : null;
  const legal = r.requisites?.legal_name ? r.requisites : null;

  return (
    <article className="pr" aria-label={`${l.eReceipt} ${r.number}`}>
      <header className="pr-head">
        <div className="pr-brand">
          {/* eslint-disable-next-line @next/next/no-img-element -- plain img: must render identically in the saved PDF */}
          <img src="/pwa/icon-192.png" alt="" width={46} height={46} className="pr-logo" />
          <div>
            <div className="pr-brand-name">{brand.toUpperCase()}</div>
            <div className="pr-brand-tag">{l.tagline}</div>
          </div>
        </div>
        <div className="pr-doc">
          <div className="pr-doc-kind">{l.eReceipt}</div>
          <div className="pr-doc-no">{r.number}</div>
          <div className={`pr-status${refunded ? " pr-status-bad" : ""}`}>{refunded ? l.refunded : `✓ ${l.paid}`}</div>
        </div>
      </header>

      <dl className="pr-meta">
        <Meta k={l.date} v={when(r.issued_at)} />
        <Meta k={l.orderNo} v={order?.number ?? r.order_number ?? null} />
        <Meta k={l.fulfilment} v={way} />
        <Meta k={l.branch} v={order?.branch ?? (r.kassa && r.source === "pos" ? r.kassa : null)} />
        <Meta k={l.cashier} v={r.cashier} />
        <Meta k={l.payment} v={r.payments.length > 1 ? r.payments.map((p) => method(p.method)).join(" + ") : method(r.payment_method)} />
        <Meta k={l.customer} v={r.customer ? [r.customer.name, r.customer.phone].filter(Boolean).join(" · ") : null} />
      </dl>

      <table className="pr-items">
        <thead>
          <tr>
            <th className="pr-c-name">{l.item}</th>
            <th className="pr-c-num">{l.qty}</th>
            <th className="pr-c-num pr-hide-sm">{l.price}</th>
            <th className="pr-c-num">{l.sum}</th>
          </tr>
        </thead>
        <tbody>
          {r.items.map((it, i) => (
            <tr key={i}>
              <td className="pr-c-name">
                <div className="pr-item-name">
                  {it.name}
                  {it.gift && <span className="pr-gift">🎁 {l.gift}</span>}
                </div>
                {(it.variant_label || it.sku) && <div className="pr-item-sub">{[it.variant_label, it.sku && `Art. ${it.sku}`].filter(Boolean).join(" · ")}</div>}
                <div className="pr-item-sub pr-show-sm">{it.gift ? l.free : `${som(it.unit_price)} × ${it.quantity}`}</div>
              </td>
              <td className="pr-c-num">{it.quantity}</td>
              <td className="pr-c-num pr-hide-sm">{it.gift ? "—" : som(it.unit_price)}</td>
              <td className="pr-c-num pr-strong">{it.gift ? l.free : som(it.line_total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pr-totals">
        <div className="pr-row"><span>{l.subtotal} · {r.item_count} {l.pcs}</span><span>{som(r.subtotal)}</span></div>
        {discount > 0 && <div className="pr-row pr-minus"><span>{l.discount}</span><span>−{som(discount)}</span></div>}
        {coins > 0 && <div className="pr-row pr-minus"><span>{l.coins}</span><span>−{som(coins)}</span></div>}
        {(delivery > 0 || order?.method === "delivery") && (
          <div className="pr-row"><span>{l.delivery}</span><span>{delivery > 0 ? som(delivery) : l.free}</span></div>
        )}
        <div className="pr-grand">
          <span>{l.total}</span>
          <span>
            {som(r.total)} <small>{cur}</small>
          </span>
        </div>
        {r.vat?.payer && Number(r.vat.amount) > 0 && (
          <div className="pr-row pr-muted"><span>{l.vat} {Number(r.vat.rate)}%</span><span>{som(r.vat.amount)}</span></div>
        )}
        {r.coins_earned > 0 && (
          <div className="pr-earned">
            <span>🪙 {l.earned}</span>
            <span>+{som(r.coins_earned)} · {l.earnedHint}</span>
          </div>
        )}
        {r.refunds.length > 0 && (
          <div className="pr-refunds">
            <div className="pr-strong">{l.returns}</div>
            {r.refunds.map((x) => (
              <div className="pr-row pr-minus" key={x.number}><span>{x.number} · {x.items} {l.pcs}</span><span>−{som(x.value)}</span></div>
            ))}
          </div>
        )}
      </div>

      <section className="pr-verify">
        <div className="pr-qr" dangerouslySetInnerHTML={{ __html: qrSvg }} />
        <div className="pr-verify-text">
          <div className="pr-verify-title">🛡 {l.verifyTitle}</div>
          {r.verify_code && (
            <div className="pr-code">
              <span>{l.verifyCode}</span>
              <strong>{r.verify_code}</strong>
            </div>
          )}
          <p>{l.verifyHint}</p>
          <div className="pr-url">{url}</div>
        </div>
      </section>

      {r.fiscal && (
        <section className="pr-fiscal">
          <div className="pr-strong">{l.fiscalTitle}</div>
          <div className="pr-item-sub">FM {r.fiscal.terminal_id} · № {r.fiscal.number} · {r.fiscal.sign}</div>
          {r.fiscal.url && <a href={r.fiscal.url} target="_blank" rel="noopener noreferrer">{l.fiscalOpen} →</a>}
        </section>
      )}

      <footer className="pr-foot">
        <div className="pr-foot-thanks">{l.thanks}</div>
        <div>{l.keep}</div>
        <div className="pr-seller">
          <strong>{legal ? legal.legal_name : r.seller.name}</strong>
          {legal?.tin && <span>STIR {legal.tin}</span>}
          {(legal?.address || r.seller.address) && <span>{legal?.address || r.seller.address}</span>}
          <span>{[legal?.phone || r.seller.phone, r.seller.website, r.seller.telegram && `t.me/${r.seller.telegram}`].filter(Boolean).join(" · ")}</span>
          {r.seller.hours && <span>{l.hours}: {r.seller.hours}</span>}
        </div>
        {r.footer && r.footer !== l.thanks && <div className="pr-muted">{r.footer}</div>}
      </footer>
    </article>
  );
}

export const PREMIUM_CSS = `
.pr{--pr-ink:#0f172a;--pr-muted:#64748b;--pr-line:#e2e8f0;--pr-gold:#b8860b;--pr-green:#059669;background:#fff;color:var(--pr-ink);border-radius:18px;overflow:hidden;width:100%;font-family:var(--font-sans),"Segoe UI",Roboto,Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;box-shadow:0 30px 60px -20px #000c,0 0 0 1px #ffffff14}
.pr *{box-sizing:border-box}
.pr-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;padding:18px 18px 16px;background:linear-gradient(135deg,#0b0b0c,#1c1917 60%,#292524);color:#fff;position:relative}
.pr-head:after{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,#d4a63a,#f5d77a,#b8860b)}
.pr-brand{display:flex;gap:10px;align-items:center;min-width:0}
.pr-logo{border-radius:12px;flex:none}
.pr-brand-name{font-weight:900;letter-spacing:.2em;font-size:15px}
.pr-brand-tag{font-size:11px;color:#d6d3d1}
.pr-doc{text-align:right;flex:none}
.pr-doc-kind{font-size:10px;letter-spacing:.16em;color:#f5d77a;font-weight:800}
.pr-doc-no{font-size:16px;font-weight:800;font-variant-numeric:tabular-nums;margin-top:2px}
.pr-status{display:inline-block;margin-top:6px;padding:3px 9px;border-radius:999px;background:#05966922;border:1px solid #34d39955;color:#6ee7b7;font-size:11px;font-weight:800}
.pr-status-bad{background:#ef444422;border-color:#f8717166;color:#fca5a5}
.pr-meta{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;margin:0;padding:16px 18px;border-bottom:1px solid var(--pr-line);background:#f8fafc}
.pr-meta-cell{min-width:0}
.pr-meta dt{font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--pr-muted);font-weight:700}
.pr-meta dd{margin:1px 0 0;font-weight:700;overflow-wrap:anywhere}
.pr-items{width:100%;border-collapse:collapse;margin:4px 0 0}
.pr-items th{font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--pr-muted);font-weight:700;padding:10px 6px 8px;border-bottom:1px solid var(--pr-line);text-align:left}
.pr-items td{padding:10px 6px;border-bottom:1px dashed var(--pr-line);vertical-align:top}
.pr-items th:first-child,.pr-items td:first-child{padding-left:18px}
.pr-items th:last-child,.pr-items td:last-child{padding-right:18px}
.pr-c-num{text-align:right!important;white-space:nowrap;font-variant-numeric:tabular-nums}
.pr-item-name{font-weight:700;overflow-wrap:anywhere}
.pr-item-sub{font-size:11.5px;color:var(--pr-muted);overflow-wrap:anywhere}
.pr-gift{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:10.5px;font-weight:800;vertical-align:1px}
.pr-strong{font-weight:800}
.pr-show-sm{display:none}
.pr-totals{padding:12px 18px 14px}
.pr-row{display:flex;justify-content:space-between;gap:10px;padding:3px 0;font-variant-numeric:tabular-nums}
.pr-minus span:last-child{color:var(--pr-green);font-weight:700}
.pr-muted{color:var(--pr-muted)}
.pr-grand{display:flex;justify-content:space-between;align-items:baseline;margin-top:8px;padding-top:10px;border-top:2px solid var(--pr-ink);font-weight:900;font-size:15px}
.pr-grand span:last-child{font-size:22px;font-variant-numeric:tabular-nums}
.pr-grand small{font-size:13px;font-weight:700}
.pr-earned{display:flex;justify-content:space-between;gap:10px;margin-top:10px;padding:8px 10px;border-radius:10px;background:#fffbeb;border:1px solid #fde68a;color:#92400e;font-weight:700;font-size:12px}
.pr-refunds{margin-top:10px}
.pr-verify{display:flex;gap:14px;align-items:center;margin:0 18px;padding:14px;border-radius:14px;border:1px solid var(--pr-line);background:linear-gradient(180deg,#f8fafc,#fff)}
.pr-qr{width:96px;height:96px;flex:none;padding:6px;background:#fff;border-radius:8px;border:1px solid var(--pr-line)}
.pr-qr svg{width:100%;height:100%;display:block}
.pr-verify-text{min-width:0}
.pr-verify-title{font-weight:800}
.pr-code{display:inline-flex;gap:8px;align-items:baseline;margin:4px 0 2px;padding:2px 8px;border-radius:8px;background:#0f172a;color:#fff;font-size:11px}
.pr-code strong{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;letter-spacing:.08em;color:#f5d77a}
.pr-verify-text p{margin:4px 0 0;font-size:11px;color:var(--pr-muted)}
.pr-url{font-size:10.5px;color:var(--pr-muted);overflow-wrap:anywhere;margin-top:2px;font-family:ui-monospace,Menlo,Consolas,monospace}
.pr-fiscal{margin:12px 18px 0;padding:10px 12px;border-radius:12px;border:1px solid #bfdbfe;background:#eff6ff}
.pr-fiscal a{font-weight:700;color:#1d4ed8;font-size:12px}
.pr-foot{padding:16px 18px 20px;text-align:center;font-size:11.5px;color:var(--pr-muted)}
.pr-foot-thanks{font-size:14px;font-weight:800;color:var(--pr-ink);margin-bottom:2px}
.pr-seller{display:flex;flex-direction:column;gap:1px;margin:12px 0 6px;padding-top:12px;border-top:1px solid var(--pr-line)}
.pr-seller strong{color:var(--pr-ink)}
@media (max-width:420px){
  .pr-hide-sm{display:none}
  .pr-show-sm{display:block}
  .pr-meta{grid-template-columns:1fr 1fr}
  .pr-qr{width:84px;height:84px}
}
@media print{
  .pr{box-shadow:none;border-radius:0;font-size:12px}
  .pr-head{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .pr-meta,.pr-earned,.pr-gift,.pr-code,.pr-status,.pr-verify{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .pr-hide-sm{display:table-cell!important}
  .pr-show-sm{display:none!important}
}
`;
