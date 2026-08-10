import Sidebar from './Sidebar';
import Navbar from './Navbar';

function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-content">
      <Sidebar />
      <Navbar />
      <main className="ml-60 pt-14 p-6">{children}</main>
    </div>
  );
}

export default DashboardLayout;