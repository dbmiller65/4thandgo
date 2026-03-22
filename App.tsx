import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {StatusBar} from 'react-native';
import InputScreen from './src/screens/InputScreen';
import RecommendationScreen from './src/screens/RecommendationScreen';

const Stack = createNativeStackNavigator();

function App() {
  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: {backgroundColor: '#0F172A'},
          }}>
          <Stack.Screen name="Input" component={InputScreen} />
          <Stack.Screen name="Recommendation" component={RecommendationScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

export default App;
