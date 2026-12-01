import {expeditionPreviews,circuitPreviews} from './adventure-preview-data.js';
import {CARDS,CARD_BY_ID,drawCollectionPack} from './collection-data.js';
import {CARD_ART} from './card-art.js';
import {RARITIES,PACK_PRICE} from './data.js';
const $=s=>document.querySelector(s),stage=$('#stage'),nav=$('#nav'),dialog=$('#dialog');
const root='./assets/',mini=root+'minigames/',scenery=root+'scenery/';
const tabs=[['play','Jouer'],['packs','Boosters'],['collection','Collection'],['ach','Succès']];
const trials=[
['Chemin runique','chemin-runique.webp','Active 12 runes dans l’ordre. Trois erreurs et le sceau se brise.',35],
['Mémoire ancienne','memoire-ancienne.webp','Retourne les tablettes et retrouve les huit paires runiques.',45],
['Serrure d’Éther','serrure-ether.webp','Choisis trois cristaux pour atteindre la valeur cible en trois tentatives.',50],
['Fouilles interdites','fouilles-interdites-768.webp','Ouvre dix cases sans déclencher les cinq pièges cachés.',65],
['Laboratoire arcanique','laboratoire-arcanique.webp','Déduis deux ingrédients du nom de chaque potion et mémorise les mélanges réussis.',60]];
const packs=[['origines','Origines','origines-unified-v5.webp'],['reflets-brises','Les Reflets brisés','reflets-brises-unified-v5.webp'],['au-dela-du-verre','Au-delà du Verre','au-dela-du-verre-unified-v5.webp']];
const state={tab:'play',screen:'home',pack:0,coins:300,dust:0,owned:new Set(),opened:0,page:0,filter:'all',group:'all',section:'cards',difficulty:'initiation',trial:0};
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const heading=(t,back=false)=>'<div class="heading">'+(back?'<button class="back" data-go="back" aria-label="Retour">‹</button>':'')+'<h1>'+safe(t)+'</h1></div>';
const button=(t,a,cls='btn')=>'<button class="'+cls+'" data-go="'+a+'">'+safe(t)+'</button>';
const tileIcons={trials:'jouer',expeditions:'expeditions',circuits:'circuits',confrontations:'jouer','trial:0':'astral','trial:1':'codex','trial:2':'verrou','trial:3':'recherche','trial:4':'potion','catalog:0':'collection','catalog:1':'collection','catalog:2':'collection'};
const tile=(t,sub,img,a)=>'<button class="tile" data-go="'+a+'"><img src="'+img+'" alt="">'+(tileIcons[a]?'<img class="tile-emblem" src="./assets/ui-v2/hd/icons/'+tileIcons[a]+'.png" alt="">':'')+'<span class="tile-copy"><strong>'+safe(t)+'</strong><small>'+safe(sub)+'</small></span><i aria-hidden="true">›</i></button>';
// Le hub conserve les destinations et illustrations existantes ; son habillage est indépendant des autres tuiles.
const hubModes = [
  [
    "trials",
    "Épreuves des Arcanes",
    "Cinq mini-jeux",
    "aventure.webp",
    ""
  ],
  [
    "expeditions",
    "Expéditions",
    "Explorer les Marches de Verre",
    "expeditions.webp",
    "expeditions"
  ],
  [
    "circuits",
    "Circuits",
    "Enchaîner les épreuves",
    "circuits.webp",
    "circuits"
  ],
  [
    "confrontations",
    "Confrontations",
    "Éveiller la puissance des cartes",
    "confrontations-arena.svg",
    "jouer"
  ]
];
const hubTile=([action,title,subtitle,image,icon])=>`<button class="hub-tile" data-go="${action}">
  <img class="hub-art" src="${mini+image}" alt="">
  <span class="hub-caption">
    ${icon?`<img class="hub-emblem" src="${root}ui-v2/hd/icons/${icon}.png" alt="">`:''}
    <span class="hub-copy"><strong>${safe(title)}</strong><small>${safe(subtitle)}</small></span>
    <img class="hub-arrow" src="${root}ui-v2/hd/ui/fleche-droite.png" alt="">
  </span>
</button>`;
const renderHub=()=>heading('Les Épreuves')+'<p class="hint hub-season">Les Marches de Verre · Saison I</p><div class="hub-tiles">'+hubModes.map(hubTile).join('')+'</div>';
// Les difficultés affichent leurs décors existants sans modifier les règles ni les gains.
const difficultyModes=[
 ['initiation','Initiation','initiation.webp','etoile'],
 ['maitrise','Maîtrise','maitrise.webp','jouer'],
 ['ascension','Ascension','ascension.webp','astral']
];
const renderTrials=()=>heading('Les Arcanes',true)+'<div class="trial-tiles">'+trials.map((t,i)=>hubTile(['trial:'+i,t[0],t[3]+' Couronnes · gain de base',t[1],tileIcons['trial:'+i]])).join('')+'</div>';
const difficultyTile=([id,label,image,icon])=>`<button class="difficulty-tile" data-go="difficulty:${id}" ${id==='ascension'?'disabled':'aria-pressed="'+(state.difficulty===id)+'"'}>
 <img class="difficulty-art" src="${mini+image}" alt="">
 <img class="difficulty-emblem" src="${root}ui-v2/hd/icons/${icon}.png" alt="">
 <span>${safe(label)}${id==='ascension'?'<small>À venir</small>':''}</span>
 ${id==='ascension'?'<img class="difficulty-lock" src="'+root+'ui-v2/hd/icons/verrou.png" alt="">':state.difficulty===id?'<img class="difficulty-lock" src="'+root+'ui-v2/hd/icons/validation.png" alt="">':''}
</button>`;
const renderTrial=()=>{const t=trials[state.trial];return heading(t[0],true)+
 '<div class="trial-hero"><img src="'+mini+t[1]+'" alt=""></div>'+
 '<div class="panel trial-rules"><p>'+safe(t[2])+'</p></div>'+
 '<h2 class="difficulty-heading">Difficulté</h2><div class="difficulty-tiles" role="group" aria-label="Difficulté">'+difficultyModes.map(difficultyTile).join('')+'</div>'+
 '<p class="trial-reward"><img src="'+root+'ui-v2/hd/icons/couronne.png" alt=""> Gain de base : '+t[3]+' Couronnes</p>'+button('Jouer · aperçu','preview');};
