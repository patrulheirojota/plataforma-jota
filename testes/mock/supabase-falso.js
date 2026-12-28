// Banco FALSO usado so nos testes automaticos (nao e usado no site)
(function(){
const D=n=>new Date(Date.now()+n*864e5).toISOString(), Y=n=>D(n).slice(0,10)
const qs=[],rs=[]
const temas=[['Leg. Penal','Tortura',0.3],['Leg. Penal','Drogas',0.9],['Leg. Penal','Abuso de autoridade',0.65],['Portugues','Crase',0.4],['Portugues','Concordancia',0.85],['Const.','Direitos fundamentais',0.7],['Const.','Seguranca publica',0.5]]
let n=1
temas.forEach(([d,a,p],ti)=>{for(let i=0;i<8;i++){const id='q'+(n++);qs.push({id,disciplina:d,assunto:a,tipo:'multipla',enunciado:'Questao '+id+' sobre '+a+'. '+'Texto '.repeat(30),alternativas:['alt A','alt B','alt C','alt D'],gabarito:'A',ativo:true,origem:'prova'})
 if(i<7){const ok=((i*37+ti*11)%100)/100<p;rs.push({aluno_id:'al1',questao_id:id,resposta:ok?'A':'B',correta:ok,respondido_em:D(-(i*3+1)),confianca:['certeza','duvida','chute',null][(i+ti)%4]})
  rs.push({aluno_id:'al2',questao_id:id,resposta:ok&&i%2?'A':'C',correta:ok&&i%2,respondido_em:D(-2)})}}})
// questao com gabarito suspeito: quase todos marcam C
for(let k=0;k<9;k++)rs.push({aluno_id:'x'+k,questao_id:'q2',resposta:'C',correta:false,respondido_em:D(-1)})
const sess=[]
// sessoes EXTRAS (disciplinas da PMAL) do aluno al1, cujo plano principal e a PMSE
sess.push({id:'ex0',aluno_id:'al1',concurso_id:'c1',data:Y(-3),ordem:100,disciplina:'Historia de Alagoas',topico:'Alagoas colonial',topico_id:'pt6',tipo:'teoria',concluida:true,tempo_minutos:60,extra:true,concurso_extra:'c2'})
;[[-1,'Alagoas colonial','questoes','pt6'],[0,'Alagoas imperial','teoria','pt7'],[2,'Alagoas imperial','questoes','pt7'],[6,'Alagoas colonial','revisao','pt6']].forEach(([d,t,tp,tid],i)=>sess.push({id:'ex'+(i+1),aluno_id:'al1',concurso_id:'c1',data:Y(d),ordem:100,disciplina:'Historia de Alagoas',topico:t,topico_id:tid,tipo:tp,concluida:false,tempo_minutos:60,extra:true,concurso_extra:'c2'}))
sess.push({id:'shoje',aluno_id:'al1',concurso_id:'c1',data:Y(0),ordem:1,disciplina:'Leg. Penal',topico:'Lei de tortura',tipo:'teoria',concluida:false,tempo_minutos:50});
for(let i=0;i<40;i++){sess.push({id:'s'+i,aluno_id:'al1',concurso_id:'c1',data:Y(-45+i),ordem:1,disciplina:i%2?'Portugues':'Leg. Penal',topico:i%2?'Interpretacao de texto':'Lei de tortura',tipo:'teoria',concluida:i%3!==0,tempo_minutos:50,questoes_feitas:i%2?10:6,questoes_certas:i%2?7:2,caderno_erros_lido:i%4===0})}
window.SEED={
 admins:[{user_id:'adm'}],
 alunos:[
  {id:'al1',nome:'Joao Teste',email:'j@t',concurso_id:'c1',ultimo_acesso:D(0),criado_em:D(-45),data_expiracao:Y(10),meta_questoes_dia:30},
  {id:'al2',nome:'Maria PMAL',email:'m@t',concurso_id:'c2',ultimo_acesso:D(-6),criado_em:D(-60),data_expiracao:Y(90)},
  {id:'al3',nome:'Pedro PMSE',email:'p@t',concurso_id:'c1',ultimo_acesso:D(-4),criado_em:D(-10),data_expiracao:Y(-3)},
  {id:'al4',nome:'Ana Assinante',email:'a@t',concurso_id:null,ultimo_acesso:D(0),criado_em:D(0),data_expiracao:Y(33),plano:'assinatura',assinatura_status:'ativa'}],
 aluno_concursos:[{aluno_id:'al1',concurso_id:'c1'},{aluno_id:'al2',concurso_id:'c2'},{aluno_id:'al2',concurso_id:'c1'}],
 concursos:[{id:'c1',nome:'PMSE',prio_banco:'alta',meta_questoes:200},{id:'c2',nome:'PMAL',prio_banco:'urgente',meta_questoes:200}],
 questoes:qs.map((q,i)=>i===0?Object.assign(q,{explicacao_url:'https://youtu.be/dQw4w9WgXcQ',comentario:'Comentario de teste'}):q), questao_respostas:rs, questao_tentativas:rs.map((r,i)=>Object.assign({id:'t'+i},r)), sessoes_estudo:sess,
 config_cronograma:[{aluno_id:'al1',concurso_id:'c1',atualizado_em:D(-45),sessoes_por_dia:2}],
 simulado_tentativas:[{aluno_id:'al1',acertos:30,total:50,finalizado_em:D(-5)}],
 relatorio_ciclo_visto:[],auth_users:[],compras:[{id:'cp1',origem:'kiwify',pedido_id:'K1',email:'kiwi@aluno.com',nome:'Kiwi Aluno',produto_id:'P1',produto_nome:'Mentoria 6 meses',valor:497,status:'aprovada',aluno_id:null,criado_em:D(-1)}],produtos_acesso:[{produto_id:'P1',produto_nome:'Mentoria 6 meses',concurso_id:null,dias:365,ativo:false,criado_em:D(-1)}],pedidos_acesso:[],kiwify_eventos:[{id:'ev1',recebido_em:D(-1),evento:'order_approved',pedido_id:'K1',email:'kiwi@aluno.com',resultado:'produto sem configuracao',payload:{order_status:'paid'}}],leis:[],lei_leituras:[],sim_banca:[],sim_itens:[],sim_gabaritos:[],sim_respostas:[],sim_resultados:[],questao_reportes:[],erros_site:[],questao_comentarios:[],caderno_erros:[{id:'n1',aluno_id:'al1',titulo:'Crase antes de masculino',conteudo:'Nao ha crase antes de palavra masculina, salvo a moda de.',disciplina:'Portugues',atualizado_em:D(-5)},{id:'n2',aluno_id:'al1',titulo:'Tortura-castigo',conteudo:'Exige vitima sob guarda, poder ou autoridade.',disciplina:'Leg. Penal',atualizado_em:D(-3),revisar_em:Y(10),nivel:2},{id:'n3',aluno_id:'al1',titulo:'Pena do homicidio culposo',conteudo:'Detencao de 1 a 3 anos.',disciplina:'Leg. Penal',atualizado_em:D(-2)}],config_marca:[],questao_concursos:qs.slice(0,30).map(q=>({questao_id:q.id,concurso_id:'c1'})).concat(qs.slice(24,40).map(q=>({questao_id:q.id,concurso_id:'c2'}))),mapas_mentais:[],edital_topicos:[{id:'pt1',concurso_id:'c2',disciplina:'Lingua Portuguesa',topico:'Compreensao e interpretacao de textos',ordem:1},{id:'pt2',concurso_id:'c2',disciplina:'Lingua Portuguesa',topico:'Emprego do sinal indicativo de crase',ordem:2},{id:'pt3',concurso_id:'c2',disciplina:'Lingua Portuguesa',topico:'Pontuacao',ordem:3},{id:'pt4',concurso_id:'c2',disciplina:'Legislacao Penal Especial',topico:'Lei de tortura',ordem:1},{id:'pt5',concurso_id:'c2',disciplina:'Legislacao Penal Especial',topico:'Lei de drogas',ordem:2},{id:'pt6',concurso_id:'c2',disciplina:'Historia de Alagoas',topico:'Alagoas colonial',ordem:1},{id:'pt7',concurso_id:'c2',disciplina:'Historia de Alagoas',topico:'Alagoas imperial',ordem:2},{id:'et1',concurso_id:'c1',disciplina:'Portugues',topico:'Crase',ordem:1,prioridade:'alta'},{id:'et2',concurso_id:'c1',disciplina:'Portugues',topico:'Concordancia verbal',ordem:2,prioridade:'media'},{id:'et3',concurso_id:'c1',disciplina:'Portugues',topico:'Pontuacao',ordem:3,prioridade:'media'},{id:'et4',concurso_id:'c1',disciplina:'Portugues',topico:'Regencia',ordem:4,prioridade:'media'},{id:'et5',concurso_id:'c1',disciplina:'Matematica',topico:'Porcentagem',ordem:1,prioridade:'alta'},{id:'et6',concurso_id:'c1',disciplina:'Matematica',topico:'Razao e proporcao',ordem:2,prioridade:'media'},{id:'et7',concurso_id:'c1',disciplina:'Matematica',topico:'Juros simples',ordem:3,prioridade:'media'},{id:'et8',concurso_id:'c1',disciplina:'Direito Penal',topico:'Crimes contra a pessoa',ordem:1,prioridade:'alta'},{id:'et9',concurso_id:'c1',disciplina:'Direito Penal',topico:'Legitima defesa',ordem:2,prioridade:'media'},{id:'et10',concurso_id:'c1',disciplina:'Direito Penal',topico:'Concurso de pessoas',ordem:3,prioridade:'media'}],feedback_alunos:[{id:'fb1',aluno_id:'al1',tipo:'bug',texto:'Na aba de questoes o filtro nao limpou.',pagina:'questoes.html',aparelho:'Android',versao:'2026.11.08-c',status:'aberto',criado_em:D(-1)}],edital_progresso:[],avisos:[],registros_diarios:[],plano_aluno:[],flashcards:[],flashcard_progresso:[],relatorios_aluno:[],anotacoes_aluno:[],cronograma_log:[]
}})();

