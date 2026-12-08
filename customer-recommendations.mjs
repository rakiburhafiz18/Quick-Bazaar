// Pure helpers: use only the current store's authorized catalogue and customer's delivered orders.
export function recommend(catalogue, viewedIds=[], cartIds=[], limit=8) {
 const byId=new Map(catalogue.map(p=>[String(p.id),p]));
 const excluded=new Set(cartIds.map(String));
 const categories=new Set([...viewedIds,...cartIds].map(id=>byId.get(String(id))?.category).filter(Boolean));
 return catalogue.filter(p=>p.active!==false && Number(p.stock)>0 && !excluded.has(String(p.id)))
 .map(p=>({p,score:categories.has(p.category)?1:0})).sort((a,b)=>b.score-a.score || String(a.p.id).localeCompare(String(b.p.id))).slice(0,Math.max(0,Math.min(20,limit))).map(x=>x.p);
}
export function frequentlyBoughtTogether(productId, orders, catalogue, limit=5) {
 const target=String(productId), counts=new Map();
 for(const order of orders) {
  if(order.status!=='delivered') continue;
  const ids=new Set((order.items||[]).map(i=>String(i.product_id)));
  if(!ids.has(target)) continue;
  for(const id of ids) if(id!==target) counts.set(id,(counts.get(id)||0)+1);
 }
 return catalogue.filter(p=>p.active!==false && Number(p.stock)>0 && counts.has(String(p.id)))
 .sort((a,b)=>counts.get(String(b.id))-counts.get(String(a.id)) || String(a.id).localeCompare(String(b.id))).slice(0,Math.max(0,Math.min(20,limit)));
}
