const fs = require('fs');
let text = fs.readFileSync('src/app/(app)/post/[id]/page.tsx', 'utf8');

text = text.replace(/ \|\|\s*\n\s*\(post\.suggestedRelationships && post\.suggestedRelationships\.length > 0\)/g, '');

fs.writeFileSync('src/app/(app)/post/[id]/page.tsx', text);
