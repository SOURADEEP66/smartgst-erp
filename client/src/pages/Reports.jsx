import { useEffect, useState } from 'react';
import { getInvoices } from '../api/invoice.api';

function Reports() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const res = await getInvoices();
        setInvoices(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, []);

  const totals = invoices.reduce(
    (acc, inv) => {
      acc.taxable += parseFloat(inv.total_taxable || 0);
      acc.cgst += parseFloat(inv.total_cgst || 0);
      acc.sgst += parseFloat(inv.total_sgst || 0);
      acc.igst += parseFloat(inv.total_igst || 0);
      acc.amount += parseFloat(inv.total_amount || 0);
      return acc;
    },
    { taxable: 0, cgst: 0, sgst: 0, igst: 0, amount: 0 }
  );

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-lg font-semibold text-gray-800">GST Report</h1>
        <p className="text-sm text-gray-500 mt-0.5">Tax breakdown across all invoices</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Taxable Amount', value: totals.taxable },
          { label: 'CGST', value: totals.cgst },
          { label: 'SGST', value: totals.sgst },
          { label: 'IGST', value: totals.igst },
          { label: 'Total Amount', value: totals.amount },
        ].map((item) => (
          <div key={item.label} className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-xs font-medium text-gray-500">{item.label}</p>
            <p className="text-lg font-semibold text-gray-800 mt-1 tabular-nums">
              ₹{item.value.toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-gray-200">
        {loading ? (
          <div className="p-8 text-center text-sm text-gray-500">Loading...</div>
        ) : invoices.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">No invoices yet</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="px-4 py-2.5 font-medium">Invoice #</th>
                <th className="px-4 py-2.5 font-medium">Date</th>
                <th className="px-4 py-2.5 font-medium text-right">Taxable</th>
                <th className="px-4 py-2.5 font-medium text-right">CGST</th>
                <th className="px-4 py-2.5 font-medium text-right">SGST</th>
                <th className="px-4 py-2.5 font-medium text-right">IGST</th>
                <th className="px-4 py-2.5 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-2.5 font-medium text-gray-800">{inv.invoice_no}</td>
                  <td className="px-4 py-2.5 text-gray-500">
                    {new Date(inv.invoice_date).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-gray-600">
                    ₹{parseFloat(inv.total_taxable).toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-gray-600">
                    ₹{parseFloat(inv.total_cgst).toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-gray-600">
                    ₹{parseFloat(inv.total_sgst).toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-gray-600">
                    ₹{parseFloat(inv.total_igst).toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums font-medium text-gray-800">
                    ₹{parseFloat(inv.total_amount).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Reports;