// Aperçu des parcours officiels, sans simuler une partie.
const adventureModes={expeditions:{title:'Expéditions',subtitle:'Les Marches de Verre',art:'expeditions.webp',icon:'expeditions',items:expeditionPreviews},circuits:{title:'Circuits',subtitle:'Trois épreuves à enchaîner',art:'circuits.webp',icon:'circuits',items:circuitPreviews}};
const modeNames={initiation:'Initiation',aventure:'Aventure',maitrise:'Maîtrise'};
const adventureCard=(item,kind)=>`<button class="adventure-card" data-go="route:${item.id}" ${item.locked?'disabled':''}>
 <img class="adventure-icon" src="${root}ui-v2/hd/icons/${item.locked?'verrou':adventureModes[kind].icon}.png" alt="">
 <span class="adventure-copy"><strong>${safe(item.title)}</strong><small>${safe(item.locked?'Terminer les trois expéditions':item.hint||modeNames[item.mode]+' · '+item.games.length+' épreuves')}</small></span>
 ${item.locked?'<span class="adventure-tag">Verrouillé</span>':'<img class="adventure-arrow" src="'+root+'ui-v2/hd/ui/fleche-droite.png" alt="">'}
</button>`;
const renderAdventure=kind=>{const m=adventureModes[kind];return heading(m.title,true)+
 '<div class="adventure-hero"><img src="'+mini+m.art+'" alt=""><h2>'+safe(m.subtitle)+'</h2></div>'+
 '<div class="adventure-routes" data-kind="'+kind+'">'+m.items.map(item=>adventureCard(item,kind)).join('')+'</div>'+
 '<p class="hint adventure-note">Aperçu des parcours · moteur à raccorder</p>';};
