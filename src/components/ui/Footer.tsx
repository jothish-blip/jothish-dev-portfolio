'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Shield, 
  Terminal as TerminalIcon, 
  Mail, 
  FileText, 
  ArrowUpRight,
  ChevronUp,
  Server,
  Activity,
  Lock
} from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import MagneticButton from '@/components/ui/MagneticButton';
import AnimatedGradientLine from '@/components/ui/AnimatedGradientLine';

const SECTIONS = [
  { name: 'Overview', href: '/' },
  { name: 'Defense', href: '/#defense' },
  { name: 'About', href: '/about' },
  { name: 'Flagship Builds', href: '/#independent-projects' },
  { name: 'Case Files', href: '/#projects' },
  { name: 'Skills', href: '/skills' },
  { name: 'Terminal', href: '/#terminal' },
  { name: 'Contact', href: '/contact' },
];

const RESOURCES = [
  { name: 'Certificates', href: '/#credentials', icon: Shield, external: false },
  { name: 'Resume', href: '/resume', icon: FileText, external: false },
  { name: 'GitHub', href: 'https://github.com/jothish-blip', icon: FaGithub, external: true },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/jothish-gandham-5b90b334a/', icon: FaLinkedin, external: true },
  { name: 'Email', href: 'mailto:jothishgandham2@gmail.com', icon: Mail, external: true },
];

const LEGAL = [
  { name: 'Privacy Policy', href: '/privacy-policy' },
  { name: 'Terms & Conditions', href: '/terms-and-conditions' },
  { name: 'Cookie Policy', href: '/cookie-policy' },
  { name: 'Responsible Disclosure', href: '/responsible-disclosure' },
  { name: 'Security Policy', href: '/security-policy' },
];

export default function Footer() {
  const pathname = usePathname();
  
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  return (
    <footer className="w-full border-t border-surface bg-background relative z-10 overflow-hidden">
      <div className="absolute inset-x-0 top-0 z-20 pointer-events-none">
        <AnimatedGradientLine
          heightClass="h-[2px]"
          duration={6}
          glowColor="var(--accent-hero)"
          gradient="linear-gradient(90deg, transparent, var(--accent-hero), var(--accent-projects), var(--accent-contact), transparent)"
        />
      </div>
      {/* Decorative Grid */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />
      
      <div className="max-w-7xl mx-auto px-6 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          
          {/* SECTION 1: Brand */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-surface flex items-center justify-center text-foreground font-mono font-bold text-lg group-hover:border-foreground/30 transition-colors">
                JG
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold tracking-tight text-foreground uppercase">Jothish Gandham</span>
                <span className="text-[10px] font-mono text-muted uppercase tracking-[0.2em]">Security operations</span>
              </div>
            </Link>
            <p className="text-[13px] leading-relaxed text-muted max-w-sm">
              I document Linux hardening and security investigations, from the first alert to the incident report.
            </p>
            <Link href="/contact" className="inline-flex items-center gap-2 border-b border-current pb-1 text-sm font-medium text-[var(--accent-hero)] hover:text-foreground">Get in touch <ArrowUpRight size={16}/></Link>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-sm border border-surface bg-surface/20 text-muted flex items-center gap-1.5">
                <Shield size={10} className="text-emerald-500" /> TLS 1.3 · HSTS
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-sm border border-surface bg-surface/20 text-muted flex items-center gap-1.5">
                <Activity size={10} className="text-sky-500" /> CSP Enforced
              </span>
            </div>
          </div>

          {/* SECTION 2: Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-foreground mb-6 flex items-center gap-2">
              <TerminalIcon size={12} className="text-muted" /> Navigation
            </h3>
            <ul className="space-y-3">
              {SECTIONS.map((item) => (
                <li key={item.name}>
                  <Link 
                    href={item.href}
                    className="text-sm text-muted hover:text-foreground transition-colors inline-flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-surface group-hover:bg-foreground transition-colors" />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* SECTION 3: Resources */}
          <div className="lg:col-span-3">
            <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-foreground mb-6 flex items-center gap-2">
              <Server size={12} className="text-muted" /> Resources
            </h3>
            <ul className="space-y-3">
              {RESOURCES.map((item) => (
                <li key={item.name}>
                  <Link 
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noreferrer" : undefined}
                    className="text-sm text-muted hover:text-foreground transition-colors inline-flex items-center gap-2 group"
                  >
                    <item.icon size={14} className="opacity-50 group-hover:opacity-100 transition-opacity" />
                    {item.name}
                    {item.external && <ArrowUpRight size={12} className="opacity-0 -ml-1 group-hover:opacity-50 transition-all transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* SECTION 4: Legal */}
          <div className="lg:col-span-3">
            <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-foreground mb-6 flex items-center gap-2">
              <Lock size={12} className="text-muted" /> Legal
            </h3>
            <ul className="space-y-3">
              <li><button type="button" className="text-sm text-muted hover:text-foreground" onClick={()=>window.dispatchEvent(new Event("portfolio-privacy"))}>Privacy preferences</button></li>
              {LEGAL.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.name}>
                    <Link 
                      href={item.href}
                      className={`text-[13px] transition-colors inline-flex items-center gap-2 ${isActive ? 'text-foreground font-medium' : 'text-muted hover:text-foreground'}`}
                    >
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

        </div>

      </div>

      {/* BOTTOM BAR */}
      <div className="border-t border-surface bg-surface/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[10px] font-mono text-muted uppercase tracking-widest text-center sm:text-left">
            © {new Date().getFullYear()} Jothish Gandham • All Rights Reserved
          </p>
          
          <div className="flex items-center gap-4 text-[10px] font-mono text-muted uppercase tracking-widest">
            <span className="hidden sm:inline">Made with Next.js</span>
            <span className="hidden sm:inline text-surface-strong">•</span>
            <span className="hidden sm:inline">Powered by Vercel</span>
            
            <MagneticButton>
              <button suppressHydrationWarning 
                onClick={scrollToTop}
                className="ml-4 p-2 rounded-sm bg-surface/30 hover:bg-surface border border-surface transition-colors text-foreground group cursor-pointer"
                aria-label="Back to top"
              >
                <ChevronUp size={14} className="group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </MagneticButton>
          </div>
        </div>
      </div>
    </footer>
  );
}
