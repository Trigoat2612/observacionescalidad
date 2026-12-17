import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {model} from '../lib/model.js';
import template from '../lib/template.js';
test('transforma y visualiza datos dinámicos, búsqueda y filtros',()=>{
 const raw={sha:'a',prior_sha:'b',package:'prueba.zip',updated_at:'2026-12-17T18:00:00Z',cases:{FLUJO:2},inventory:[{no:1,sha:'abcd',case_count:2,obs_count:2,data:{name:'Via Abreviada.pdf',kind:'pdf',change:'Sin cambios'}}],rows:[
 {id:10,state:'Atendida',basis:'Evidencia',obs:'Prueba sintética',file:1,data:{group:'FLUJO',revision_id:'test',revision_previa:{state:'Por revisar'}}},{id:11,state:'Persiste',basis:'Falta evidencia',obs:'Revisión sintética',file:1,data:{group:'FLUJO'}}]};
 const d=model(raw); assert.equal(d.rows[0].bucket,'Abreviada');assert.equal(d.rows[0].previous_cut,'Por revisar');
 const html=template.replace('/*DATA*/',()=>JSON.stringify(d));
 const script=html.match(/<script>\n([\s\S]+)<\/script>/)[1];
 const els={};
 const obj=s=>els[s]??={value:s==='#limit'?'25':s==='#sort'?'id':'',innerHTML:'',textContent:'',disabled:false,dataset:{},classList:{toggle(){}},addEventListener(){},showModal(){this.open=true},close(){}};
 const ctx={document:{querySelector:obj,querySelectorAll:()=>[],addEventListener(){}},window:{scrollTo(){}},Blob,URL,setTimeout(){},console};
 vm.createContext(ctx);vm.runInContext(script,ctx);
 assert.equal(obj('#resultCount').textContent,'2 de 2 observaciones');assert.equal(obj('#fileCount').textContent,'1');
 obj('#search').value='10';vm.runInContext('render();openDetail(10)',ctx);assert.equal(obj('#resultCount').textContent,'1 de 2 observaciones');assert.ok(obj('#detail').open);assert.match(obj('#detailBody').innerHTML,/Evidencia/);
});
