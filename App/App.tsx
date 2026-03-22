import { useContext } from 'react';
import { View } from 'react-native';
import { AuthProvider, AuthContext } from './src/context/AuthContext';
import { Login } from './src/screens/Login';
import { DrawerNavigator } from './src/navigation/DrawerNavigator';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'react-native';
function AppContent() {
  const authContext = useContext(AuthContext);
  const isAuthenticated = authContext?.token !== null;

  return (
    <NavigationContainer>
      <View style={{ flex: 1 }}>
        <StatusBar backgroundColor="#0f172a" barStyle="light-content" />

        {isAuthenticated ? <DrawerNavigator /> : <Login />}
      </View>
    </NavigationContainer>
  );
}

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;