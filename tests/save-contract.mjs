import assert from 'node:assert/strict';
import {GAME_SAVE_KEY, BACKUP_FORMAT, isDevelopmentPreview} from '../src/save-backup.js';

export function assertProductionSave(source) {
  assert.match(source, /const SAVE\s*=\s*GAME_SAVE_KEY\s*;/);
  assert.equal(GAME_SAVE_KEY, 'aetherium-save-v1');
  assert.equal(BACKUP_FORMAT, 'aetherium-save-backup');
  assert.equal(isDevelopmentPreview(new URL('https://noctiloom-studio.github.io/Aetherium/')), false);
}
