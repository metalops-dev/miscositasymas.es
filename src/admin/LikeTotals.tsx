import { DefaultTemplate } from '@payloadcms/next/templates'
import type { AdminViewServerProps } from 'payload'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export async function LikeTotals(props: AdminViewServerProps) {
  const { req, visibleEntities } = props.initPageResult
  if (!req.user) redirect('/admin/login')

  const { rows } = await req.payload.db.pool.query<{
    id: number
    title: string
    collection: 'posts' | 'works'
    count: number
  }>(`
    SELECT posts.id, posts.title, 'posts' AS collection, count(*)::int AS count
    FROM likes JOIN posts ON posts.id = likes.post_id GROUP BY posts.id
    UNION ALL
    SELECT works.id, works.title, 'works' AS collection, count(*)::int AS count
    FROM likes JOIN works ON works.id = likes.work_id GROUP BY works.id
    ORDER BY count DESC, title ASC
  `)

  return (
    <DefaultTemplate {...props} req={req} visibleEntities={visibleEntities}>
      <main className="gutter--left gutter--right">
        <h1>Me gusta</h1>
        {rows.length === 0 ? (
          <p>Todavía no hay me gusta.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th scope="col">Título</th>
                <th scope="col">Tipo</th>
                <th scope="col">Me gusta</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.collection}-${row.id}`}>
                  <td>
                    <Link href={`/admin/collections/${row.collection}/${row.id}`}>{row.title}</Link>
                  </td>
                  <td>{row.collection === 'posts' ? 'Entrada' : 'Obra'}</td>
                  <td>{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </DefaultTemplate>
  )
}

export function LikeTotalsLink() {
  return <Link href="/admin/likes">Me gusta</Link>
}
