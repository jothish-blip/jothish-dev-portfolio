import { at } from "../_lab/stop";
export const stops = [
  [
    at(
      [-1.85, 1.55, -0.95],
      "Ubuntu guest",
      "The target runs Ubuntu 26.04.1 LTS on ARM64.",
      0,
    ),
    at(
      [1.63, 1.32, -1],
      "Kali guest",
      "Kali also received 10.0.2.15 on its private NAT network.",
      6,
    ),
    at(
      [0, 0.18, 1.58],
      "Isolated routes",
      "Internet access worked. The guests still lacked a shared route.",
      3,
      0.86,
    ),
  ],
  [
    at(
      [-0.46, 1, 0],
      "Processor",
      "The VM inventory showed four virtual CPUs.",
      0,
      1.08,
    ),
    at(
      [2.11, 0.98, -0.48],
      "Memory",
      "The system reported 3.3 GiB of memory. I compared process usage.",
      5,
      0.76,
    ),
    at(
      [-2.23, 0.84, 0.88],
      "System health",
      "I checked system services, package state and the kernel log.",
      6,
      0.76,
    ),
  ],
  [
    at(
      [-1.33, 1.72, 0],
      "Security team",
      "New files in the shared workspace inherit the secops group.",
      2,
    ),
    at(
      [1.33, 1.74, 0],
      "Auditor",
      "The auditor could read the test file. A write attempt was denied.",
      3,
    ),
    at(
      [1.27, 0.32, 0.57],
      "Account audit",
      "Only root had user ID zero in the final account review.",
      4,
      0.63,
    ),
  ],
  [
    at(
      [-0.86, 2.66, 0.56],
      "Authentication",
      "Kali signed in with an Ed25519 key.",
      2,
    ),
    at(
      [1.84, 1.68, -0.9],
      "Firewall",
      "UFW restricted SSH to the lab subnet.",
      4,
    ),
    at(
      [0, 1.1, 1.16],
      "Remote check",
      "The client test confirmed password rejection and port filtering.",
      5,
    ),
  ],
  [
    at(
      [-1.55, 0.96, 0.23],
      "Service audit",
      "CUPS and Avahi had opened listeners on ports 631 and 5353.",
      1,
      0.33,
    ),
    at(
      [0.02, 2.62, -0.74],
      "Network boundary",
      "Nginx was limited to the lab subnet, 10.10.10.0/24.",
      3,
      0.82,
    ),
    at(
      [1.42, 0.52, 1.13],
      "HTTP response",
      "The request from Kali returned HTTP 200 OK.",
      4,
      0.23,
    ),
  ],
  [
    at(
      [-1.55, 2.4, -0.4],
      "Authentication log",
      "The sample contained three accepted and three failed SSH events.",
      3,
    ),
    at(
      [1.58, 1.55, -0.4],
      "Audit record",
      "A controlled change produced an event tagged sshd_watch.",
      1,
    ),
    at(
      [-0.4, 0.39, 1.22],
      "Health check",
      "The script reported all six core services active.",
      2,
      0.84,
    ),
  ],
  [
    at(
      [-0.72, 1.2, 0],
      "Archive",
      "I stored a configuration archive and its SHA-256 checksum.",
      0,
      0.96,
    ),
    at(
      [1.75, 1.32, 0.84],
      "Restore test",
      "I extracted a separate copy and compared it to the original.",
      1,
      0.89,
    ),
    at(
      [1.76, 1.22, -0.93],
      "Integrity",
      "The checksum matched and the file comparison found no differences.",
      1,
      1.08,
    ),
  ],
];
