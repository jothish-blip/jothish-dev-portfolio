import s from "./ProjectCover.module.css";

type Visual =
  "document" | "audit" | "graph" | "rows" | "flow" | "hex" | "timeline";
const sequences: Record<
  string,
  [Visual, string, string, string, string, string]
> = {
  "01": [
    "document",
    "Professional statement",
    "Interests",
    "Values",
    "Goals",
    "Profile ready",
  ],
  "02": [
    "audit",
    "Botium Toys",
    "Assets",
    "Controls",
    "Gaps",
    "Audit findings",
  ],
  "03": [
    "graph",
    "ICMP flood",
    "Traffic",
    "Flood",
    "Recovery",
    "Firewall gap identified",
  ],
  "04": [
    "rows",
    "Linux permissions",
    "Owner",
    "Group",
    "Other",
    "Access restricted",
  ],
  "05": ["rows", "SQL query", "SELECT", "FROM", "WHERE", "Matching events"],
  "06": [
    "audit",
    "Risk assessment",
    "Assets",
    "Exposure",
    "Impact",
    "Remediation plan",
  ],
  "07": [
    "flow",
    "Incident response",
    "Detect",
    "Triage",
    "Respond",
    "7 individual projects",
  ],
  "07.1": [
    "timeline",
    "Incident journal",
    "Event",
    "Evidence",
    "Action",
    "Timeline established",
  ],
  "07.2": [
    "graph",
    "Wireshark",
    "Packets",
    "Stream",
    "Source",
    "Traffic source traced",
  ],
  "07.3": [
    "rows",
    "TCPDump",
    "Capture",
    "Filter",
    "Inspect",
    "Traffic isolated",
  ],
  "07.4": [
    "hex",
    "Suspicious file",
    "File",
    "Digest",
    "Verdict",
    "Malicious file identified",
  ],
  "07.5": [
    "flow",
    "Phishing playbook",
    "Email",
    "Triage",
    "Escalate",
    "Response documented",
  ],
  "07.6": ["graph", "Suricata", "Alert", "Flow", "Review", "Signal isolated"],
  "07.7": [
    "document",
    "Final incident report",
    "Timeline",
    "Actions",
    "Lessons",
    "Case documented",
  ],
  "08": [
    "rows",
    "Python allow list",
    "Read",
    "Remove",
    "Write",
    "Access list updated",
  ],
  "linux-server-hardening": [
    "audit",
    "Server hardening",
    "SSH keys",
    "Firewall",
    "Verify",
    "Access checks complete",
  ],
  "linux-soc-investigation": [
    "timeline",
    "Host investigation",
    "Port 8888",
    "PID 14033",
    "Stop",
    "Listener contained",
  ],
};

const signals: Record<string, string> = {
  "03": "M0 24L14 23 19 25 24 21 29 23 36 5 40 15 44 0 49 12 54 4 60 17 65 1 70 11 75 3 81 16 87 21 94 20 100 24 110 22 120 24",
  "07.2":
    "M0 25H9V17H17V25H24V8H32V25H40V3H48V25H60V14H68V25H72V18H80V25H91V3H99V25H110V20H120",
  "07.6":
    "M0 20L12 20 16 16 22 22 26 20 44 20 49 15 54 27 60 0 65 25 69 16 76 20H90L94 17 99 21 104 20H120",
};

