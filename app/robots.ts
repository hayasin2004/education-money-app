import { MetadataRoute } from 'next'

const BASE_URL = 'https://education-money-app-git-main-hayasin2004s-projects.vercel.app'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}
