/* Visible index complements the sticky category rail. Uses the shared menu data. */
(function(){
 const data=window.BAMBOO_DRINKS;
 const nav=document.getElementById('categoryIndex');
 if(!data||!nav)return;
 const title=nav.querySelector('h2'), links=nav.querySelector('div');
 function update(){
  const lang=document.documentElement.lang==='en'?'en':'it';
  title.textContent=lang==='it'?'Categorie':'Categories';
  const frag=document.createDocumentFragment();
  data.menu.forEach(c=>{
   const a=document.createElement('a');
   a.href='#'+c.id;a.textContent=c[lang];frag.appendChild(a);
  });
  links.replaceChildren(frag);
  nav.hidden=!document.getElementById('query').hidden;
 }
 update();
 for(const id of ['b-it','b-en','find'])document.getElementById(id).addEventListener('click',update);
 document.getElementById('query').addEventListener('keydown',e=>{if(e.key==='Escape')update()});
})();