function Illustration({ id, kind }: { id: string; kind: Visual }) {
  if (kind === "graph")
    return (
      <>
        {[0, 8, 16, 24].map((y) => (
          <path key={y} d={`M0 ${y}h120`} opacity=".24" />
        ))}
        <path
          className={s.draw}
          pathLength="1"
          d={signals[id]}
          strokeWidth="1.6"
        />
        <rect
          className={s.sweep}
          width="12"
          height="28"
          fill="currentColor"
          opacity=".16"
        />
      </>
    );
  if (kind === "rows")
    return (
      <>
        {[0, 1, 2].map((i) => (
          <g key={i} className={s.phase}>
            <rect
              y={i * 10}
              width="120"
              height="8"
              rx="1.5"
              stroke="none"
              fill="currentColor"
              opacity={i === 1 ? ".25" : ".1"}
            />
            <text
              x="4"
              y={i * 10 + 6}
              fontSize="5.3"
              stroke="none"
              fill="currentColor"
            >
              {
                ({
                  "04": ["user   rw-", "group  r--", "other  ---"],
                  "05": [
                    "SELECT  *",
                    "FROM    logins",
                    "WHERE   success = FALSE",
                  ],
                  "07.3": ["packet  01", "packet  02", "packet  03"],
                  "08": ["read()", "remove()", "write()"],
                }[id] ?? [])[i]
              }
            </text>
            <path d={`M90 ${4 + i * 10}h${[14, 23, 9][i]}`} strokeWidth="2" />
          </g>
        ))}
      </>
    );
  if (kind === "hex")
    return (
      <>
        {Array.from({ length: 15 }, (_, i) => (
          <g key={i} transform={`translate(${i * 8 + 3} 0)`}>
            <rect
              className={s.bar}
              width="4"
              height={6 + ((i * 13) % 21)}
              y={20 - ((i * 13) % 21)}
              rx="1"
              fill="currentColor"
              style={{ animationDelay: 1 + i * 0.09 + "s" }}
            />
          </g>
        ))}
        <rect
          width="12"
          height="28"
          fill="currentColor"
          opacity=".25"
          className={s.sweep}
        />
      </>
    );
  if (kind === "document")
    return (
      <g>
        <path d="M8 0h16l6 6v22H8zM24 0v6h6M13 12h12m-12 5h12m-12 5h6" />
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            className={s.draw}
            style={{ animationDelay: 1 + i * 0.5 + "s" }}
            pathLength="1"
            d={`M42 ${4 + i * 8}h${[54, 70, 37][i]}`}
            strokeWidth="2.4"
          />
        ))}
      </g>
    );
  return (
    <>
      {kind !== "audit" && (
        <path d="M20 14h80" pathLength="1" className={s.draw} />
      )}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${20 + i * 40} 14)`}>
          <g className={s.phase}>
            {kind === "flow" ? (
              <rect
                x="-11"
                y="-11"
                width="22"
                height="22"
                rx="5"
                fill="#111e34"
              />
            ) : (
              <circle r="11" fill="#101c30" />
            )}
            {kind === "audit" ? (
              <path d="M-5 0l4 4 7 -8" strokeWidth="1.8" />
            ) : (
              <text
                y="3"
                fontSize="8"
                textAnchor="middle"
                stroke="none"
                fill="currentColor"
              >
                0{i + 1}
              </text>
            )}
          </g>
        </g>
      ))}
    </>
  );
}

function CoverSequence({
  id,
  color,
  height,
}: {
  id: string;
  color: string;
  height: number;
}) {
  const sequence = sequences[id];
  if (!sequence) return null;
  const [kind, title, a, b, c, result] = sequence;
  return (
    <g
      transform={`translate(133 ${height / 2 - 49})`}
      stroke="none"
      style={{ color }}
      fontFamily="ui-monospace,monospace"
    >
      <g className={s.window}>
        <rect
          y="4"
          width="137"
          height="98"
          rx="7"
          fill="#020519"
          opacity=".45"
        />
        <rect
          width="137"
          height="98"
          rx="7"
          fill="#081222"
          fillOpacity=".96"
          stroke={color}
          strokeOpacity=".65"
          strokeWidth=".6"
        />
        <path
          d="M0 21h137M0 74h137"
          stroke={color}
          strokeWidth=".35"
          opacity=".6"
        />
        <text
          x="9"
          y="14"
          fill="white"
          fontFamily="system-ui"
          fontWeight="500"
          fontSize="8.3"
        >
          {title}
        </text>
        <circle cx="126" cy="11" r="2" fill={color} />
        <g transform="translate(8 28)" stroke="currentColor" strokeWidth=".85">
          <Illustration kind={kind} id={id} />
        </g>
        {[a, b, c].map((label, i) => (
          <text
            className={s.phase}
            key={label}
            x={28 + 40 * i}
            y="67"
            fontSize="6"
            fill="#e8edff"
            textAnchor="middle"
          >
            {label}
          </text>
        ))}
        <g className={s.result}>
          <path d="M9 86l3 3 5 -6" stroke={color} strokeWidth="1.5" />
          <text x="21" y="89" fill={color} fontSize="7">
            {result}
          </text>
        </g>
      </g>
    </g>
  );
}

// Paths follow details in the original covers, in a 280-unit-wide frame.
// The image and the overlay share a centered "contain" transform.
const scenes: Record<string, [number, string, string[]]> = {
  "01": [
    140,
    "#ffc27b",
    ["M153 65h39", "M152 78h33", "M150 91q18 -5 36 0t43 -5"],
  ],
  "02": [
    140,
    "#70efff",
    [
      "M154 57a7 7 0 1 1 14 0a7 7 0 1 1 -14 0",
      "M210 64a9 9 0 1 1 18 0a9 9 0 1 1 -18 0",
      "M158 80l14 1m-14 4l10 1m-10 4l13 1",
    ],
  ],
  "03": [140, "#ff9178", ["M151 74l96 1", "M150 78l96 1", "M151 98l43 1"]],
  "04": [140, "#9aecc0", ["M170 57l50 1", "M168 68v15", "M167 91l29 1"]],
  "05": [
    140,
    "#86cfff",
    ["M149 70h40", "M148 76h23", "M146 86l78 1m-78 5l78 1"],
  ],
  "06": [
    157.5,
    "#ffbc63",
    ["M144 65h46", "M166 75l-1 20", "M212 87a8 8 0 1 0 8 -8"],
  ],
  "07": [
    157.5,
    "#84caff",
    ["M166 63Q176 47 188 66T210 65", "M213 71h26", "M158 85v13m5 -13v13"],
  ],
  "07.1": [157.5, "#91daff", ["M166 62l79 2", "M165 79l79 2", "M194 98l51 2"]],
  "07.2": [
    157.5,
    "#82edca",
    ["M137 32l116 2", "M136 49l114 3", "M133 81l114 4"],
  ],
  "07.3": [157.5, "#97e2b8", ["M155 50l88 2", "M153 66l80 2", "M151 101l34 1"]],
  "07.4": [157.5, "#ffa17e", ["M155 55l42 1", "M219 54h28", "M213 79l26 1"]],
  "07.5": [157.5, "#8ebfff", ["M171 54l77 2", "M169 79l68 1", "M166 94l39 1"]],
  "07.6": [
    157.5,
    "#82dfff",
    [
      "M167 71l5 -3 4 2 4 -5 5 5 5 -7 4 6",
      "M200 70a5 5 0 1 1 10 0a5 5 0 1 1 -10 0",
      "M165 91l73 2",
    ],
  ],
  "07.7": [157.5, "#9ecfff", ["M145 52h34", "M164 72l49 2", "M181 106l54 3"]],
  "08": [
    157.5,
    "#84ecb3",
    ["M143 18h87", "M138 84l31 1", "M196 107l37 2m-38 5l32 2"],
  ],
  "linux-server-hardening": [
    140,
    "#81f3cf",
    [
      "M150 60h34",
      "M149 77h31",
      "M218 65l2 2 4 -5m-7 11l2 2 4 -5m-7 11l2 2 4 -5",
    ],
  ],
  "linux-soc-investigation": [
    140,
    "#89caff",
    ["M151 58h38", "M149 74l31 1", "M219 65l27 1m-28 6l22 1m-23 6l26 1"],
  ],
};

export default function Highlights({ id }: { id: string }) {
  const scene = scenes[id];
  if (!scene) return null;
  return (
    <svg
      viewBox={`0 0 280 ${scene[0]}`}
      fill="none"
      stroke={scene[1]}
      strokeLinecap="round"
    >
      {scene[2].map((d) => (
        <path className={s.light} key={d} pathLength="1" d={d} />
      ))}
      <CoverSequence id={id} height={scene[0]} color={scene[1]} />
    </svg>
  );
}
