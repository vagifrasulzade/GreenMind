'use client';

import { signIn, signOut, useSession } from 'next-auth/react';

export default function ProfilePage() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <p>Loading profile...</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
        <div style={{ textAlign: 'center' }}>
          <h1>Profile</h1>
          <p>You are not signed in.</p>
          <button
            onClick={() => signIn()}
            style={{
              marginTop: 12,
              padding: '0.75rem 1rem',
              borderRadius: 8,
              border: '1px solid #ccc',
              cursor: 'pointer',
            }}
          >
            Go to Login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 520, border: '1px solid #ddd', borderRadius: 12, padding: 20 }}>
        <h1 style={{ marginBottom: 12 }}>My Profile</h1>

        {session.user?.image ? (
          <img
            src={session.user.image}
            alt="Profile"
            width={72}
            height={72}
            style={{ borderRadius: '50%', marginBottom: 12 }}
          />
        ) : null}

        <p>
          <strong>Name:</strong> {session.user?.name ?? 'No name'}
        </p>
        <p>
          <strong>Email:</strong> {session.user?.email ?? 'No email'}
        </p>

        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          style={{
            marginTop: 16,
            padding: '0.75rem 1rem',
            borderRadius: 8,
            border: 'none',
            background: '#111827',
            color: '#fff',
            cursor: 'pointer',
          }}
        >
          Sign out
        </button>
      </div>
    </main>
  );
}
