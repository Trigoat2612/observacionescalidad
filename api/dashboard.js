import { timingSafeEqual, createHash } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { model } from '../lib/model.js';
import template from '../lib/template.js';
const hash = value => createHash('sha256').update(value).digest();
export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store, max-age=0');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
  res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
  if(req.method!=='GET') {res.setHeader('Allow','GET');return res.status(405).send('Método no permitido');}
  const key=process.env.DASHBOARD_ACCESS_KEY;
  if(!key||key.length<24||!process.env.DATABASE_URL)return res.status(503).send('Dashboard no configurado.');
  const expected='Basic '+Buffer.from('trigo:'+key,'utf8').toString('base64');
  const actual=String(req.headers.authorization||'');
  if(!timingSafeEqual(hash(actual),hash(expected))) {
    res.setHeader('WWW-Authenticate','Basic realm="Observaciones calidad", charset="UTF-8"');
    return res.status(401).send('Acceso restringido.');
  }
  try {
    const sql=neon(process.env.DATABASE_URL);
    const [row]=await sql`SELECT payload FROM observaciones_web.snapshot`;
    if(!row?.payload)return res.status(503).send('No hay un paquete evaluado.');
    const value=model(row.payload);
    const safe=JSON.stringify(value).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
    res.setHeader('Content-Type','text/html; charset=utf-8');
    return res.status(200).send(template.replace('/*DATA*/',()=>safe));
  } catch {
    console.error('No se pudo consultar la vista del dashboard');
    return res.status(503).send('No se pudo consultar Neon. Intente nuevamente.');
  }
}
