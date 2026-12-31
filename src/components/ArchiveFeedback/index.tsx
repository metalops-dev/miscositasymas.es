export const archiveCopy = {
  loading: 'Desenredando más ovillos…',
  end: 'Has llegado al final del ovillo ♡',
  empty: 'Parece que este ovillo se nos ha escapado…',
  error: 'Se nos ha enredado el hilo. ¿Volvemos a intentarlo?',
} as const

export function YarnBall({ spinning = false }: { spinning?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`yarn-ball${spinning ? ' yarn-ball--spinning' : ''}`}
      src="/images/yarn-ball.svg"
      alt=""
      aria-hidden="true"
      width={180}
      height={100}
      loading="lazy"
      decoding="async"
    />
  )
}
