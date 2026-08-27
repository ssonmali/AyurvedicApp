import React, {memo} from 'react';
import {View} from 'react-native';
import {Card, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {Doctor} from '../types';

export interface DoctorCardProps {
  readonly doctor: Doctor;
  /** Stable identity + primitive args keep `memo` effective inside FlashList. */
  readonly onPress: (doctorId: string) => void;
}

const DoctorCardComponent = ({doctor, onPress}: DoctorCardProps) => {
  const theme = useTheme();
  return (
    <Card
      testID={`doctor-card-${doctor.id}`}
      onPress={() => onPress(doctor.id)}
      accessibilityLabel={`${doctor.name}, ${doctor.specializations[0]}, rated ${doctor.rating} out of 5`}
      style={{marginBottom: theme.spacing.md}}>
      <Text variant="subtitle">{doctor.name}</Text>
      <Text variant="caption" color="textSecondary" style={{marginTop: theme.spacing.xs}}>
        {doctor.specializations.join(' · ')}
      </Text>
      <View style={{flexDirection: 'row', marginTop: theme.spacing.sm, gap: theme.spacing.lg}}>
        <Text variant="label" color="textSecondary">
          ★ {doctor.rating.toFixed(1)} ({doctor.reviewCount})
        </Text>
        <Text variant="label" color="textSecondary">
          {doctor.experienceYears} yrs
        </Text>
        <Text variant="label" color="accent">
          ₹{doctor.consultationFee}
        </Text>
      </View>
    </Card>
  );
};

export const DoctorCard = memo(
  DoctorCardComponent,
  (prev, next) => prev.doctor.id === next.doctor.id && prev.onPress === next.onPress,
);

DoctorCard.displayName = 'DoctorCard';
