import assert from 'node:assert/strict';
import test from 'node:test';

import { templateFixtures } from '@/src/data/fixtures/templates';
import { createCreationProject } from '@/src/domain/models/creationProject';
import { evaluateTemplateCompatibility } from '@/src/domain/rules/templateCompatibility';
import { buildTemplateRenderModel } from '@/src/rendering/buildTemplateRenderModel';
import { workoutFixtures } from '@/src/data/fixtures/workouts';

test('clean stats supports a running workout with optional metrics', () => {
  const workout = workoutFixtures[0]!;
  const template = templateFixtures[0]!;
  const result = evaluateTemplateCompatibility(template, workout);
  assert.equal(result.compatible, true);
  assert.equal(result.availableOptionalMetrics.includes('distance'), true);
});

test('distance focus is incompatible with strength training', () => {
  const workout = workoutFixtures[1]!;
  const template = templateFixtures[1]!;
  const result = evaluateTemplateCompatibility(template, workout);
  assert.equal(result.compatible, false);
  assert.match(result.reason ?? '', /does not support/);
});

test('creation project stores IDs and template version separately from source data', () => {
  const project = createCreationProject(
    'fixture-run-001',
    templateFixtures[0]!,
    new Date('2026-12-04T00:00:00Z'),
  );
  assert.equal(project.workoutId, 'fixture-run-001');
  assert.equal(project.templateId, 'clean-stats');
  assert.equal(project.templateVersion, 1);
  assert.equal(project.createdAt, project.updatedAt);
});

test('render model omits unavailable optional metrics', () => {
  const workout = workoutFixtures[4]!;
  const template = templateFixtures[0]!;
  const project = createCreationProject(workout.id, template);
  project.customization.visibleMetrics = ['duration', 'distance', 'activeEnergy'];
  const model = buildTemplateRenderModel({
    workout,
    template,
    customization: project.customization,
  });
  assert.equal(
    model.elements.some((element) => element.metric === 'distance'),
    false,
  );
  assert.equal(
    model.elements.some((element) => element.metric === 'duration'),
    true,
  );
});
