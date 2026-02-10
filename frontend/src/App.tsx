/**
 * coin-integration-assesment.secforge.ledger.ai - Main Application
 * Built with SecForge (https://secforge.ledger.ai)
 * 
 * 💡 Ask Cursor AI to add features:
 *    "add: page to list all items"
 *    "add: form to create new item"
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { ItemsPage } from './pages/ItemsPage';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div style={{ minHeight: '100vh', backgroundColor: '#0d0d0d', color: 'white' }}>
          {/* Navigation */}
          <nav style={{
            padding: '16px 24px',
            borderBottom: '1px solid #333',
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
          }}>
            <Link to="/" style={{ 
              fontSize: '20px', 
              fontWeight: 'bold', 
              color: 'white',
              textDecoration: 'none',
            }}>
              🚀 coin-integration-assesment.secforge.ledger.ai
            </Link>
            <Link to="/items" style={{ color: '#888', textDecoration: 'none' }}>
              Items
            </Link>
          </nav>

          {/* Routes */}
          <main style={{ padding: '32px' }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/items" element={<ItemsPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
