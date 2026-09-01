import fs from 'fs';
import path from 'path';

const catalogPath = path.join(process.cwd(), 'data', 'catalog.json');
console.log('Path:', catalogPath);
console.log('Exists:', fs.existsSync(catalogPath));
