import {
  guidKeyForms,
  PROLIA_VARIANT_ITEM_IDS,
  withVariantIdExports,
} from '@/lib/with-variant-id-exports';

const Prolia = () => null;
const Default = () => null;

describe('guidKeyForms', () => {
  it('returns braced and unbraced upper and lower GUID strings', () => {
    expect(guidKeyForms('{27bda35f-c551-4b6d-be03-95e593d7ba12}')).toEqual([
      '{27BDA35F-C551-4B6D-BE03-95E593D7BA12}',
      '27BDA35F-C551-4B6D-BE03-95E593D7BA12',
      '{27bda35f-c551-4b6d-be03-95e593d7ba12}',
      '27bda35f-c551-4b6d-be03-95e593d7ba12',
    ]);
  });
});

describe('withVariantIdExports', () => {
  it('aliases the Prolia variant item ID onto the named Prolia export', () => {
    const map = new Map<string, Record<string, unknown>>([
      ['HeroBanner', { Default, Prolia, componentType: 'server' }],
    ]);

    const aliased = withVariantIdExports(map);
    const hero = aliased.get('HeroBanner');
    const variantId = PROLIA_VARIANT_ITEM_IDS.HeroBanner;

    expect(hero?.Prolia).toBe(Prolia);
    expect(hero?.[variantId]).toBe(Prolia);
    expect(hero?.[variantId.replace(/[{}]/g, '')]).toBe(Prolia);
    expect(hero?.componentType).toBe('server');
  });

  it('leaves components without a Prolia export unchanged', () => {
    const moduleExports = { Default };
    const map = new Map<string, Record<string, unknown>>([['HeroBanner', moduleExports]]);

    const aliased = withVariantIdExports(map);
    const hero = aliased.get('HeroBanner');

    expect(hero).toEqual(moduleExports);
    expect(hero?.[PROLIA_VARIANT_ITEM_IDS.HeroBanner]).toBeUndefined();
  });
});
