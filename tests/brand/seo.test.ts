// Endereço público, robots.txt e sitemap.xml. Antes destes arquivos, o og:image saía como
// http://localhost:3000/img/og-image.png em produção (sem metadataBase) e /robots.txt e /sitemap.xml davam 404.
import { describe, expect, it } from 'vitest'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import { PAGINAS_PUBLICAS, SITE_URL } from '@/lib/site'

describe('SEO · endereço do site, robots e sitemap', () => {
  it('o endereço do site é absoluto, https e sem barra no fim', () => {
    expect(SITE_URL).toMatch(/^https:\/\/[^/]+$/)
  })

  it('robots libera o site, bloqueia a API e aponta o sitemap', () => {
    const r = robots()
    expect(r.rules).toEqual({ userAgent: '*', allow: '/', disallow: '/api/' })
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`)
  })

  it('sitemap tem uma URL absoluta por página pública, sem repetição e sem rota da API', () => {
    const urls = sitemap().map((entrada) => entrada.url)
    expect(urls).toHaveLength(PAGINAS_PUBLICAS.length)
    expect(new Set(urls).size).toBe(urls.length)
    for (const url of urls) {
      expect(url.startsWith(`${SITE_URL}/`)).toBe(true)
      expect(url).not.toContain('/api/')
    }
    expect(urls[0]).toBe(`${SITE_URL}/`)
  })
})
