const fs = require('fs');
let c = fs.readFileSync('src/app/actions.ts', 'utf8');
c = c.replace(/3\. Identify.+Topics\.
/g, '');
c = c.replace(/, 
  "relationships": \[\{"source": "Name1", "target": "Topic1", "relation": "went to"\}\]/g, '');
c = c.replace(/と関係性分析/g, '');
c = c.replace(/3\. 抽出された.+含めないでください。
/g, '');
c = c.replace(/,
  "relationships": \[\{"source": "人物1", "target": "トピック1", "relation": "一緒に行った"\}\]/g, '');
c = c.replace(/return \{ mentions: \[\], hashtags: \[\], relationships: \[\], error: 'Missing API key\.' \};/g, "return { mentions: [], hashtags: [], error: 'Missing API key.' };");
