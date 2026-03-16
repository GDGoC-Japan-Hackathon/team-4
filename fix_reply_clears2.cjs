const fs = require('fs');
const path = 'src/app/(app)/post/[id]/page.tsx';
let code = fs.readFileSync(path, 'utf8');

// The first two in handleReply
code = code.replace(/if \(i === respondingPersonas\.length - 1\) \{\n\s*if \(post\) removeAiTask\(post\.id, 'replying'\);\n\s*\}/, 
"if (i === respondingPersonas.length - 1) {\n              removeAiTask(replyId, 'replying');\n            }");

code = code.replace(/console\.error\('Failed to generate reply:', error\);\n\s*if \(post\) removeAiTask\(post\.id, 'replying'\);/, 
"console.error('Failed to generate reply:', error);\n      removeAiTask(replyId, 'replying');");

fs.writeFileSync(path, code);
