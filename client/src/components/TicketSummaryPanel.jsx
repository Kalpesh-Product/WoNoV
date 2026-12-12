import React from "react";

const TicketSummaryPanel = ({ title, total, icon: HeaderIcon, cards, loading }) => (
  <section className="h-full overflow-hidden rounded-2xl bg-white shadow-[0_2px_5px_rgba(0,0,0,0.12)] ring-1 ring-[#e7eef7]">
    <header className="relative flex min-h-[58px] items-center gap-3 overflow-hidden bg-[#E8EBEF] px-5 py-3 text-[#17212f]">
      {HeaderIcon && (
        <span className="relative z-10 flex h-8 w-11 shrink-0 items-center justify-start border-r border-[#cbd5e1] pr-3 text-[#0A2472]">
          <HeaderIcon sx={{ fontSize: 25 }} />
        </span>
      )}
      <h2 className="relative z-10 min-w-0 flex-1 truncate text-mobileTitle font-pmedium uppercase lg:text-widgetTitle">
        {title}
      </h2>
      <span className="relative z-10 min-w-[58px] rounded-xl bg-[#e9f3ff] px-3 py-1 text-center text-base font-bold leading-6 text-[#064788]">
        {total ?? 0}
      </span>
    </header>

    <div className={`grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 ${cards.length === 4 ? "xl:grid-cols-4" : cards.length === 3 ? "xl:grid-cols-3" : "xl:grid-cols-2"}`}>
      {cards.map(({ label, value, icon: Icon, color, background }) => (
        <article
          key={label}
          className="flex min-h-[132px] flex-col items-center justify-center rounded-xl border border-[#e9eff7] px-3 py-3 shadow-[0_2px_5px_rgba(0,0,0,0.12)]"
          style={{ backgroundColor: background }}
        >
          {loading ? (
            <>
              <span className="mb-2 h-8 w-8 animate-pulse rounded-full bg-slate-200" />
              <span className="mb-2 h-8 w-12 animate-pulse rounded bg-slate-200" />
              <span className="h-6 w-28 animate-pulse rounded-full bg-slate-200" />
            </>
          ) : (
            <>
              <span className="mb-1 flex h-9 w-9 items-center justify-center rounded-xl" style={{ color, backgroundColor: `${color}12` }}>
                {Icon && <Icon sx={{ fontSize: 25 }} />}
              </span>
              <span className="text-[30px] font-bold leading-9" style={{ color }}>
                {value ?? 0}
              </span>
              <span className="mt-1 rounded-full bg-[#e9eef5] px-3 py-1 text-center text-xs font-medium leading-4 text-[#1e3d73]">
                {label}
              </span>
            </>
          )}
        </article>
      ))}
    </div>
  </section>
);

export default TicketSummaryPanel;
