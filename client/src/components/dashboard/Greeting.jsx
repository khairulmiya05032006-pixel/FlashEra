import React from 'react';

export default function Greeting({ name }) {
  const hour = new Date().getHours();
  let timeGreeting = 'Good evening';
  if (hour >= 5 && hour < 12) timeGreeting = 'Good morning';
  else if (hour >= 12 && hour < 18) timeGreeting = 'Good afternoon';

  const firstName = name ? name.split(' ')[0] : 'there';

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}>
      <div>
        <h1 style={{
          fontSize: 28, fontWeight: 700, color: 'var(--color-text-primary)',
          letterSpacing: '-0.02em', lineHeight: 1.2, margin: 0,
        }}>
          {timeGreeting}, {firstName}
        </h1>
        <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginTop: 5, fontWeight: 400 }}>
          Here's what's on your plate today.
        </p>
      </div>
      <div style={{
        fontSize: 13, color: 'var(--color-text-muted)', fontWeight: 500,
        background: 'var(--color-surface)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-card)',
        borderRadius: 9, padding: '6px 12px',
        letterSpacing: '0.01em',
      }}>
        {dateStr}
      </div>
    </div>
  );
}


