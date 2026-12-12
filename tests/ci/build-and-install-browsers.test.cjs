const { test } = require('node:test')
const assert = require('node:assert/strict')
const { mkdtempSync, writeFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')
const { spawnSync } = require('node:child_process')

for (const buildStatus of [0, 1]) {
  for (const browserStatus of [0, 1]) {
    test(`build=${buildStatus}, browser=${browserStatus}`, () => {
      const dir = mkdtempSync(join(tmpdir(), 'ci-parallel-'))
      try {
        writeFileSync(
          join(dir, 'pnpm'),
          `#!/bin/sh
if [ "$1" = build ]; then
  touch "$TEST_DIR/build"
  while [ ! -f "$TEST_DIR/browser" ]; do sleep 0.01; done
  exit "$BUILD_STATUS"
fi
[ "$*" = 'exec playwright install --with-deps chromium firefox' ] || exit 2
touch "$TEST_DIR/browser"
while [ ! -f "$TEST_DIR/build" ]; do sleep 0.01; done
exit "$BROWSER_STATUS"
`,
          { mode: 0o755 },
        )
        const result = spawnSync('bash', [resolve('scripts/ci/build-and-install-browsers.sh')], {
          env: {
            ...process.env,
            PATH: `${dir}:${process.env.PATH}`,
            TEST_DIR: dir,
            BUILD_STATUS: String(buildStatus),
            BROWSER_STATUS: String(browserStatus),
          },
          timeout: 5000,
        })
        assert.ifError(result.error)
        assert.equal(result.status, buildStatus || browserStatus ? 1 : 0)
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    })
  }
}
