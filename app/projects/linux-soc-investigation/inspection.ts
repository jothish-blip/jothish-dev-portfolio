import { at } from "../_lab/stop";
export const stops = [
  [
    at(
      [-1.75, 2.25, 1.1],
      "Volatile state",
      "Sessions, processes and sockets were captured before the simulation.",
      0,
    ),
    at(
      [1.55, 1.48, 1.45],
      "Log copies",
      "Three preserved logs were locked to mode 0440.",
      1,
    ),
    at(
      [0, 0.58, 1.35],
      "Checksum manifest",
      "A separate manifest records the SHA-256 hashes of the log copies.",
      1,
    ),
  ],
  [
    at(
      [-2, 1.4, 0.6],
      "Lab client",
      "The isolated Kali VM generated the controlled traffic.",
      0,
    ),
    at(
      [0, 0.43, 1.38],
      "Firewall records",
      "UFW logged blocked traffic from the same client.",
      1,
    ),
    at(
      [2, 2.05, 0.5],
      "Host telemetry",
      "Ubuntu recorded SSH failures and Nginx responses alongside the firewall events.",
      1,
    ),
  ],
  [
    at(
      [-1.95, 1.15, 1.05],
      "Rejected attempts",
      "The rapid burst ended at preauthentication.",
      0,
    ),
    at(
      [0, 2.66, 0],
      "Key fingerprint",
      "The later login matched the known Ed25519 fingerprint.",
      0,
    ),
    at(
      [1.95, 1.15, 1.05],
      "Approved user",
      "The sudo audit trail led back to vboxuser.",
      1,
    ),
  ],
  [
    at(
      [-1.73, 2.66, 0.85],
      "Raw matches",
      "The initial results included a command logged by sudo.",
      0,
    ),
    at(
      [1.63, 1.65, 0.85],
      "Service filter",
      "Restricting the match to sshd removed the command echo.",
      1,
    ),
    at(
      [0, 0.54, 1.09],
      "Clean output",
      "The corrected report identified four invalid usernames.",
      1,
    ),
  ],
  [
    at(
      [-1.8, 1.3, 0.45],
      "Listening socket",
      "Port 8888 was bound on all IPv4 interfaces.",
      0,
    ),
    at(
      [0, 2.2, -0.5],
      "Process identity",
      "The executable link for PID 14033 resolved to Python 3.14.",
      0,
    ),
    at(
      [1.82, 0.65, 1.1],
      "Containment",
      "A fresh socket listing confirmed that port 8888 was gone.",
      1,
    ),
  ],
  [
    at(
      [-1.92, 1.9, -0.32],
      "Baseline",
      "The first timestamp anchors the evidence before the simulated events.",
      0,
    ),
    at(
      [0.45, 1.57, -0.32],
      "Correlation",
      "The timeline combines SSH, firewall and HTTP records in UTC.",
      0,
    ),
    at(
      [1.5, 0.55, 1.45],
      "Case closure",
      "The correlation output was hashed for the final report.",
      0,
    ),
  ],
];
