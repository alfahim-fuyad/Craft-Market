import React from 'react';

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M50 85C50 85 15 55 15 35C15 20 28 15 38 20C44 23 50 30 50 30C50 30 56 23 62 20C72 15 85 20 85 35C85 55 50 85 50 85Z" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M40 50C40 50 50 60 60 40M75 15C75 15 70 25 60 40" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="75" cy="15" r="3" fill="currentColor"/>
    </svg>
  );
}