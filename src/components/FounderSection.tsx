import {
  CONSULTANT_NAME,
  CONSULTANT_PHONE_DISPLAY,
  FOUNDER_IMAGE,
  GROUP_TRAVELERS_IMAGE,
  WHATSAPP_BASE_URL,
} from '../data/packages';
import { ResilientImage } from './ResilientImage';

export function FounderSection() {
  return (
    <section
      id="group-trips"
      className="py-10 md:py-16 bg-light-surface-container-low border-t border-light-outline-variant"
    >
      <div className="max-w-6xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        <div className="lg:col-span-6">
          <div className="rounded overflow-hidden border border-light-outline-variant h-52 sm:h-64 lg:h-80 bg-light-surface-container">
            <ResilientImage
              src={GROUP_TRAVELERS_IMAGE.url}
              alt={GROUP_TRAVELERS_IMAGE.alt}
              fallbackTitle="75+ Travelers Per Batch"
              iconName="groups"
            />
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-4">
          <h2 className="font-headline text-[26px] leading-[32px] md:text-[34px] md:leading-[40px] tracking-[-0.25px] font-bold text-light-on-surface text-balance">
            Travel • Experience • Explore • Together
          </h2>

          <p className="font-body text-[14px] leading-[22px] md:text-[15px] md:leading-[24px] text-light-on-surface-variant">
            Join 75+ travelers per batch with end-to-end support from your boarding city to the mountains and back.
          </p>

          <a
            href={WHATSAPP_BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex items-center justify-between gap-4 hover:border-light-outline transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-light-outline-variant bg-light-surface-container">
                <ResilientImage
                  src={FOUNDER_IMAGE.url}
                  alt={FOUNDER_IMAGE.alt}
                  className="w-full h-full object-cover object-top"
                  fallbackTitle="SK"
                  iconName="person"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <h3 className="font-headline text-base font-semibold text-light-on-surface truncate">
                  Managed by {CONSULTANT_NAME}
                </h3>
                <p className="font-body text-[13px] text-light-on-surface-variant truncate">
                  Trip Consultant · {CONSULTANT_PHONE_DISPLAY}
                </p>
              </div>
            </div>
            <span
              className="material-symbols-outlined text-light-primary shrink-0"
              aria-hidden="true"
            >
              arrow_outward
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
