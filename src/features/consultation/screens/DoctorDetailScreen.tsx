import React from 'react';
import {Screen, Text} from '@ds/components';

/** Placeholder: renders doctor profile + `SlotPicker` + booking CTA. */
export const DoctorDetailScreen = () => (
  <Screen padded testID="doctor-detail-screen">
    <Text variant="title">Doctor detail</Text>
    <Text variant="caption" color="textSecondary">
      Profile, available slots and the booking flow render here.
    </Text>
  </Screen>
);
