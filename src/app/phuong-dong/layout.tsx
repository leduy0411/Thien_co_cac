import React from 'react';

export default function EastRealmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      data-theme="east"
      className="flex-1 flex flex-col bg-bg text-surface-text antique-grain"
    >
      {children}
    </div>
  );
}
