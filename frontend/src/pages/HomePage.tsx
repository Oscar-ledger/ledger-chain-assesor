/**
 * Home Page
 * 
 * 💡 Customize this! Ask Cursor AI:
 *    "change the welcome message"
 *    "add a dashboard with statistics"
 */
import { useQuery } from '@tanstack/react-query';

export function HomePage() {
  // Fetch current user from API
  const { data: user } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await fetch('/api/me');
      return res.json();
    },
  });

  return (
    <div>
      <h1 style={{ fontSize: '32px', marginBottom: '16px' }}>
        Welcome to coin-integration-assesment.secforge.ledger.ai! 🎉
      </h1>
      
      {user && (
        <p style={{ color: '#888', marginBottom: '32px' }}>
          Logged in as: {user.email}
        </p>
      )}

      <div className="card" style={{ maxWidth: '600px' }}>
        <h2 style={{ fontSize: '20px', marginBottom: '16px' }}>
          🚀 Getting Started
        </h2>
        <p style={{ color: '#888', marginBottom: '16px' }}>
          This is your new SecForge app! Here's how to customize it:
        </p>
        <ol style={{ color: '#888', marginLeft: '20px', lineHeight: 1.8 }}>
          <li>Open this project in <strong>Cursor</strong></li>
          <li>Press <strong>Cmd+L</strong> (or Ctrl+L) to open AI chat</li>
          <li>Describe what you want to build!</li>
        </ol>
        
        <div style={{ 
          marginTop: '24px', 
          padding: '16px', 
          backgroundColor: '#1e3a5f', 
          borderRadius: '8px',
          border: '1px solid #3b82f6',
        }}>
          <p style={{ color: '#93c5fd', fontSize: '14px' }}>
            💡 <strong>Try saying:</strong> "Je veux créer un formulaire pour ajouter des contacts"
          </p>
        </div>
      </div>
    </div>
  );
}
