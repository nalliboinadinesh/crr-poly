import { useState, useEffect } from 'react';
import { Plus, Trash2, Search } from 'lucide-react';
import api from '../utils/api';

function Attendance() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchPin, setSearchPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [overallAttendance, setOverallAttendance] = useState('');
  const [semesters, setSemesters] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState('');

  const handleSearchStudent = async () => {
    if (!searchPin.trim()) {
      setError('Please enter a student PIN');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.get(`/students?pin=${searchPin}`);
      
      if (response.data && response.data.length > 0) {
        const student = response.data[0];
        setSelectedStudent(student);
        setSemesters([]);
        setOverallAttendance('');
        setError('');
      } else {
        setSelectedStudent(null);
        setSemesters([]);
        setError('Student record not found');
      }
    } catch (error) {
      console.error('Error fetching student:', error);
      setSelectedStudent(null);
      setSemesters([]);
      setError('Student record not found');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearchStudent();
    }
  };

  const handleAddSemester = () => {
    if (!selectedSemester) {
      alert('Please select a semester');
      return;
    }

    if (semesters.find(s => s.semester === selectedSemester)) {
      alert('This semester is already added');
      return;
    }

    setSemesters([...semesters, {
      semester: selectedSemester,
      classesAttended: '',
      totalClasses: '',
      attendancePercentage: ''
    }]);
    setSelectedSemester('');
  };

  const updateSemester = (index, field, value) => {
    const updatedSemesters = [...semesters];
    updatedSemesters[index][field] = value;
    
    // Auto-calculate percentage if both attended and total are filled
    if (field === 'classesAttended' || field === 'totalClasses') {
      const attended = parseFloat(updatedSemesters[index].classesAttended) || 0;
      const total = parseFloat(updatedSemesters[index].totalClasses) || 0;
      if (total > 0) {
        updatedSemesters[index].attendancePercentage = ((attended / total) * 100).toFixed(2);
      }
    }
    
    setSemesters(updatedSemesters);
    
    // Auto-calculate overall attendance from all semesters
    calculateOverallAttendance(updatedSemesters);
  };

  const calculateOverallAttendance = (semesterData) => {
    let totalAttended = 0;
    let totalClasses = 0;
    
    semesterData.forEach(sem => {
      const attended = parseFloat(sem.classesAttended) || 0;
      const total = parseFloat(sem.totalClasses) || 0;
      totalAttended += attended;
      totalClasses += total;
    });
    
    if (totalClasses > 0) {
      const overall = ((totalAttended / totalClasses) * 100).toFixed(2);
      setOverallAttendance(overall);
    } else {
      setOverallAttendance('');
    }
  };

  const deleteSemester = (index) => {
    const updatedSemesters = semesters.filter((_, i) => i !== index);
    setSemesters(updatedSemesters);
    // Recalculate overall attendance after deletion
    calculateOverallAttendance(updatedSemesters);
  };

  const handleSaveAttendance = async () => {
    if (!selectedStudent) {
      alert('Please select a student');
      return;
    }

    try {
      await api.post('/attendance/bulk', {
        studentPin: selectedStudent.pin,
        overallAttendance,
        semesters
      });
      
      alert('Attendance saved successfully!');
      setSearchPin('');
      setSelectedStudent(null);
      setSemesters([]);
      setOverallAttendance('');
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Error saving attendance. Please try again.');
    }
  };

  const handleReset = () => {
    setSearchPin('');
    setSelectedStudent(null);
    setSemesters([]);
    setOverallAttendance('');
    setError('');
  };

  return (
    <div>
      <h1 className="text-4xl font-bold text-white tracking-tight mb-8">Attendance Management</h1>

      <div className="bg-white rounded-xl shadow-2xl p-6 mb-6">
        {/* Student PIN Search */}
        <div className="mb-6">
          <label className="block text-gray-700 mb-2 text-sm font-semibold">STUDENT PIN *</label>
          <div className="flex gap-3">
            <input
              type="text"
              value={searchPin}
              onChange={(e) => setSearchPin(e.target.value.toUpperCase())}
              onKeyPress={handleKeyPress}
              placeholder="Enter Student PIN (e.g., 22CRP101)"
              className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              onClick={handleSearchStudent}
              disabled={loading}
              className="px-6 py-3 rounded-xl font-semibold shadow-lg transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #2563eb, #3b82f6)', color: 'white' }}
            >
              <Search className="w-5 h-5 mr-2 inline" />
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
          {error && (
            <div className="mt-3 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
        </div>

        {/* Student Info Display */}
        {selectedStudent && (
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-bold text-purple-800 mb-4">Student Information</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div>
                <span className="text-gray-600 text-sm block mb-1">Name</span>
                <span className="font-semibold text-gray-800">{selectedStudent.name}</span>
              </div>
              <div>
                <span className="text-gray-600 text-sm block mb-1">PIN Number</span>
                <span className="font-semibold text-gray-800">{selectedStudent.pin}</span>
              </div>
              <div>
                <span className="text-gray-600 text-sm block mb-1">Branch</span>
                <span className="font-semibold text-gray-800">{selectedStudent.branch}</span>
              </div>
              <div>
                <span className="text-gray-600 text-sm block mb-1">Regulation</span>
                <span className="font-semibold text-gray-800">{selectedStudent.regulation}</span>
              </div>
              <div>
                <span className="text-gray-600 text-sm block mb-1">Semester</span>
                <span className="font-semibold text-gray-800">{selectedStudent.semester}</span>
              </div>
            </div>
          </div>
        )}

        {/* Attendance Information */}
        {selectedStudent && (
          <div className="border-t-4 border-blue-500 pt-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Attendance Information</h2>

            {/* Overall Attendance */}
            <div className="mb-8">
              <label className="block text-gray-700 mb-2 text-sm font-semibold">Overall Attendance (%) - Auto-Calculated</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={overallAttendance}
                placeholder="0"
                className="w-full px-4 py-3 border-2 border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-blue-50 font-bold text-lg"
                readOnly
              />
              <p className="text-sm text-gray-600 mt-2">
                This value is automatically calculated based on semester-wise attendance data below.
              </p>
            </div>

            {/* Semester-wise Attendance */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Semester-wise Attendance</h3>
              
              {/* Add Semester Dropdown */}
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
                <label className="block text-blue-700 mb-2 text-sm font-semibold">Select Semester to Add/Edit:</label>
                <div className="flex gap-3">
                  <select
                    value={selectedSemester}
                    onChange={(e) => setSelectedSemester(e.target.value)}
                    className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Add Semester...</option>
                    {[1, 3, 4, 5, 6].map((sem) => (
                      <option key={sem} value={sem}>Semester {sem}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddSemester}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Add
                  </button>
                </div>
              </div>

              {/* Semester Cards */}
              {semesters.map((sem, index) => (
                <div key={index} className="border-2 border-gray-200 rounded-lg p-6 mb-4 bg-gray-50">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-blue-600 font-semibold text-lg">Semester {sem.semester}</h4>
                    <button
                      type="button"
                      onClick={() => deleteSemester(index)}
                      className="text-red-600 hover:text-red-800 transition-all duration-200 hover:scale-110"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-gray-700 mb-2 text-sm font-semibold">Classes Attended</label>
                      <input
                        type="number"
                        min="0"
                        value={sem.classesAttended}
                        onChange={(e) => updateSemester(index, 'classesAttended', e.target.value)}
                        placeholder="0"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-2 text-sm font-semibold">Total Classes</label>
                      <input
                        type="number"
                        min="0"
                        value={sem.totalClasses}
                        onChange={(e) => updateSemester(index, 'totalClasses', e.target.value)}
                        placeholder="0"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2 text-sm font-semibold">Attendance %</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={sem.attendancePercentage}
                      onChange={(e) => updateSemester(index, 'attendancePercentage', e.target.value)}
                      placeholder="0"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100"
                      readOnly
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Save Button */}
        {selectedStudent && (
          <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={handleReset}
              className="px-6 py-3 text-gray-600 hover:text-gray-800 font-semibold transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAttendance}
              className="bg-purple-600 text-white py-3 px-8 rounded-lg hover:bg-purple-700 font-semibold transition"
            >
              Save Attendance
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Attendance;
