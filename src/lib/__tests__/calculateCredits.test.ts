import { calculateCredits, modelConfigs } from '@/lib/modelConfigs';

// Keep this fixture independent of modelConfigs. Values match the deployed API.
const rates = [
  ['veo-3.1', 32, 'duration', { '4': 16, '6': 24, '8': 32 }],
  ['pixverse-v6', 5, 'duration', { '5': 5, '8': 7, '10': 9 }],
  ['kling-2.6', 5, 'duration', { '5': 5, '10': 10 }],
  ['hailuo-2.3-pro', 4, 'duration', { '5': 4, '10': 8 }],
  ['ltx-2', 1, 'duration', {}],
  ['nano-banana-pro', 2, 'resolution', { '1K': 2, '2K': 3, '4K': 4 }],
] as const;

test('the catalog covers all production model IDs', () => {
  expect(Object.keys(modelConfigs).sort()).toEqual(rates.map(([id]) => id).sort());
});

for (const [id, base, param, prices] of rates) {
  describe(id, () => {
    const config = modelConfigs[id];
    test('base price and modifier structure', () => {
      expect(config.creditPricing.base).toEqual(base);
      for (const modifier of config.creditPricing.modifiers ?? []) {
        expect(['set', 'multiply', 'add']).toContain(modifier.type);
        expect(modifier.param).toBeTruthy();
        expect(Object.keys(modifier.values).length).toBeGreaterThan(0);
      }
    });
    for (const value of [null, 'unknown', undefined]) {
      test(`base cost for ${value}`, () => {
        const params = value === undefined ? {} : { [param]: value };
        expect(calculateCredits(config, params)).toBe(base);
      });
    }
    for (const [value, price] of Object.entries(prices)) {
      test(`${param} = ${value}`, () => {
        const cost = calculateCredits(config, { [param]: value, unrelated: 'ignored' });
        expect(cost).toBe(price);
        expect(Number.isInteger(cost)).toBe(true);
        expect(cost).toBeGreaterThan(0);
        if (param === 'duration') expect(calculateCredits(config, { duration: Number(value) })).toBe(price);
      });
    }
  });
}

test.each([4, 6, 8])('Veo applies the no-audio adjustment after duration %i', duration => {
  expect(calculateCredits(modelConfigs['veo-3.1'], { duration, generate_audio: 'false' })).toBe(duration * 2);
});
