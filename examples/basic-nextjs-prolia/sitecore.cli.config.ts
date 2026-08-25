import fs from 'fs';
import path from 'path';
import { defineCliConfig } from '@sitecore-content-sdk/nextjs/config-cli';
import {
  generateSites,
  generateMetadata,
  extractFiles,
  writeImportMap,
  generateMap,
} from '@sitecore-content-sdk/nextjs/tools';
import scConfig from './sitecore.config';

const VARIANT_IMPORT = `import { withVariantIdExports } from 'src/lib/with-variant-id-exports';`;

const applyVariantIdAliases = (filePath: string): void => {
  if (!fs.existsSync(filePath)) {
    return;
  }

  let src = fs.readFileSync(filePath, 'utf8');
  if (src.includes('withVariantIdExports')) {
    return;
  }

  if (!src.includes('export default componentMap;')) {
    throw new Error(`Cannot alias variants in ${filePath}: unexpected default export`);
  }

  const lastImport = src.lastIndexOf('\nimport ');
  if (lastImport === -1) {
    throw new Error(`Cannot alias variants in ${filePath}: no import statements`);
  }

  const endOfLastImport = src.indexOf('\n', lastImport + 1);
  src =
    src.slice(0, endOfLastImport + 1) + VARIANT_IMPORT + '\n' + src.slice(endOfLastImport + 1);
  src = src.replace(
    'export default componentMap;',
    'export default withVariantIdExports(componentMap);'
  );
  fs.writeFileSync(filePath, src);
};

const generateMapWithVariantAliases = (
  args: Parameters<typeof generateMap>[0]
): void => {
  generateMap(args);
  const destination = args.destination ?? '.sitecore';
  applyVariantIdAliases(path.join(destination, 'component-map.ts'));
  applyVariantIdAliases(path.join(destination, 'component-map.client.ts'));
};

export default defineCliConfig({
  config: scConfig,
  build: {
    commands: [
      generateMetadata(),
      generateSites(),
      extractFiles(),
      writeImportMap({
        paths: ['src/components'],
      }),
    ],
  },
  componentMap: {
    paths: ['src/components'],
    exclude: ['src/components/content-sdk/*'],
    generator: generateMapWithVariantAliases,
  },
});
