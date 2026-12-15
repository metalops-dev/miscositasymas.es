export async function allPublishedSitemapDocs<T>(
  fetchPage: (page: number) => Promise<{ docs: T[]; hasNextPage?: boolean }>,
): Promise<T[]> {
  const docs: T[] = []
  let page = 1
  for (;;) {
    const result = await fetchPage(page)
    docs.push(...result.docs)
    if (!result.hasNextPage || result.docs.length === 0) return docs
    page++
  }
}
