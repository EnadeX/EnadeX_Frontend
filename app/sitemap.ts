import type { MetadataRoute } from 'next'
import { PAGINAS_PUBLICAS, SITE_URL } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGINAS_PUBLICAS.map((caminho) => ({
    url: caminho === '/' ? `${SITE_URL}/` : `${SITE_URL}${caminho}`,
    changeFrequency: 'monthly',
    priority: caminho === '/' ? 1 : 0.7,
  }))
}
