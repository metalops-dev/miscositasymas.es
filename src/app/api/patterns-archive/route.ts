import { NextRequest, NextResponse } from 'next/server'
import { getPatternWorks } from '@/utilities/getPatternWorks'
import { parsePage } from '@/utilities/parsePage'

export async function GET(request: NextRequest) {
  const values = request.nextUrl.searchParams.getAll('page')
  const page = parsePage(values.length > 1 ? values : values[0])
  if (page === null) return NextResponse.json({ error: 'Invalid page' }, { status: 400 })
  const works = await getPatternWorks(page)
  if (page > 1 && page > works.totalPages) {
    return NextResponse.json({ error: 'Page not found' }, { status: 404 })
  }
  return NextResponse.json({ docs: works.docs, nextPage: works.hasNextPage ? page + 1 : null })
}
