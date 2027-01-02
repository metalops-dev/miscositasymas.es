const { test } = require('node:test')
const assert = require('node:assert/strict')
const { imageChanged, imagePaths } = require('../../scripts/ci/image-changed.cjs')

function commands({ runs = [], jobs = {}, diff = '', fail = false } = {}) {
  const calls = []
  const run = (command, args) => {
    calls.push([command, args])
    if (fail) throw new Error('unavailable')
    if (command === 'gh' && args[1] === 'list') return JSON.stringify(runs)
    if (command === 'gh') return JSON.stringify({ jobs: jobs[args[2]] || [] })
    if (args[0] === 'diff') return diff
    return ''
  }
  return { run, calls }
}

test('compares against the last successful publish, not a later skipped run', () => {
  const mock = commands({
    runs: [
      { databaseId: 2, headSha: 'new' },
      { databaseId: 1, headSha: 'published' },
    ],
    jobs: {
      2: [{ name: 'publish', conclusion: 'skipped' }],
      1: [{ name: 'publish', conclusion: 'success' }],
    },
    diff: 'src/example.ts\n',
  })
  assert.equal(imageChanged(mock.run), true)
  assert.deepEqual(mock.calls.at(-1), [
    'git',
    ['diff', '--name-only', 'published', 'HEAD', '--', ...imagePaths],
  ])
})

test('skips when image inputs match the last published image', () => {
  const mock = commands({
    runs: [{ databaseId: 1, headSha: 'published' }],
    jobs: { 1: [{ name: 'publish', conclusion: 'success' }] },
  })
  assert.equal(imageChanged(mock.run), false)
})

test('builds if no successful publication exists or lookup fails', () => {
  assert.equal(imageChanged(commands().run), true)
  assert.equal(imageChanged(commands({ fail: true }).run), true)
})
