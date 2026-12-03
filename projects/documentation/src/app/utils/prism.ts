import Prism from 'prismjs';

let initialization: Promise<void> | undefined;

export function initializePrism(): Promise<void> {
  return (initialization ??= loadGrammars());
}

async function loadGrammars(): Promise<void> {
  // The core is initialized before this function runs; each grammar waits for its dependencies
  await import('prismjs/components/prism-markup.js');
  await import('prismjs/components/prism-css.js');
  await import('prismjs/components/prism-typescript.js');
  await import('prismjs/components/prism-bash.js');
  await import('prismjs/components/prism-sass.js');
  await import('prismjs/components/prism-scss.js');
}

export { Prism };
