import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  panNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
});

const Register = () => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema)
  });
  const { register: registerUser, loading, error } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      await registerUser(data.email, data.password, data.fullName, data.panNumber);
      navigate('/dashboard');
    } catch (err) {
      // hook handles error
    }
  };

  return (
    <div className="min-h-screen bg-base flex flex-col justify-center items-center p-4" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 0)', backgroundSize: '24px 24px' }}>
      <div className="w-full max-w-md bg-surface p-8 rounded-lg border border-gray-800 shadow-2xl">
        <h2 className="text-2xl font-sans font-bold text-content mb-6 text-center tracking-wide">Open an Account</h2>
        
        {error && <div className="mb-4 p-3 bg-red/10 border border-red/20 text-red text-sm rounded">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Full Name</label>
            <input 
              {...register('fullName')}
              className="w-full bg-base border border-gray-700 rounded p-2.5 text-content focus:border-blue focus:outline-none focus:ring-1 focus:ring-blue transition-colors"
            />
            {errors.fullName && <p className="text-red text-xs mt-1">{errors.fullName.message}</p>}
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Email</label>
            <input 
              {...register('email')}
              className="w-full bg-base border border-gray-700 rounded p-2.5 text-content focus:border-blue focus:outline-none"
            />
            {errors.email && <p className="text-red text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">PAN Number</label>
            <input 
              {...register('panNumber')}
              className="w-full bg-base border border-gray-700 rounded p-2.5 text-content focus:border-blue uppercase focus:outline-none"
              placeholder="ABCDE1234F"
            />
            {errors.panNumber && <p className="text-red text-xs mt-1">{errors.panNumber.message}</p>}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Password</label>
              <input 
                type="password"
                {...register('password')}
                className="w-full bg-base border border-gray-700 rounded p-2.5 text-content focus:border-blue focus:outline-none"
              />
              {errors.password && <p className="text-red text-xs mt-1">{errors.password.message}</p>}
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Confirm Password</label>
              <input 
                type="password"
                {...register('confirmPassword')}
                className="w-full bg-base border border-gray-700 rounded p-2.5 text-content focus:border-blue focus:outline-none"
              />
              {errors.confirmPassword && <p className="text-red text-xs mt-1">{errors.confirmPassword.message}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <input type="checkbox" id="terms" required className="rounded border-gray-700 text-blue focus:ring-blue" />
            <label htmlFor="terms" className="text-xs text-gray-400">I agree to the terms and conditions</label>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue hover:bg-blue/90 text-white font-medium py-2.5 rounded transition-colors disabled:opacity-50 mt-4"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          Already have an account? <Link to="/login" className="text-blue hover:text-blue/80">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
