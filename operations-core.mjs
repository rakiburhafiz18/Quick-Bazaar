// Pure calculations; not a substitute for transactional server enforcement.
export const lowStock=(items)=>items.filter(p=>Number.isFinite(p.stock)&&Number.isFinite(p.reorder_level)&&p.stock<=p.reorder_level);
export const purchaseSuggestions=(items)=>lowStock(items).map(p=>({id:p.id,quantity:Math.max(0,(p.target_stock??p.reorder_level)-p.stock)}));
export function salesRanking(lines){const m=new Map();for(const l of lines){if(l.status!=='delivered')continue;m.set(l.product_id,(m.get(l.product_id)||0)+l.quantity);}return [...m].map(([id,quantity])=>({id,quantity})).sort((a,b)=>b.quantity-a.quantity);}
export function profit(lines){let revenue=0,cost=0;for(const l of lines){if(l.status!=='delivered')continue;if(!Number.isSafeInteger(l.revenue_paise)||!Number.isSafeInteger(l.cost_paise))throw Error('Missing verified cost');revenue+=l.revenue_paise;cost+=l.cost_paise;}return {revenue,cost,grossProfit:revenue-cost};}
export function verifyBarcode(expected,scanned){return typeof expected==='string'&&expected.length>0&&expected===scanned;}
export function packingDuration(start,end){const ms=Date.parse(end)-Date.parse(start);if(!Number.isFinite(ms)||ms<0)throw Error('Invalid packing timestamps');return Math.floor(ms/1000);}
export function oldestFirst(orders){return orders.filter(o=>o.status==='pending').sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at));}
export function eligibleRiders(riders,storeId,codPaise){return riders.filter(r=>r.store_id===storeId&&r.online===true&&r.active===true&&Number.isSafeInteger(r.outstanding_paise)&&r.outstanding_paise>=0&&(codPaise===0||r.outstanding_paise+codPaise<=200000));}
export function flashRemaining(end,now=Date.now()){const t=Date.parse(end);return Number.isFinite(t)?Math.max(0,t-now):0;}
export function bogoFreeQuantity(quantity,buy,get){if(![quantity,buy,get].every(Number.isSafeInteger)||quantity<0||buy<1||get<1)throw Error('Invalid promotion');return Math.floor(quantity/(buy+get))*get;}
export function peakHours(orders){const hours=Array(24).fill(0);for(const o of orders){const d=new Date(o.created_at);if(Number.isFinite(+d)){const h=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',hourCycle:'h23'}).format(d));hours[h]++;}}return hours;}
export function damageReport(productId,batchId,quantity,reason){if(!productId||!batchId||!Number.isSafeInteger(quantity)||quantity<1||!String(reason??'').trim())throw Error('Invalid damage report');return {productId,batchId,quantity,reason:String(reason).trim()};}
