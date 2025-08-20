import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import TestTaker from './components/TestTaker';
import './App.css';

function App() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [adminId, setAdminId] = useState<string>('');
  const [testLinkId, setTestLinkId] = useState<string>('');
  const [userType, setUserType] = useState<'admin' | 'taker' | null>(null);

  useEffect(() => {
    // Initialize socket connection
    const socketConnection = io('http://localhost:4000');
    setSocket(socketConnection);

    // Check URL for test link
    const urlPath = window.location.pathname;
    const testMatch = urlPath.match(/^\/test\/([a-zA-Z0-9]+)$/);
    
    if (testMatch) {
      setTestLinkId(testMatch[1]);
      setUserType('taker');
    } else {
      setUserType('admin');
    }

    return () => {
      socketConnection.disconnect();
    };
  }, []);

  const handleAdminLogin = (id: string) => {
    setAdminId(id);
    if (socket) {
      socket.emit('admin_join', id);
    }
  };

  if (!userType) {
    return <div className="loading">Loading...</div>;
  }

  if (userType === 'taker') {
    return (
      <div className="App">
        <TestTaker testLinkId={testLinkId} socket={socket} />
      </div>
    );
  }

  return (
    <div className="App">
      {!adminId ? (
        <AdminLogin onLogin={handleAdminLogin} />
      ) : (
        <AdminDashboard adminId={adminId} socket={socket} />
      )}
    </div>
  );
}

export default App;
