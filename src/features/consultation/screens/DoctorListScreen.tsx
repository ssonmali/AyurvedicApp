import React, {useCallback, useMemo, useState} from 'react';
import {View} from 'react-native';
import type {ListRenderItem} from '@shopify/flash-list';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {DataList, SearchInput, Screen} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import {useDebouncedValue} from '@core/utils/index';
import type {ConsultationStackParamList} from '@app/navigation/types';
import {DoctorCard} from '../components/DoctorCard';
import {useDoctors} from '../hooks/useDoctors';
import {DEFAULT_DOCTOR_FILTERS, type Doctor} from '../types';

const ESTIMATED_ROW_HEIGHT = 132;

export const DoctorListScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<ConsultationStackParamList>>();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 250);

  const filters = useMemo(
    () => ({...DEFAULT_DOCTOR_FILTERS, query: debouncedQuery}),
    [debouncedQuery],
  );

  const {doctors, isLoading, isRefreshing, refresh, loadMore} = useDoctors(filters);

  const openDoctor = useCallback(
    (doctorId: string) => navigation.navigate('DoctorDetail', {doctorId}),
    [navigation],
  );

  const renderItem = useCallback<ListRenderItem<Doctor>>(
    ({item}) => <DoctorCard doctor={item} onPress={openDoctor} />,
    [openDoctor],
  );

  const keyExtractor = useCallback((item: Doctor) => item.id, []);

  return (
    <Screen testID="doctor-list-screen">
      <View style={{paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.md}}>
        <SearchInput
          testID="doctor-search"
          value={query}
          onChangeText={setQuery}
          placeholder="Search doctors or specialities"
          accessibilityLabel="Search doctors"
        />
      </View>
      <DataList
        testID="doctor-list"
        data={doctors}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        estimatedItemSize={ESTIMATED_ROW_HEIGHT}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
        onEndReached={loadMore}
        emptyTitle="No doctors match your search"
        emptyDescription="Try a different speciality or clear your filters."
      />
    </Screen>
  );
};
