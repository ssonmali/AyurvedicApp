import type {NavigatorScreenParams} from '@react-navigation/native';

export type ConsultationStackParamList = {
  DoctorList: undefined;
  DoctorDetail: {doctorId: string};
  UpcomingConsultations: undefined;
};

export type ShopStackParamList = {
  ProductList: undefined;
  ProductDetail: {productId: string};
  Cart: undefined;
  CheckoutSummary: undefined;
  Wishlist: undefined;
  Orders: undefined;
};

export type RecordsStackParamList = {
  Timeline: undefined;
  RecordDetail: {recordId: string};
};

export type SettingsStackParamList = {
  Settings: undefined;
};

export type RootTabParamList = {
  ConsultTab: NavigatorScreenParams<ConsultationStackParamList>;
  ShopTab: NavigatorScreenParams<ShopStackParamList>;
  RecordsTab: NavigatorScreenParams<RecordsStackParamList>;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList>;
};

/** Makes `useNavigation()` typed everywhere without per-call generics. */
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootTabParamList {}
  }
}
