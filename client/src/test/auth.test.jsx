import React from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { AuthProvider } from '../context/AuthContext';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { LandingPage } from '../pages/LandingPage';

function renderWithProviders(ui) {
  return render(
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          {ui}
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

describe('Frontend Auth & Landing Flow Tests', () => {
  it('renders landing page with headline and call to action', () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByRole('heading', { name: 'Make work move.' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Open your workspace' })[0]).toHaveAttribute('href', '/register');
    expect(screen.getByRole('button', { name: 'Board' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows assignment, a task move, a comment, and updated completion in the product demo', () => {
    renderWithProviders(<LandingPage />);
    const controls = screen.getByRole('group', { name: 'Demo steps' });

    fireEvent.click(within(controls).getByRole('button', { name: 'Assign' }));
    expect(screen.getByText('Jon assigned Maya Chen')).toBeInTheDocument();

    fireEvent.click(within(controls).getByRole('button', { name: 'Move' }));
    expect(within(screen.getByRole('region', { name: 'In progress' })).getByText('Review launch page')).toBeInTheDocument();

    fireEvent.click(within(controls).getByRole('button', { name: 'Comment' }));
    expect(screen.getByText(/Copy is approved/)).toBeInTheDocument();

    fireEvent.click(within(controls).getByRole('button', { name: 'Done' }));
    expect(within(screen.getByRole('region', { name: 'Done' })).getByText('Review launch page')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Example project completion' })).toHaveAttribute('aria-valuenow', '67');

    fireEvent.click(screen.getByRole('button', { name: 'Calendar' }));
    expect(screen.getByText('Launch week')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sprint' }));
    expect(screen.getByText('Launch sprint · 2 of 3 done')).toBeInTheDocument();
  });

  it('renders login page with inputs and demo buttons', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByText(/Sign in to your account/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Sign In$/i })).toBeInTheDocument();
    expect(screen.getByText(/Quick Demo Logins/i)).toBeInTheDocument();
  });

  it('renders registration form with full name and password requirements', () => {
    renderWithProviders(<RegisterPage />);
    expect(screen.getByText(/Create your account/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Work email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Confirm password/i)).toBeInTheDocument();
  });
});
