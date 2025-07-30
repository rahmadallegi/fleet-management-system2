import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../../api/authAPI';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'viewer' // must be one of: admin, dispatcher, driver, viewer
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await authAPI.register(formData);
      if (response.success) {
        toast.success('Registration successful! You can now log in.');
        navigate('/login');
      } else {
        toast.error(response.message || 'Registration failed');
      }
    } catch (error) {
      toast.error(error?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Register New User
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="firstName" className="label text-gray-700">First Name</label>
              <input id="firstName" name="firstName" type="text" required className="input mt-1" value={formData.firstName} onChange={handleChange} />
            </div>
            <div>
              <label htmlFor="lastName" className="label text-gray-700">Last Name</label>
              <input id="lastName" name="lastName" type="text" required className="input mt-1" value={formData.lastName} onChange={handleChange} />
            </div>
            <div>
              <label htmlFor="email" className="label text-gray-700">Email address</label>
              <input id="email" name="email" type="email" required className="input mt-1" value={formData.email} onChange={handleChange} />
            </div>
            <div>
            <label htmlFor="password" className="label text-gray-700">Password</label>
            <input id="password" name="password" type="password" required className="input mt-1" value={formData.password} onChange={handleChange} />
            <p className="text-xs text-gray-500 mt-1">Password must be at least 6 characters, contain uppercase, lowercase, and a number.</p>
            </div>
          </div>
          <div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 px-4 text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center">
              {loading ? 'Registering...' : 'Register'}
            </button>
          </div>
        </form>
        <div className="text-center">
          <a href="/login" className="text-sm text-gray-600 hover:text-gray-900 underline">Already have an account? Login</a>
        </div>
      </div>
    </div>
  );
};

export default Register;
