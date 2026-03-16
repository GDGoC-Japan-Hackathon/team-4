const fs = require('fs');
let code = fs.readFileSync('src/components/diary-feed.tsx', 'utf8');

// 1. Update PostCard props
const propsRegex = /  onEdit: \(postId: string, content: string\) => void;\n/;
const newProps = `  onEdit: (postId: string, content: string, tags?: { mentions: string[], hashtags: string[], suggestedMentions: string[], suggestedHashtags: string[] }) => void;\n`;
code = code.replace(propsRegex, newProps);

// 2. Add tag states in PostCard
const stateRegex = /  const \[isEditing, setIsEditing\] = useState\(false\);\n  const \[editText, setEditText\] = useState\(post\.content\);\n/;
const newState = `  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(post.content);
  const [editMentions, setEditMentions] = useState<string[]>(post.mentions || []);
  const [editHashtags, setEditHashtags] = useState<string[]>(post.hashtags || []);
  const [editSugMentions, setEditSugMentions] = useState<string[]>(post.suggestedMentions || []);
  const [editSugHashtags, setEditSugHashtags] = useState<string[]>(post.suggestedHashtags || []);
`;
code = code.replace(stateRegex, newState);

// 3. Update handleEditSave
const handleEditSaveRegex = /  const handleEditSave = \(\) => \{\n    onEdit\(post\.id, editText\);\n    setIsEditing\(false\);\n  \};\n/;
const newHandleEditSave = `  const handleEditSave = () => {
    onEdit(post.id, editText, {
      mentions: editMentions,
      hashtags: editHashtags,
      suggestedMentions: editSugMentions,
      suggestedHashtags: editSugHashtags
    });
    setIsEditing(false);
  };

  const handleEditCancel = () => {
    setEditText(post.content);
    setEditMentions(post.mentions || []);
    setEditHashtags(post.hashtags || []);
    setEditSugMentions(post.suggestedMentions || []);
    setEditSugHashtags(post.suggestedHashtags || []);
    setIsEditing(false);
  };

  const handlePersonNav = (name: string) => {
    const stored = localStorage.getItem('personMentions');
    if (stored) {
      const people = JSON.parse(stored);
      const found = people.find((p: any) => p.name === name || (p.aliases && p.aliases.includes(name)));
      if (found) {
        router.push('/people/' + found.id);
        return;
      }
    }
  };
`;
code = code.replace(handleEditSaveRegex, newHandleEditSave);

// 4. Update the setIsEditing(false) call to handleEditCancel in the JSX
code = code.replace(/<Button size="sm" variant="outline" onClick=\{.*setIsEditing\(false\).*\}\>/, '<Button size="sm" variant="outline" onClick={handleEditCancel}>');

// 5. Add tag edit UI inside the edit view
const editUIRegex = /(<RichTextarea\n[\s\S]*?className="w-full"\n              \/>)\n              (<div className="flex gap-2 justify-end">)/;
const newEditUI = `$1
              <div className="border rounded-md p-3 bg-muted/30">
                <p className="text-xs font-semibold mb-2">タグの編集 (クリックで採用/未採用の切り替え)</p>
                <div className="flex flex-wrap gap-2">
                  {editMentions.map(m => (
                    <button key={'em-'+m} onClick={() => { setEditMentions(p => p.filter(x => x !== m)); setEditSugMentions(p => [...p, m]); }} className="text-sm bg-blue-50 text-blue-700 border border-blue-200 rounded px-2 py-1">
                      @{m} ×
                    </button>
                  ))}
                  {editHashtags.map(h => (
                    <button key={'eh-'+h} onClick={() => { setEditHashtags(p => p.filter(x => x !== h)); setEditSugHashtags(p => [...p, h]); }} className="text-sm bg-green-50 text-green-700 border border-green-200 rounded px-2 py-1">
                      #{h} ×
                    </button>
                  ))}
                  {editSugMentions.map(m => (
                    <button key={'esm-'+m} onClick={() => { setEditSugMentions(p => p.filter(x => x !== m)); setEditMentions(p => [...p, m]); }} className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 opacity-60 hover:opacity-100">
                      @{m} +
                    </button>
                  ))}
                  {editSugHashtags.map(h => (
                    <button key={'esh-'+h} onClick={() => { setEditSugHashtags(p => p.filter(x => x !== h)); setEditHashtags(p => [...p, h]); }} className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 opacity-60 hover:opacity-100">
                      #{h} +
                    </button>
                  ))}
                </div>
              </div>
              $2`;
code = code.replace(editUIRegex, newEditUI);

