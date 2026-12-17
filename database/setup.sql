CREATE SCHEMA observaciones_web;
CREATE VIEW observaciones_web.snapshot AS
WITH packages AS (
 SELECT p.sha256,p.archivo,p.registrado_en,p.metodo,
        row_number() OVER (ORDER BY p.registrado_en DESC,p.sha256 DESC) AS rn
 FROM public.paquetes_escenarios_prueba p
 WHERE EXISTS (SELECT 1 FROM public.evaluacion_observaciones_paquete e WHERE e.paquete_sha=p.sha256)
), cur AS (SELECT * FROM packages WHERE rn=1), prev AS (SELECT * FROM packages WHERE rn=2)
SELECT jsonb_build_object(
 'sha',cur.sha256,'prior_sha',(SELECT sha256 FROM prev),'package',cur.archivo,'package_date',cur.registrado_en,'method',cur.metodo,
 'updated_at',(SELECT max(registrado_en) FROM public.evaluacion_observaciones_paquete WHERE paquete_sha=cur.sha256),
 'rows',COALESCE((SELECT jsonb_agg(jsonb_build_object(
  'id',o.id,'obs',o.observacion,'doc',o.documento,'sec',o.seccion_afectada,'version',o.version,'scenario',o.escenario,
  'state',COALESCE(e.estado,'Por revisar'),'basis',e.sustento,'data',e.datos,'file',e.archivo_no,
  'prior_state',pe.estado,'prior_basis',pe.sustento) ORDER BY o.id)
  FROM public.observaciones_documentos o
  LEFT JOIN public.evaluacion_observaciones_paquete e ON e.observacion_id=o.id AND e.paquete_sha=cur.sha256
  LEFT JOIN public.evaluacion_observaciones_paquete pe ON pe.observacion_id=o.id AND pe.paquete_sha=(SELECT sha256 FROM prev)),'[]'::jsonb),
 'inventory',COALESCE((SELECT jsonb_agg(jsonb_build_object('no',a.archivo_no,'sha',a.sha256,'data',a.datos,
  'obs_count',(SELECT count(*) FROM public.evaluacion_observaciones_paquete e WHERE e.paquete_sha=cur.sha256 AND e.archivo_no=a.archivo_no),
  'case_count',(SELECT count(*) FROM public.casos_escenarios_prueba c WHERE c.paquete_sha=cur.sha256 AND c.archivo_no=a.archivo_no)) ORDER BY a.archivo_no)
  FROM public.archivos_escenarios_prueba a WHERE a.paquete_sha=cur.sha256),'[]'::jsonb),
 'cases',COALESCE((SELECT jsonb_object_agg(scenario,n) FROM (SELECT COALESCE(escenario,'Sin escenario') scenario,count(*) n FROM public.casos_escenarios_prueba WHERE paquete_sha=cur.sha256 GROUP BY 1) q),'{}'::jsonb)
) AS payload FROM cur;
