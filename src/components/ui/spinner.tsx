import { cn } from "@/lib/utils"

// Midnight Pink: shadcn's Spinner, drawn as a car. `Spinner` is the small one for buttons and inline states (a car
// driving round a dashed track, in the text colour); `PageSpinner` is the large one for full-page and big loading
// areas (a car in the brand colour that rolls in and drives away). Keyframes are in app/globals.css. With
// prefers-reduced-motion both stand still and keep their "Loading" label.

/** Small loader for buttons and inline states: a car driving in circles. Same API as shadcn's Spinner. */
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      role="status"
      aria-label="Loading"
      viewBox="0 0 24 24"
      fill="none"
      className={cn("size-4 shrink-0", className)}
      {...props}
    >
      {/* The track */}
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" strokeDasharray="2.4 2.6" />
      <g
        className="animate-car-orbit motion-reduce:animate-none"
        style={{ transformBox: "view-box", transformOrigin: "12px 12px" }}
      >
        {/* Trail behind the car */}
        <path d="M18.7 18.7A9.5 9.5 0 0 0 21.2 14.5" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M21.5 12.6A9.5 9.5 0 0 0 21 9.1" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" strokeLinecap="round" />
        {/* The car, side on, driving clockwise round the inside of the track (drawn facing right, then mirrored) */}
        <g transform="matrix(-1 0 0 1 24 0)" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M6.8 18.1H7.1A2.1 2.1 0 0 1 11.3 18.1H13.1A2.1 2.1 0 0 1 17.3 18.1H17.6V15.8Q17.6 14.9 16.7 14.8L15.3 14.6L13.8 13Q13.4 12.6 12.8 12.6H10.2Q9.6 12.6 9.2 13.1L8 14.6Q6.8 14.8 6.8 16ZM10.3 14.5L10.9 13.5H12.8L13.7 14.5Z"
          />
          <circle cx="9.2" cy="18.3" r="1.35" />
          <circle cx="15.2" cy="18.3" r="1.35" />
        </g>
      </g>
    </svg>
  )
}

type PageSpinnerProps = React.ComponentProps<"div"> & {
  /** Shown under the car and read by screen readers. */
  label?: string
}

/**
 * Large loader for full-page and big loading areas: a car rolls in, cruises on a moving road and drives away. Body in
 * the brand colour (pink, sky blue in the host portal), glass and speed lines in sky blue, navy tyres.
 */
function PageSpinner({ label = "Loading", className, ...props }: PageSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center justify-center gap-3 text-center", className)}
      {...props}
    >
      <svg viewBox="0 0 280 80" aria-hidden="true" className="w-56 max-w-full overflow-hidden sm:w-64">
        {/* Road: the edge and the moving centre line */}
        <line x1="0" y1="64.5" x2="280" y2="64.5" className="stroke-border" strokeWidth="1.5" />
        <line
          x1="0"
          y1="73"
          x2="280"
          y2="73"
          className="animate-car-road stroke-muted-foreground/40 motion-reduce:animate-none"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="16 12"
        />

        <g className="animate-car-drive motion-reduce:animate-none">
          <g transform="translate(80 14)">
            {/* Speed lines and exhaust behind the car */}
            <g className="animate-car-speed-lines stroke-sky-500 motion-reduce:hidden" strokeWidth="2.5" strokeLinecap="round">
              <line x1="-34" y1="14" x2="-8" y2="14" />
              <line x1="-48" y1="24" x2="-14" y2="24" />
              <line x1="-30" y1="34" x2="-10" y2="34" />
            </g>
            <circle
              cx="-1"
              cy="38"
              r="3.5"
              className="animate-car-puff fill-muted-foreground/40 motion-reduce:hidden"
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            />
            <circle
              cx="-1"
              cy="38"
              r="3.5"
              className="animate-car-puff fill-muted-foreground/40 [animation-delay:-0.35s] motion-reduce:hidden"
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            />

            {/* Shadow */}
            <ellipse cx="61" cy="50" rx="56" ry="2.5" className="fill-foreground/10" />

            {/* Body on its suspension */}
            <g className="animate-car-bob motion-reduce:animate-none">
              <path
                className="fill-brand"
                d="M8 40H17A11 11 0 0 1 39 40H83A11 11 0 0 1 105 40H113Q118 40 118 35V29Q118 23 111 22L93 19L78 8Q75 6 71 6H44Q40 6 38 8L27 18L10 21Q4 22 4 28V36Q4 40 8 40Z"
              />
              {/* Side windows */}
              <path className="fill-sky-100 dark:fill-sky-200" d="M75 18L66.5 9.5H59V18Z" />
              <path className="fill-sky-100 dark:fill-sky-200" d="M55 18V9.5H45.5Q43.5 9.5 42 11L35 18Z" />
              {/* Door line, headlight, tail light */}
              <path d="M57 21V36" className="stroke-midnight-900/25" strokeWidth="1.5" strokeLinecap="round" />
              <rect x="112" y="25" width="6" height="4" rx="1.5" className="fill-sky-200" />
              <rect x="4" y="26" width="3" height="5" rx="1" className="fill-midnight-900/40" />
            </g>

            {/* Wheels */}
            {[28, 94].map((cx) => (
              <g key={cx}>
                <circle
                  cx={cx}
                  cy="40"
                  r="9.5"
                  className="fill-midnight-900 dark:fill-midnight-950 dark:stroke-midnight-400/60"
                  strokeWidth="1.5"
                />
                <g
                  className="animate-car-wheel motion-reduce:animate-none"
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                >
                  <circle cx={cx} cy="40" r="4.5" className="fill-slate-300" />
                  <path
                    d={`M${cx} 35.5V44.5M${cx - 4.5} 40H${cx + 4.5}`}
                    className="stroke-midnight-900/70"
                    strokeWidth="1.5"
                  />
                </g>
              </g>
            ))}
          </g>
        </g>
      </svg>
      <p className="text-body-sm font-medium text-muted-foreground">{label}</p>
    </div>
  )
}

export { PageSpinner, Spinner }
