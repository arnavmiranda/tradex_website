import React, { useState } from 'react';
import { useForm } from 'react-form'; // stub
import { useForm as useRHForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useRHForm({
    resolver: zodResolver(schema)
  });
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      await login(data.email, data.password);
      navigate('/dashboard');
    } catch (err) {
      // Error is handled by hook
    }
  };

  return (
    <div className="min-h-screen bg-base flex flex-col justify-center items-center p-4" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 0)', backgroundSize: '24px 24px' }}>
      <div className="w-full max-w-md bg-surface p-8 rounded-lg border border-gray-800 shadow-2xl">
        <h2 className="text-2xl font-sans font-bold text-content mb-6 text-center tracking-wide">Login to TradeX</h2>
        
        {error && <div className="mb-4 p-3 bg-red/10 border border-red/20 text-red text-sm rounded">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Email</label>
            <input 
              {...register('email')}
              className="w-full bg-base border border-gray-700 rounded p-2.5 text-content focus:border-blue focus:outline-none focus:ring-1 focus:ring-blue transition-colors"
              placeholder="name@example.com"
            />
            {errors.email && <p className="text-red text-xs mt-1">{errors.email.message}</p>}
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm text-gray-400">Password</label>
              <a href="#" className="text-xs text-blue hover:text-blue/80">Forgot password?</a>
            </div>
            <input 
              type="password"
              {...register('password')}
              className="w-full bg-base border border-gray-700 rounded p-2.5 text-content focus:border-blue focus:outline-none focus:ring-1 focus:ring-blue transition-colors"
              placeholder="••••••••"
            />
            {errors.password && <p className="text-red text-xs mt-1">{errors.password.message}</p>}
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue hover:bg-blue/90 text-white font-medium py-2.5 rounded transition-colors disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          Don't have an account? <Link to="/register" className="text-blue hover:text-blue/80">Register</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
