import assert from 'node:assert/strict';
import test from 'node:test';

import { workoutFixtures } from '@/src/data/fixtures/workouts';
import { createExportFileName } from '@/src/features/export/fileNaming';
import { renderExport, saveExport, shareExport } from '@/src/features/export/exportCoordinator';
import type {
  ImageRenderer,
  MediaLibraryAdapter,
  ShareAdapter,
} from '@/src/features/export/exportContracts';
import type { ExportState, RenderedImageFile } from '@/src/domain/models/export';

const file: RenderedImageFile = {
  uri: 'file:///tmp/mostra.png',
  fileName: 'mostra_running_20261204_project.png',
  mimeType: 'image/png',
  width: 1080,
  height: 1350,
};

test('export filename is safe and deterministic', () => {
  assert.equal(
    createExportFileName(workoutFixtures[0]!, 'project/with spaces', 'png'),
    'mostra_running_20261203_0112_project_with_spaces.png',
  );
});

test('render coordinator validates settings and returns explicit dimensions', async () => {
  const states: ExportState[] = [];
  const renderer: ImageRenderer = {
    render: async (settings, fileName) => ({
      ...file,
      fileName,
      width: settings.width,
      height: settings.height,
    }),
  };
  const result = await renderExport(
    renderer,
    { width: 1080, height: 1920, format: 'png' },
    file.fileName,
    (state) => states.push(state),
  );
  assert.equal(result?.width, 1080);
  assert.deepEqual(
    states.map((state) => state.status),
    ['validating', 'rendering', 'ready'],
  );
});

test('save coordinator distinguishes denied permission', async () => {
  const states: ExportState[] = [];
  const adapter: MediaLibraryAdapter = {
    requestWritePermission: async () => 'denied',
    saveImage: async () => ({ status: 'saved', uri: file.uri }),
  };
  assert.equal(await saveExport(adapter, file, (state) => states.push(state)), false);
  assert.equal(states.at(-1)?.error?.code, 'permission_denied');
});

test('share coordinator preserves cancellation as a neutral result', async () => {
  const states: ExportState[] = [];
  const adapter: ShareAdapter = { shareFile: async () => ({ status: 'cancelled' }) };
  assert.equal(await shareExport(adapter, file, (state) => states.push(state)), false);
  assert.equal(states.at(-1)?.status, 'cancelled');
});
