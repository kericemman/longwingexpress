import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { Heading } from '../../../shared/ui/Heading';
export function FreightQuote() {
  return (
    <section
      className="freight-quote-section"
      id="request-quote"
      aria-labelledby="freight-quote-title"
    >
      <div className="site-container freight-quote-layout">
        <div>
          <p className="eyebrow">REQUEST A FREIGHT QUOTE</p>
          <Heading id="freight-quote-title" className="mt-4">
            What Needs to Move?
          </Heading>
          <p className="mt-5 max-w-xl leading-relaxed text-muted">
            Tell us what you're shipping, where it's going, and when you need it there.
          </p>
          <p className="mt-3 max-w-xl leading-relaxed text-muted">
            Share the details so our cargo team can review your requirements and advise on the next
            step.
          </p>
          <a className="button-primary mt-7" href="/request-quote">
            Request Quote <ArrowUpRightIcon size={18} aria-hidden="true" />
          </a>
        </div>
        <div className="quote-illustration" aria-hidden="true">
          <svg viewBox="0 0 520 390" fill="none">
            <defs>
              <linearGradient
                id="quotePaper"
                x1="100"
                y1="60"
                x2="400"
                y2="350"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#ffffff" />
                <stop offset="1" stopColor="#f2f6f0" />
              </linearGradient>
            </defs>
            <circle cx="270" cy="200" r="160" fill="#e5ede2" />
            <circle cx="270" cy="200" r="125" stroke="#c5d6c4" />
            <path d="M128 90h246v262H128z" fill="#d2dfce" transform="rotate(-8 128 90)" />
            <rect
              x="155"
              y="38"
              width="245"
              height="306"
              rx="14"
              fill="url(#quotePaper)"
              stroke="#bdd2bf"
            />
            <rect x="181" y="67" width="44" height="5" rx="2" fill="#F9A31F" />
            <text
              x="181"
              y="98"
              fontFamily="Inter, sans-serif"
              fontSize="13"
              fontWeight="600"
              fill="#0C8544"
            >
              FREIGHT ENQUIRY
            </text>
            <path d="M181 115h191" stroke="#d8e2d5" />
            <text x="181" y="145" fontFamily="Inter, sans-serif" fontSize="9" fill="#526158">
              ORIGIN
            </text>
            <text x="293" y="145" fontFamily="Inter, sans-serif" fontSize="9" fill="#526158">
              DESTINATION
            </text>
            <rect x="181" y="156" width="78" height="7" rx="3" fill="#cad8c8" />
            <rect x="293" y="156" width="79" height="7" rx="3" fill="#cad8c8" />
            <path d="M270 159h14m-4-4 4 4-4 4" stroke="#0C8544" strokeWidth="1.5" />
            <rect x="181" y="189" width="118" height="6" rx="3" fill="#8cac94" />
            <rect x="181" y="205" width="191" height="5" rx="2" fill="#d9e3d5" />
            <rect x="181" y="220" width="166" height="5" rx="2" fill="#d9e3d5" />
            <rect x="181" y="246" width="118" height="6" rx="3" fill="#8cac94" />
            <rect x="181" y="262" width="191" height="5" rx="2" fill="#d9e3d5" />
            <rect x="181" y="288" width="115" height="30" rx="6" fill="#F9A31F" />
            <path d="M262 305v-9h-9m0 9 9-9" stroke="#17221c" strokeWidth="1.5" />
            <rect x="72" y="266" width="105" height="74" rx="12" fill="#0C8544" />
            <path
              d="m111 298 13 8 13-8-13-8-13 8Zm0 0v16l13 8 13-8v-16m-13 8v16"
              stroke="#e7eee2"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="406" cy="118" r="26" fill="#F9A31F" />
            <path
              d="m395 119 7 7 14-15"
              stroke="#173f2a"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
