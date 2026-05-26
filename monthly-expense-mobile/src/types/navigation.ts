export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Analytics: undefined;
  Budget: undefined;
  Profile: undefined;
};

export type MainStackParamList = {
  Tabs: undefined;
  Expenses: undefined;
  AddExpense: { expense?: any } | undefined;
};
