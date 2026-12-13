interface InclusionItem {
  icon: string;
  title: string;
  description: string;
}

const INCLUSIONS: InclusionItem[] = [
  {
    icon: 'train',
    title: 'Round-Trip Train',
    description: 'Sleeper & 3AC tickets included.',
  },
  {
    icon: 'hotel',
    title: '3-Star Stays',
    description: 'Verified scenic hotels.',
  },
  {
    icon: 'restaurant',
    title: 'Meals Included',
    description: 'Daily breakfast & dinner.',
  },
  {
    icon: 'directions_car',
    title: 'Rent-a-Car',
    description: 'Guided sightseeing & cabs.',
  },
];

export function InclusionsSection() {
  return (
    <section
      id="inclusions"
      className="py-10 md:py-16 bg-light-surface-container-low border-y border-light-outline-variant"
    >
      <div className="max-w-6xl mx-auto px-4 md:px-6 flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[44px] tracking-[-0.25px] md:tracking-[-0.5px] font-bold text-light-on-surface">
            Everything handled in one package
          </h2>
          <p className="font-body text-[13px] md:text-[15px] text-light-on-surface-variant">
            Four essentials included in every trip.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 items-stretch">
          {INCLUSIONS.map((item) => (
            <div
              key={item.title}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 md:p-5 flex flex-col gap-2 h-full"
            >
              <span
                className="material-symbols-outlined text-xl text-light-primary"
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <h3 className="font-headline text-base font-semibold text-light-on-surface">
                {item.title}
              </h3>
              <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
