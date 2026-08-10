import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getSalesSummary, getGstSummary, getLowStock, getTopProducts } from '../api/dashboard.api';
import SummaryCard from '../components/dashboard/SummaryCard';
import { AlertTriangle } from 'lucide-react';

function Dashboard() {
  const [sales, setSales] = useState(null);
  const [gst, setGst] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [salesRes, gstRes, lowStockRes, topProductsRes] = await Promise.all([
          getSalesSummary(),
          getGstSummary(),
          getLowStock(),
          getTopProducts(),
        ]);
        setSales(salesRes.data);
        setGst(gstRes.data);
        setLowStock(lowStockRes.data);
        setTopProducts(topProductsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-sm text-gray-500">Loading dashboard...</div>;
  }

  const chartData = topProducts.map((p) => ({
    name: p.name.length > 14 ? p.name.slice(0, 14) + '…' : p.name,
    qty: Number(p.total_qty_sold),
  }));

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-lg font-semibold text-gray-800">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Overview of your business today</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <SummaryCard
          label="Today's Sales"
          value={`₹${parseFloat(sales?.today_sales || 0).toFixed(2)}`}
          accent
        />
        <SummaryCard
          label="Monthly Sales"
          value={`₹${parseFloat(sales?.monthly_sales || 0).toFixed(2)}`}
        />
        <SummaryCard
          label="GST Collected (Month)"
          value={`₹${parseFloat(gst?.total_gst_collected || 0).toFixed(2)}`}
          subtext={`CGST ₹${parseFloat(gst?.total_cgst || 0).toFixed(2)} · SGST ₹${parseFloat(gst?.total_sgst || 0).toFixed(2)} · IGST ₹${parseFloat(gst?.total_igst || 0).toFixed(2)}`}
        />
        <SummaryCard
          label="Low Stock Items"
          value={lowStock.length}
          subtext={lowStock.length > 0 ? 'Needs attention' : 'All stocked up'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="text-sm font-semibold text-gray-800 mb-4">Top Selling Products</h2>
          {chartData.length === 0 ? (
            <div className="text-sm text-gray-400 text-center py-12">No sales data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F1F3" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B7280' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ fontSize: 13, borderRadius: 6, border: '1px solid #E5E7EB' }}
                />
                <Bar dataKey="qty" fill="#2563EB" radius={[4, 4, 0, 0]} name="Qty Sold" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-1.5">
            <AlertTriangle size={15} className="text-warning" />
            Low Stock Alerts
          </h2>
          {lowStock.length === 0 ? (
            <div className="text-sm text-gray-400 text-center py-12">All products well stocked</div>
          ) : (
            <div className="space-y-2.5">
              {lowStock.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-sm">
                  <span className="text-gray-700">{p.name}</span>
                  <span className="text-danger font-medium tabular-nums">{p.stock_qty} left</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;