// Client-side validation only; server authorization remains mandatory.
export function profilePatch(input){
 const name=String(input.name??'').trim();
 if(!name||name.length>100)throw Error('Invalid name');
 const age=input.age==null||input.age===''?null:Number(input.age);
 if(age!==null&&(!Number.isInteger(age)||age<1||age>120))throw Error('Invalid age');
 return {name,age,gender:input.gender==null?null:String(input.gender).slice(0,40)};
}
export function addressPatch(a){
 const address=String(a.address??'').trim(),pin=String(a.pin??'').trim();
 if(!address||address.length>500||!/^\d{6}$/.test(pin))throw Error('Invalid address');
 const lat=Number(a.lat),lng=Number(a.lng);
 if(a.lat==null||a.lng==null||!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)throw Error('Invalid location');
 return {address,pin,lat,lng,label:String(a.label??'').slice(0,40)};
}
export function filterCatalogue(products,{query='',category=null,inStock=false,maxPrice=Infinity,sort='relevance'}={}){
 const q=String(query).trim().toLowerCase();
 const rows=products.filter(p=>p.active!==false&&(!category||p.category===category)&&(!inStock||Number(p.stock)>0)&&Number(p.price)<=maxPrice&&String(p.name??'').toLowerCase().includes(q));
 if(sort==='price_asc')rows.sort((a,b)=>Number(a.price)-Number(b.price));
 if(sort==='price_desc')rows.sort((a,b)=>Number(b.price)-Number(a.price));
 return rows;
}
export function notificationPatch(p){return Object.fromEntries(['order_updates','offers','back_in_stock'].filter(k=>typeof p[k]==='boolean').map(k=>[k,p[k]]));}
export function toggleWishlist(ids,id){const key=String(id),set=new Set(ids.map(String));if(set.has(key))set.delete(key);else set.add(key);return [...set];}
export function productDetails(p){const fields=['name','description','images','mrp','price','stock','quantity','manufacturing_date','expiry_date','best_before','ingredients','nutrition','allergens','manufacturer','origin','storage'];return Object.fromEntries(fields.filter(k=>p[k]!=null).map(k=>[k,p[k]]));}
export function orderHistory(orders){return [...orders].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));}
