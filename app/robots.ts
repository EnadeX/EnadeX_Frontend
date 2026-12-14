import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

// A API (/api) fica fora da indexação: são dados, não páginas, e algumas rotas são caras de calcular.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
