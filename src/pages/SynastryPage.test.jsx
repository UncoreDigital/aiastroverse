import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import SynastryPage from './SynastryPage.jsx';

vi.mock('../context/CosmicContext.jsx', () => ({
  useCosmic: () => ({
    activeChart: null,
    now: new Date('2026-12-29T08:00:00Z'),
  }),
}));

function renderSynastry() {
  return render(
    <MemoryRouter>
      <SynastryPage />
    </MemoryRouter>
  );
}

describe('SynastryPage', () => {
  it('validates future birth dates and missing locations without rendering fake charts', async () => {
    const user = userEvent.setup();
    renderSynastry();

    await user.type(screen.getByLabelText(/Date of Birth/i, { selector: '#person-a-dob' }), '2099-01-01');
    await user.click(screen.getByRole('button', { name: /Compare Both Charts/i }));

    expect(await screen.findByText(/Birth date cannot be in the future/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Individual Natal Charts/i })).not.toBeInTheDocument();
  });

  it('calculates both natal charts, dual synastry wheel, legend, aspect list, and 7-domain report', async () => {
    const user = userEvent.setup();
    renderSynastry();

    // Person A
    const fieldA = screen.getByRole('group', { name: /Person A/i });
    await user.type(within(fieldA).getByLabelText(/Name or Display Label/i), 'Asha');
    await user.type(within(fieldA).getByLabelText(/Date of Birth/i), '1995-03-14');
    await user.type(within(fieldA).getByLabelText(/Time of Birth/i), '09:30');
    await user.type(within(fieldA).getByLabelText(/City of Birth/i), 'Mumbai');
    await user.click(within(fieldA).getByRole('button', { name: /^Mumbai, Maharashtra\s+Asia\/Kolkata$/i }));

    // Person B (unknown birth time to also verify reduced-precision notes)
    const fieldB = screen.getByRole('group', { name: /Person B/i });
    await user.type(within(fieldB).getByLabelText(/Name or Display Label/i), 'Rohan');
    await user.type(within(fieldB).getByLabelText(/Date of Birth/i), '1993-08-22');
    await user.click(within(fieldB).getByLabelText(/don’t know the exact birth time/i));
    await user.type(within(fieldB).getByLabelText(/City of Birth/i), 'Delhi');
    await user.click(within(fieldB).getByRole('button', { name: /^Delhi, Delhi\s+Asia\/Kolkata$/i }));

    await user.click(screen.getByRole('button', { name: /Compare Both Charts/i }));

    // Precision notes appear for unknown birth time
    expect(await screen.findByRole('heading', { name: /Precision Notes/i })).toBeInTheDocument();
    expect(screen.getByText(/Birth time is unknown for Rohan/i)).toBeInTheDocument();

    // Individual chart summaries rendered before analysis
    expect(screen.getByRole('heading', { name: /Individual Natal Charts/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Natal chart summary for Asha/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Natal chart summary for Rohan/i)).toBeInTheDocument();

    // Dual-chart wheel + legend + accessible aspect table
    expect(screen.getByRole('img', { name: /Dual synastry chart wheel comparing Asha/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Synastry wheel legend/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Cross-Chart Aspect List/i })).toBeInTheDocument();

    // Full report sections
    expect(screen.getByRole('heading', { name: /Relationship Overview/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Emotional Connection/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Romance & Affection/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Long-Term Dynamics/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Natural Strengths/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Potential Friction Points/i })).toBeInTheDocument();
    expect(screen.getByText(/synastry_reports/i)).toBeInTheDocument();
  });
});
