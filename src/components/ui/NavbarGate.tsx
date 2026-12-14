"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

const HIDDEN_NAV_PREFIXES = [
  "/terms-and-conditions",
  "/privacy-policy",
  "/cookie-policy",
  "/security-policy",
  "/responsible-disclosure",
];

export default function NavbarGate() {
  const pathname = usePathname() || "";
  const shouldHide = HIDDEN_NAV_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (shouldHide) {
    return null;
  }

  return <Navbar />;
}
