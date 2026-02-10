/**
 * Items Page - Example CRUD page
 * 
 * 💡 Ask Cursor AI to customize:
 *    "rename items to contacts"
 *    "add a search filter"
 *    "add edit functionality"
 */
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Item {
  id: string;
  name: string;
  description: string | null;
  created_by: string;
  created_at: string;
}

export function ItemsPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  // Fetch items
  const { data: items, isLoading } = useQuery({
    queryKey: ['items'],
    queryFn: async () => {
      const res = await fetch('/api/items');
      return res.json() as Promise<Item[]>;
    },
  });

  // Create item
  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      setName('');
      setDescription('');
    },
  });

  // Delete item
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await fetch(`/api/items/${id}`, { method: 'DELETE' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });

  return (
    <div>
      <h1 style={{ fontSize: '32px', marginBottom: '24px' }}>Items</h1>

      {/* Create Form */}
      <div className="card" style={{ marginBottom: '24px', maxWidth: '500px' }}>
        <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>Add New Item</h2>
        <div style={{ display: 'grid', gap: '12px' }}>
          <input
            className="input"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="input"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button
            className="btn btn-primary"
            onClick={() => createMutation.mutate()}
            disabled={!name || createMutation.isPending}
          >
            {createMutation.isPending ? 'Adding...' : 'Add Item'}
          </button>
        </div>
      </div>

      {/* Items List */}
      {isLoading ? (
        <p style={{ color: '#888' }}>Loading...</p>
      ) : items?.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
          <p style={{ fontSize: '24px', marginBottom: '8px' }}>📦</p>
          <p style={{ color: '#888' }}>No items yet. Add one above!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '12px' }}>
          {items?.map((item) => (
            <div
              key={item.id}
              className="card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <h3 style={{ fontSize: '16px', marginBottom: '4px' }}>{item.name}</h3>
                <p style={{ color: '#888', fontSize: '14px' }}>
                  {item.description || 'No description'}
                </p>
                <p style={{ color: '#666', fontSize: '12px', marginTop: '8px' }}>
                  Created by {item.created_by}
                </p>
              </div>
              <button
                className="btn btn-secondary"
                onClick={() => deleteMutation.mutate(item.id)}
                disabled={deleteMutation.isPending}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
