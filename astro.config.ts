import { defineConfig } from 'astro/config';
import { site } from './src/site.config';

export default defineConfig({
  site: site.origin,
  base: site.base,
  output: 'static',
  trailingSlash: 'always',
});