function showAdventureRoute(id){
 const m=adventureModes[state.screen];const item=m?.items.find(r=>r.id===id);
 if(!item||item.locked)return;
 const steps=item.games.map((game,i)=>'<li><span class="route-number">'+(i+1)+'</span><img src="'+mini+trials[game][1]+'" alt=""><strong>'+safe(trials[game][0])+'</strong></li>').join('');
 modal(item.title,'<p>'+safe(item.lead)+'</p>'+(item.mode?'<p>Difficulté : '+safe(modeNames[item.mode])+'</p>':'')+'<ol class="route-steps">'+steps+'</ol><p>Le parcours n’est pas encore jouable dans cet aperçu.</p>'+button('Fermer','close','secondary'));
}
const hero=(title,img)=>'<div class="hero"><img src="'+img+'" alt=""><h2>'+safe(title)+'</h2></div>';
const switcher=(options,value,action)=>'<div class="tabs">'+options.map(([k,t])=>'<button data-go="'+action+':'+k+'" aria-pressed="'+(value===k)+'">'+safe(t)+'</button>').join('')+'</div>';
const card=(c,show=false)=>'<button class="card '+(!state.owned.has(c.id)&&!show?'missing':'')+'" data-rarity="'+c.rarity+'" data-go="inspect:'+c.id+'"><span>'+safe(c.name)+'</span><img src="'+(CARD_ART[c.id]?.thumbnail||root+'cards/aetherium-back-original-v3.webp')+'" alt=""><small>'+safe(RARITIES[c.rarity]?.label||c.rarity)+'</small></button>';
function modal(title,body){if(dialog.open)dialog.close();$('#modal-content').innerHTML='<h2 id="modal-title">'+safe(title)+'</h2>'+body;dialog.showModal()}
function preview(title){modal(title,'<p>Interface en construction. Le moteur de jeu de cette section n’est pas encore raccordé.</p>'+button('Retour','close'))}
function render(){
$('#coins').textContent=state.coins;$('#dust').textContent=state.dust;
nav.innerHTML=tabs.map(([k,t],i)=>'<button data-go="tab:'+k+'" '+(state.tab===k?'aria-current="page"':'')+'><img class="navIcon" src="./assets/ui-v2/hd/icons/'+['jouer','boosters','collection','succes'][i]+'.png" alt="">'+t+'</button>').join('');
let s='';
if(state.tab==='play'){
 if(state.screen==='home')s=renderHub();
 else if(state.screen==='trials')s=renderTrials();
 else if(state.screen==='trial')s=renderTrial();
 else if(state.screen==='expeditions'||state.screen==='circuits')s=renderAdventure(state.screen);
 else s=heading('Confrontations',true)+hero('Éveille la puissance de tes cartes',mini+'confrontations-arena.svg')+button('Explorer · aperçu','preview');
}
if(state.tab==='packs'){const p=packs[state.pack];s=heading('Les Boosters')+'<p class="hint">Saison I · Les Marches de Verre</p><div class="carousel"><button class="arrow" data-go="pack:-1" aria-label="Précédent">‹</button><img src="'+root+'boosters/'+p[2]+'" alt="Booster '+safe(p[1])+'"><button class="arrow" data-go="pack:1" aria-label="Suivant">›</button></div><div class="dots">'+packs.map((_,i)=>'<span class="'+(i===state.pack?'active':'')+'"></span>').join('')+'</div><p class="hint">'+p[1]+' · 5 cartes</p><button class="btn" data-go="open" '+(state.coins<PACK_PRICE?'disabled':'')+'>Ouvrir · ◉ '+PACK_PRICE+'</button>'+button('Contenu du booster','packContents','secondary');}
if(state.tab==='collection'){
s=heading('La Collection')+switcher([['cards','Cartes'],['codex','Codex'],['forge','Forge']],state.section,'section');
if(state.section==='cards'){let filtered=CARDS.filter(c=>(state.group==='all'||c.series===state.group)&&(state.filter==='all'||(state.filter==='owned'?state.owned.has(c.id):!state.owned.has(c.id))));let max=Math.max(1,Math.ceil(filtered.length/6));state.page=Math.max(0,Math.min(state.page,max-1));s+='<p class="hint">'+state.owned.size+' / '+CARDS.length+' cartes découvertes</p><div class="progress"><i style="width:'+state.owned.size/CARDS.length*100+'%"></i></div><select class="select" id="group" aria-label="Collection">'+[['all','Toutes les collections'],...packs.map(p=>[p[1],p[1]])].map(([k,t])=>'<option value="'+safe(k)+'" '+(state.group===k?'selected':'')+'>'+safe(t)+'</option>').join('')+'</select>'+switcher([['all','Toutes'],['owned','Possédées'],['missing','Manquantes']],state.filter,'filter')+'<div class="cards">'+filtered.slice(state.page*6,state.page*6+6).map(c=>card(c)).join('')+'</div><div class="pager"><button data-go="page:-1" '+(state.page===0?'disabled':'')+'>‹ Préc.</button><span>'+(state.page+1)+' / '+max+'</span><button data-go="page:1" '+(state.page>=max-1?'disabled':'')+'>Suiv. ›</button></div>'}
else if(state.section==='codex')s+=hero('Les Marches de Verre',scenery+'reference-left.webp')+'<div class="tiles">'+packs.map((p,i)=>tile(p[1],CARDS.filter(c=>c.series===p[1]).length+' cartes',root+'boosters/'+p[2],'catalog:'+i)).join('')+'</div>';
else s+=hero('La Forge arcanique',mini+'laboratoire-arcanique.webp')+'<div class="panel"><p>Les Éclats permettent de fabriquer des cartes et des finitions. L’économie et la fabrication restent à raccorder.</p></div>'+button('Cartes','forgeCards','secondary')+button('Finitions','forgeFinishes','secondary');
}
if(state.tab==='ach')s=heading('Les Succès')+'<p class="hint">Progression de la session de démonstration</p><div class="list">'+[['Cartes découvertes',state.owned.size+' / '+CARDS.length],['Boosters ouverts',state.opened],['Épreuves réussies','Non raccordé'],['Chroniques et titres','Non raccordé']].map(([t,v])=>'<div class="entry"><strong>'+t+'</strong><b>'+v+'</b></div>').join('')+'</div>';
if(state.screen==='profile')s=heading('Profil',true)+'<div class="panel"><p>Aperçu de l’interface. Les données sont temporaires et ne touchent pas aux sauvegardes du jeu.</p></div>'+button('Retour aux Épreuves','tab:play');
stage.innerHTML=s;
}
function inspect(id){let c=CARD_BY_ID.get(id);if(!c)return;modal(c.name,'<img class="inspect" src="'+(CARD_ART[c.id]?.full||root+'cards/aetherium-back-original-v3.webp')+'" alt=""><p>'+safe(c.type)+' · '+safe(RARITIES[c.rarity]?.label||c.rarity)+'</p><p>'+safe(state.owned.has(id)?c.lore:'Carte non découverte dans cette session.')+'</p>'+button('Fermer','close','secondary'))}
document.addEventListener('change',e=>{if(e.target.id==='group'){state.group=e.target.value;state.page=0;render()}});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-go]');if(!b||b.disabled)return;const [a,v]=b.dataset.go.split(':');
if(a==='close'){dialog.close();return}
if(a==='enter'){document.querySelector('.title-screen')?.remove();return}
if(a==='tab'){state.tab=v;state.screen='home';render();return}
if(a==='profile'){state.screen='profile';render();return}
if(a==='back'){state.screen=state.screen==='trial'?'trials':'home';render();return}
if(['trials','expeditions','circuits','confrontations'].includes(a)){state.screen=a;render();return}
if(a==='trial'){state.trial=+v;state.screen='trial';render();return}
if(a==='difficulty'){state.difficulty=v;render();return}
if(a==='route'){showAdventureRoute(v);return}
if(a==='preview'){preview('Moteur à raccorder');return}
if(a==='pack'){state.pack=(state.pack+Number(v)+3)%3;render();return}
if(a==='open'){if(state.coins<PACK_PRICE)return;let draws=drawCollectionPack(packs[state.pack][0]);state.coins-=PACK_PRICE;state.opened++;draws.forEach(d=>state.owned.add(d.id));render();modal('Cartes révélées','<div class="rewards">'+draws.map(d=>card(CARD_BY_ID.get(d.id),true)).join('')+'</div><p>Tirage de démonstration, sans sauvegarde.</p>'+button('Récupérer','close'));return}
if(a==='packContents'){state.tab='collection';state.section='cards';state.group=packs[state.pack][1];state.filter='all';state.page=0;render();return}
if(a==='section'){state.section=v;render();return}
if(a==='catalog'){state.section='cards';state.group=packs[+v][1];state.filter='all';state.page=0;render();return}
if(a==='filter'){state.filter=v;state.page=0;render();return}
if(a==='page'){state.page+=Number(v);render();return}
if(a==='inspect'){inspect(+v);return}
if(a==='forgeCards'||a==='forgeFinishes'){preview(a==='forgeCards'?'Fabrication de cartes':'Fabrication de finitions');return}
});
render();const title=document.createElement('div');title.className='title-screen';title.innerHTML='<p>Chroniques des Arcanes</p>'+button('Jouer','enter');$('#app').append(title);