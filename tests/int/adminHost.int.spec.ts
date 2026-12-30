import { describe, expect, it } from 'vitest'
import {
  getAdminRedirectUrl,
  isAdminHostRequest,
  normalizeHostname,
  shouldBlockAdminRequest,
} from '@/utilities/adminHost'

const ADMIN_HOST = 'admin.test.adrianvillanueva.com'
const PUBLIC_HOST = 'test.adrianvillanueva.com'

describe('normalizeHostname', () => {
  it('strips ports, brackets and casing', () => {
    expect(normalizeHostname('Admin.Example.COM:3000')).toBe('admin.example.com')
    expect(normalizeHostname('[::1]:3000')).toBe('::1')
    expect(normalizeHostname('')).toBe('')
    expect(normalizeHostname(null)).toBe('')
  })
})

describe('shouldBlockAdminRequest', () => {
  it('allows /admin in local development and on loopback hosts', () => {
    expect(
      shouldBlockAdminRequest({
        hostname: 'localhost:3000',
        pathname: '/admin',
        adminHost: ADMIN_HOST,
        isProduction: false,
      }),
    ).toBe(false)
    expect(
      shouldBlockAdminRequest({
        hostname: '127.0.0.1:3000',
        pathname: '/admin',
        adminHost: ADMIN_HOST,
        isProduction: true,
      }),
    ).toBe(false)
  })

  it('allows /admin and all APIs on the admin host', () => {
    expect(
      shouldBlockAdminRequest({
        hostname: ADMIN_HOST,
        pathname: '/admin/login',
        adminHost: ADMIN_HOST,
        isProduction: true,
      }),
    ).toBe(false)
    expect(
      shouldBlockAdminRequest({
        hostname: ADMIN_HOST,
        pathname: '/api/users/login',
        adminHost: ADMIN_HOST,
        isProduction: true,
      }),
    ).toBe(false)
  })

  it('blocks /admin and admin APIs on the public host in production', () => {
    for (const pathname of [
      '/admin',
      '/admin/login',
      '/api/users/login',
      '/api/users',
      '/api/payload-preferences',
      '/api/graphql',
      '/api/editorial-note-draft',
      '/api/globals/header',
    ]) {
      expect(
        shouldBlockAdminRequest({
          hostname: PUBLIC_HOST,
          pathname,
          adminHost: ADMIN_HOST,
          isProduction: true,
        }),
      ).toBe(true)
    }
  })

  it('keeps public site APIs reachable on the public host', () => {
    for (const pathname of [
      '/api/likes',
      '/api/comments',
      '/api/public-comments',
      '/api/form-submissions',
      '/api/works/random',
      '/api/works-archive',
      '/api/patterns-archive',
      '/api/media/file/photo.webp',
      '/api/health',
      '/api/users/me',
    ]) {
      expect(
        shouldBlockAdminRequest({
          hostname: PUBLIC_HOST,
          pathname,
          adminHost: ADMIN_HOST,
          isProduction: true,
        }),
      ).toBe(false)
    }
  })

  it('fails closed for admin paths when ADMIN_HOST is not configured', () => {
    expect(
      shouldBlockAdminRequest({
        hostname: PUBLIC_HOST,
        pathname: '/admin',
        adminHost: '',
        isProduction: true,
      }),
    ).toBe(true)
    expect(
      shouldBlockAdminRequest({
        hostname: PUBLIC_HOST,
        pathname: '/api/likes',
        adminHost: '',
        isProduction: true,
      }),
    ).toBe(false)
  })
})

describe('isAdminHostRequest', () => {
  it('matches only the configured admin host', () => {
    expect(isAdminHostRequest({ hostname: ADMIN_HOST, adminHost: ADMIN_HOST })).toBe(true)
    expect(isAdminHostRequest({ hostname: PUBLIC_HOST, adminHost: ADMIN_HOST })).toBe(false)
    expect(isAdminHostRequest({ hostname: ADMIN_HOST, adminHost: '' })).toBe(false)
    expect(isAdminHostRequest({ hostname: '', adminHost: ADMIN_HOST })).toBe(false)
  })
})

describe('getAdminRedirectUrl', () => {
  it('redirects admin paths on the public host to the admin host', () => {
    expect(
      getAdminRedirectUrl({
        hostname: PUBLIC_HOST,
        pathname: '/admin/',
        search: '?foo=1',
        adminHost: ADMIN_HOST,
        isProduction: true,
      }),
    ).toBe(`https://${ADMIN_HOST}/admin/?foo=1`)
    expect(
      getAdminRedirectUrl({
        hostname: PUBLIC_HOST,
        pathname: '/admin',
        adminHost: ADMIN_HOST,
        isProduction: true,
      }),
    ).toBe(`https://${ADMIN_HOST}/admin/`)
  })

  it('does not redirect local development, the admin host, APIs, or without ADMIN_HOST', () => {
    expect(
      getAdminRedirectUrl({
        hostname: 'localhost:3000',
        pathname: '/admin/',
        adminHost: ADMIN_HOST,
        isProduction: true,
      }),
    ).toBeNull()
    expect(
      getAdminRedirectUrl({
        hostname: 'localhost:3000',
        pathname: '/admin/',
        adminHost: ADMIN_HOST,
        isProduction: false,
      }),
    ).toBeNull()
    expect(
      getAdminRedirectUrl({
        hostname: ADMIN_HOST,
        pathname: '/admin/',
        adminHost: ADMIN_HOST,
        isProduction: true,
      }),
    ).toBeNull()
    expect(
      getAdminRedirectUrl({
        hostname: PUBLIC_HOST,
        pathname: '/api/users/login',
        adminHost: ADMIN_HOST,
        isProduction: true,
      }),
    ).toBeNull()
    expect(
      getAdminRedirectUrl({
        hostname: PUBLIC_HOST,
        pathname: '/admin/',
        adminHost: '',
        isProduction: true,
      }),
    ).toBeNull()
  })
})
