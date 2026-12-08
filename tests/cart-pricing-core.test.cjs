const assert = require('node:assert/strict');
const {test} = require('node:test');
// Pure pricing core: amounts are integer paise, never authoritative checkout prices.
function quote(lines, threshold, delivery) {
  for (const n of [threshold, delivery]) if (!Number.isSafeInteger(n)||n<0) throw new RangeError('invalid money');
  let subtotal=0, savings=0;
  for (const {price,mrp,qty} of lines) {
    if (![price,mrp,qty].every(Number.isSafeInteger)||price<0||mrp<price||qty<1) throw new RangeError('invalid line');
    subtotal+=price*qty; savings+=(mrp-price)*qty;
    if (![subtotal,savings].every(Number.isSafeInteger)) throw new RangeError('overflow');
  }
  const fee=subtotal>=threshold?0:delivery;
  if (!Number.isSafeInteger(subtotal+fee)) throw new RangeError('overflow');
  return {subtotal,savings,fee,total:subtotal+fee,remaining:Math.max(0,threshold-subtotal)};
}
test('threshold boundary',()=>assert.deepEqual(quote([{price:10000,mrp:12000,qty:2}],20000,3000),{subtotal:20000,savings:4000,fee:0,total:20000,remaining:0}));
test('below threshold',()=>assert.equal(quote([{price:19999,mrp:19999,qty:1}],20000,3000).remaining,1));
test('reject negative or fractional quantities',()=>{for(const qty of [-1,0,1.5])assert.throws(()=>quote([{price:100,mrp:100,qty}],200,10));});
test('reject overflow',()=>assert.throws(()=>quote([{price:Number.MAX_SAFE_INTEGER,mrp:Number.MAX_SAFE_INTEGER,qty:2}],200,10)));
module.exports={quote};
