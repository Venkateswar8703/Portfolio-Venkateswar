import { CSSProperties } from "react";

const colors = [
  "255,130,60",
  "178,158,255",
  "77,218,191",
  "252,146,98",
  "107,193,255",
  "249,135,186",
  "104,154,255",
  "170,125,240",
];
const series = (n: number) => Array.from({ length: n }, (_, i) => i);

function Drawing({ id }: { id: number }) {
  const glass = `url(#glass${id})`;
  if (id === 0)
    return (
      <g transform="translate(300 146) rotate(-6)">
        {series(4).map((i) => (
          <g className="pane" key={i} style={{ "--layer": i - 1.5 } as CSSProperties}>
            <g className="sheet" style={{ animationDelay: `${i * -0.4}s` }}>
              <g transform={`translate(0 ${56 - i * 35}) matrix(.88 .39 -.81 .43 0 0)`}>
                <rect x="-90" y="-67" width="180" height="134" rx="10" fill="#2b1007" />
                <rect x="-90" y="-67" width="180" height="134" rx="10" fill={glass} strokeWidth="1.7" />
                {i === 3 && (
                  <g stroke="white" opacity=".92" strokeWidth="3.2">
                    <path d="M-65 -39h35 M-65 -20h130 M-65 -5H43 M-65 10H22 M-65 25H0" />
                    <circle cx="45" cy="29" r="22" fill="#e7500d" />
                    <path d="M35 28l7 8 14 -16" />
                  </g>
                )}
              </g>
            </g>
          </g>
        ))}
      </g>
    );
  if (id === 1)
    return (
      <g transform="translate(0 -12)">
        {series(32).map((i) => (
          <path
            key={i}
            d={`M-10 ${240 + i * 2} C90 ${230 + i * 2} 119 ${65 + i * 6} 210 ${150 + i * 3} S338 ${182 - i * 2} 388 ${110 + i * 2.5} S500 ${90 + i * 5} 620 ${22 + i * 1.7}`}
            opacity={1 - i * 0.028}
            strokeWidth={i === 0 ? 2 : 0.85}
          />
        ))}
        {series(13).map((i) => (
          <path d={`M${60 + i * 40} 38v232`} opacity=".16" key={i} strokeDasharray="3 6" />
        ))}
        <path
          className="trace"
          d="M-10 240 C90 230 119 65 210 150 S338 182 388 110 S500 90 620 22"
          stroke="white"
          strokeWidth="2.6"
          pathLength="1"
          strokeDasharray=".13 .87"
        />
        <path d="M388 110V257" strokeDasharray="4 5" stroke="#fff" />
        <circle cx="388" cy="110" r="6" fill="white" />
        <circle className="signal" cx="388" cy="110" r="17" />
      </g>
    );
  if (id === 2)
    return (
      <g transform="translate(300 141)">
        {series(14).map((i) => (
          <path
            key={i}
            transform={`translate(${-20 + i * 2.4} ${10 - i}) scale(.87 1)`}
            d="M0 -98 Q55 -69 98 -66 V-11 Q98 68 0 109 Q-98 68 -98 -11 V-66 Q-55 -69 0 -98Z"
            fill={i === 13 ? glass : "#092228"}
            opacity={0.26 + i * 0.055}
          />
        ))}
        <g transform="translate(14 0)">
          <circle className="seal" r="50" strokeDasharray="2 5" />
          <path
            stroke="#dcfff8"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="7"
            d="M-31 -1L-7 22L33 -23"
          />
        </g>
      </g>
    );
  if (id === 3)
    return (
      <g transform="translate(300 142) rotate(24)">
        <circle r="112" fill={glass} />
        {series(11).map((i) => (
          <ellipse key={i} rx={10 + i * 10} ry="112" opacity=".44" />
        ))}
        {series(9).map((i) => (
          <path
            key={i}
            d={`M-${Math.sqrt(112 ** 2 - ((i - 4) * 23) ** 2)} ${(i - 4) * 23}h${2 * Math.sqrt(112 ** 2 - ((i - 4) * 23) ** 2)}`}
            opacity=".55"
          />
        ))}
        <g transform="rotate(-44)">
          <ellipse
            className="route"
            pathLength="1"
            rx="184"
            ry="44"
            stroke="white"
            strokeWidth="4"
            strokeDasharray=".012 .49"
            strokeLinecap="round"
          />
          <ellipse rx="184" ry="44" stroke="#ffe0c7" strokeWidth="1.5" />
          <circle cx="-148" cy="-26" r="5" fill="white" />
          <circle cx="164" cy="20" r="6" fill="white" />
        </g>
      </g>
    );
  if (id === 4)
    return (
      <g transform="translate(300 140)">
        <path d="M-176 -30v-52h54M176 -30v-52h-54M-176 30v52h54M176 30v52h-54" strokeWidth="3" />
        <rect x="-140" y="-46" width="280" height="92" rx="12" fill={glass} />
        <text
          fill="white"
          stroke="none"
          x="0"
          y="14"
          textAnchor="middle"
          fontSize="42"
          fontFamily="monospace"
          letterSpacing="6"
        >
          ANPR 08
        </text>
        <path className="scan" d="M-198 0H198" stroke="white" strokeWidth="2" />
      </g>
    );
  if (id === 5)
    return (
      <g>
        {series(135).map((i) => {
          const x = 44 + ((i * 41) % 510),
            y = 32 + ((i * i * 11 + i * 17) % 215);
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r={3 + (i % 5)} fill={glass} />
              {i % 8 === 0 && (
                <rect
                  className="tracking"
                  style={{ animationDelay: i * -0.071 + "s" }}
                  x="-14"
                  y="-14"
                  width="28"
                  height="28"
                />
              )}
            </g>
          );
        })}
      </g>
    );
  if (id === 6)
    return (
      <g transform="translate(295 145)">
        {series(9).map((i) => (
          <g
            key={i}
            transform={`translate(${((i % 3) - Math.floor(i / 3)) * 60} ${((i % 3) + Math.floor(i / 3)) * 27 - 54})`}
          >
            <path fill="#0e1c42" d="M-56 -21L0 -47L56 -21V24L0 50L-56 24Z" />
            <path
              className="cube"
              style={{ animationDelay: i * -0.33 + "s" }}
              fill={glass}
              d="M-56 -21L0 -47L56 -21L0 5Z M0 5V50L56 24V-21Z"
            />
          </g>
        ))}
      </g>
    );
  return (
    <g>
      {series(86).map((i) => {
        const h = 8 + Math.abs(Math.sin(i * 0.46) * Math.cos(i * 0.15) * Math.sin(i * 0.038)) * 97;
        return (
          <path
            key={i}
            className="bar"
            style={{ animationDelay: i * -0.127 + "s" }}
            d={`M${45 + i * 6} ${140 - h}v${h * 2}`}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        );
      })}
      <path className="scan" stroke="white" d="M20 140H580" />
    </g>
  );
}

export function ProjectArt({ id }: { id: number }) {
  return (
    <div className="project-art" aria-hidden="true" style={{ "--tone": colors[id] } as CSSProperties}>
      <span className="folio-index mono">0{id + 1}</span>
      <svg viewBox="0 0 600 280" fill="none" stroke="currentColor">
        <defs>
          <linearGradient id={`glass${id}`} x1="0" x2="1" y1="1" y2="0">
            <stop stopColor="currentColor" stopOpacity=".07" />
            <stop offset=".55" stopColor="currentColor" stopOpacity=".63" />
            <stop offset="1" stopColor="white" stopOpacity=".75" />
          </linearGradient>
        </defs>
        <Drawing id={id} />
      </svg>
    </div>
  );
}
