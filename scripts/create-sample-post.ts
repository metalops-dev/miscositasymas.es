import 'dotenv/config'

import config from '@payload-config'
import { getPayload } from 'payload'
import type { Post } from '../src/payload-types'

const payload = await getPayload({ config })
const posts = [
  {
    slug: 'una-tarde-de-hilo-y-te',
    title: 'Una tarde de hilo y té',
    date: '2026-09-21',
    paragraphs: [
      'Hay tardes que piden una taza de té, una madeja suave y un proyecto pequeño. Así nació esta nueva colección: entre colores tranquilos, ovillos desordenados y muchas ganas de crear algo que haga sonreír.',
      'Cada pieza lleva un poco de tiempo, un poco de paciencia y muchísimo cariño. Gracias por pasar por este rincón y acompañarme en el camino.',
    ],
  },
  {
    slug: 'colores-para-el-otono',
    title: 'Colores para recibir el otoño',
    date: '2026-09-14',
    paragraphs: [
      'El otoño llega despacito, con hojas secas, luz dorada y ganas de sacar los ovillos en tonos teja, mostaza y verde musgo.',
      'He preparado una pequeña paleta para los próximos amigurumis. Todavía no sé qué personajes saldrán de ella, pero ya tengo muchas ideas dando vueltas.',
    ],
  },
  {
    slug: 'como-nace-un-amigurumi',
    title: 'Cómo nace un amigurumi',
    date: '2026-09-07',
    paragraphs: [
      'Antes de tener nombre, un amigurumi empieza como una combinación de formas sencillas: una bolita, dos orejas, unas patitas y una expresión que aparece casi al final.',
      'La parte más bonita es ver cómo cada puntada va haciendo que el personaje tenga su propia personalidad.',
    ],
  },
  {
    slug: 'pequenos-proyectos-para-el-fin-de-semana',
    title: 'Pequeños proyectos para el fin de semana',
    date: '2026-08-29',
    paragraphs: [
      'Si tienes un rato libre y una madeja esperando, un proyecto pequeño puede ser la compañía perfecta. Un llavero, una flor o un mini animalito son buenos lugares para empezar.',
      'No hace falta terminarlo todo de una vez: a veces lo mejor es guardar la labor y volver a ella con ojos nuevos.',
    ],
  },
]

function contentFor(paragraphs: string[]): Post['content'] {
  return {
    root: {
      type: 'root',
      children: paragraphs.map((text, index) =>
        index === 0
          ? {
              type: 'heading',
              tag: 'h2',
              children: [
                { type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text, version: 1 },
              ],
              direction: 'ltr',
              format: '',
              indent: 0,
              version: 1,
            }
          : {
              type: 'paragraph',
              children: [
                { type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text, version: 1 },
              ],
              direction: 'ltr',
              format: '',
              indent: 0,
              textFormat: 0,
              version: 1,
            },
      ),
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
    },
  }
}

for (const post of posts) {
  const existing = await payload.find({
    collection: 'posts',
    limit: 1,
    where: { slug: { equals: post.slug } },
  })
  if (existing.docs[0]) continue

  await payload.create({
    collection: 'posts',
    context: { disableRevalidate: true },
    data: {
      _status: 'published',
      publishedAt: new Date(`${post.date}T10:00:00.000Z`).toISOString(),
      slug: post.slug,
      title: post.title,
      content: contentFor(post.paragraphs),
    },
  })
  console.log(`Created ${post.slug}`)
}
