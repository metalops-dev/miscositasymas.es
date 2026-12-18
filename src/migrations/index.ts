import * as migration_20261212_081039_baseline from './20261212_081039_baseline'
import * as migration_20261218_093407_align_works_editor from './20261218_093407_align_works_editor'
import * as migration_20261218_093727_related_content from './20261218_093727_related_content'

export const migrations = [
  {
    up: migration_20261212_081039_baseline.up,
    down: migration_20261212_081039_baseline.down,
    name: '20261212_081039_baseline',
  },
  {
    up: migration_20261218_093407_align_works_editor.up,
    down: migration_20261218_093407_align_works_editor.down,
    name: '20261218_093407_align_works_editor',
  },
  {
    up: migration_20261218_093727_related_content.up,
    down: migration_20261218_093727_related_content.down,
    name: '20261218_093727_related_content',
  },
]
