const path = require('path');

const quote = (file) => `"${file.replace(/(["\\$`])/g, '\\$1')}"`;

const relativeTo = (dir, files) => files.map((file) => quote(path.relative(dir, file))).join(' ');

module.exports = {
  'src/**/*.{ts,tsx}': (files) => [
    `bunx eslint --fix ${relativeTo('.', files)}`,
    `bunx prettier --write ${relativeTo('.', files)}`,
    'bun run typecheck',
  ],
  'test/**/*.{ts,tsx}': (files) => [
    `bunx eslint --fix ${relativeTo('.', files)}`,
    `bunx prettier --write ${relativeTo('.', files)}`,
  ],
  'e2e/**/*.ts': (files) => [
    `bunx eslint --fix ${relativeTo('.', files)}`,
    `bunx prettier --write ${relativeTo('.', files)}`,
  ],
  '*.{js,cjs,mjs,json,md,yml,yaml}': (files) => `bunx prettier --write ${relativeTo('.', files)}`,
};
