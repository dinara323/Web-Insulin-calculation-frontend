import { spawnSync } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { resolve } from 'node:path';

const candidates = [process.env.OPENSSL, 'C:/Program Files/Git/usr/bin/openssl.exe', 'openssl'].filter(Boolean);
const openssl = candidates.find(file => !spawnSync(file, ['version'], { stdio: 'ignore' }).error);
if (!openssl) throw new Error('Установите OpenSSL или задайте переменную OPENSSL.');
const directory = resolve('.cert');
if (existsSync(resolve(directory, 'ca.key'))) throw new Error('Сертификаты уже созданы. Сохраните их или укажите новую папку вручную.');
mkdirSync(directory, { recursive: true });
const addresses = [...new Set(['127.0.0.1', ...Object.values(networkInterfaces()).flat().filter(n => n && n.family === 'IPv4' && !n.internal).map(n => n.address),
  ...process.argv.slice(2).filter(a => a.startsWith('--ip=')).map(a => a.slice(5))])];
if (addresses.some(a => !/^\d{1,3}(\.\d{1,3}){3}$/.test(a))) throw new Error('Ожидается IPv4 адрес');
const san = `subjectAltName=DNS:localhost,${addresses.map(a => `IP:${a}`).join(',')}`;
function run(args) {
  const result = spawnSync(openssl, args, { cwd: directory, stdio: 'pipe' });
  if (result.status !== 0) throw new Error(result.stderr.toString());
}
run(['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'ca.key', '-out', 'ca.crt', '-days', '365',
  '-subj', '/CN=Insulin Lab7 Local CA', '-addext', 'basicConstraints=critical,CA:TRUE', '-addext', 'keyUsage=critical,keyCertSign,cRLSign']);
run(['req', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'cert.key', '-out', 'cert.csr', '-subj', '/CN=Insulin Lab7 Local', '-addext', san]);
run(['x509', '-req', '-in', 'cert.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-CAcreateserial', '-out', 'cert.crt', '-days', '90', '-copy_extensions', 'copy']);
console.log(`Готово: .cert/ca.crt и .cert/cert.crt; SAN IP: ${addresses.join(', ')}. Закрытые ключи остаются только в .cert/.`);
console.log('Скрипт не меняет доверенные сертификаты ОС. Для телефона установите только публичный ca.crt по инструкции ЛР7.');
