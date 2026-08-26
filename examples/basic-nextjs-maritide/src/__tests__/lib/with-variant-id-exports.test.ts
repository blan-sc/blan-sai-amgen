import {
  guidKeyForms,
  MARITIDE_VARIANT_ITEM_IDS,
  withVariantIdExports,
} from '@/lib/with-variant-id-exports';

const MariTide = () => null;
const Default = () => null;

describe('guidKeyForms', () => {
  it('returns braced and unbraced upper and lower GUID strings', () => {
    expect(guidKeyForms('{ee4f7f01-2d5d-434f-a7d5-1b626017fcf5}')).toEqual([
      '{EE4F7F01-2D5D-434F-A7D5-1B626017FCF5}',
      'EE4F7F01-2D5D-434F-A7D5-1B626017FCF5',
      '{ee4f7f01-2d5d-434f-a7d5-1b626017fcf5}',
      'ee4f7f01-2d5d-434f-a7d5-1b626017fcf5',
    ]);
  });
});

describe('withVariantIdExports', () => {
  it('aliases the MariTide variant item ID onto the named MariTide export', () => {
    const map = new Map<string, Record<string, unknown>>([
      ['HeroBanner', { Default, MariTide, componentType: 'server' }],
    ]);

    const aliased = withVariantIdExports(map);
    const hero = aliased.get('HeroBanner');
    const variantId = MARITIDE_VARIANT_ITEM_IDS.HeroBanner;

    expect(hero?.MariTide).toBe(MariTide);
    expect(hero?.[variantId]).toBe(MariTide);
    expect(hero?.[variantId.replace(/[{}]/g, '')]).toBe(MariTide);
    expect(hero?.componentType).toBe('server');
  });

  it('leaves components without a MariTide export unchanged', () => {
    const moduleExports = { Default };
    const map = new Map<string, Record<string, unknown>>([['HeroBanner', moduleExports]]);

    const aliased = withVariantIdExports(map);
    const hero = aliased.get('HeroBanner');

    expect(hero).toEqual(moduleExports);
    expect(hero?.[MARITIDE_VARIANT_ITEM_IDS.HeroBanner]).toBeUndefined();
  });
});
