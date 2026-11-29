import { mkdirSync, writeFileSync } from 'node:fs';
const blocks = [
  { id: 'phone', x: 30, y: 70, w: 300, h: 270, title: 'Телефон', lines: ['Браузер или установленная PWA', 'React + Redux', 'Manifest + Service Worker', 'Pages: mock в bundle', 'LAN: Axios → /api'] },
  { id: 'browser', x: 30, y: 430, w: 300, h: 200, title: 'Браузер ноутбука', lines: ['React + Redux', 'Три адаптивные страницы', 'Axios → /api', 'Store в оперативной памяти'] },
  { id: 'pages', x: 480, y: 40, w: 850, h: 200, title: 'GitHub Pages  HTTPS веб сервер', lines: ['Компонент dist  HTML CSS JS и иконки', 'React + Redux + mock   Service Worker', 'API ноутбука недоступен из Pages', 'Сборка из adaptability через GitHub Actions'] },
  { id: 'proxy', x: 450, y: 350, w: 850, h: 150, title: 'Ноутбук  Node.js HTTPS reverse proxy  8443', lines: ['Компонент статики dist   React bundle и PWA', 'API расчётов: /api/services/*   API пользователей: /api/users/*', 'TLS сертификат с SAN IP   Проксирование /api и /media'] },
  { id: 'backend', x: 450, y: 555, w: 850, h: 145, title: 'Ноутбук  NestJS веб сервис  3000', lines: ['Компоненты контроллеров расчётов и пользователей', 'TypeORM   Cookie SessionGuard   Redis sessions   MinIO client', 'REST API JSON   multipart/form-data для фото и видео'] },
  { id: 'postgres', x: 450, y: 790, w: 250, h: 130, title: 'Docker  PostgreSQL', lines: ['Расчёты', 'Пользователи', 'Лайки'] },
  { id: 'redis', x: 750, y: 790, w: 250, h: 130, title: 'Docker  Redis', lines: ['Сессии sessionId', 'TTL сессии', 'Отзыв при logout'] },
  { id: 'minio', x: 1050, y: 790, w: 250, h: 130, title: 'Docker  MinIO', lines: ['Фото и видео', 'S3 API', 'Выдача через /media'] },
];
const edges = [
  { from:'phone',to:'pages',p:'330,150 480,150',label:'HTTPS 443',x:402,y:135 },
  { from:'phone',to:'proxy',p:'330,285 380,285 380,395 450,395',label:'Wi-Fi HTTPS 8443',x:255,y:373 },
  { from:'browser',to:'proxy',p:'330,520 405,520 405,455 450,455',label:'HTTPS 8443',x:324,y:550 },
  { from:'proxy',to:'backend',p:'945,500 945,555',label:'HTTP JSON 3000',x:1070,y:535 },
  { from:'backend',to:'postgres',p:'575,700 575,790',label:'TCP PostgreSQL 5432',x:575,y:748 },
  { from:'backend',to:'redis',p:'875,700 875,790',label:'TCP RESP 6379',x:875,y:748 },
  { from:'backend',to:'minio',p:'1175,700 1175,790',label:'HTTP S3 9000',x:1175,y:748 },
  { from:'proxy',to:'minio',p:'1300,470 1330,470 1330,855 1300,855',label:'HTTP /media',x:1290,y:770 },
];
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1380" height="990" viewBox="0 0 1380 990"><rect width="1380" height="990" fill="white"/><style>text{font-family:Arial,sans-serif;fill:#162e39} .title{font-weight:bold;font-size:18px} .body{font-size:16px} .edge{font-size:14px}</style><text x="30" y="32" class="title">Развёртывание расчётов чувствительности к инсулину</text><rect x="425" y="305" width="925" height="640" fill="none" stroke="#62767f" stroke-dasharray="7 5"/><text x="440" y="330" class="body">Локальная сеть и серверные процессы ноутбука</text>';
for(const b of blocks) {
  svg += `<g><path d="M${b.x},${b.y} l10,-8 h${b.w} v${b.h} l-10,8 M${b.x+b.w},${b.y} l10,-8" fill="#edf3f6" stroke="#234756"/><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="white" stroke="#234756"/><text x="${b.x+12}" y="${b.y+28}" class="title">${esc(b.title)}</text>`;
  // Each box contains a software/data component, rather than a free-floating label.
  svg += `<rect x="${b.x+10}" y="${b.y+45}" width="${b.w-20}" height="${b.h-55}" fill="#f7fafb" stroke="#b3c5cd"/>`;
  b.lines.forEach((line,i)=>{svg+=`<text x="${b.x+20}" y="${b.y+70+i*27}" class="body">${esc(line)}</text>`;});svg+='</g>';
}
for(const e of edges)svg+=`<polyline points="${e.p}" fill="none" stroke="#234756" stroke-width="1.5"/><text x="${e.x}" y="${e.y}" text-anchor="middle" class="edge" stroke="white" stroke-width="5" paint-order="stroke">${esc(e.label)}</text>`;
svg+='<text x="30" y="972" class="body">Браузер получает статику по HTTPS; Node.js передаёт API и медиа во внутренние сервисы. Закрытые ключи остаются на ноутбуке.</text></svg>';
mkdirSync('docs',{recursive:true});writeFileSync('docs/insulin-deployment.svg',svg);
let xml='<mxfile host="app.diagrams.net"><diagram name="Развёртывание ЛР7"><mxGraphModel dx="1400" dy="1000" grid="1" gridSize="10" page="1" pageWidth="1400" pageHeight="1000"><root><mxCell id="0"/><mxCell id="1" parent="0"/>';
for(const b of blocks){
  xml+=`<mxCell id="${b.id}" value="${esc(b.title)}" style="shape=cube;whiteSpace=wrap;html=0;align=left;verticalAlign=top;spacingTop=12;spacingLeft=12;fontSize=18;fontStyle=1;fillColor=#ffffff;strokeColor=#234756;size=10;" vertex="1" parent="1"><mxGeometry x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" as="geometry"/></mxCell>`;
  xml+=`<mxCell id="${b.id}-component" value="${esc(b.lines.join('\n'))}" style="shape=component;whiteSpace=wrap;html=0;align=left;spacingLeft=10;fontSize=16;fillColor=#f7fafb;strokeColor=#b3c5cd;" vertex="1" parent="${b.id}"><mxGeometry x="10" y="45" width="${b.w-20}" height="${b.h-55}" as="geometry"/></mxCell>`;
}
edges.forEach((e,i)=>{xml+=`<mxCell id="protocol-${i}" value="${esc(e.label)}" style="edgeStyle=orthogonalEdgeStyle;endArrow=none;html=0;fontSize=14;labelBackgroundColor=#ffffff;" edge="1" parent="1" source="${e.from}" target="${e.to}"><mxGeometry relative="1" as="geometry"/></mxCell>`;});
xml+='</root></mxGraphModel></diagram></mxfile>';writeFileSync('docs/insulin-deployment.drawio',xml);
