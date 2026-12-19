import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderWithProviders } from './utils';
import AiProjectFinder from '../pages/AiProjectFinder';
import ChatbotPage from '../pages/ChatbotPage';

describe('AI Modules & Interactive Intelligence Features', () => {
  it('renders AI Project Finder page', () => {
    renderWithProviders(<AiProjectFinder />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders AI Chatbot RAG page', () => {
    renderWithProviders(<ChatbotPage />);
    expect(document.body).toBeInTheDocument();
  });
});
