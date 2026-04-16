
import React from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import LogInteractionScreen from './LogInteractionScreen';

function App() {
  return (
    <Provider store={store}>
      <div className="App">
        <header className="bg-white shadow-sm p-4 border-b">
          <h1 className="text-2xl font-bold text-gray-800">Log HCP Interaction</h1>
        </header>
        <main>
          <LogInteractionScreen />
        </main>
      </div>
    </Provider>
  );
}

export default App;