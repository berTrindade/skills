declare module '*.ttf' { const url: string; export default url; }
declare module 'lesson/scenes' { const Film: import('react').FC; export default Film; }
declare module 'lesson/lesson.json' { const script: {title: string; sub: string; scenes: {name: string; say: (string | number)[]}[]}; export default script; }
declare module 'lesson/voice/timing.json' { const take: {scenes: {from: number; to: number; lines: {text: string; from: number; to: number; words: number[]}[]}[]}; export default take; }
