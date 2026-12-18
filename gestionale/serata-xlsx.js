/* Report locale senza dipendenze esterne. I campi testuali sono sempre
   inlineStr, mai formule o collegamenti, anche se iniziano con =, + o @. */
window.BambooRoster = (() => {
  'use strict';
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const xml = s => String(s ?? '').replace(/[\x00-\x1f\ufffe\uffff]/g,' ')
    .replace(/_x[\da-f]{4}_/gi, x=>'_x005F_'+x.slice(1))
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const col = i => String.fromCharCode(65+i);

  // ZIP STORE: le cartelle contengono solo pochi XML, nessun servizio remoto.
  function archive(files) {
    const enc=new TextEncoder(), chunks=[], directory=[];
    const crcTable=Array.from({length:256},(_,c)=>{
      for(let i=0;i<8;i++) c=(c>>>1)^((c&1)?0xedb88320:0);
      return c;
    });
    const word=n=>[n&255,(n>>>8)&255], dword=n=>[...word(n),...word(n>>>16)];
    let offset=0, size=0;
    for(const [path,content] of Object.entries(files)){
      const name=enc.encode(path), bytes=enc.encode(content);
      let crc=-1;
      for(const b of bytes) crc=(crc>>>8)^crcTable[(crc^b)&255];
      const fields=[...word(20),0,0,0,0,0,0,33,0,...dword(~crc),...dword(bytes.length),
        ...dword(bytes.length),...word(name.length),0,0];
      const header=new Uint8Array([80,75,3,4,...fields,...name]);
      const entry=new Uint8Array([80,75,1,2,20,0,...fields,...Array(10).fill(0),...dword(offset),...name]);
      chunks.push(header,bytes);
      directory.push(entry);
      size+=entry.length;
      offset+=header.length+bytes.length;
    }
    const count=word(directory.length);
    return new Blob([...chunks,...directory,new Uint8Array([80,75,5,6,0,0,0,0,...count,...count,
      ...dword(size),...dword(offset),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }

  function styles(){
    const fonts=[['321416',11,false],['F4EAD6',15,true],['551417',11,true],['FFFFFF',11,true]];
    const fills=['551417','F4EAD6','7A2228','FFF7EE'];
    const formats=[[0,0],[1,2],[2,3],[3,4],[0,5],[2,3]];
    return '<styleSheet xmlns="'+ns+'"><fonts count="4">'+fonts.map(([c,n,b])=>
      '<font>'+(b?'<b/>':'')+'<sz val="'+n+'"/><color rgb="FF'+c+'"/><name val="Calibri"/></font>').join('')+
      '</fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+
      fills.map(c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/><bgColor indexed="64"/></patternFill></fill>').join('')+
      '</fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
      '<cellXfs count="6">'+formats.map(([f,g])=>'<xf numFmtId="0" fontId="'+f+'" fillId="'+g+'" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>').join('')+
      '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  }

  function sheet({name,widths,headers,rows,subtitle,summary},title) {
    const last=col(widths.length-1);
    const data=[[title],[name+'   /   '+subtitle],headers,...rows];
    const body=data.map((cells,i)=>{
      const style=i<3?i+1:summary&&i===data.length-1?5:i%2?0:4;
      const lines=Math.max(1,...cells.map((v,j)=>Math.ceil(String(v??'').length/(i<2?70:widths[j]*.82))));
      return '<row r="'+(i+1)+'" ht="'+Math.min(390,(i<2?32:25)+(lines-1)*17)+'" customHeight="1">'+cells.map((v,j)=>{
        const start='<c r="'+col(j)+(i+1)+'" s="'+style+'"';
        return typeof v==='number'?start+'><v>'+v+'</v></c>':start+' t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>';
      }).join('')+'</row>';
    }).join('');
    return '<worksheet xmlns="'+ns+'"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'+
      '<sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="3" topLeftCell="A4" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+
      '<cols>'+widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols>'+
      '<sheetData>'+body+'</sheetData>'+(!summary&&rows.length?'<autoFilter ref="A3:'+last+data.length+'"/>':'')+
      '<mergeCells count="2"><mergeCell ref="A1:'+last+'1"/><mergeCell ref="A2:'+last+'2"/></mergeCells>'+
      '<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>';
  }

  function pack(tabs,title){
    const files={}, types='application/vnd.openxmlformats-officedocument.spreadsheetml.';
    const rels=links=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
      links.map(([type,path],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+type+'" Target="'+path+'"/>').join('')+'</Relationships>';
    const links=[], mime={'xl/workbook.xml':'sheet.main','xl/styles.xml':'styles'};
    files['_rels/.rels']=rels([['officeDocument','xl/workbook.xml']]);
    files['xl/styles.xml']=styles();
    files['xl/workbook.xml']='<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets>'+tabs.map((tab,i)=>{
      const path='worksheets/sheet'+(i+1)+'.xml';
      files['xl/'+path]=sheet(tab,title);
      mime['xl/'+path]='worksheet';
      links.push(['worksheet',path]);
      return '<sheet name="'+tab.name+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>';
    }).join('')+'</sheets></workbook>';
    files['xl/_rels/workbook.xml.rels']=rels([...links,['styles','styles.xml']]);
    files['[Content_Types].xml']='<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+
      Object.entries(mime).map(([path,type])=>'<Override PartName="/'+path+'" ContentType="'+types+type+'+xml"/>').join('')+'</Types>';
    return archive(files);
  }

  return function report(n){
    const {tables,list}=n;
    const valid=(b,states)=>states.includes(b.status)&&Number.isSafeInteger(b.people)&&b.people>0&&b.name&&b.id;
    if(!tables.every(b=>valid(b,['Confermata','Arrivati']))||
       !list.every(b=>valid(b,['In lista','Entrati'])&&Array.isArray(b.guests)&&b.guests.length===b.people-1&&b.guests.every(Boolean)))
      throw Error('Controlla i nominativi e il numero di ospiti prima di esportare.');
    const total=rows=>rows.reduce((s,b)=>s+b.people,0);
    const stats=(label,rows)=>{
      const all=total(rows), inside=total(rows.filter(b=>['Arrivati','Entrati'].includes(b.status)));
      return [label,rows.length,all,all-inside,inside];
    };
    const people=list.flatMap(b=>[b.name,...b.guests].map((name,i)=>
      [name,b.id,b.name,i?'Ospite':'Referente',b.status])).sort((a,b)=>a[0].localeCompare(b[0],'it')||a[1].localeCompare(b[1]));
    const title=['BAMBOO',n.date.split('-').reverse().join('/'),n.event,...(n.eventIds||[])].filter(Boolean).join('   ·   ');
    return pack([
      {name:'Riepilogo',summary:true,subtitle:'bamboobologna.it   ·   Solo confermati   ·   '+n.at+' (Roma)',
       widths:[23,19,19,18,24],headers:['Canale','Prenotazioni','Persone','Attese','Già entrate'],
       rows:[stats('Tavoli',tables),stats('Liste',list),stats('Totale',[...tables,...list])]},
      {name:'Tavoli',subtitle:tables.length+' prenotazioni   ·   '+total(tables)+' persone   ·   '+n.at,
       widths:[15,36,14,16,19,19],headers:['Orario','Referente','Persone','Tavolo','Stato','Codice'],
       rows:tables.map(b=>[b.time,b.name,b.people,b.table||'',b.status,b.id])},
      {name:'Liste',subtitle:list.length+' prenotazioni   ·   '+people.length+' persone   ·   '+n.at,
       widths:[34,17,34,17,19],headers:['Nominativo','Codice','Referente','Ruolo','Stato gruppo'],rows:people}
    ],title);
  };
})();
