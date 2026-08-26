/**
 * Pages stores the selected Headless Variant as the Variant Definition item ID
 * in rendering params.FieldNames (e.g. `{EE4F7F01-...}`).
 * Content SDK looks up that string as a named export on the component module
 * (`MariTide`, `Default`, …). Alias the IDs onto the generated map so both match.
 *
 * IDs are the MariTide site items under
 * `/sitecore/content/product-sites/maritide/Presentation/Headless Variants/<Component>/MariTide`.
 */
export const MARITIDE_VARIANT_ITEM_IDS: Record<string, string> = {
  AnnouncementBar: '{467DDFE8-EB8C-4026-9D95-A07EDC916A2E}',
  NavigationHeader: '{F174712E-A08E-4384-B46E-A22EC8859CC3}',
  LegalComplianceBanner: '{934C5964-7B7A-4BAA-AA50-3EE69DD1E269}',
  HeroBanner: '{EE4F7F01-2D5D-434F-A7D5-1B626017FCF5}',
  TrustStatsRow: '{D9AA996A-9E6F-4793-8076-09C32FB50536}',
  FeatureCardsGrid: '{07211B8D-4669-4CD2-A224-391D3FD667B1}',
  FeatureHighlight: '{30664ED1-5657-4147-ACB2-D0AC4F5F3B93}',
  RichTextBlock: '{D3DBA663-EBA9-405B-BC85-0D3638E65602}',
  SiteFooter: '{2C09F779-1C6C-4A63-957A-8C70BA7FC29A}',
};

const VARIANT_EXPORT_NAME = 'MariTide';

export const guidKeyForms = (itemId: string): string[] => {
  const inner = itemId.replace(/[{}]/g, '').toUpperCase();
  const lower = inner.toLowerCase();
  return [`{${inner}}`, inner, `{${lower}}`, lower];
};

type ComponentModule = Record<string, unknown>;

export const withVariantIdExports = <K, V>(
  componentMap: Map<K, V>
): Map<K, V> => {
  const next = new Map(componentMap);

  for (const [componentName, raw] of next.entries()) {
    if (!raw || typeof raw !== 'object') {
      continue;
    }

    const variantId = MARITIDE_VARIANT_ITEM_IDS[String(componentName)];
    if (!variantId) {
      continue;
    }

    const moduleExports = raw as ComponentModule;
    const variantExport = moduleExports[VARIANT_EXPORT_NAME];
    if (!variantExport) {
      continue;
    }

    const aliased: ComponentModule = { ...moduleExports };
    for (const key of guidKeyForms(variantId)) {
      aliased[key] = variantExport;
    }

    next.set(componentName, aliased as V);
  }

  return next;
};
