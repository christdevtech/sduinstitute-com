import * as migration_20261225_115214_sdu_initial from './20261225_115214_sdu_initial';
import * as migration_20261225_133842_sdu_footer_content from './20261225_133842_sdu_footer_content';

export const migrations = [
  {
    up: migration_20261225_115214_sdu_initial.up,
    down: migration_20261225_115214_sdu_initial.down,
    name: '20261225_115214_sdu_initial',
  },
  {
    up: migration_20261225_133842_sdu_footer_content.up,
    down: migration_20261225_133842_sdu_footer_content.down,
    name: '20261225_133842_sdu_footer_content'
  },
];
