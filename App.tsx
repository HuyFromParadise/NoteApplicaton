/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import NoteScreen from './src/components/NoteScreen';
import {NavigationContainer} from '@react-navigation/native'
function App() {
  return (
    <SafeAreaProvider style={styles.container}>
      <NavigationContainer>
        <NoteScreen/>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
});

export default App;
