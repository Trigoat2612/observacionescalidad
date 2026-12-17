function flowBucket(name, scenario) {
  const label=(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const patterns=[[/abreviada/,'Abreviada'],[/anul.*laudos/,'Anulación de laudos'],[/cautelar/,'Cautelar'],[/conf.*aut/,'Conflicto de autoridad'],[/ejecucion/,'Ejecución'],[/imp.*laudos/,'Impugnación de laudos'],[/no contencioso/,'No contencioso'],[/ordinaria/,'Ordinaria'],[/accion popular/,'Acción popular']];
  return patterns.find(([re])=>re.test(label))?.[1]||scenario||'Flujo sin fuente';
}
export function model(raw) {
  const inv = raw.inventory.map(x => {
    const d=x.data||{};
    return {...d,no:Number(x.no),sha:x.sha||d.sha||'',name:d.name||d.path||'Archivo',kind:d.kind||'otro',
      path:d.path||'',change:d.change||'Por determinar',case_count:Number(x.case_count||0),obs_count:Number(x.obs_count||0),
      extraction:d.review||d.notes||d.summary||(d.kind==='mp4'?'Metadatos y huella; no acredita revisión audiovisual íntegra':'Texto y metadatos indexados')};
  });
  const byFile=new Map(inv.map(x=>[x.no,x]));
  const rows=raw.rows.map(x=>{
    const d=x.data||{}, prior=d.revision_previa||{}, f=byFile.get(Number(x.file));
    const state=x.state||'Por revisar';
    return {...d,id:Number(x.id),obs:x.obs||'',doc:x.doc||'',sec:x.sec||'',version:x.version||'',state,basis:x.basis||'Pendiente de evaluación documental.',
      group:d.group||'Sin grupo',bucket: d.bucket|| (d.group==='FLUJO'?flowBucket(f?.name, f ? (f.scenario==='FLUJO'?'Flujo':f.scenario) : 'Flujo sin fuente'):( {Informe:'Informe',UAT:'UAT (transversal)',OFFLINE:'Offline',RFU:'RFU'}[d.group]||x.scenario||d.group||'Sin grupo')),
      previous_cut:prior.state||state,previous_cut_basis:prior.basis||'',prior_state:x.prior_state||d.prior_state||'Sin evaluación anterior',
      prior_basis:x.prior_basis||'',reviewed:Boolean(d.revision_id),source_path:f?.path||'',source_hash:f?.sha||'',
      pages:Array.isArray(d.pages)?d.pages:[],reference_pages:Array.isArray(d.reference_pages)?d.reference_pages:[],
      reference_url:typeof d.reference_url==='string' && /^https:\/\//i.test(d.reference_url)?d.reference_url:'',
      closure: d.closure||(state.startsWith('Atendida')?'Mantener evidencia y ejecutar la prueba cuando corresponda.':state==='Parcial'?'Completar los aspectos faltantes identificados en el sustento y repetir el cotejo.':state==='Persiste'?'Corregir el punto observado y aportar evidencia coherente.':state==='No verificable'?'Obtener la fuente o evidencia faltante indicada en el sustento.':'Realizar evaluación y documentar el sustento.')};
  });
  return {rows,inventory:inv,cases:raw.cases||{},sha:raw.sha||'',prior_sha:raw.prior_sha||'',package:raw.package,package_date:raw.package_date,updated_at:raw.updated_at,method:raw.method||''};
}
