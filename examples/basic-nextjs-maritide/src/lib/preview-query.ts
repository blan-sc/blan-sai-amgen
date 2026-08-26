import type { Page } from '@sitecore-content-sdk/nextjs';

type PageModeName = Page['mode']['name'];
type LayoutPageState = NonNullable<Page['layout']['sitecore']['context']['pageState']>;

type QueryValue = string | string[] | undefined;

export type PreviewQueryData = {
  site: string;
  itemId: string;
  language: string;
  variantId?: string;
  layoutKind?: string;
  previewTime?: string;
  version?: string;
  mode: 'preview' | 'edit';
};

const first = (value: QueryValue): string | undefined => {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value || undefined;
};

/**
 * Pages' Preview button opens `/?site=&itemId=&mode=preview&...` (not /api/editing/render).
 * Map those query params into the PreviewData shape Content SDK getPreview() expects.
 */
export const getPreviewDataFromSearchParams = (
  query: Record<string, QueryValue>
): PreviewQueryData | null => {
  const mode = first(query.mode);
  const itemId = first(query.itemId) || first(query.sc_itemid);
  if (!itemId || (mode !== 'preview' && mode !== 'edit')) {
    return null;
  }

  const site = first(query.site) || first(query.sc_site);
  const language = first(query.language) || first(query.sc_lang);
  if (!site || !language) {
    return null;
  }

  const variantId = first(query.variantId) || first(query.sc_variant);
  const layoutKind = first(query.layoutKind) || first(query.sc_layoutKind);
  const previewTime = first(query.previewTime) || first(query.sc_previewTime);
  const version = first(query.version) || first(query.sc_version);

  return {
    site,
    itemId,
    language,
    mode,
    ...(variantId && { variantId }),
    ...(layoutKind && { layoutKind }),
    ...(previewTime && { previewTime }),
    ...(version && { version }),
  };
};

/**
 * Pages Preview uses mode=preview + previewTime against published Edge data.
 * Unpublished pages (typical during a demo build) return no route. Fall back to
 * the current editor layout (mode=edit, no previewTime).
 */
export const getDraftPreviewFallback = (
  preview: PreviewQueryData
): PreviewQueryData => {
  const { previewTime: _previewTime, ...rest } = preview;
  return {
    ...rest,
    mode: 'edit',
  };
};

export type DraftPreviewRequest = {
  mode: string;
  previewTime?: string;
} & Record<string, unknown>;

/**
 * Pages Preview (mode=preview + previewTime) reads published Edge data.
 * Unpublished demo pages return no route, and XM Cloud PreviewProxy then
 * replies 403 "Preview content is not found or access is denied" before
 * page.tsx can recover. Retry the current editor layout (mode=edit).
 */
export const applyDraftPreviewFallback = async <TPage>(
  previewData: DraftPreviewRequest | undefined,
  fetchPreview: (data: DraftPreviewRequest | undefined) => Promise<TPage | null>
): Promise<TPage | null> => {
  if (!previewData || previewData.mode !== 'preview') {
    return fetchPreview(previewData);
  }

  try {
    const page = await fetchPreview(previewData);
    if (page) {
      return page;
    }
  } catch {
    // Retry unpublished / denied preview against the editor layout.
  }

  const { previewTime: _previewTime, ...rest } = previewData;
  return fetchPreview({
    ...rest,
    mode: 'edit',
  });
};

export const stripEditingMetadata = (node: unknown): void => {
  if (!node || typeof node !== 'object') {
    return;
  }

  if (Array.isArray(node)) {
    node.forEach(stripEditingMetadata);
    return;
  }

  const record = node as Record<string, unknown>;
  if ('metadata' in record && 'value' in record) {
    delete record.metadata;
  }

  Object.values(record).forEach(stripEditingMetadata);
};

/**
 * Pages Preview should look like a visitor, not Pages editor.
 * Draft fallback fetches unpublished layout with mode=edit, which leaves
 * `isEditing` and field metadata on — SDK Text/RichText then render
 * "[No text in field]". Strip that chrome for the Preview tab only.
 */
export const asVisitorPreview = (page: Page): Page => {
  const next = JSON.parse(JSON.stringify(page)) as Page;
  next.mode = {
    ...next.mode,
    name: 'preview' as PageModeName,
    isEditing: false,
    isPreview: true,
    isNormal: false,
    isDesignLibrary: false,
  };

  if (next.layout?.sitecore?.context) {
    next.layout.sitecore.context.pageEditing = false;
    next.layout.sitecore.context.pageState = 'preview' as LayoutPageState;
  }

  stripEditingMetadata(next.layout);
  return next;
};
