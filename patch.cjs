const fs = require('fs');
let c = fs.readFileSync('src/app/actions.ts', 'utf8');

c = c.replace(/3\. Identify.+Topics\.\n/g, '');
c = c.replace(/, \n  "relationships": \[\{"source": "Name1", "target": "Topic1", "relation": "went to"\}\]/g, '');
c = c.replace(/と関係性分析/g, '');
c = c.replace(/3\. 抽出された.+含めないでください。\n/g, '');
c = c.replace(/,\n  "relationships": \[\{"source": "人物1", "target": "トピック1", "relation": "一緒に行った"\}\]/g, '');

c = c.replace(/return \{ mentions: \[\], hashtags: \[\], relationships: \[\], error: 'Missing API key\.' \};/g, "return { mentions: [], hashtags: [], error: 'Missing API key.' };");

c = c.replace(/return \{ mentions: \[\], hashtags: \[\], relationships: \[\], error: e.message \};/g, "return { mentions: [], hashtags: [], error: e.message };");

c = c.replace(/if \(!text\) return \{ mentions: \[\], hashtags: \[\], relationships: \[\] \};/g, "if (!text) return { mentions: [], hashtags: [] };");

c = c.replace(/,?\n*\s*relationships:\s*parsed\.relationships \|\| \[\]/g, '');

c = c.replace(/required: \['mentions', 'hashtags', 'relationships'\]/g, "required: ['mentions', 'hashtags']");

c = c.replace(/\n\s*relationships: \{[\s\S]*?required: \['source', 'target', 'relation'\]\n\s*\}/, '');

fs.writeFileSync('src/app/actions.ts', c);
