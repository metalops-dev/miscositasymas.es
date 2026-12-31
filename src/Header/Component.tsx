import Link from 'next/link'
import React from 'react'

import { LaceDivider } from '@/components/scrapbook'
import { SiteNav } from './SiteNav'

export async function Header() {
  return (
    <header className="site-header">
      <div className="site-shell site-header__inner">
        <Link className="site-wordmark" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="site-wordmark__mark"
            src="/images/crochet-flower-pink.webp"
            alt=""
            aria-hidden="true"
            width={480}
            height={343}
          />
          <span>
            Mis Cositas <em>y Más</em>
          </span>
        </Link>
        <SiteNav />
      </div>
      <LaceDivider />
    </header>
  )
}
