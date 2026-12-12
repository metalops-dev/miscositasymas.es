import * as migration_20261212_081039_baseline from './20261212_081039_baseline'

export const migrations = [
  {
    up: migration_20261212_081039_baseline.up,
    down: migration_20261212_081039_baseline.down,
    name: '20261212_081039_baseline',
  },
]
