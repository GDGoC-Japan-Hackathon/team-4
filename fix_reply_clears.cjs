const fs = require('fs');
const path = 'src/components/diary-feed.tsx';
let code = fs.readFileSync(path, 'utf8');

code = code.replace(/\/\*\s*setAiPreReplyingId null cleared\s*\*\//g, 'setAiPreReplyingId(null);');
code = code.replace(/\/\*\s*setAiReplyingId null cleared\s*\*\//g, 'removeAiTask(replyId, \'replying\');');

fs.writeFileSync(path, code);
