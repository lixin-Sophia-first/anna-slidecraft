import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
await mkdir('bundle/vendor',{recursive:true});
await cp('node_modules/pptxgenjs/dist/pptxgen.bundle.js','bundle/vendor/pptxgen.bundle.js');
await cp('node_modules/pptxgenjs/LICENSE','bundle/vendor/PPTXGENJS-LICENSE.txt');
console.log('Static Anna bundle is ready in bundle/.');
