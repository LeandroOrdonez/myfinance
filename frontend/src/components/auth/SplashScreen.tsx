import { useState } from 'react';
import { Brand } from '../common/Brand';

export const SplashScreen = ({ onComplete }: { onComplete: (name: string) => void }) => {
  const [name, setName] = useState('');
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <form
        className="panel w-full max-w-sm space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim()) onComplete(name.trim());
        }}
      >
        <Brand />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome</h1>
          <p className="muted text-sm mt-1">What name should we use on this device?</p>
        </div>
        <label className="block text-sm">
          Your name
          <input
            className="field mt-2 w-full"
            required
            autoComplete="given-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <button className="primary w-full" disabled={!name.trim()}>
          Continue
        </button>
      </form>
    </main>
  );
};
