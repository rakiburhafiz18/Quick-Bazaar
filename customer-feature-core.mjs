// Domain helpers only. Server must authorize all reads/writes and recalculate checkout.
export function buyAgain(items,catalogue,cart={}) {
 const next={...cart}, skipped=[];
 for(const i of items){const id=String(i.product_id),p=catalogue.find(x=>String(x.id)===id);
 const q=Number(i.quantity),stock=Number(p?.stock),existing=Number(next[id]||0);
 if(!p||p.active===false||!Number.isSafeInteger(q)||q<1||!Number.isSafeInteger(stock)||stock<1||!Number.isSafeInteger(existing)||existing<0){skipped.push(id);continue;}
 const add=Math.max(0,Math.min(q,stock-existing));if(add)next[id]=existing+add;if(add<q)skipped.push(id);}
 return {cart:next,skipped};
}
export function recentlyViewed(ids,id){return [String(id),...ids.map(String).filter(x=>x!==String(id))].slice(0,20);}
export function cartSummary(lines,{deliveryFeePaise,freeThresholdPaise,minimumPaise=0}){
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 if(![deliveryFeePaise,freeThresholdPaise,minimumPaise].every(valid))throw Error('Invalid store pricing');
 let subtotal=0,savings=0;
 for(const l of lines){if(!valid(l.pricePaise)||!valid(l.quantity)||l.quantity===0||!valid(l.stock)||l.quantity>l.stock)throw Error('Invalid cart line');
 subtotal+=l.pricePaise*l.quantity;savings+=Math.max(0,(valid(l.mrpPaise)?l.mrpPaise:l.pricePaise)-l.pricePaise)*l.quantity;}
 const remaining=Math.max(0,freeThresholdPaise-subtotal),delivery=lines.length&&remaining>0?deliveryFeePaise:0,total=subtotal+delivery;
 if(![subtotal,savings,total].every(valid))throw Error('Cart overflow');
 return {subtotal,savings,delivery,total,remaining,progress:freeThresholdPaise?Math.min(1,subtotal/freeThresholdPaise):1,canCheckout:lines.length>0&&subtotal>=minimumPaise};
}
export function replacementChoice(originalId,alternativeId,consent){if(!['reject','approve'].includes(consent))throw Error('Explicit consent required');if(!originalId||!alternativeId||originalId===alternativeId)throw Error('Invalid replacement');return {originalId,alternativeId,consent};}
export function stockSubscription(storeId,productId,enabled){if(!storeId||!productId||typeof enabled!=='boolean')throw Error('Invalid subscription');return {store_id:storeId,product_id:productId,enabled};}
export function trackingView(order,position,now=Date.now()){
 const terminal=['delivered','cancelled','failed'].includes(order.status);
 const timestamp=Date.parse(position?.updated_at||'');
 const fresh=!terminal&&order.status==='out_for_delivery'&&Number.isFinite(timestamp)&&now>=timestamp&&now-timestamp<=120000&&Number.isFinite(position?.lat)&&Math.abs(position.lat)<=90&&Number.isFinite(position?.lng)&&Math.abs(position.lng)<=180;
 return {status:order.status,position:fresh?{lat:position.lat,lng:position.lng}:null,eta:terminal?null:order.verified_eta??null};
}
export function homeSections(catalogue,viewedIds=[]){const available=catalogue.filter(p=>p.active!==false&&Number(p.stock)>0);const byId=new Map(available.map(p=>[String(p.id),p]));return {recentlyViewed:viewedIds.map(id=>byId.get(String(id))).filter(Boolean),deals:available.filter(p=>Number.isFinite(p.mrp)&&Number.isFinite(p.price)&&p.mrp>p.price),available};}
