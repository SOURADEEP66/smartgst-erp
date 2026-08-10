const { calculateLineItemTax } = require('../utils/gst.util');

console.log('--- Test 1: Intra-state (same state) ---');
console.log(calculateLineItemTax({
  qty: 2,
  rate: 800,
  discount: 0,
  gstRate: 18,
  sellerState: 'West Bengal',
  buyerState: 'West Bengal'
}));
// Expect: taxable 1600, cgst 144, sgst 144, igst 0, total 1888

console.log('--- Test 2: Inter-state (different states) ---');
console.log(calculateLineItemTax({
  qty: 3,
  rate: 300,
  discount: 0,
  gstRate: 18,
  sellerState: 'West Bengal',
  buyerState: 'Delhi'
}));
// Expect: taxable 900, cgst 0, sgst 0, igst 162, total 1062

console.log('--- Test 3: With discount ---');
console.log(calculateLineItemTax({
  qty: 5,
  rate: 100,
  discount: 50,
  gstRate: 12,
  sellerState: 'Maharashtra',
  buyerState: 'Maharashtra'
}));
// taxable = 500 - 50 = 450, tax = 54, cgst 27, sgst 27, total 504