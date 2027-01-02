const { execFileSync } = require('node:child_process')

const imagePaths = [
  'Dockerfile',
  '.dockerignore',
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'next.config.ts',
  'next-sitemap.config.cjs',
  'postcss.config.js',
  'tailwind.config.mjs',
  'redirects.ts',
  'tsconfig.json',
  'src',
  'public',
]

function imageChanged(run = execFileSync) {
  try {
    const exec = (command, args) =>
      run(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    const runs = JSON.parse(
      exec('gh', [
        'run',
        'list',
        '--workflow',
        'ci.yml',
        '--branch',
        'main',
        '--status',
        'success',
        '--limit',
        '100',
        '--json',
        'databaseId,headSha',
      ]),
    )
    for (const previous of runs) {
      const { jobs } = JSON.parse(
        exec('gh', ['run', 'view', String(previous.databaseId), '--json', 'jobs']),
      )
      if (!jobs.some((job) => job.name === 'publish' && job.conclusion === 'success')) continue
      exec('git', ['merge-base', '--is-ancestor', previous.headSha, 'HEAD'])
      return Boolean(
        exec('git', ['diff', '--name-only', previous.headSha, 'HEAD', '--', ...imagePaths]).trim(),
      )
    }
  } catch (error) {
    console.error(`Unable to establish published image baseline; building: ${error.message}`)
  }
  return true
}

if (require.main === module) {
  console.log(`changed=${imageChanged()}`)
}

module.exports = { imageChanged, imagePaths }
