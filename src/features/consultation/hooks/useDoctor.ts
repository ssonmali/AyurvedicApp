import {useQuery} from '@tanstack/react-query';
import {queryKeys} from '@core/api/queryClient';
import {doctorApi} from '../api/doctorApi';

export const useDoctor = (doctorId: string) =>
  useQuery({
    queryKey: queryKeys.doctors.detail(doctorId),
    queryFn: () => doctorApi.detail(doctorId),
  });
