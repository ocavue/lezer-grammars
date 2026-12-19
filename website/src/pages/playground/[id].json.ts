import type { APIRoute, GetStaticPaths } from 'astro'

import { languages, type Language } from '../../lib/languages.ts'

export const getStaticPaths: GetStaticPaths = () => {
  return languages.map((language) => ({ params: { id: language.id }, props: { language } }))
}

export const GET: APIRoute<{ language: Language }> = ({ props }) => {
  const { name, packageName, version, sourceURL, samples } = props.language
  return Response.json({ name, packageName, version, sourceURL, samples })
}
