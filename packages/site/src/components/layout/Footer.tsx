"use client";

import Link from "next/link";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

const footerLinks = {
  product: [
    { href: "/features", label: "Features" },
    { href: "/docs", label: "Documentation" },
    { href: "/showcase", label: "Showcase" },
    { href: "/changelog", label: "Changelog" },
  ],
  resources: [
    { href: "/blog", label: "Blog" },
    { href: "/community", label: "Discord" },
    { href: "/examples", label: "Examples" },
    { href: "/api", label: "API Reference" },
  ],
  company: [
    { href: "/about", label: "About" },
    { href: "/careers", label: "Careers" },
    { href: "/contact", label: "Contact" },
    { href: "/privacy", label: "Privacy" },
  ],
};

const socialLinks = [
  { href: "https://github.com/render-diff/render-diff", label: "GitHub", ariaLabel: "GitHub" },
  { href: "https://twitter.com/renderdiff", label: "Twitter", ariaLabel: "Twitter" },
  { href: "https://discord.gg/renderdiff", label: "Discord", ariaLabel: "Discord" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-elevated/50" role="contentinfo">
      <div className="container-base py-16 lg:py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-6" aria-label="render-diff home">
              <span className="text-accent-cyan font-display font-bold text-2xl">render-diff</span>
            </Link>
            <p className="text-fg-muted text-sm mb-8 max-w-xs">
              Deterministic WebGL regression testing for teams that ship.
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded text-fg-muted hover:text-accent-cyan transition-colors"
                  aria-label={social.ariaLabel}
                >
                  {social.label === "GitHub" && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                    </svg>
                  )}
                  {social.label === "Twitter" && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
                    </svg>
                  )}
                  {social.label === "Discord" && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.249-.205.482-.177.579-.494 1.182-.332.627-.71 1.126-1.134 1.512-.355.325-.783.489-1.237.489-.387 0-.748-.115-1.072-.307a13.175 13.175 0 01-1.561-.657.077.077 0 01-.017-.128c.156-.271.293-.623.384-.96.167-.615.08-1.184-.225-1.647-.344-.52-.837-.917-1.339-1.138-.336-.149-.683-.197-1.017-.197-.23 0-.46.03-.67.086l-.016.002c-.333.088-.61.295-.82.523l-.01.01a10.282 10.282 0 00-.296.617 12.737 12.737 0 00-.164 2.117c0 .14.032.278.045.416-.575.238-1.065.595-1.431 1.067-.064.08-.108.178-.14.264a.693.693 0 00-.007.17c-.16.306-.215.643-.204.976a.549.549 0 00.108.32c.16.19.376.31.607.362.546.121 1.063.154 1.513.154.45 0 .969-.033 1.513-.154a.744.744 0 00.607-.362.676.676 0 00.108-.32c.01-.333-.045-.67-.205-.976a.683.683 0 00-.007-.17c-.032-.086-.076-.184-.14-.264-.366-.472-.856-.829-1.431-1.067.014-.137.045-.276.045-.416a12.66 12.66 0 00-.164-2.117.077.077 0 00-.016-.01c-.21-.227-.487-.435-.82-.523l-.016-.002c-.21-.056-.44-.086-.67-.086-.334 0-.68.048-1.017.197-.503.22-1.025.617-1.367 1.137-.305.463-.392 1.034-.225 1.647.09.338.227.69.384.96a.077.077 0 01-.017.128c-.58.265-1.089.552-1.561.657-.323.193-.738.307-1.072.307-.454 0-.882-.164-1.237-.489-.424-.386-.802-.885-1.134-1.512-.317-.603-.289-.699-.494-1.182-.164-.385-.398-.874-.608-1.249a.077.077 0 00-.079-.037A19.736 19.736 0 003.683 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58 0 18.257a.07.07 0 00.032.027C5.19 20.53 10.29 24 15.55 24c6.31 0 11.2-4.397 12.51-9.756a.067.067 0 00.002-.012.07.07 0 00-.032-.027zM12 17.97c-1.794 0-3.355-.675-4.555-1.809a2.902 2.902 0 01-.818-3.506 45.843 45.843 0 01-1.144-2.107c-.216-.378-.24-.394-.45-.45a.78.78 0 00-.918.123c-.675 2.27-2.05 4.352-3.414 6.055a.527.527 0 00-.187.232.474.474 0 00.157.46c.475.64 1.253 1.632 2.438 2.27a45.991 45.991 0 002.583.384c.818 0 1.58-.12 2.27-.358a1.37 1.37 0 00.609-.907c-.344-1.158-.57-2.36-.57-3.594 0-1.18.158-2.348.446-3.42.11-.4.268-.713.45-.987.086-.123.15-.134.45-.134h.188c.265 0 .33.011.45.134.182.274.34.577.45.987.288 1.072.446 2.24.446 3.42 0 1.234-.227 2.435-.57 3.594a1.37 1.37 0 00.609.907c.69.238 1.45.358 2.27.358.872 0 1.643-.165 2.583-.384c1.185-.638 1.963-1.63 2.438-2.27a.474.474 0 00.158-.46.527.527 0 00-.187-.232c-1.364-1.703-2.739-3.78-3.414-6.055a.78.78 0 00-.918-.123c-.21.056-.233.072-.45.45a45.796 45.796 0 01-1.144 2.107 2.902 2.902 0 01-.818 3.506c-1.2 1.134-2.76 1.809-4.555 1.809z" />
                    </svg>
                  )}
                </a>
              ))}
            </div>
          </div>

          {/* Product */}
          <nav aria-label="Product links">
            <h3 className="font-display font-semibold mb-4">Product</h3>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-fg-muted hover:text-accent-cyan transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Resources */}
          <nav aria-label="Resources links">
            <h3 className="font-display font-semibold mb-4">Resources</h3>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-fg-muted hover:text-accent-cyan transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Company */}
          <nav aria-label="Company links">
            <h3 className="font-display font-semibold mb-4">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-fg-muted hover:text-accent-cyan transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-fg-muted text-sm">
              © {new Date().getFullYear()} render-diff. MIT Licensed.
            </p>
            <Link href="/docs/getting-started">
              <Button variant="ghost" size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}