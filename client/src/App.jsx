import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import Login from './pages/Login';
import ProductList from './pages/products/ProductList';
import CustomerList from './pages/customers/CustomerList';
import VendorList from './pages/vendors/VendorList';
import InvoiceList from './pages/invoices/InvoiceList';
import CreateInvoice from './pages/invoices/CreateInvoice';
import Dashboard from './pages/Dashboard';
import PurchaseList from './pages/purchases/PurchaseList';
import CreatePurchase from './pages/purchases/CreatePurchase';
import Reports from './pages/Reports';
import Register from './pages/Register';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <Dashboard />
      </DashboardLayout>
    </ProtectedRoute>
  }
/>

          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ProductList />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/customers"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <CustomerList />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/vendors"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <VendorList />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/invoices"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <InvoiceList />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/invoices/new"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <CreateInvoice />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
  path="/purchases"
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <PurchaseList />
      </DashboardLayout>
    </ProtectedRoute>
  }
/>
<Route
  path="/purchases/new"
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <CreatePurchase />
      </DashboardLayout>
    </ProtectedRoute>
  }
/>
<Route
  path="/reports"
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <Reports />
      </DashboardLayout>
    </ProtectedRoute>
  }
/>
    <Route path="/register" element={<Register />} />
          

          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;