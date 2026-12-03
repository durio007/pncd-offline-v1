/* CMB-SOFT - exportação vetorial local FAD 01 */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const txt = el => el.textContent.replace(/\s+/g,' ').trim();
function gerar() {
 if (!window.jspdf?.jsPDF) throw new Error('Biblioteca PDF indisponível.');
 const doc = new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
 const table = document.querySelector('.tabela-fad01');
 const widths = [...table.querySelectorAll('col')].flatMap(c => Array(c.span).fill(parseFloat(c.style.width)));
 const sum = widths.reduce((a,b)=>a+b,0); const w = widths.map(v=>v*287/sum);
 const rows = [...table.querySelectorAll('tbody tr, tfoot .ultimo-imovel-fad01')].map(r=>[...r.cells].map(txt));
 const heads = [...table.tHead.rows[2].cells];
 if(w.length!==32 || heads.length!==32 || !rows.length || rows.some(r=>r.length!==32)) throw new Error('Tabela incompleta.');
 const totals = [...$('pdf-linha-totais').cells];
 let y=5;
 doc.setLineWidth(.18);
 function lines(s,width,size,bold=false){doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(size);return doc.splitTextToSize(String(s),Math.max(1,width-1));}
 function cell(x,y,width,h,s,size=7,bold=false,gray=false,left=false){
  const ls=lines(s,width,size,bold); const lh=size*.35278*1.15;
  if(ls.length*lh>h+.1) throw new Error('Texto excede espaço disponível: '+s);
  if(gray){doc.setFillColor(235);doc.rect(x,y,width,h,'FD');}else doc.rect(x,y,width,h);
  doc.text(ls,left?x+.5:x+width/2,y+(h-ls.length*lh)/2+size*.35278*.8,{align:left?'left':'center',lineHeightFactor:1.15});
 }
 function band(items, widths, size=7){let x=5;const h=Math.max(5,...items.map((s,i)=>lines(s,widths[i],size).length*size*.35278*1.15+2));items.forEach((s,i)=>{cell(x,y,widths[i],h,s,size);x+=widths[i];});y+=h;}
 function header(first){
 y=5;
 if(first){
 const img=document.querySelector('.logos-institucionais');
 if(!img.complete||!img.naturalWidth) throw new Error('Logotipos não carregados.');
 const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;canvas.getContext('2d').drawImage(img,0,0);
 const iw=Math.min(30,15*img.naturalWidth/img.naturalHeight);doc.addImage(canvas.toDataURL('image/png'),'PNG',5,5,iw,iw*img.naturalHeight/img.naturalWidth);
 doc.setFontSize(7);doc.setFont('helvetica','normal');doc.text([...document.querySelector('.instituicao').children].map(txt),37,8);
 doc.setFont('helvetica','bold');doc.setFontSize(10);doc.text(['PROGRAMA NACIONAL DE CONTROLE DA DENGUE - PNCD','RESUMO DIÁRIO DO SERVIÇO ANTIVETORIAL'],221,10,{align:'center'});y=23;
 const fields=[...document.querySelectorAll('.campo-fad')];const fw=[24,6,24,6,21,10,9].map(v=>v*2.87);
 band(fields.map(e=>txt(e.querySelector('strong'))),fw,7);band(fields.map(e=>txt(e.querySelector('span'))),fw,8);
 band(['Data: '+txt($('pdf-data-atividade')),'Ciclo/ano: '+txt($('pdf-ciclo-ano')),'Atividade: '+txt($('pdf-marcacao-atividade'))],[60,60,167],8);
 band([...document.querySelectorAll('.opcao-atividade')].map(txt),Array(6).fill(287/6),7);
 }
 band([txt($('pdf-identificacao-compacta'))],[287],7);
 doc.setFontSize(9);doc.setFont('helvetica','bold');doc.text('PESQUISA ENTOMOLÓGICA / TRATAMENTO',148.5,y+4,{align:'center'});y+=6;
 let x=5,idx=0;for(const g of table.tHead.rows[1].cells){const width=w.slice(idx,idx+g.colSpan).reduce((a,b)=>a+b,0);cell(x,y,width,6,txt(g),7,true,true);x+=width;idx+=g.colSpan;}y+=6;
 x=5;const hh=29;heads.forEach((h,i)=>{if(h.classList.contains('cabecalho-vertical')){doc.setFillColor(235);doc.rect(x,y,w[i],hh,'FD');doc.setFont('helvetica','bold');doc.setFontSize(6);const ls=doc.splitTextToSize(txt(h),hh-2);if(ls.length*2.4>w[i])throw new Error('Cabeçalho estreito.');ls.forEach((s,j)=>doc.text(s,x+w[i]/2+(j-(ls.length-1)/2)*2.2+.7,y+hh-1,{angle:90}));}else cell(x,y,w[i],hh,txt(h),7,true,true);x+=w[i];});y+=hh;
 }
 function rowHeight(r){return Math.max(4.25,...r.map((s,i)=>lines(s,w[i],7).length*7*.35278*1.15+1));}
 function row(r,h){let x=5;r.forEach((s,i)=>{cell(x,y,w[i],h,s,7,false,false,i===3);x+=w[i];});y+=h;}
 const names=['pdf-nome-agente','pdf-nome-supervisor'].map(id=>txt($(id)));
 const signH=Math.max(15,...names.map(n=>lines(n,110,8).length*3.3+10));
 const totalH=Math.max(6,...totals.map((c,i)=>lines(txt(c),i===0?w.slice(0,11).reduce((a,b)=>a+b,0):w[i+10],7,true).length*2.84+1));
 const reserve=totalH+signH+6;
 header(true);
 rows.forEach((r,i)=>{const h=rowHeight(r), extra=i===rows.length-1?reserve:0;if(y+h+extra>199){doc.addPage();header(false);}if(y+h+extra>199)throw new Error('Registro longo demais para uma página.');row(r,h);});
 let x=5,idx=0;totals.forEach(c=>{const width=w.slice(idx,idx+c.colSpan).reduce((a,b)=>a+b,0);cell(x,y,width,totalH,txt(c),7,true,idx>=11);x+=width;idx+=c.colSpan;});y+=totalH+2;
 names.forEach((n,i)=>{const x=5+i*143.5;cell(x,y,30,signH,i?'Assinatura do Supervisor':'Assinatura do Agente',7);cell(x+30,y,113.5,signH,n,8);});
 doc.setFontSize(7);doc.text('FAD 01 - Diário',5,y+signH+4);
 const pages=doc.getNumberOfPages();for(let p=1;p<=pages;p++){doc.setPage(p);doc.setFontSize(8);doc.text(`Página ${p} / ${pages}`,292,205,{align:'right'});}
 doc.save('FAD01_'+txt($('pdf-data-atividade')).replace(/[^0-9]/g,'-')+'_'+new URLSearchParams(location.search).get('id').replace(/[^a-zA-Z0-9-]/g,'')+'.pdf');
}
window.gerarPdfFAD01=()=>{try{gerar();}catch(e){console.error(e);alert('Não foi possível salvar o PDF: '+e.message);}};
})();
