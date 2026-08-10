/**
 * Calculates tax breakdown for a single invoice line item.
 *
 * @param {number} qty
 * @param {number} rate - price per unit
 * @param {number} discount - flat discount amount on this line
 * @param {number} gstRate - e.g. 18 for 18%
 * @param {string} sellerState
 * @param {string} buyerState
 * @returns {object} breakdown of taxable amount, cgst, sgst, igst, total
 */
function calculateLineItemTax({ qty, rate, discount = 0, gstRate, sellerState, buyerState }) {
  const taxable = qty * rate - discount;

  if (taxable < 0) {
    throw new Error('Discount cannot exceed qty * rate');
  }

  const isIntraState = sellerState.trim().toLowerCase() === buyerState.trim().toLowerCase();

  let cgst = 0, sgst = 0, igst = 0;

  if (isIntraState) {
    cgst = round2((taxable * gstRate) / 200); // half of full GST rate
    sgst = round2((taxable * gstRate) / 200);
  } else {
    igst = round2((taxable * gstRate) / 100);
  }

  const totalTax = round2(cgst + sgst + igst);
  const total = round2(taxable + totalTax);

  return {
    taxable: round2(taxable),
    cgst,
    sgst,
    igst,
    totalTax,
    total,
    isIntraState
  };
}

function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

module.exports = { calculateLineItemTax };