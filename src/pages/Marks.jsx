import { useState, useEffect } from 'react';
import { Plus, Trash2, Search } from 'lucide-react';
import api from '../utils/api';

function Marks() {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchPin, setSearchPin] = useState('');
  const [semesters, setSemesters] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState('');
  const [currentSubject, setCurrentSubject] = useState({
    semester: '',
    name: '',
    marks: '',
    grade: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
        setSelectedSemester('');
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

    // Check if semester already exists
    if (semesters.find(s => s.semester === selectedSemester)) {
      alert('This semester is already added');
      return;
    }

    setSemesters([...semesters, {
      semester: selectedSemester,
      sgpa: '',
      subjects: []
    }]);
    setSelectedSemester('');
  };

  const addSubject = (semesterIndex) => {
    if (!currentSubject.name || !currentSubject.marks || !currentSubject.grade) {
      alert('Please fill all subject fields');
      return;
    }

    const updatedSemesters = [...semesters];
    updatedSemesters[semesterIndex].subjects.push({
      name: currentSubject.name,
      marks: currentSubject.marks,
      grade: currentSubject.grade
    });
    setSemesters(updatedSemesters);
    setCurrentSubject({ semester: '', name: '', marks: '', grade: '' });
  };

  const deleteSubject = (semesterIndex, subjectIndex) => {
    const updatedSemesters = [...semesters];
    updatedSemesters[semesterIndex].subjects.splice(subjectIndex, 1);
    setSemesters(updatedSemesters);
  };

  const deleteSemester = (semesterIndex) => {
    const updatedSemesters = semesters.filter((_, index) => index !== semesterIndex);
    setSemesters(updatedSemesters);
  };

  const updateSGPA = (semesterIndex, sgpa) => {
    const updatedSemesters = [...semesters];
    updatedSemesters[semesterIndex].sgpa = sgpa;
    setSemesters(updatedSemesters);
  };

  const handleSaveMarks = async () => {
    if (!selectedStudent) {
      alert('Please select a student');
      return;
    }

    if (semesters.length === 0) {
      alert('Please add at least one semester with subjects');
      return;
    }

    try {
      // Save marks data (you can customize this based on your backend API)
      await api.post('/marks/bulk', {
        studentPin: selectedStudent.pin,
        semesters: semesters
      });
      
      alert('Marks saved successfully!');
      // Reset form
      setSearchPin('');
      setSelectedStudent(null);
      setSemesters([]);
    } catch (error) {
      console.error('Error saving marks:', error);
      alert('Error saving marks. Please try again.');
    }
  };

  const handleReset = () => {
    setSearchPin('');
    setSelectedStudent(null);
    setSemesters([]);
    setError('');
  };

  return (
    <div>
      <h1 className="text-4xl font-bold text-white tracking-tight mb-8">Marks Management</h1>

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

        {/* Semester Selection */}
        {selectedStudent && (
          <div className="mb-6">
            <label className="block text-gray-700 mb-2 text-sm font-semibold">SELECT SEMESTER</label>
            <div className="flex gap-3">
              <select
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Choose Semester</option>
                {[1, 3, 4, 5, 6].map((sem) => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>
              <button
                onClick={handleAddSemester}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Semester
              </button>
            </div>
          </div>
        )}

        {/* Semesters List */}
        {semesters.map((semester, semIndex) => (
          <div key={semIndex} className="border-2 border-gray-200 rounded-lg p-6 mb-4">
            <div className="flex justify-between items-center mb-4">
              <h5 className="text-gray-700 font-semibold text-lg">Semester {semester.semester}</h5>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">SGPA</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={semester.sgpa}
                    onChange={(e) => updateSGPA(semIndex, e.target.value)}
                    className="w-20 px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="0"
                  />
                </div>
                <button
                  onClick={() => deleteSemester(semIndex)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Subject List */}
            {semester.subjects.map((subject, subIndex) => (
              <div key={subIndex} className="flex gap-3 mb-3 items-center">
                <input
                  type="text"
                  value={subject.name}
                  disabled
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  placeholder="Subject Name"
                />
                <input
                  type="text"
                  value={subject.marks}
                  disabled
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  placeholder="Marks"
                />
                <input
                  type="text"
                  value={subject.grade}
                  disabled
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  placeholder="Grade"
                />
                <button
                  onClick={() => deleteSubject(semIndex, subIndex)}
                  className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 h-[42px]"
                >
                  Delete
                </button>
              </div>
            ))}

            {/* Add Subject Form */}
            {currentSubject.semester === semIndex.toString() && (
              <div className="flex gap-3 mb-3 items-center">
                <input
                  type="text"
                  value={currentSubject.name}
                  onChange={(e) => setCurrentSubject({ ...currentSubject, name: e.target.value })}
                  className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Subject Name"
                />
                <input
                  type="text"
                  value={currentSubject.marks}
                  onChange={(e) => setCurrentSubject({ ...currentSubject, marks: e.target.value })}
                  className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Marks"
                />
                <input
                  type="text"
                  value={currentSubject.grade}
                  onChange={(e) => setCurrentSubject({ ...currentSubject, grade: e.target.value })}
                  className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Grade"
                />
                <button
                  type="button"
                  onClick={() => addSubject(semIndex)}
                  className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 h-[42px]"
                >
                  Add
                </button>
              </div>
            )}

            <div className="flex gap-2">
              {currentSubject.semester !== semIndex.toString() ? (
                <button
                  onClick={() => setCurrentSubject({ semester: semIndex.toString(), name: '', marks: '', grade: '' })}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Subject
                </button>
              ) : (
                <button
                  onClick={() => setCurrentSubject({ semester: '', name: '', marks: '', grade: '' })}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}

        {/* Save Button */}
        {semesters.length > 0 && (
          <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={handleReset}
              className="px-6 py-3 text-gray-600 hover:text-gray-800 font-semibold transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveMarks}
              className="bg-purple-600 text-white py-3 px-8 rounded-lg hover:bg-purple-700 font-semibold transition"
            >
              Save All Marks
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Marks;
