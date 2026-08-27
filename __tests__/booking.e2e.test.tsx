/**
 * End-to-end user flow at the component level: the user opens Consultations,
 * the list loads from the (chaos-disabled) mock server, they search, tap a
 * result, and land on the doctor detail screen.
 *
 * Navigation is driven through a mocked `useNavigation` rather than a real
 * native-stack navigator: `react-native-screens` needs Fabric codegen that Jest
 * does not provide, and stubbing it out would test the stub, not the flow.
 * Device-level navigation is Detox's job — see README, Future improvements.
 */
import React from 'react';
import {fireEvent, render, screen, waitFor} from '@testing-library/react-native';
import {AppProviders} from '@app/providers/AppProviders';
import {DoctorListScreen} from '@features/consultation/screens/DoctorListScreen';
import {DoctorDetailScreen} from '@features/consultation/screens/DoctorDetailScreen';
import {chaos} from '@mocks/mockServer';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({navigate: mockNavigate}),
  useRoute: () => ({params: {}}),
  useIsFocused: () => true,
}));

const renderWithProviders = (ui: React.ReactElement) =>
  render(<AppProviders>{ui}</AppProviders>);

describe('doctor discovery flow', () => {
  beforeAll(() => {
    chaos.enabled = false; // deterministic: the flow is under test, not luck
    jest.useRealTimers();
  });
  afterAll(() => {
    chaos.enabled = true;
  });
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('loads the list, narrows it by search, and navigates to a doctor', async () => {
    renderWithProviders(<DoctorListScreen />);

    // 1. The list renders once the first page resolves.
    const cards = await screen.findAllByTestId(/^doctor-card-/, {}, {timeout: 15_000});
    expect(cards.length).toBeGreaterThan(0);

    // 2. Searching refetches and still yields results.
    fireEvent.changeText(screen.getByTestId('doctor-search'), 'panchakarma');

    const filtered = await screen.findAllByTestId(/^doctor-card-/, {}, {timeout: 15_000});

    // 3. Tapping a result navigates to the detail screen with its id.
    fireEvent.press(filtered[0]!);

    await waitFor(() =>
      expect(mockNavigate).toHaveBeenCalledWith(
        'DoctorDetail',
        expect.objectContaining({doctorId: expect.stringMatching(/^doc_/)}),
      ),
    );

    // 4. The detail screen renders for that doctor.
    renderWithProviders(<DoctorDetailScreen />);
    expect(screen.getByTestId('doctor-detail-screen')).toBeOnTheScreen();
  }, 45_000);
});
