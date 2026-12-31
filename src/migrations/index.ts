import * as migration_20261212_081039_baseline from './20261212_081039_baseline'
import * as migration_20261218_093407_align_works_editor from './20261218_093407_align_works_editor'
import * as migration_20261218_093727_related_content from './20261218_093727_related_content'
import * as migration_20261222_073700_likes from './20261222_073700_likes'
import * as migration_20261222_080518_moderated_comments from './20261222_080518_moderated_comments'
import * as migration_20261222_130748_editorial_notes from './20261222_130748_editorial_notes'
import * as migration_20261222_140502_portfolio_category_visibility from './20261222_140502_portfolio_category_visibility'
import * as migration_20261223_061504_work_pattern_links from './20261223_061504_work_pattern_links'
import * as migration_20261223_105652_work_instagram_url from './20261223_105652_work_instagram_url'
import * as migration_20261229_053515_add_products from './20261229_053515_add_products'
import * as migration_20261231_041223_product_categories from './20261231_041223_product_categories'
import * as migration_20261231_042817_product_category_icons from './20261231_042817_product_category_icons'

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
  {
    up: migration_20261222_073700_likes.up,
    down: migration_20261222_073700_likes.down,
    name: '20261222_073700_likes',
  },
  {
    up: migration_20261222_080518_moderated_comments.up,
    down: migration_20261222_080518_moderated_comments.down,
    name: '20261222_080518_moderated_comments',
  },
  {
    up: migration_20261222_130748_editorial_notes.up,
    down: migration_20261222_130748_editorial_notes.down,
    name: '20261222_130748_editorial_notes',
  },
  {
    up: migration_20261222_140502_portfolio_category_visibility.up,
    down: migration_20261222_140502_portfolio_category_visibility.down,
    name: '20261222_140502_portfolio_category_visibility',
  },
  {
    up: migration_20261223_061504_work_pattern_links.up,
    down: migration_20261223_061504_work_pattern_links.down,
    name: '20261223_061504_work_pattern_links',
  },
  {
    up: migration_20261223_105652_work_instagram_url.up,
    down: migration_20261223_105652_work_instagram_url.down,
    name: '20261223_105652_work_instagram_url',
  },
  {
    up: migration_20261229_053515_add_products.up,
    down: migration_20261229_053515_add_products.down,
    name: '20261229_053515_add_products',
  },
  {
    up: migration_20261231_041223_product_categories.up,
    down: migration_20261231_041223_product_categories.down,
    name: '20261231_041223_product_categories',
  },
  {
    up: migration_20261231_042817_product_category_icons.up,
    down: migration_20261231_042817_product_category_icons.down,
    name: '20261231_042817_product_category_icons',
  },
]
