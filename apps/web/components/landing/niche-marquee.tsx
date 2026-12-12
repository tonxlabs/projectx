const niches = [
  "Beauty & wellness",
  "Style",
  "Food & drink",
  "Home & living",
  "Outdoors",
  "Travel",
  "Fitness",
  "Parenting",
  "Tech & gadgets",
];

function NicheList({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden}>
      {niches.map((niche) => (
        <li key={niche} className="flex items-center text-[17px] font-medium whitespace-nowrap">
          <span className="px-8">{niche}</span>
          <span className="size-1.5 rounded-full bg-brand" aria-hidden />
        </li>
      ))}
    </ul>
  );
}

/** Ink band with the niches the roster covers, scrolling on a loop. */
export function NicheMarquee() {
  return (
    <section
      aria-label="Creator niches"
      className="relative flex items-center overflow-hidden bg-ink py-7 text-white"
    >
      <p className="relative z-10 hidden shrink-0 bg-ink pr-6 pl-8 text-xs font-semibold tracking-[0.12em] text-brand uppercase md:block lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        Browse by niche
      </p>
      <div className="group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <div className="flex animate-marquee group-hover:[animation-play-state:paused]">
          <NicheList />
          <NicheList hidden />
        </div>
      </div>
    </section>
  );
}
