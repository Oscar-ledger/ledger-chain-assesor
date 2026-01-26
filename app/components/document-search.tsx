'use client';

import { useState } from 'react';
import { Search, Upload, ExternalLink, Loader2 } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { DocumentSource } from '@/app/types/assessment';
import toast from 'react-hot-toast';

interface DocumentSearchProps {
  chainName: string;
  onDocumentsFound?: (sources: DocumentSource[]) => void;
}

export function DocumentSearch({ chainName, onDocumentsFound }: DocumentSearchProps) {
  const [searching, setSearching] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sources, setSources] = useState<DocumentSource[]>([]);
  const [docUrl, setDocUrl] = useState('');

  const handleSearch = async () => {
    if (!chainName) {
      toast.error('Chain name is required');
      return;
    }

    setSearching(true);
    try {
      const response = await fetch(`/api/documents/search?chainName=${encodeURIComponent(chainName)}`);
      if (!response.ok) throw new Error('Search failed');

      const data = await response.json();
      setSources(data.sources || []);
      onDocumentsFound?.(data.sources || []);
      toast.success(`Found ${data.sources?.length || 0} documentation sources`);
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Failed to search documentation');
    } finally {
      setSearching(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();
      
      const newSource: DocumentSource = {
        type: 'upload',
        filename: data.filename,
        content: data.content,
        relevance: 1.0,
      };

      setSources(prev => [...prev, newSource]);
      onDocumentsFound?.([...sources, newSource]);
      toast.success('Document uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleAddUrl = () => {
    if (!docUrl.trim()) {
      toast.error('Please enter a URL');
      return;
    }

    const newSource: DocumentSource = {
      type: 'url',
      url: docUrl.trim(),
      relevance: 0.8,
    };

    setSources(prev => [...prev, newSource]);
    onDocumentsFound?.([...sources, newSource]);
    setDocUrl('');
    toast.success('URL added');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h3 className="text-lg font-semibold text-gray-900">Documentation</h3>
      </div>

      {/* Search Button */}
      <Button
        onClick={handleSearch}
        disabled={searching || !chainName}
        className="w-full"
      >
        {searching ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Searching...
          </>
        ) : (
          <>
            <Search className="h-4 w-4 mr-2" />
            Search GitHub & Docs
          </>
        )}
      </Button>

      {/* URL Input */}
      <div className="flex gap-2">
        <Input
          type="url"
          placeholder="Enter documentation URL..."
          value={docUrl}
          onChange={(e) => setDocUrl(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAddUrl()}
        />
        <Button onClick={handleAddUrl} variant="outline">
          Add URL
        </Button>
      </div>

      {/* File Upload */}
      <div>
        <label className="flex items-center justify-center w-full px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
          <Upload className="h-4 w-4 mr-2" />
          {uploading ? 'Uploading...' : 'Upload Document'}
          <input
            type="file"
            className="hidden"
            accept=".pdf,.md,.txt,.markdown"
            onChange={handleFileUpload}
            disabled={uploading}
          />
        </label>
        <p className="text-xs text-gray-500 mt-1 text-center">
          PDF, Markdown, or Text files
        </p>
      </div>

      {/* Results */}
      {sources.length > 0 && (
        <div className="space-y-2 mt-4">
          <div className="text-sm font-semibold text-gray-700">
            Found {sources.length} source{sources.length !== 1 ? 's' : ''}:
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {sources.map((source, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-600 uppercase">
                      {source.type}
                    </span>
                    {source.relevance && (
                      <span className="text-xs text-gray-500">
                        {(source.relevance * 100).toFixed(0)}% relevant
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-900 mt-1 truncate">
                    {source.url || source.filename || 'Document'}
                  </div>
                </div>
                {source.url && (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

