const fs = require('fs');
let code = fs.readFileSync('src/app/actions.ts', 'utf8');
code = code.replace(
`        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mentions: { type: Type.ARRAY, items: { type: Type.STRING } },
            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
            }
          },
          required: ['mentions', 'hashtags'],
        },
      },
    });`,
`        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mentions: { type: Type.ARRAY, items: { type: Type.STRING } },
            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['mentions', 'hashtags'],
        },
      },
    });`
);
fs.writeFileSync('src/app/actions.ts', code);
