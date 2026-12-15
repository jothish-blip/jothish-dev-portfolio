"use client";

import { usePathname } from "next/navigation";
import ThemeInit from "../ThemeInit";
import Navbar from "./Navbar";

const HIDDEN_NAV_PREFIXES = [
  "/resume",
  "/terms-and-conditions",
  "/privacy-policy",
  "/cookie-policy",
  "/security-policy",
  "/responsible-disclosure",
];

export default function NavbarGate() {
  const pathname = usePathname() || "";
  const shouldHide = HIDDEN_NAV_PREFIXES.some((prefix) =>
    pathname === prefix || pathname.startsWith(prefix + "/")
  );

  if (shouldHide) {
    return <ThemeInit />;
  }

  return <Navbar key={pathname} />;
}
