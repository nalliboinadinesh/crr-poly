import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../utils/api';

function Regulations() {
  const [regulations, setRegulations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', year: '' });

  useEffect(() => {
    fetchRegulations();
  }, []);

  const fetchRegulations = async () => {
    try {
      const response = await api.get('/regulations');
      setRegulations(response.data);
    } catch (error) {
      console.error('Error fetching regulations:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/regulations', formData);
      setFormData({ name: '', year: '' });
      setShowForm(false);
      fetchRegulations();
    } catch (error) {
      console.error('Error adding regulation:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this regulation?')) {
      try {
        await api.delete(`/regulations/${id}`);
        fetchRegulations();
      } catch (error) {
        console.error('Error deleting regulation:', error);
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-white tracking-tight">Regulations</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-3 rounded-xl font-semibold shadow-lg transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5"
          style={{ background: 'linear-gradient(135deg, #2563eb, #3b82f6)', color: 'white' }}
        >
          <Plus className="w-5 h-5 mr-2 inline" />
          Add Regulation
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1e293b] rounded-2xl shadow-2xl p-8 w-full max-w-lg border border-gray-700">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Add Regulation</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-300 mb-2 text-sm">REGULATION NAME *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. R20"
                  className="w-full px-4 py-3 bg-[#0f172a] border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-2 text-sm">DESCRIPTION</label>
                <textarea
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  placeholder="Optional description"
                  className="w-full px-4 py-3 bg-[#0f172a] border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 font-semibold transition">
                  Add Regulation
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-3 text-gray-400 hover:text-white transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {regulations.map((regulation) => (
          <div key={regulation._id} className="bg-white rounded-xl shadow-2xl p-6 hover:shadow-3xl transition-all duration-200 hover:-translate-y-1">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-3xl font-bold text-blue-600 mb-2">{regulation.name}</h3>
                <p className="text-gray-600">{regulation.year}</p>
              </div>
              <button
                onClick={() => handleDelete(regulation._id)}
                className="text-red-600 hover:text-red-800 transition-all duration-200 hover:scale-110"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Regulations;
