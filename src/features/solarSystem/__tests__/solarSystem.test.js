const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const ROOT_DIR = path.resolve(__dirname, '../../../..');

/**
 * Transpiles and loads a TypeScript module from src/ in memory so tests run
 * directly against the real TypeScript implementation and dataset.
 */
function loadCommonJsTs(relativePath, customRequires = {}) {
  const fullPath = path.join(ROOT_DIR, relativePath);
  const source = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  });

  const mod = { exports: {} };
  const localRequire = (specifier) => {
    if (customRequires[specifier]) {
      return customRequires[specifier];
    }
    if (specifier.startsWith('.')) {
      const resolved = path.normalize(path.join(path.dirname(relativePath), `${specifier}.ts`));
      if (fs.existsSync(path.join(ROOT_DIR, resolved))) {
        return loadCommonJsTs(resolved, customRequires);
      }
    }
    return require(specifier);
  };

  const wrapped = `(function(exports, require, module) {\n${transpiled.outputText}\n})`;
  const compiledFn = vm.runInThisContext(wrapped, { filename: fullPath });
  compiledFn(mod.exports, localRequire, mod);
  return mod.exports;
}

const planetsData = loadCommonJsTs('src/features/solarSystem/data/planetsData.ts');
const solarSystemUtils = loadCommonJsTs('src/features/solarSystem/utils/solarSystemUtils.ts');

describe('Solar System Explorer Data & Offline Logic', () => {
  it('provides the Sun and all eight planets in correct order from the Sun', () => {
    const allBodies = solarSystemUtils.getAllCelestialBodies();
    const planets = solarSystemUtils.getPlanetsOnly();

    assert.strictEqual(allBodies.length, 9);
    assert.strictEqual(planets.length, 8);
    assert.deepStrictEqual(
      allBodies.map((b) => b.id),
      ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']
    );
    assert.deepStrictEqual(
      allBodies.map((b) => b.orderFromSun),
      [0, 1, 2, 3, 4, 5, 6, 7, 8]
    );
  });

  it('validates scientific telemetry, moon count disclaimers, and Did You Know facts for every body', () => {
    const allBodies = solarSystemUtils.getAllCelestialBodies();
    const ids = new Set();

    for (const body of allBodies) {
      assert.ok(body.id && !ids.has(body.id), `Duplicate or missing id: ${body.id}`);
      ids.add(body.id);

      assert.ok(body.name.length > 0);
      assert.ok(body.planetType.length > 0);
      assert.ok(body.approximateDiameterKm > 0);
      assert.ok(body.approximateDiameter.length > 0);
      assert.ok(body.averageDistanceFromSun.length > 0);
      assert.ok(body.orbitalPeriod.length > 0);
      assert.ok(body.rotationPeriod.length > 0);
      assert.ok(body.knownMoonsLabel.length > 0);
      assert.ok(body.moonsCountNote.length > 0);
      assert.ok(body.surfaceAndAtmosphere.length > 20);
      assert.ok(body.overviewDescription.length > 20);
      assert.ok(Array.isArray(body.didYouKnow) && body.didYouKnow.length >= 3);
      assert.ok(body.visual && body.visual.primaryColor.startsWith('#'));
    }

    assert.match(planetsData.SOLAR_SYSTEM_SCALE_NOTE, /not to scale/i);
  });

  it('supports planet selection by ID including case/whitespace normalization', () => {
    const saturn = solarSystemUtils.getCelestialBodyById('saturn');
    assert.ok(saturn);
    assert.strictEqual(saturn.orderFromSun, 6);
    assert.strictEqual(saturn.visual.hasRing, true);

    const earthTrimmed = solarSystemUtils.getCelestialBodyById('  EARTH ');
    assert.ok(earthTrimmed);
    assert.strictEqual(earthTrimmed.id, 'earth');

    assert.strictEqual(solarSystemUtils.getCelestialBodyById('pluto-unknown'), undefined);
    assert.strictEqual(solarSystemUtils.getCelestialBodyById(null), undefined);
  });

  it('handles Previous and Next navigation including first, last, and invalid boundaries', () => {
    const first = solarSystemUtils.getAdjacentCelestialBodies('sun');
    assert.strictEqual(first.previous, null);
    assert.strictEqual(first.next.id, 'mercury');
    assert.strictEqual(first.currentIndex, 0);

    const middle = solarSystemUtils.getAdjacentCelestialBodies('earth');
    assert.strictEqual(middle.previous.id, 'venus');
    assert.strictEqual(middle.next.id, 'mars');
    assert.strictEqual(middle.currentIndex, 3);

    const last = solarSystemUtils.getAdjacentCelestialBodies('neptune');
    assert.strictEqual(last.previous.id, 'uranus');
    assert.strictEqual(last.next, null);
    assert.strictEqual(last.currentIndex, 8);

    const unknown = solarSystemUtils.getAdjacentCelestialBodies('nonexistent');
    assert.strictEqual(unknown.previous, null);
    assert.strictEqual(unknown.next, null);
    assert.strictEqual(unknown.currentIndex, -1);
  });

  it('computes Earth comparison metrics accurately', () => {
    const jupiter = solarSystemUtils.getCelestialBodyById('jupiter');
    const metrics = solarSystemUtils.getEarthComparisonMetrics(jupiter);
    assert.strictEqual(metrics.length, 3);
    assert.match(metrics[0].comparisonSummary, /wider than Earth/);
    assert.match(metrics[1].comparisonSummary, /5\.20x Earth–Sun distance/);
    assert.match(metrics[2].comparisonSummary, /11\.9 Earth years/);
  });

  it('operates completely offline and integrates cleanly with navigators and detail screen', () => {
    const dataSource = fs.readFileSync(
      path.join(ROOT_DIR, 'src/features/solarSystem/data/planetsData.ts'),
      'utf8'
    );
    const overviewSource = fs.readFileSync(
      path.join(ROOT_DIR, 'src/screens/SolarSystemScreen.tsx'),
      'utf8'
    );
    const detailSource = fs.readFileSync(
      path.join(ROOT_DIR, 'src/screens/PlanetDetailScreen.tsx'),
      'utf8'
    );
    const tabNavSource = fs.readFileSync(
      path.join(ROOT_DIR, 'src/navigation/TabNavigator.tsx'),
      'utf8'
    );
    const mainNavSource = fs.readFileSync(
      path.join(ROOT_DIR, 'src/navigation/MainNavigator.tsx'),
      'utf8'
    );

    assert.doesNotMatch(dataSource, /\bfetch\s*\(/);
    assert.doesNotMatch(overviewSource, /\bfetch\s*\(/);
    assert.doesNotMatch(detailSource, /\bfetch\s*\(/);
    assert.match(detailSource, /Did You Know\?/);
    assert.match(tabNavSource, /name="SolarSystem"/);
    assert.match(mainNavSource, /name="PlanetDetail"/);
  });
});