// 6. Update the normal mode tags to NOT toggle, but navigate for adopted.
const viewTagRegex = /\{post\.mentions\?\.map\(mention => \(\n                    <button \n                      key=\{`m-\$\{mention\}`\}\n                      onClick=\{\(e\) => \{ e\.stopPropagation\(\); onRejectTag\?\.post\.id, 'mention', mention\); \}\}\n                      className="text-sm bg-blue-50 text-blue-700 rounded px-2 py-1 hover:bg-blue-100 transition-colors"\n                      title="クリックして未採用にする"\n                    >\n                      @\{mention\}\n                    <\/button>\n                  \)\)\}\n                  \{post\.hashtags\?\.map\(tag => \(\n                    <button \n                      key=\{`h-\$\{tag\}`\}\n                      onClick=\{\(e\) => \{ e\.stopPropagation\(\); onRejectTag\?\.post\.id, 'hashtag', tag\); \}\}\n                      className="text-sm bg-green-50 text-green-700 rounded px-2 py-1 hover:bg-green-100 transition-colors"\n                      title="クリックして未採用にする"\n                    >\n                      #\{tag\}\n                    <\/button>\n                  \)\)\}\n                  \{post\.suggestedMentions\?\.map\(mention => \(\n                    <button \n                      key=\{`sug-m-\$\{mention\}`\}\n                      onClick=\{\(e\) => \{ e\.stopPropagation\(\); onApproveTag\?\.post\.id, 'mention', mention\); \}\}\n                      className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 hover:bg-gray-200 transition-colors"\n                      title="クリックして採用"\n                    >\n                      @\{mention\}\n                    <\/button>\n                  \)\)\}\n                  \{post\.suggestedHashtags\?\.map\(tag => \(\n                    <button \n                      key=\{`sug-h-\$\{tag\}`\}\n                      onClick=\{\(e\) => \{ e\.stopPropagation\(\); onApproveTag\?\.post\.id, 'hashtag', tag\); \}\}\n                      className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 hover:bg-gray-200 transition-colors"\n                      title="クリックして採用"\n                    >\n                      #\{tag\}\n                    <\/button>\n                  \)\)\}/;

// Wait, the regex might fail because of complex multiline with possible typos. Let's just replace the whole div.mt-3.flex.flex-wrap.gap-2 block for tags.

const tagBlockRegex = /<div className="mt-3 flex flex-wrap gap-2">\n                  \{post\.mentions\?\.map\(mention =>\s*\([\s\S]*?\{post\.suggestedHashtags\?\.map\(tag =>\s*\([\s\S]*?<\/button>\n                  \)\)\}\n                <\/div>/;

const newTagBlock = `<div className="mt-3 flex flex-wrap gap-2">
                  {post.mentions?.map(mention => (
                    <button 
                      key={\`m-\${mention}\`}
                      onClick={(e) => { e.stopPropagation(); handlePersonNav(mention); }}
                      className="text-sm bg-blue-50 text-blue-700 rounded px-2 py-1 hover:bg-blue-100"
                      title="詳細を見る"
                    >
                      @{mention}
                    </button>
                  ))}
                  {post.hashtags?.map(tag => (
                    <button 
                      key={\`h-\${tag}\`}
                      onClick={(e) => { e.stopPropagation(); router.push('/notes/' + tag); }}
                      className="text-sm bg-green-50 text-green-700 rounded px-2 py-1 hover:bg-green-100"
                      title="ノートを見る"
                    >
                      #{tag}
                    </button>
                  ))}
                  {post.suggestedMentions?.map(mention => (
                    <span 
                      key={\`sug-m-\${mention}\`}
                      className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 cursor-default"
                      title="未採用のタグ（編集で採用できます）"
                    >
                      @{mention}
                    </span>
                  ))}
                  {post.suggestedHashtags?.map(tag => (
                    <span 
                      key={\`sug-h-\${tag}\`}
                      className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 cursor-default"
                      title="未採用のタグ（編集で採用できます）"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>`;

code = code.replace(tagBlockRegex, newTagBlock);

// 7. Update onEdit in DiaryFeed render list
const diaryFeedEditRegex = /onEdit=\{\(postId, content\) => updateAndSavePosts\(prev => prev\.map\(p => p\.id === postId \? \{ \.\.\.p, content \} : p\)\)\}/;
const newDiaryFeedEdit = `onEdit={(postId, content, tags) => updateAndSavePosts(prev => prev.map(p => {
            if (p.id === postId) {
              return tags ? { ...p, content, ...tags } : { ...p, content };
            }
            return p;
          }))}`;
code = code.replace(diaryFeedEditRegex, newDiaryFeedEdit);

fs.writeFileSync('src/components/diary-feed.tsx', code);
