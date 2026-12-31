import { Newspaper } from "lucide-react"
import Link from "next/link"

export default function Footer() {
  return (
    <footer className="py-12 border-t border-border bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Newspaper className="h-5 w-5 text-primary" />
              <span className="text-lg font-serif font-semibold text-foreground">News Today</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Australia's trusted press release distribution service. Where Australian stories start.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-3">Services</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/submit" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Submit Press Release
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/releases" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  All Press Releases
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-3">Company</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/editorial" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Editorial Guidelines
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-3">Legal</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/terms" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-3">Our Partners</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://hypewire.com.au/"
                  target="_blank"
                  rel="noopener"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Hypewire
                </a>
              </li>
              <li>
                <a
                  href="https://pitchitout.com.au/"
                  target="_blank"
                  rel="noopener"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Pitch It Out
                </a>
              </li>
              <li>
                <a
                  href="https://australiannewsdaily.com/"
                  target="_blank"
                  rel="noopener"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Australian News Daily
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border text-center">
          <p className="text-sm text-muted-foreground">
            © 2025 News Today. All rights reserved. Where Australian stories start.
          </p>
        </div>
      </div>
    </footer>
  )
}
