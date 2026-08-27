import type {LinkingOptions} from '@react-navigation/native';
import type {RootTabParamList} from './types';

/** Deep links: amrutam://doctor/123, https://amrutam.app/product/456 */
export const linking: LinkingOptions<RootTabParamList> = {
  prefixes: ['amrutam://', 'https://amrutam.app'],
  config: {
    screens: {
      ConsultTab: {
        screens: {
          DoctorList: 'doctors',
          DoctorDetail: 'doctor/:doctorId',
          UpcomingConsultations: 'consultations',
        },
      },
      ShopTab: {
        screens: {
          ProductList: 'shop',
          ProductDetail: 'product/:productId',
          Cart: 'cart',
          CheckoutSummary: 'checkout',
          Wishlist: 'wishlist',
          Orders: 'orders',
        },
      },
      RecordsTab: {
        screens: {
          Timeline: 'records',
          RecordDetail: 'record/:recordId',
        },
      },
      SettingsTab: {
        screens: {
          Settings: 'settings',
        },
      },
    },
  },
};