(function(){
const K='mockdb'
function load(){try{return JSON.parse(localStorage.getItem(K))}catch(e){return null}}
let db=load()
if(!db){db=window.SEED||{};}
function save(){localStorage.setItem(K,JSON.stringify(db))}
window._db=function(){return db}
let nid=1000
// continua a numeracao de ids entre paginas (o banco falso fica salvo no navegador)
try{Object.keys(db).forEach(t=>Array.isArray(db[t])&&db[t].forEach(r=>{const n=parseInt(r&&r.id,10);if(String(n)===String(r&&r.id)&&n>=nid)nid=n+1}))}catch(e){}
function Q(t){this.t=t;this.f=[];this.op='select';this.one=0;this.ord=[];this.rg=null;this.d=null;this.oc=null}
Q.prototype.select=function(c,o){if(o&&o.count)this.cnt=o.head?2:1;this.sel=c||'';return this}
Q.prototype.eq=function(c,v){this.f.push(r=>String(r[c])===String(v));return this}
Q.prototype.in=function(c,v){this.f.push(r=>v.map(String).includes(String(r[c])));return this}
Q.prototype.or=function(){return this}
Q.prototype.order=function(c,o){this.ord.push([c,!(o&&o.ascending===false)]);return this}
Q.prototype.limit=function(){return this}
Q.prototype.range=function(a,b){this.rg=[a,b];return this}
Q.prototype.not=function(){return this}
Q.prototype.lte=function(c,v){this.f.push(r=>String(r[c])<=String(v));return this}
Q.prototype.lt=function(c,v){this.f.push(r=>String(r[c])<String(v));return this}
Q.prototype.neq=function(c,v){this.f.push(r=>String(r[c])!==String(v));return this}
Q.prototype.is=function(c,v){this.f.push(r=>v===null?(r[c]==null):r[c]===v);return this}
Q.prototype.gte=function(c,v){this.f.push(r=>String(r[c])>=String(v));return this}
Q.prototype.ilike=function(){return this}
Q.prototype.upsert=function(d,o){this.op='upsert';this.d=d;this.oc=(o&&o.onConflict||'id').split(',');return this}
Q.prototype.maybeSingle=function(){this.one=1;return this}
Q.prototype.single=function(){this.one=2;return this}
Q.prototype.insert=function(d){this.op='insert';this.d=d;return this}
Q.prototype.update=function(d){this.op='update';this.d=d;return this}
Q.prototype.delete=function(){this.op='delete';return this}
Q.prototype.then=function(res,rej){try{res(this.run())}catch(e){rej(e)}}
Q.prototype.run=function(){
  if(window.SEM&&window.SEM.indexOf(this.t)>=0)return {data:null,error:{message:'relation "public.'+this.t+'" does not exist'}}
  const T=db[this.t]=db[this.t]||[]
  if(window.FAIL&&window.FAIL(this))return {data:null,error:{message:window.FAIL(this)}}
  const m=r=>this.f.every(f=>f(r))
  if(this.op==='insert'){const a=Array.isArray(this.d)?this.d:[this.d];const ins=a.map(x=>{x=Object.assign({},x);if(x.id==null)x.id=String(nid++);if(this.t==='questoes'){if(x.criado_em==null)x.criado_em=new Date().toISOString();if(x.ativo==null)x.ativo=true}if(this.t==='feedback_alunos'){if(x.aluno_id==null)x.aluno_id=window.UID;if(x.status==null)x.status='aberto';if(x.criado_em==null)x.criado_em=new Date().toISOString()}T.push(x);return x});save();return {data:this.one?ins[0]:ins,error:null}}
  if(this.op==='upsert'){const a=Array.isArray(this.d)?this.d:[this.d];a.forEach(x=>{if(this.t==='questao_respostas'){db.questao_tentativas=db.questao_tentativas||[];db.questao_tentativas.push({id:String(nid++),aluno_id:x.aluno_id,questao_id:String(x.questao_id),resposta:x.resposta,correta:x.correta,confianca:x.confianca||null,respondido_em:x.respondido_em})}const ex=T.find(r=>this.oc.every(k=>String(r[k])===String(x[k])));if(ex)Object.assign(ex,x);else{const y=Object.assign({},x);if(y.id==null)y.id=String(nid++);T.push(y)}});save();return {data:null,error:null}}
  if(this.op==='update'){const up=T.filter(m);up.forEach(r=>Object.assign(r,this.d));save();const c=up.map(x=>Object.assign({},x));return {data:this.one?(c[0]||null):c,error:null}}
  if(this.op==='delete'&&window.BLOQ_DEL){return {data:[],error:null}}
  if(this.op==='delete'){const del=T.filter(m);db[this.t]=T.filter(r=>!m(r));save();return {data:window.BLOQ_DEL?[]:del,error:null}}
  let r=T.filter(m).map(x=>Object.assign({},x))
  this.ord.slice().reverse().forEach(([c,a])=>r.sort((x,y)=>(x[c]>y[c]?1:x[c]<y[c]?-1:0)*(a?1:-1)))
  if(this.rg)r=r.slice(this.rg[0],this.rg[1]+1)
  r=r.slice(0,1000) // CAP1000
  if(this.cnt===2)return {data:null,count:r.length,error:null}
  // relacao embutida: select('concurso_id, concursos(id,nome)')
  const emb=/(\w+)\(/.exec(this.sel||'')
  if(emb&&db[emb[1]]){const rel=emb[1],fk=rel.replace(/s$/,'')+'_id';r=r.map(x=>Object.assign({},x,{[rel]:db[rel].find(t=>String(t.id)===String(x[fk]))||null}))}
  if(this.one)return {data:r[0]||null,error:null}
  return {data:r,count:r.length,error:null}
}
const PQ=t=>new Proxy(new Q(t),{get(o,k){if(k in o)return o[k];if(typeof k==='symbol')return undefined;return function(){return this}}});
window._supabase={from:t=>PQ(t),storage:{from:()=>({upload:async()=>({data:{},error:null}),getPublicUrl:n=>({data:{publicUrl:'https://exemplo/'+n}}),createSignedUrl:async(n,t)=>({data:{signedUrl:'https://exemplo/assinado/'+n+'?token=t'},error:null})})},rpc:async(n,a)=>(window.RPC&&window.RPC[n]?{data:window.RPC[n](a),error:null}:{data:!!window.ADMIN,error:null}),
 auth:{signUp:async(o)=>window.AUTH.signUp(o),signInWithPassword:async(o)=>window.AUTH.signIn(o),resetPasswordForEmail:async()=>({error:null}),getSession:async()=>({data:{session:window.UID?{user:{id:window.UID}}:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),getUser:async()=>({data:{user:window.UID?{id:window.UID,email:(window.EMAIL||'a@a'),user_metadata:{}}:null}}),signOut:async()=>{window.UID=null;try{sessionStorage.removeItem('uid')}catch(e){};return {}},updateUser:async()=>({})}}
window.Chart=function(){return {destroy(){}}};window.jspdf={}
})();

window.RPC={
 desempenho_assuntos:function(a){const db=window._db(),al=a.p_aluno||window.UID,g={}
  db.questao_respostas.filter(r=>r.aluno_id===al&&(!a.p_desde||r.respondido_em>=a.p_desde)&&(!a.p_ate||r.respondido_em<a.p_ate)).forEach(r=>{const q=db.questoes.find(x=>x.id===r.questao_id);if(!q)return;const k=q.disciplina+'||'+q.assunto;g[k]=g[k]||{disciplina:q.disciplina,assunto:q.assunto,feitas:0,certas:0,ultima:null};g[k].feitas++;if(r.correta)g[k].certas++;if(!g[k].ultima||r.respondido_em>g[k].ultima)g[k].ultima=r.respondido_em});return Object.values(g)},
 estatisticas_questoes:function(a){const db=window._db(),g={};let alunos=null
  if(a.p_concurso){alunos=new Set(db.alunos.filter(x=>x.concurso_id===a.p_concurso).map(x=>x.id));db.aluno_concursos.filter(v=>v.concurso_id===a.p_concurso).forEach(v=>alunos.add(v.aluno_id))}
  db.questao_respostas.forEach(r=>{if(alunos&&!alunos.has(r.aluno_id))return;const x=g[r.questao_id]=g[r.questao_id]||{questao_id:r.questao_id,respostas:0,acertos:0,dist:{}};x.respostas++;if(r.correta)x.acertos++;x.dist[r.resposta]=(x.dist[r.resposta]||0)+1})
  return Object.values(g).filter(x=>x.respostas>=a.p_min)}
}
;(function(){
const R=window.RPC, db=()=>window._db(), U=()=>window.UID, now=()=>new Date().toISOString()
const save=()=>localStorage.setItem('mockdb',JSON.stringify(db()))
const T=t=>(db()[t]=db()[t]||[])
R.sim_iniciar=function(a){let r=T('sim_resultados').find(x=>x.simulado_id===a.p_sim&&x.aluno_id===U());if(!r){r={id:'r'+Math.random(),simulado_id:a.p_sim,aluno_id:U(),iniciado_em:now(),finalizado_em:null};T('sim_resultados').push(r);save()}return r}
function corrigir(sim,al){const s=T('sim_banca').find(x=>x.id===sim),r=T('sim_resultados').find(x=>x.simulado_id===sim&&x.aluno_id===al);let c=0,e=0,b=0,an=0,t=0;const disc={}
 T('sim_itens').filter(i=>i.simulado_id===sim).forEach(i=>{const g=(T('sim_gabaritos').find(x=>x.item_id===i.id)||{}).gabarito,x=T('sim_respostas').find(y=>y.item_id===i.id&&y.aluno_id===al);const d=i.disciplina||'Geral';disc[d]=disc[d]||{total:0,certas:0,erradas:0,brancas:0,anuladas:0};disc[d].total++;t++
  let st=i.anulada?'anuladas':(!x||!x.resposta)?'brancas':(x.resposta===g?'certas':'erradas');disc[d][st]++;if(st==='certas')c++;if(st==='erradas')e++;if(st==='brancas')b++;if(st==='anuladas')an++})
 Object.assign(r,{certas:c,erradas:e,brancas:b,anuladas:an,total:t,nota:c+an-(s.penaliza?e:0),nota_max:t,por_disciplina:disc,finalizado_em:r.finalizado_em||now(),tempo_seg:r.tempo_seg||Math.round((Date.now()-new Date(r.iniciado_em))/1000)});save();return r}
R.sim_finalizar=function(a){const r=T('sim_resultados').find(x=>x.simulado_id===a.p_sim&&x.aluno_id===U());if(r.finalizado_em)return r;return corrigir(a.p_sim,U())}
R.sim_recalcular=function(a){const l=T('sim_resultados').filter(x=>x.simulado_id===a.p_sim&&x.finalizado_em);l.forEach(x=>corrigir(a.p_sim,x.aluno_id));return l.length}
R.sim_gabarito=function(a){return T('sim_gabaritos').filter(x=>x.simulado_id===a.p_sim).map(x=>({item_id:x.item_id,gabarito:x.gabarito}))}
R.sim_ranking=function(a){const l=T('sim_resultados').filter(x=>x.simulado_id===a.p_sim&&x.finalizado_em).sort((x,y)=>y.nota-x.nota||x.tempo_seg-y.tempo_seg);return l.map((x,i)=>({posicao:i+1,nome:((T('alunos').find(z=>z.id===x.aluno_id)||{}).nome||'Aluno').split(' ')[0],nota:x.nota,certas:x.certas,erradas:x.erradas,brancas:x.brancas,tempo_seg:x.tempo_seg,eu:x.aluno_id===U()}))}
R.metacognicao=function(a){const al=(a&&a.p_aluno)||U();const qs=T('questoes');const rows=T('questao_respostas').filter(r=>r.aluno_id===al).map(r=>{const q=qs.find(x=>String(x.id)===String(r.questao_id))||{};return {tipo:q.tipo==='certo_errado'?'ce':'me',n_alt:(q.alternativas||[]).length||5,conf:r.confianca,ok:!!r.correta,d:q.disciplina||'Sem disciplina',as:q.assunto||'Geral'}})
 const m=rows.filter(r=>r.conf),niv={};m.forEach(r=>{const k=r.tipo+'|'+r.conf;niv[k]=niv[k]||{tipo:r.tipo,confianca:r.conf,n:0,certas:0,sorte:0};niv[k].n++;if(r.ok)niv[k].certas++;niv[k].sorte+=r.tipo==='ce'?0.5:1/r.n_alt})
 const top=f=>{const g={};m.filter(f).forEach(r=>{const k=r.d+'|'+r.as;g[k]=g[k]||{disciplina:r.d,assunto:r.as,n:0};g[k].n++});return Object.values(g).sort((x,y)=>y.n-x.n).slice(0,6)}
 return {marcadas:m.length,sem_marcacao:rows.length-m.length,niveis:Object.values(niv),erros_com_certeza:top(r=>r.conf==='certeza'&&!r.ok),acertos_no_chute:top(r=>r.conf==='chute'&&r.ok)}}
R.sim_estat_itens=function(a){const fin=T('sim_resultados').filter(x=>x.simulado_id===a.p_sim&&x.finalizado_em).map(x=>x.aluno_id);return T('sim_itens').filter(i=>i.simulado_id===a.p_sim).map(i=>{const g=(T('sim_gabaritos').find(x=>x.item_id===i.id)||{}).gabarito;let n=0,ac=0,bl=0,tm=0,tn=0;const d={};fin.forEach(al=>{n++;const x=T('sim_respostas').find(y=>y.item_id===i.id&&y.aluno_id===al);if(!x||!x.resposta){bl++;return}d[x.resposta]=(d[x.resposta]||0)+1;if(x.resposta===g)ac++;if(x.tempo_seg){tm+=x.tempo_seg;tn++}});return {item_id:i.id,respostas:n,acertos:ac,brancas:bl,tempo_medio:tn?Math.round(tm/tn):0,dist:d}})}
})();
;(function(){
const R=window.RPC, db=()=>window._db(), T=t=>(db()[t]=db()[t]||[]), save=()=>localStorage.setItem('mockdb',JSON.stringify(db()))
try{const u=sessionStorage.getItem('uid');if(u){window.UID=u;window.EMAIL=sessionStorage.getItem('email')}}catch(e){}
window.AUTH={
 signUp(o){const us=T('auth_users');if(us.find(u=>u.email===o.email))return {data:{},error:{message:'User already registered'}};const id='u'+Math.random().toString(36).slice(2,8);us.push({id,email:o.email,senha:o.password});save();window.UID=id;window.EMAIL=o.email;sessionStorage.setItem('uid',id);sessionStorage.setItem('email',o.email);return {data:{user:{id},session:{}},error:null}},
 signIn(o){const u=T('auth_users').find(u=>u.email===o.email&&u.senha===o.password);if(!u)return {data:{},error:{message:'Invalid'}};window.UID=u.id;window.EMAIL=u.email;sessionStorage.setItem('uid',u.id);sessionStorage.setItem('email',u.email);return {data:{user:u,session:{}},error:null}}
}
function hoje(n){const d=new Date();d.setDate(d.getDate()+(n||0));return d.toISOString().slice(0,10)}
function liberar(uid,nome,email,tel,conc,dias){const al=T('alunos').find(a=>a.id===uid);let exp
 if(al){exp=hoje(Math.max(0,Math.round((new Date(al.data_expiracao||hoje())-new Date(hoje()))/864e5))+dias);al.data_expiracao=exp}
 else{exp=hoje(dias);T('alunos').push({id:uid,nome,email,concurso_id:conc,data_expiracao:exp,telefone:tel,criado_em:new Date().toISOString()})}
 T('pedidos_acesso').filter(p=>p.aluno_id===uid&&p.status==='pendente').forEach(p=>{p.status='aprovado'});save();return exp}
function meu(){const u=T('auth_users').find(u=>u.id===window.UID)||{email:window.EMAIL};const al=T('alunos').find(a=>a.id===window.UID);const ped=T('pedidos_acesso').find(p=>p.aluno_id===window.UID&&p.status==='pendente')
 const comp=T('compras').some(c=>c.email===u.email&&c.status==='aprovada'&&!c.aluno_id&&!(T('produtos_acesso').find(p=>p.produto_id===c.produto_id)||{}).ativo)
 return {status:al&&al.data_expiracao>=hoje()&&!ped?'ativo':ped?'pendente':comp?'configurando':al?'vencido':'novo',email:u.email,expira:al?al.data_expiracao:null,plano:(al&&al.plano)||'mentoria',assinatura_status:al?al.assinatura_status||null:null}}
R.meu_acesso=()=>meu()
R.eh_admin=()=>!!window.ADMIN
R.ativar_acesso=function(a){const u=T('auth_users').find(u=>u.id===window.UID);let n=0
 T('compras').filter(c=>c.email===u.email&&c.status==='aprovada'&&!c.aluno_id).forEach(c=>{const p=T('produtos_acesso').find(p=>p.produto_id===c.produto_id);if(p&&p.ativo){c.expira_aplicada=liberar(u.id,a.p_nome,u.email,a.p_telefone,p.concurso_id,p.dias);c.aluno_id=u.id;n++}});save();return Object.assign(meu(),{liberadas:n})}
R.pedir_acesso=function(a){const u=T('auth_users').find(u=>u.id===window.UID);T('pedidos_acesso').push({id:'pd'+Math.random().toString(36).slice(2,7),aluno_id:u.id,email:u.email,nome:a.p_nome,telefone:a.p_telefone,concurso_id:a.p_concurso,forma_pagamento:a.p_forma,observacao:a.p_obs,status:'pendente',tipo:'novo',criado_em:new Date().toISOString()});save();return meu()}
R.aprovar_pedido=function(a){const p=T('pedidos_acesso').find(x=>x.id===a.p_pedido);const exp=liberar(p.aluno_id,p.nome,p.email,p.telefone,a.p_concurso,a.p_dias);p.status='aprovado';save();return exp}
R.reaplicar_produto=function(a){return 0}
R.banco_contagem=function(){if(!window.ADMIN)throw new Error('apenas o mentor');const Q=T('questoes').filter(q=>q.ativo!==false),QC=T('questao_concursos')
 const b={};Q.forEach(q=>{const k=(q.disciplina||'')+'\u0001'+(q.assunto||'');b[k]=(b[k]||0)+1})
 const v={};QC.forEach(x=>{const q=Q.find(y=>y.id===x.questao_id);if(!q)return;const k=x.concurso_id+'\u0001'+(q.disciplina||'');v[k]=(v[k]||0)+1})
 return {total:Q.length,banco:Object.keys(b).map(k=>{const p=k.split('\u0001');return {d:p[0],a:p[1],n:b[k]}}),vinc:Object.keys(v).map(k=>{const p=k.split('\u0001');return {c:p[0],d:p[1],n:v[k]}}),
  edital:T('edital_topicos').map(e=>({c:e.concurso_id,d:e.disciplina,t:e.topico})),concursos:T('concursos').map(c=>({id:c.id,nome:c.nome,prio:c.prio_banco||'media',meta:c.meta_questoes||200}))}}
R.migrar_avanco=function(a){if(!window.ADMIN)throw new Error('apenas o mentor');let m=0,j=0;const EP=T('edital_progresso'),ET=T('edital_topicos')
 a.p_topicos.forEach(id=>{if(!ET.some(t=>t.id===id&&t.concurso_id===a.p_destino))return;const e=EP.find(x=>x.aluno_id===a.p_aluno&&x.topico_id===id);if(e&&e.concluido){j++;return}if(e)e.concluido=true;else EP.push({id:'ep'+id,aluno_id:a.p_aluno,topico_id:id,concluido:true});m++})
 const AC=T('aluno_concursos');if(!AC.some(x=>x.aluno_id===a.p_aluno&&x.concurso_id===a.p_destino))AC.push({aluno_id:a.p_aluno,concurso_id:a.p_destino})
 T('cronograma_log').push({id:'lg'+Date.now(),aluno_id:a.p_aluno,acao:'migrou_concurso',detalhe:'[Mentor] '+m+' temas ('+(a.p_resumo||'')+')',criado_em:new Date().toISOString(),visto:true,por_mentor:true})
 save();return {marcados:m,ja_tinha:j,ignorados:0,destino:(T('concursos').find(c=>c.id===a.p_destino)||{}).nome}}
R.reiniciar_disciplina=function(a){if(window.UID!==a.p_aluno&&!window.ADMIN)throw new Error('sem permissao para alterar o cronograma deste aluno')
 const S=T('sessoes_estudo');const fora=x=>x.aluno_id===a.p_aluno&&String(x.concurso_id)===String(a.p_concurso)&&!x.concluida&&!x.extra&&a.p_disciplinas.indexOf(x.disciplina)>=0
 const ap=S.filter(fora).length;db()['sessoes_estudo']=S.filter(x=>!fora(x));const S2=T('sessoes_estudo')
 a.p_novas.forEach((x,i)=>S2.push(Object.assign({id:'rd'+Date.now()+'_'+i,aluno_id:a.p_aluno,concurso_id:a.p_concurso,concluida:false,extra:false},x)))
 let mv=0;a.p_mover.forEach(x=>{const s=S2.find(y=>y.id===x.id&&y.aluno_id===a.p_aluno&&!y.concluida);if(s){s.data=x.data;s.ordem=x.ordem;s.tempo_minutos=x.tempo_minutos;mv++}})
 save();return {apagadas:ap,inseridas:a.p_novas.length,movidas:mv}}
R.auto_cronograma_salvar=function(a){const uid=window.UID;const S=T('sessoes_estudo');const ant=S.filter(x=>x.aluno_id===uid&&!x.concluida&&!x.extra).length
 db()['sessoes_estudo']=S.filter(x=>!(x.aluno_id===uid&&!x.concluida&&!x.extra))
 a.p_sessoes.forEach((x,i)=>T('sessoes_estudo').push(Object.assign({id:'as'+i,aluno_id:uid,concluida:false},x)))
 const al=T('alunos').find(x=>x.id===uid);if(al)al.concurso_id=a.p_concurso
 const cf=T('config_cronograma');const e=cf.find(x=>x.aluno_id===uid&&String(x.concurso_id)===String(a.p_concurso));if(e)Object.assign(e,a.p_cfg);else cf.push(Object.assign({aluno_id:uid,concurso_id:a.p_concurso},a.p_cfg))
 save();return {sessoes:a.p_sessoes.length,removidas:ant}}
})();
;(function(){
// redacao e conquistas (espelho simplificado das funcoes do banco)
const R=window.RPC, db=()=>window._db(), T=t=>(db()[t]=db()[t]||[]), save=()=>localStorage.setItem('mockdb',JSON.stringify(db()))
const hj=()=>new Date().toISOString().slice(0,10)
const ativo=a=>{const x=T('alunos').find(z=>z.id===a);return !!x&&!x.bloqueado_inatividade&&(!x.data_expiracao||x.data_expiracao>=hj())}
const bruto=a=>T('redacao_creditos').filter(m=>m.aluno_id===a).reduce((s,m)=>s+m.delta,0)
const mov=(a,d,mo,o)=>T('redacao_creditos').push(Object.assign({id:T('redacao_creditos').length+1,aluno_id:a,delta:d,motivo:mo,criado_em:new Date().toISOString()},o||{}))
function conferir(a){if(!ativo(a)){const s=bruto(a);if(s>0)mov(a,-s,'expirou');return}
 if(!T('redacao_creditos').some(m=>m.aluno_id===a&&m.motivo==='inicial')){const c=T('redacao_config')[0]||{creditos_iniciais:2};if(c.creditos_iniciais>0)mov(a,c.creditos_iniciais,'inicial')}}
R.redacao_saldo=function(x){const a=(x&&x.p_aluno)||window.UID;conferir(a);save();return Math.max(0,bruto(a))}
R.redacao_enviar=function(x){const a=window.UID;conferir(a);if(bruto(a)<1)throw new Error('sem creditos de redacao')
 const id='rd'+Math.random().toString(36).slice(2,9);T('redacoes').push({id,aluno_id:a,tema:x.p_tema,formato:x.p_formato,banca:x.p_banca,texto:x.p_texto,arquivo_path:x.p_arquivo,status:'enviada',enviada_em:new Date().toISOString()})
 mov(a,-1,'envio',{redacao_id:id});save();return id}
R.redacao_corrigir=function(x){const r=T('redacoes').find(z=>z.id===x.p_id);Object.assign(r,{status:'corrigida',nota:x.p_nota,nota_max:x.p_nota_max,comentario:x.p_comentario,devolutiva_path:x.p_devolutiva||r.devolutiva_path,corrigida_em:new Date().toISOString()});save();return null}
R.redacao_status=function(x){T('redacoes').find(z=>z.id===x.p_id).status=x.p_status;save();return null}
R.redacao_devolver=function(x){const r=T('redacoes').find(z=>z.id===x.p_id);r.status='devolvida';r.motivo_devolucao=x.p_motivo;r.corrigida_em=new Date().toISOString();mov(r.aluno_id,1,'devolucao',{redacao_id:r.id});save();return null}
R.redacao_ajustar=function(x){let d=x.p_delta;const s=bruto(x.p_aluno);if(d<0)d=Math.max(d,-s);if(d)mov(x.p_aluno,d,'mentor',{obs:x.p_obs});save();return bruto(x.p_aluno)}
R.redacao_reaplicar=function(){return 0}
R.minhas_conquistas=function(x){const a=(x&&x.p_aluno)||window.UID,d=db()
 const qr=(d.questao_respostas||[]).filter(r=>r.aluno_id===a),ss=(d.sessoes_estudo||[]).filter(r=>r.aluno_id===a&&r.concluida)
 const base={questoes:qr.length,acertos:qr.filter(r=>r.correta).length,sessoes:ss.length,horas:Math.floor(ss.reduce((s,r)=>s+(r.tempo_minutos||0),0)/60),
  flashcards:(d.flashcard_progresso||[]).filter(r=>r.aluno_id===a).length,simulados:(d.sim_resultados||[]).filter(r=>r.aluno_id===a&&r.finalizado_em).length,
  caderno:(d.caderno_erros||[]).filter(r=>r.aluno_id===a).length,lei_voltas:0,missoes:0,redacoes:(d.redacoes||[]).filter(r=>r.aluno_id===a&&r.status!=='devolvida').length}
 return Object.assign(base,window.CONQ_EXTRA||{})}
})();
;(function(){
// estudo de fora da plataforma, metas da turma (espelho simplificado do banco)
const R=window.RPC, db=()=>window._db(), T=t=>(db()[t]=db()[t]||[]), save=()=>localStorage.setItem('mockdb',JSON.stringify(db()))
const hj=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
R.registrar_estudo_externo=function(a){const al=a.p_aluno||window.UID,S=T('sessoes_estudo')
 const ord=S.filter(s=>s.aluno_id===al&&s.data===a.p_data).reduce((m,s)=>Math.max(m,s.ordem||0),0)+1
 if(a.p_sessao){const s=S.find(x=>String(x.id)===String(a.p_sessao)&&x.aluno_id===al);if(!s||s.concluida)throw new Error('sessao nao encontrada')
  Object.assign(s,{externo_orig_data:s.data,externo_orig_min:s.tempo_minutos,data:a.p_data,ordem:ord,concluida:true,tempo_minutos:a.p_minutos,questoes_feitas:a.p_feitas||null,questoes_certas:a.p_feitas?a.p_certas:null,externo:true,externo_obs:a.p_obs});save();return s.id}
 const id='ext'+Math.random().toString(36).slice(2,8)
 S.push({id,aluno_id:al,concurso_id:a.p_concurso,data:a.p_data,ordem:ord,tipo:a.p_tipo,disciplina:a.p_disciplina,topico:a.p_topico,topico_id:a.p_topico_id,tempo_minutos:a.p_minutos,concluida:true,questoes_feitas:a.p_feitas||null,questoes_certas:a.p_feitas?a.p_certas:null,externo:true,externo_obs:a.p_obs,extra:false})
 save();return id}
R.desfazer_estudo_externo=function(a){const S=T('sessoes_estudo'),i=S.findIndex(x=>String(x.id)===String(a.p_id));const s=S[i]
 if(s.externo_orig_data){Object.assign(s,{concluida:false,externo:false,data:s.externo_orig_data<hj()?hj():s.externo_orig_data,tempo_minutos:s.externo_orig_min,externo_orig_data:null});save();return 'voltou'}
 S.splice(i,1);save();return 'apagado'}
R.meta_turma=function(a){const d=new Date(),dw=(d.getDay()+6)%7,ini=new Date(d);ini.setDate(d.getDate()-dw);const f=new Date(ini);f.setDate(ini.getDate()+6)
 const y=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')
 const eu=a.p_aluno||window.UID,turma=T('alunos').filter(x=>String(x.concurso_id)===String(a.p_concurso)).map(x=>x.id);if(turma.indexOf(eu)<0)turma.push(eu)
 const ss=T('sessoes_estudo').filter(s=>turma.indexOf(s.aluno_id)>=0&&s.concluida&&s.data>=y(ini)&&s.data<=hj())
 const min=ss.reduce((t,s)=>t+(s.tempo_minutos||0),0),meus=ss.filter(s=>s.aluno_id===eu)
 const qr=T('questao_respostas').filter(r=>turma.indexOf(r.aluno_id)>=0&&String(r.respondido_em||'').slice(0,10)>=y(ini))
 const m=T('metas_turma').find(x=>String(x.concurso_id)===String(a.p_concurso))||{}
 const ex=window.META_EXTRA||{q:0,h:0}
 return {ativa:m.ativo!==false,inicio:y(ini),fim:y(f),alunos:turma.length,estudaram:new Set(ss.map(s=>s.aluno_id)).size,questoes:qr.length+ex.q,horas:Math.round(min/6)/10+ex.h,sessoes:ss.length,
  minhas_questoes:qr.filter(r=>r.aluno_id===eu).length,minhas_horas:Math.round(meus.reduce((t,s)=>t+(s.tempo_minutos||0),0)/6)/10,
  meta_questoes:m.meta_questoes||Math.max(300,Math.ceil(turma.length*150/100)*100),meta_horas:m.meta_horas||Math.max(10,turma.length*8),automatica:!m.concurso_id}}
})();
;(function(){
// Liga J365 e registro de conquistas (espelho simplificado do banco)
const R=window.RPC, db=()=>window._db(), T=t=>(db()[t]=db()[t]||[]), save=()=>localStorage.setItem('mockdb',JSON.stringify(db()))
const y=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')
function times(){if(!T('liga_times').length){T('liga_times').push({id:1,nome:'Pelotao Alfa',cor:'#5bb3f0',lema:'Primeiro a chegar, ultimo a sair',ordem:1,ativo:true},{id:2,nome:'Pelotao Bravo',cor:'#f07171',lema:'Disciplina vence talento',ordem:2,ativo:true},{id:3,nome:'Pelotao Charlie',cor:'#6ddba0',lema:'Constancia e a nossa arma',ordem:3,ativo:true});save()}return T('liga_times')}
function cfg(){if(!T('liga_config').length){T('liga_config').push({id:1,ativa:true,nome:'Liga J365'});save()}return T('liga_config')[0]}
R.liga_entrar=function(){times();if(!cfg().ativa)return null;const eu=window.UID,m=T('liga_membros');let x=m.find(z=>z.aluno_id===eu)
 if(!x){const c=times().map(t=>[t.id,m.filter(z=>z.time_id===t.id).length]).sort((a,b)=>a[1]-b[1]);x={aluno_id:eu,time_id:c[0][0]};m.push(x);save()};return x.time_id}
R.liga_sortear=function(a){const ts=times(),m=T('liga_membros');let i=0,n=0;T('alunos').forEach(al=>{let x=m.find(z=>z.aluno_id===al.id);if(x&&!a.p_todos)return;const t=ts[i++%ts.length].id;if(x)x.time_id=t;else m.push({aluno_id:al.id,time_id:t});n++});save();return n}
R.liga_placar=function(){const ts=times(),eu=window.UID,adm=!!window.ADMIN,d=new Date(),ini=new Date(d);ini.setDate(d.getDate()-((d.getDay()+6)%7));const fim=new Date(ini);fim.setDate(ini.getDate()+6)
 const m=T('liga_membros'),meu=(m.find(z=>z.aluno_id===eu)||{}).time_id||null,ex=window.LIGA_EXTRA||{}
 const pessoa=x=>{const al=T('alunos').find(a=>a.id===x.aluno_id)||{};const ss=T('sessoes_estudo').filter(s=>s.aluno_id===x.aluno_id&&s.concluida&&s.data>=y(ini)&&s.data<=y(d))
  const dia={};ss.forEach(s=>dia[s.data]=Math.min(720,(dia[s.data]||0)+(s.tempo_minutos||0)));const min=Object.values(dia).reduce((a,b)=>a+b,0)+(ex[x.aluno_id]?ex[x.aluno_id].min:0)
  const q=(ex[x.aluno_id]?ex[x.aluno_id].q:0),c=(ex[x.aluno_id]?ex[x.aluno_id].c:0);return {a:x.aluno_id,t:x.time_id,n:al.nome||'Aluno',min,q,c,p:Math.round(min/6+q+c)}}
 const arr=m.map(pessoa)
 const out=ts.filter(t=>t.ativo).map(t=>{const l=arr.filter(e=>e.t===t.id);const sum=k=>l.reduce((a,e)=>a+e[k],0)
  return {id:t.id,nome:t.nome,cor:t.cor,lema:t.lema,membros:l.length,pontos:sum('p'),media:l.length?Math.round(sum('p')/l.length):0,horas:Math.round(sum('min')/6)/10,questoes:sum('q'),acertos:sum('c'),estudaram:l.filter(e=>e.min>0||e.q>0).length,
   top:(adm||t.id===meu)?l.sort((a,b)=>b.p-a.p).map(e=>({nome:adm?e.n:e.n.split(' ')[0]+(e.n.split(' ')[1]?' '+e.n.split(' ')[1][0]+'.':''),eu:e.a===eu,p:e.p,h:Math.round(e.min/6)/10,q:e.q,id:adm?e.a:null})):null}})
 const me=arr.find(e=>e.a===eu)
 const hist=[1,2,3,4].map(k=>{const s=new Date(ini);s.setDate(ini.getDate()-7*k);const v=ts[k%3];return {inicio:y(s),vencedor:{id:v.id,nome:v.nome,cor:v.cor,media:300+k*37}}})
 return {ativa:cfg().ativa,nome:cfg().nome,inicio:y(ini),fim:y(fim),meu_time:meu,eu:me?{p:me.p,h:Math.round(me.min/6)/10,q:me.q,c:me.c}:null,times:out,historico:hist}}
R.registrar_conquistas=function(a){const eu=window.UID,r=T('conquistas_registro'),ini=!r.some(x=>x.aluno_id===eu);let n=0
 ;(a.p_ids||[]).forEach(id=>{if(!r.some(x=>x.aluno_id===eu&&x.conquista===id)){r.push({aluno_id:eu,conquista:id,obtida_em:new Date().toISOString(),inicial:ini,parabenizado_em:null});n++}});save();return n}
})();
;(function(){
// relatorio automatico de 21 dias (espelho simplificado do banco)
const R=window.RPC, db=()=>window._db(), T=t=>(db()[t]=db()[t]||[]), save=()=>localStorage.setItem('mockdb',JSON.stringify(db()))
const EX={"fim": "2026-12-27", "ini": "2026-12-07", "hoje": "2026-12-28", "aluno": {"id": "al1", "nome": "Lucas Andrade", "concurso": "PM Sergipe 2027", "criado_em": "2026-11-08T16:08:10.279996-03:00", "meta_questoes_dia": 30}, "temas": [{"data": "2026-12-07", "topico": "Crase", "disciplina": "Língua Portuguesa"}, {"data": "2026-12-09", "topico": "Redes", "disciplina": "Informática"}, {"data": "2026-12-10", "topico": "Direitos fundamentais", "disciplina": "Direito Constitucional"}, {"data": "2026-12-11", "topico": "Crase", "disciplina": "Língua Portuguesa"}, {"data": "2026-12-12", "topico": "Crimes contra a vida", "disciplina": "Direito Penal"}, {"data": "2026-12-14", "topico": "Direitos fundamentais", "disciplina": "Direito Constitucional"}, {"data": "2026-12-15", "topico": "Crase", "disciplina": "Língua Portuguesa"}, {"data": "2026-12-16", "topico": "Crimes contra a vida", "disciplina": "Direito Penal"}, {"data": "2026-12-17", "topico": "Redes", "disciplina": "Informática"}, {"data": "2026-12-19", "topico": "Crase", "disciplina": "Língua Portuguesa"}], "tempo": {"minutos": 2040, "por_dia_semana": {"1": 360, "2": 240, "3": 240, "4": 360, "5": 240, "6": 360, "7": 240}}, "caderno": {"anotacoes": 9, "por_disciplina": {"Direito Penal": 9}}, "sessoes": {"externas": 0, "atrasadas": 8, "concluidas": 34, "planejadas": 42, "dias_caderno": 7, "certas_sessoes": 0, "questoes_sessoes": 0}, "anterior": {"minutos": 2040, "questoes": {"certas": 96, "feitas": 128}, "concluidas": 34, "planejadas": 42}, "proximos": [{"data": "2026-12-28", "topico": "Crimes contra a vida 0", "disciplina": "Direito Penal"}, {"data": "2026-12-29", "topico": null, "disciplina": null}, {"data": "2026-12-30", "topico": null, "disciplina": null}, {"data": "2026-12-31", "topico": null, "disciplina": null}, {"data": "2027-01-01", "topico": "Crimes contra a vida -1", "disciplina": "Direito Penal"}, {"data": "2027-01-02", "topico": null, "disciplina": null}], "questoes": {"dias": 21, "certas": 245, "feitas": 356, "assuntos": [{"erros": 60, "certas": 33, "feitas": 93, "assunto": "Remédios constitucionais", "repetidos": 14, "disciplina": "Direito Constitucional"}, {"erros": 17, "certas": 76, "feitas": 93, "assunto": "Homicídio", "repetidos": 4, "disciplina": "Direito Penal"}, {"erros": 17, "certas": 68, "feitas": 85, "assunto": "Redes", "repetidos": 4, "disciplina": "Informática"}, {"erros": 17, "certas": 68, "feitas": 85, "assunto": "Crase", "repetidos": 4, "disciplina": "Língua Portuguesa"}], "confianca": {"chute": 85, "duvida": 93, "certeza": 85, "chute_certas": 68, "certeza_erradas": 17}}, "simulados": {"media": 70, "feitos": 1}, "dias_estudo": 21, "disciplinas": [{"minutos": 600, "concluidas": 10, "disciplina": "Língua Portuguesa", "planejadas": 12}, {"minutos": 480, "concluidas": 8, "disciplina": "Direito Constitucional", "planejadas": 10}, {"minutos": 480, "concluidas": 8, "disciplina": "Direito Penal", "planejadas": 10}, {"minutos": 480, "concluidas": 8, "disciplina": "Informática", "planejadas": 10}], "revisoes_feitas": 0}
R.relatorio_dados=function(a){const d=JSON.parse(JSON.stringify(EX));d.ini=a.p_ini;d.fim=a.p_fim;const al=T('alunos').find(x=>x.id===a.p_aluno)||{};d.aluno.id=a.p_aluno;d.aluno.nome=al.nome||d.aluno.nome;return d}
R.relatorios_vencidos=function(){if(!window.ADMIN)throw new Error('sem permissao');const h=new Date(),y=x=>x.toISOString().slice(0,10),f=new Date(h);f.setDate(h.getDate()-1);const i=new Date(f);i.setDate(f.getDate()-20)
 return T('alunos').slice(0,3).filter(x=>!T('relatorios_aluno').some(r=>r.aluno_id===x.id&&r.auto&&r.periodo_fim===y(f))).map((x,k)=>({aluno_id:x.id,ciclo:k+2,ini:y(i),fim:y(f)}))}
R.relatorio_registrar=function(a){const id='rel'+Math.random().toString(36).slice(2,8);T('relatorios_aluno').push({id,aluno_id:a.p_aluno,ciclo:a.p_ciclo,periodo_inicio:a.p_ini,periodo_fim:a.p_fim,resumo:a.p_resumo,conteudo:a.p_conteudo,analise:a.p_analise,auto:true,visto_em:null,enviado_em:new Date().toISOString()});save();return id}
R.relatorio_visto=function(a){const r=T('relatorios_aluno').find(x=>x.id===a.p_id);if(r)r.visto_em=new Date().toISOString();save();return null}
})();
