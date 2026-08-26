import type { Page } from '@sitecore-content-sdk/nextjs';
import {
  applyDraftPreviewFallback,
  asVisitorPreview,
  getDraftPreviewFallback,
  getPreviewDataFromSearchParams,
} from '@/lib/preview-query';

describe('getPreviewDataFromSearchParams', () => {
  it('maps Pages Preview-tab query params into getPreview data', () => {
    expect(
      getPreviewDataFromSearchParams({
        site: 'maritide',
        itemId: '1db6a9b5-a520-4b26-a856-d2bb30ce4aae',
        language: 'en',
        variantId: '_default',
        mode: 'preview',
        layoutKind: 'final',
        previewTime: '2026-08-25T00:00:00Z',
      })
    ).toEqual({
      site: 'maritide',
      itemId: '1db6a9b5-a520-4b26-a856-d2bb30ce4aae',
      language: 'en',
      variantId: '_default',
      mode: 'preview',
      layoutKind: 'final',
      previewTime: '2026-08-25T00:00:00Z',
    });
  });

  it('accepts sc_ editing-render param names', () => {
    expect(
      getPreviewDataFromSearchParams({
        sc_site: 'maritide',
        sc_itemid: '1db6a9b5-a520-4b26-a856-d2bb30ce4aae',
        sc_lang: 'en',
        mode: 'edit',
      })
    ).toMatchObject({
      site: 'maritide',
      itemId: '1db6a9b5-a520-4b26-a856-d2bb30ce4aae',
      language: 'en',
      mode: 'edit',
    });
  });

  it('maps version from query params', () => {
    expect(
      getPreviewDataFromSearchParams({
        site: 'maritide',
        itemId: '1db6a9b5-a520-4b26-a856-d2bb30ce4aae',
        language: 'en',
        mode: 'edit',
        version: '2',
      })?.version
    ).toBe('2');
  });

  it('falls back unpublished preview to current editor layout', () => {
    expect(
      getDraftPreviewFallback({
        site: 'maritide',
        itemId: '1db6a9b5-a520-4b26-a856-d2bb30ce4aae',
        language: 'en',
        mode: 'preview',
        previewTime: '2026-08-25T00:00:00Z',
        variantId: '_default',
        layoutKind: 'final',
      })
    ).toEqual({
      site: 'maritide',
      itemId: '1db6a9b5-a520-4b26-a856-d2bb30ce4aae',
      language: 'en',
      mode: 'edit',
      variantId: '_default',
      layoutKind: 'final',
    });
  });

  it('converts an edit-mode draft layout into visitor preview rendering', () => {
    const page = {
      locale: 'en',
      siteName: 'maritide',
      mode: {
        name: 'edit',
        isEditing: true,
        isPreview: false,
        isNormal: false,
        isDesignLibrary: false,
        designLibrary: { isVariantGeneration: false },
      },
      layout: {
        sitecore: {
          context: {
            pageEditing: true,
            pageState: 'edit',
          },
          route: {
            name: 'Home',
            placeholders: {
              'headless-main': [
                {
                  componentName: 'HeroBanner',
                  fields: {
                    Title: {
                      value: '',
                      metadata: { fieldId: 'title' },
                    },
                  },
                },
              ],
            },
          },
        },
      },
    } as unknown as Page;

    const preview = asVisitorPreview(page);

    expect(preview.mode.isEditing).toBe(false);
    expect(preview.mode.isPreview).toBe(true);
    expect(preview.mode.name).toBe('preview');
    expect(preview.layout.sitecore.context.pageEditing).toBe(false);
    expect(preview.layout.sitecore.context.pageState).toBe('preview');
    expect(
      (
        preview.layout.sitecore.route?.placeholders['headless-main'][0] as unknown as {
          fields: { Title: { value: string; metadata?: unknown } };
        }
      ).fields.Title
    ).toEqual({ value: '' });
    expect(page.mode.isEditing).toBe(true);
    expect(
      (
        page.layout.sitecore.route?.placeholders['headless-main'][0] as unknown as {
          fields: { Title: { metadata?: unknown } };
        }
      ).fields.Title.metadata
    ).toEqual({ fieldId: 'title' });
  });

  it('retries unpublished preview against the editor layout', async () => {
    const preview = {
      site: 'maritide',
      itemId: '1db6a9b5-a520-4b26-a856-d2bb30ce4aae',
      language: 'en',
      mode: 'preview' as const,
      previewTime: '2026-08-25T00:00:00Z',
    };
    const fetchPreview = jest.fn(async (data?: { mode: string; previewTime?: string }) => {
      if (data?.mode === 'edit' && !data.previewTime) {
        return { id: 'draft' };
      }
      return null;
    });

    await expect(applyDraftPreviewFallback(preview, fetchPreview)).resolves.toEqual({
      id: 'draft',
    });
    expect(fetchPreview).toHaveBeenCalledTimes(2);
    expect(fetchPreview).toHaveBeenLastCalledWith({
      site: 'maritide',
      itemId: '1db6a9b5-a520-4b26-a856-d2bb30ce4aae',
      language: 'en',
      mode: 'edit',
    });
  });

  it('retries when the first preview fetch throws', async () => {
    const fetchPreview = jest
      .fn()
      .mockRejectedValueOnce(new Error('no published route'))
      .mockResolvedValueOnce({ id: 'draft' });

    await expect(
      applyDraftPreviewFallback(
        {
          site: 'maritide',
          itemId: 'home',
          language: 'en',
          mode: 'preview',
          previewTime: '2026-08-25T00:00:00Z',
        },
        fetchPreview
      )
    ).resolves.toEqual({ id: 'draft' });
  });

  it('returns null when mode or item id is missing', () => {
    expect(
      getPreviewDataFromSearchParams({
        site: 'maritide',
        language: 'en',
        mode: 'preview',
      })
    ).toBeNull();

    expect(
      getPreviewDataFromSearchParams({
        site: 'maritide',
        itemId: '1db6a9b5-a520-4b26-a856-d2bb30ce4aae',
        language: 'en',
      })
    ).toBeNull();
  });
});
