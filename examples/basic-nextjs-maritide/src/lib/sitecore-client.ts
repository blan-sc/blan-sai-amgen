import { SitecoreClient } from '@sitecore-content-sdk/nextjs/client';
import scConfig from 'sitecore.config';
import {
  applyDraftPreviewFallback,
  type DraftPreviewRequest,
} from './preview-query';

const client = new SitecoreClient({
  ...scConfig,
});

const fetchPreview = client.getPreview.bind(client);

const isPreviewRequest = (value: object): value is DraftPreviewRequest =>
  'mode' in value && typeof (value as { mode?: unknown }).mode === 'string';

client.getPreview = (previewData, fetchOptions) => {
  if (
    previewData &&
    typeof previewData === 'object' &&
    isPreviewRequest(previewData) &&
    previewData.mode === 'preview'
  ) {
    return applyDraftPreviewFallback(previewData, (data) =>
      fetchPreview((data ?? previewData) as typeof previewData, fetchOptions)
    );
  }

  return fetchPreview(previewData, fetchOptions);
};

export default client;
