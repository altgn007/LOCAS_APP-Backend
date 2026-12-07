import { createSwaggerDocument } from '../src/app.setup.js';
import { createTestApp, type TestApp } from './app.js';

describe('API docs (e2e)', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
  });

  afterAll(() => t.close());

  it('documents every route with a summary', () => {
    const { paths } = createSwaggerDocument(t.app);
    const missing = Object.entries(paths).flatMap(([path, item]) =>
      (['get', 'post', 'put', 'patch', 'delete'] as const)
        .filter((method) => item[method] && !item[method].summary)
        .map((method) => `${method.toUpperCase()} ${path}`),
    );
    expect(missing).toEqual([]);
    expect(Object.keys(paths).length).toBeGreaterThan(25);
  });
});
