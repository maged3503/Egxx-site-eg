import { compact, price } from "@/lib/format";

type Level = { price: number; quantity: number; total: number };

/** Demo-only depth generated from the last price; never a live order book. */
export default function MarketDepth({ symbol, close }: { symbol: string; close: number }) {
  const tick = close < 1 ? 0.001 : 0.01;
  const digits = tick === 0.001 ? 3 : 2;
  const round = (value: number) => Number(value.toFixed(digits));
  const bestAsk = round(close + tick);
  const bestBid = round(close);
  const seed = [...symbol].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const qty = (side: number, level: number) => 500 * (2 + ((seed + side * 13 + level * 7) % 17));
  const levels = (side: "ask" | "bid"): Level[] => Array.from({ length: 6 }, (_, index) => {
    const levelPrice = round(side === "ask" ? bestAsk + index * tick : Math.max(tick, bestBid - index * tick));
    const quantity = qty(side === "ask" ? 1 : 0, index);
    return { price: levelPrice, quantity, total: levelPrice * quantity };
  });
  const asks = levels("ask");
  const bids = levels("bid");
  const askQty = asks.reduce((sum, level) => sum + level.quantity, 0);
  const bidQty = bids.reduce((sum, level) => sum + level.quantity, 0);
  const bidShare = Math.round((bidQty / (askQty + bidQty)) * 100);
  const maxQty = Math.max(...asks.map((level) => level.quantity), ...bids.map((level) => level.quantity));

  function Rows({ items, side }: { items: Level[]; side: "ask" | "bid" }) {
    return (
      <div className="overflow-hidden rounded-xl border border-white/10">
        <div className="grid grid-cols-3 gap-2 bg-white/5 px-3 py-2 text-xs text-slate-400">
          <span>السعر</span><span>الكمية</span><span>الإجمالي</span>
        </div>
        {items.map((level, index) => (
          <div key={`${side}-${index}`} className={`relative grid grid-cols-3 gap-2 border-t border-white/5 px-3 py-2 text-sm ${index === 0 ? "bg-white/5 font-bold" : ""}`}>
            <span aria-hidden className={`absolute inset-y-1 left-1 rounded ${side === "ask" ? "bg-rose-500/10" : "bg-emerald-500/10"}`} style={{ width: `${Math.max(10, (level.quantity / maxQty) * 60)}%` }} />
            <span dir="ltr" className={`relative text-right ${side === "ask" ? "text-rose-400" : "text-emerald-400"}`}>{price(level.price)}</span>
            <span dir="ltr" className="relative text-right">{level.quantity.toLocaleString("en-US")}</span>
            <span dir="ltr" className="relative text-right text-xs text-slate-400">{compact(level.total)}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <section className="card !p-0 overflow-hidden" aria-labelledby={`depth-${symbol}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 p-4">
        <div>
          <h2 id={`depth-${symbol}`} className="font-bold">عمق السوق</h2>
          <p className="mt-1 text-xs text-slate-400">أرقام للعرض فقط مشتقة من آخر سعر، وليست أوامر حقيقية أو أسعار تنفيذ.</p>
        </div>
        <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-300">بيانات تجريبية</span>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4">
        <div className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-3">
          <p className="text-xs text-slate-400">أفضل سعر بيع <span dir="ltr">Ask</span></p>
          <p dir="ltr" className="mt-1 text-right text-2xl font-black text-rose-400">{price(bestAsk)}</p>
          <p className="text-xs text-slate-400">{asks[0].quantity.toLocaleString("en-US")} سهم</p>
        </div>
        <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3">
          <p className="text-xs text-slate-400">أفضل سعر شراء <span dir="ltr">Bid</span></p>
          <p dir="ltr" className="mt-1 text-right text-2xl font-black text-emerald-400">{price(bestBid)}</p>
          <p className="text-xs text-slate-400">{bids[0].quantity.toLocaleString("en-US")} سهم</p>
        </div>
      </div>

      <div className="mx-4 mb-4 flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-xs">
        <span className="text-slate-400">فرق السعر التجريبي: <b dir="ltr" className="text-slate-200">{price(bestAsk - bestBid)}</b> ج.م</span>
        <span><b className="text-emerald-400">شراء {bidShare}%</b> · <b className="text-rose-400">بيع {100 - bidShare}%</b></span>
      </div>

      <div className="grid gap-4 px-4 pb-4 md:grid-cols-2">
        <div>
          <h3 className="mb-2 flex items-center justify-between text-sm font-bold text-rose-400"><span>أوامر البيع</span><span className="text-xs font-normal text-slate-400">الأول = أفضل بيع</span></h3>
          <Rows items={asks} side="ask" />
        </div>
        <div>
          <h3 className="mb-2 flex items-center justify-between text-sm font-bold text-emerald-400"><span>أوامر الشراء</span><span className="text-xs font-normal text-slate-400">الأول = أفضل شراء</span></h3>
          <Rows items={bids} side="bid" />
        </div>
      </div>
      <p className="border-t border-white/10 px-4 py-3 text-xs text-slate-500">لا تستخدم هذا العمق التجريبي في قرار تداول. عمق السوق الحقيقي يحتاج مزود بيانات لحظي مرخص.</p>
    </section>
  );
}
