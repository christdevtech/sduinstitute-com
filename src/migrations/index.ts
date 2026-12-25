import * as migration_20261225_115214_sdu_initial from './20261225_115214_sdu_initial';

export const migrations = [
  {
    up: migration_20261225_115214_sdu_initial.up,
    down: migration_20261225_115214_sdu_initial.down,
    name: '20261225_115214_sdu_initial'
  },
];
