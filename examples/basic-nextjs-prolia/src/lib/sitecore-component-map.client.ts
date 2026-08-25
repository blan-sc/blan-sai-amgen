'use client';

import generated from '.sitecore/component-map.client';
import { withVariantIdExports } from './with-variant-id-exports';

const componentMap = withVariantIdExports(generated);

export default componentMap;
