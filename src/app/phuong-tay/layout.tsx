import React from 'react';

export default function WestRealmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      data-theme="west"
      className="flex-1 flex flex-col bg-bg text-surface-text antique-grain"
    >
      {children}
    </div>
  );
}
