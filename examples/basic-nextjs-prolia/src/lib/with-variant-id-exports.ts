/**
 * Pages stores the selected Headless Variant as the Variant Definition item ID
 * in rendering params.FieldNames (e.g. `{27BDA35F-...}`).
 * Content SDK looks up that string as a named export on the component module
 * (`Prolia`, `Default`, …). Alias the IDs onto the generated map so both match.
 *
 * IDs are the Prolia site items under
 * `/sitecore/content/prolia/prolia/Presentation/Headless Variants/<Component>/Prolia`.
 */
export const PROLIA_VARIANT_ITEM_IDS: Record<string, string> = {
  AnnouncementBar: '{5A9A3AD0-DEFB-439A-9981-642B167A9353}',
  NavigationHeader: '{1B18F2B0-D118-47B4-8579-90927CC14BEA}',
  LegalComplianceBanner: '{76C28124-4B71-4B12-8D84-3E24CE763352}',
  HeroBanner: '{27BDA35F-C551-4B6D-BE03-95E593D7BA12}',
  TrustStatsRow: '{C769E192-4A87-46D6-9A7C-499C0C6CB307}',
  FeatureCardsGrid: '{FB1A27E1-66AB-4866-9A5D-594FD0922775}',
  FeatureHighlight: '{A6FF9337-A057-42CC-BD95-9BEDBF2A4CB2}',
  RichTextBlock: '{A584234A-F208-4E1F-8B15-51CD02E6B9CD}',
  SiteFooter: '{2582A9D4-D459-4F5F-9535-FEFE82BC4273}',
};

const VARIANT_EXPORT_NAME = 'Prolia';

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

    const variantId = PROLIA_VARIANT_ITEM_IDS[String(componentName)];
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
