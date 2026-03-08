import { BrowserRouter } from 'react-router-dom';
import { ChatProvider } from './contexts/ChatContext';
import AppLayout from './components/Layout';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <ChatProvider>
        <AppLayout />
      </ChatProvider>
    </BrowserRouter>
  );
}

export default App;
