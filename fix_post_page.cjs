const fs = require('fs');
let text = fs.readFileSync('src/app/(app)/post/[id]/page.tsx', 'utf8');

// remove handleApproveRelationship
text = text.replace(/const handleApproveRelationship = \([\s\S]*?\}\;\n/g, '');

// remove handleRejectRelationship
text = text.replace(/const handleRejectRelationship = \([\s\S]*?\}\;\n/g, '');

// remove suggestedRelationships JSX
const jsxRegex = /\{\s*post\.suggestedRelationships\s*&&\s*post\.suggestedRelationships\.length\s*>\s*0\s*&&\s*\(\s*<div\s+className="mb-3"[\s\S]*?<\/div>\s*\)\s*\}/g;
text = text.replace(jsxRegex, '');

fs.writeFileSync('src/app/(app)/post/[id]/page.tsx', text.trim() + '\n');
