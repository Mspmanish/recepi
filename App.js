import React from 'react';
import { StatusBar } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';

const App = () => {
  return (
    <AuthProvider>
      <StatusBar barStyle="dark-content" />
      <RootNavigator />
    </AuthProvider>
  );
};

export default App;































// import React, { useEffect } from 'react';
// import { Provider } from 'react-redux';
// import { store } from './src/store';
// import AppNavigator from './src/navigation/AppNavigator';
// import { initFirebase } from './src/config/firebase';
// import { ThemeProvider } from './src/theme/ThemeContext';

// const App = () => {
//   useEffect(() => {
//     initFirebase();
//   }, []);

//   return (
//     <Provider store={store}>
//       <ThemeProvider>
//       <AppNavigator />
//       </ThemeProvider>
//     </Provider>
//   );
// };

// export default App;
