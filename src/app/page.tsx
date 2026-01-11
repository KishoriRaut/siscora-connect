'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

type Professional = {
  id: string;
  name: string;
  email: string;
  city: string | null;
  bio: string | null;
  photo_url: string | null;
  status: string;
  professional_categories: Array<{
    category: {
      id: string;
      name: string;
    };
    subcategory: {
      id: string;
      name: string;
    } | null;
  }>;
};

export default function Home() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<{id: string, name: string}[]>([]);

  const supabase = createClient();

  useEffect(() => {
    fetchProfessionals();
    fetchCategories();
  }, []);

  const fetchProfessionals = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/professionals');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch professionals');
      }
      
      const data = await response.json();
      setProfessionals(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching professionals:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch categories');
      }
      
      const data = await response.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const filteredProfessionals = professionals.filter(professional => {
    const matchesSearch = professional.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      professional.bio?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = !selectedCategory || 
      professional.professional_categories?.some(pc => pc.category.name === selectedCategory);
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-indigo-700 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Find the Best Professionals in Nepal</h1>
          <p className="text-xl mb-8">Connect with trusted professionals for all your needs</p>
          
          <div className="max-w-3xl mx-auto">
            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                placeholder="Search professionals..."
                className="flex-grow px-4 py-3 rounded-lg text-gray-800"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <select
                className="px-4 py-3 rounded-lg text-gray-800"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
              <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition">
                Search
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800">Featured Professionals</h2>
          <Link 
            href="/auth/signup" 
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg transition"
          >
            List Your Business
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
          </div>
        ) : filteredProfessionals.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfessionals.map((professional) => (
              <div key={professional.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
                <div className="p-6">
                  <div className="flex items-center mb-4">
                    {professional.photo_url ? (
                      <img 
                        src={professional.photo_url} 
                        alt={professional.name}
                        className="w-16 h-16 rounded-full object-cover mr-4"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xl">
                        {professional.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">{professional.name}</h3>
                      {professional.professional_categories && professional.professional_categories.length > 0 && (
                        <p className="text-sm text-gray-600">
                          {professional.professional_categories.map((pc, idx) => (
                            <span key={idx}>
                              {pc.category.name}
                              {pc.subcategory && ` (${pc.subcategory.name})`}
                              {idx < professional.professional_categories.length - 1 && ', '}
                            </span>
                          ))}
                        </p>
                      )}
                      {professional.city && (
                        <p className="text-sm text-gray-500">{professional.city}</p>
                      )}
                    </div>
                  </div>
                  
                  {professional.bio && (
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {professional.bio}
                    </p>
                  )}
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">
                      Member since {new Date().getFullYear()}
                    </span>
                    <Link 
                      href={`/professionals/${professional.id}`}
                      className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                    >
                      View Profile →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600">No professionals found matching your criteria.</p>
            <button 
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
              }}
              className="mt-4 text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Call to Action */}
      <div className="bg-indigo-50 py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Are you a professional?</h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Join our network of trusted professionals and connect with clients looking for your services.
          </p>
          <Link 
            href="/auth/signup"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-lg inline-block transition"
          >
            Get Listed Today
          </Link>
        </div>
      </div>
    </div>
  );
}
