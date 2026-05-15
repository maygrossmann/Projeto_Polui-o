'use client';

import Link from 'next/link';
import StateFilter from './StateFilter';
import { Suspense, useState } from 'react';

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/map', label: 'Mapa' },
    { href: '/explore', label: 'Explorar' },
    { href: '/health', label: 'Saúde' },
  ];

  return (
    <nav className="bg-blue-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-3 xs:px-4 md:px-6 py-3 xs:py-4">
        {/* Mobile + Desktop Header */}
        <div className="flex items-center justify-between mb-0 sm:mb-0">
          {/* Logo */}
          <Link href="/" className="text-lg xs:text-2xl font-bold hover:opacity-90 truncate">
            🌍 Monitoramento
          </Link>

          {/* Desktop Menu (hidden on mobile) */}
          <div className="hidden sm:flex gap-4 md:gap-6 flex-1 ml-6 md:ml-8">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href} className="text-sm md:text-base hover:text-blue-200 transition whitespace-nowrap">
                {link.label}
              </Link>
            ))}
          </div>

          {/* State Filter (hidden on mobile, visible on sm+) */}
          <div className="hidden sm:block">
            <Suspense fallback={<div className="text-white text-xs">Carregando...</div>}>
              <StateFilter />
            </Suspense>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="sm:hidden ml-auto p-2 hover:bg-blue-700 rounded transition"
            aria-label="Toggle menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu (visible only on mobile when open) */}
        {isMenuOpen && (
          <div className="sm:hidden mt-3 pt-3 border-t border-blue-400 space-y-2">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="block px-3 py-2 text-sm hover:bg-blue-700 rounded transition"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {/* State Filter (mobile version) */}
            <div className="pt-2 border-t border-blue-400">
              <Suspense fallback={<div className="text-white text-xs px-3 py-2">Carregando...</div>}>
                <StateFilter isMobile={true} />
              </Suspense>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
