/**
 * Authentication Page
 * 
 * Simple login/register for single-user use.
 * No social login, minimal friction.
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
// import { useAuth } from '@/hooks/useAuth'; // Removed

// Simplified props - useAuth handles the logic
interface AuthPageProps {
  onLogin: (email: string, password: string) => Promise<boolean>;
}

export function AuthPage({ onLogin }: AuthPageProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Get auth methods directly
  // Note: We need to import useAuth here or pass register/login from parent.
  // Passing from parent is cleaner for testing, but importing hook is fine too.
  // Given current App.tsx structure, onLogin is passed which calls login() from useAuth.
  // But we need register() too now. 
  // Ideally, AuthPage should just use the hook context if available.
  // Let's assume we import the hook or modify props.
  // To minimize App.tsx changes, let's just import the hook here. 

  // useAuth removed. Using props from App.tsx (state lifter).


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // In local mode, onLogin (which calls useAuth.login) handles registration too.
      // We pass the intention via the same method for now to keep App.tsx simple.
      const success = await onLogin(email, password);

      if (!success) {
        setError('Invalid credentials. Try any email/password for first use.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5] p-4">
      <Card className="w-full max-w-md border-0 shadow-lg">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-[#8da48a] flex items-center justify-center mb-4">
            <span className="text-white text-xl font-serif">D</span>
          </div>
          <CardTitle className="font-serif text-2xl text-[#2c2c2c]">
            Daily Life Tracker
          </CardTitle>
          <CardDescription className="text-gray-400">
            Your personal operating system for daily improvement
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="border-gray-200 focus:border-[#8da48a] focus:ring-[#8da48a]/20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="border-gray-200 focus:border-[#8da48a] focus:ring-[#8da48a]/20"
              />
            </div>

            {error && (
              <p className="text-sm text-red-500 bg-red-50 p-3 rounded-lg">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className={cn(
                "w-full bg-[#8da48a] hover:bg-[#6b8069] text-white",
                "transition-all duration-200",
                isLoading && "opacity-70"
              )}
            >
              {isLoading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In')}
            </Button>
          </form>

          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="text-primary hover:underline font-medium"
          >
            {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Create one'}
          </button>
        </CardContent>
      </Card>
    </div>
  );
}
