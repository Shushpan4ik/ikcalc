// Data is a row-by-row transcription, never generated from a diameter progression.
const fs=require('node:fs'),path=require('node:path');const root=path.join(__dirname,'..');
const source=path.join(root,'js/seals-data.js'),old=fs.readFileSync(source,'utf8');
const rows=JSON.parse(fs.readFileSync(path.join(root,'data/seals-gost9833.json'),'utf8'));
fs.writeFileSync(source,old.replace(/const SEAL_RINGS=.*?;\n/, 'const SEAL_RINGS='+JSON.stringify(rows)+';\n').replace('Verified transcription','Reviewed transcription'));
console.log(`Built ${rows.length} ring records from reviewed source JSON.`);
