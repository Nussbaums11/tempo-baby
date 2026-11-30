// Minifie après le build les deux scripts de l'accueil qu'Astro copie tels quels
// (audit Semrush du 29/11/2026, « fichiers JavaScript non minimisés ») :
// - dist/accueil/accueil.js, servi depuis public/ ;
// - dist/_astro/composants.*.js, importé en `?url` par index.astro.
// Les sources ne changent pas (composants.js est la copie du catalogue de Hugo,
// à ne jamais retoucher) : seul le fichier servi est allégé.
// Pas de renommage des variables : ce sont des scripts classiques qui exposent
// window.Tempo et des fonctions globales, renommer pourrait les casser.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { transform } from 'esbuild';

const cibles = [join('dist', 'accueil', 'accueil.js')];
for (const f of readdirSync(join('dist', '_astro'))) {
  if (/^composants\..+\.js$/.test(f)) cibles.push(join('dist', '_astro', f));
}

for (const f of cibles) {
  const avant = readFileSync(f, 'utf8');
  const { code } = await transform(avant, { minifyWhitespace: true, minifySyntax: true, legalComments: 'none' });
  writeFileSync(f, code);
  console.log(`minifié : ${f} (${avant.length} → ${code.length} octets)`);
}
