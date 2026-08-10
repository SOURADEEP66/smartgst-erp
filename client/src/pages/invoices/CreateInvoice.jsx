import { useEffect, useMemo, useState } from 'react';
import { getCustomers } from '../../api/customer.api';
import { getProducts } from '../../api/product.api';
import { createInvoice } from '../../api/invoice.api';
const DRAFT_KEY = 'smartgst_invoice_draft';

function CreateInvoice() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [customerId, setCustomerId] = useState(() => {
  const draft = localStorage.getItem(DRAFT_KEY);
  return draft ? JSON.parse(draft).customerId || '' : '';
});

const [invoiceDate, setInvoiceDate] = useState(() => {
  const draft = localStorage.getItem(DRAFT_KEY);
  return draft
    ? JSON.parse(draft).invoiceDate ||
        new Date().toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0];
});

const [items, setItems] = useState(() => {
  const draft = localStorage.getItem(DRAFT_KEY);
  return draft
    ? JSON.parse(draft).items || [
        { product_id: '', qty: 1, rate: 0, gst_rate: 0 },
      ]
    : [{ product_id: '', qty: 1, rate: 0, gst_rate: 0 }];
});

  useEffect(() => {
    const loadData = async () => {
      try {
        const [customerRes, productRes] = await Promise.all([
          getCustomers(),
          getProducts(),
        ]);

        setCustomers(customerRes.data);
        setProducts(productRes.data);
      } catch (err) {
        console.error(err);
      }
    };

    loadData();
  }, []);
  useEffect(() => {
  localStorage.setItem(
    DRAFT_KEY,
    JSON.stringify({
      customerId,
      invoiceDate,
      items,
    })
  );
}, [customerId, invoiceDate, items]);

  const handleProductChange = (index, productId) => {
    const product = products.find((p) => p.id === Number(productId));

    const updated = [...items];
    updated[index] = {
      ...updated[index],
      product_id: productId,
      rate: product ? Number(product.selling_price) : 0,
      gst_rate: product ? Number(product.gst_rate) : 0,
    };

    setItems(updated);
  };

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const addRow = () => {
    setItems([
      ...items,
      { product_id: '', qty: 1, rate: 0, gst_rate: 0 },
    ]);
  };

  const removeRow = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

    const handleSaveInvoice = async () => {
  if (!customerId) {
    alert('Please select a customer');
    return;
  }

  if (items.some((i) => !i.product_id)) {
    alert('Please select products for all rows');
    return;
  }

  const payload = {
    customer_id: Number(customerId),
    invoice_date: invoiceDate,
    items: items.map((i) => ({
      product_id: Number(i.product_id),
      qty: Number(i.qty),
      rate: Number(i.rate),
      gst_rate: Number(i.gst_rate),
    })),
  };

  try {
    const res = await createInvoice(payload);
    alert(`Invoice ${res.data.invoice_no} created successfully!`);
    localStorage.removeItem(DRAFT_KEY);
    setCustomerId('');
    setInvoiceDate(new Date().toISOString().split('T')[0]);
    setItems([{ product_id: '', qty: 1, rate: 0, gst_rate: 0 }]);
  } catch (err) {
    console.error(err);
    alert(err.response?.data?.error || 'Failed to save invoice');
  }
};

  const totals = useMemo(() => {
    let taxable = 0;
    let tax = 0;

    items.forEach((item) => {
      const lineTaxable = Number(item.qty) * Number(item.rate);
      const lineTax = lineTaxable * Number(item.gst_rate) / 100;

      taxable += lineTaxable;
      tax += lineTax;
    });

    return {
      taxable,
      tax,
      grandTotal: taxable + tax,
    };
  }, [items]);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-800">
          Create Invoice
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Add customer and products to generate an invoice
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Customer
            </label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="">Select customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Invoice Date
            </label>
            <input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Product</th>
                <th className="text-right px-4 py-3 font-medium">Qty</th>
                <th className="text-right px-4 py-3 font-medium">Rate</th>
                <th className="text-right px-4 py-3 font-medium">GST %</th>
                <th className="text-right px-4 py-3 font-medium">Amount</th>
                <th className="text-right px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item, index) => {
                const amount =
                  Number(item.qty) * Number(item.rate);

                return (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="px-4 py-3">
                      <select
                        value={item.product_id}
                        onChange={(e) =>
                          handleProductChange(index, e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                      >
                        <option value="">Select product</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) =>
                          updateItem(index, 'qty', e.target.value)
                        }
                        className="w-20 ml-auto block border border-gray-300 rounded-md px-2 py-2 text-right text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                      />
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="number"
                        step="0.01"
                        value={item.rate}
                        onChange={(e) =>
                          updateItem(index, 'rate', e.target.value)
                        }
                        className="w-24 ml-auto block border border-gray-300 rounded-md px-2 py-2 text-right text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                      />
                    </td>

                    <td className="px-4 py-3 text-right">
                      {item.gst_rate}%
                    </td>

                    <td className="px-4 py-3 text-right font-medium text-gray-800">
                      ₹{amount.toFixed(2)}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeRow(index)}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-gray-200">
          <button
            type="button"
            onClick={addRow}
            className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-md"
          >
            + Add Item
          </button>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <div className="w-full max-w-sm bg-white border border-gray-200 rounded-lg p-5">
          <div className="flex justify-between py-2 text-sm">
            <span>Taxable Amount</span>
            <span>₹{totals.taxable.toFixed(2)}</span>
          </div>

          <div className="flex justify-between py-2 text-sm">
            <span>Total GST</span>
            <span>₹{totals.tax.toFixed(2)}</span>
          </div>

          <div className="border-t border-gray-200 my-2" />

          <div className="flex justify-between py-2 text-base font-semibold text-gray-800">
            <span>Grand Total</span>
            <span>₹{totals.grandTotal.toFixed(2)}</span>
          </div>

          <button
  type="button"
  onClick={handleSaveInvoice}
  className="w-full mt-4 bg-accent hover:bg-blue-700 text-white py-2 rounded-md text-sm font-medium"
>
  Save Invoice
</button>
        </div>
      </div>
    </div>
  );
}

export default CreateInvoice;