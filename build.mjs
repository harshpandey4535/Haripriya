import fs from 'node:fs';
import { assembly } from './scripts/assembly.mjs';

if (fs.existsSync('.env.local')) {
  for (const line of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const entry = line.match(/^\s*(VITE_[A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (entry && !process.env[entry[1]]) process.env[entry[1]] = entry[2].replace(/^['"]|['"]$/g, '');
  }
}

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
if (/service_role|sb_secret_/i.test(supabaseKey)) throw Error('STOP: never expose a Supabase secret/service role key to the browser');
if (supabaseUrl && !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(supabaseUrl)) throw Error('Invalid VITE_SUPABASE_URL');

fs.rmSync('dist', {recursive:true, force:true});
fs.cpSync('assets', 'dist/assets', {recursive:true});
const config = JSON.stringify({supabaseUrl, supabaseKey});
fs.writeFileSync('dist/assets/config.js', `window.HARIPRIYA_CONFIG = ${config};\n`);

const pages = fs.readdirSync('.', {withFileTypes:true}).filter(f => f.isFile() && f.name.endsWith('.html'));
for (const {name} of pages) {
  const html = fs.readFileSync(name, 'utf8');
  const page = html.replace(/<!-- assembly ([0-3]) -->/g, (_, phase) => assembly(Number(phase)));
  fs.writeFileSync('dist/' + name, page);
}
if (!supabaseUrl || !supabaseKey) console.log('Build: presentation mode. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY for live CMS.');
console.log(`Built ${pages.length} HTML pages in dist/`);
