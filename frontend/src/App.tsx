import { useState, useEffect, useMemo } from 'react';
import { AppKitWalletConnect } from './components/AppKitWalletConnect';
import { PositionOverview } from './components/PositionOverview';
import { AddLiquidity } from './components/AddLiquidity';
import { RemoveLiquidity } from './components/RemoveLiquidity';
import { TransactionHistoryNew } from './components/TransactionHistoryNew';
import { useAppKitWallet } from './hooks/useAppKitWallet';
import { Wallet, BarChart3, Plus, Minus, History, Settings, ExternalLink, Bell, X, CheckCircle, AlertCircle } from 'lucide-react';

// Navigation configuration
const NAVIGATION_TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3, color: 'blue', path: '/' },
  { id: 'add', label: 'Add Liquidity', icon: Plus, color: 'green', path: '/add' },
  { id: 'remove', label: 'Remove Liquidity', icon: Minus, color: 'red', path: '/remove' },
  { id: 'history', label: 'History', icon: History, color: 'purple', path: '/history' },
] as const;

type TabId = typeof NAVIGATION_TABS[number]['id'];

function App() {
  const wallet = useAppKitWallet();
  
  // Use the hook directly without destructuring to ensure proper reactivity
  const isConnected = wallet.isConnected;
  const isConnecting = wallet.isConnecting;
  const account = wallet.account;
  
  // Initialize activeTab based on URL or default to overview
  const [activeTab, setActiveTab] = useState<TabId>(() => {
    const path = window.location.pathname;
    const tab = NAVIGATION_TABS.find(tab => tab.path === path);
    return tab?.id || 'overview';
  });
  
  const [notifications, setNotifications] = useState<Array<{id: string, type: 'success' | 'error' | 'info', message: string}>>([]);
  const [showWelcome, setShowWelcome] = useState(true);
  const [wasConnected, setWasConnected] = useState(false);

  // Update URL when tab changes
  useEffect(() => {
    const tab = NAVIGATION_TABS.find(tab => tab.id === activeTab);
    if (tab && tab.path !== window.location.pathname) {
      window.history.pushState({}, '', tab.path);
    }
  }, [activeTab]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const tab = NAVIGATION_TABS.find(tab => tab.path === path);
      if (tab) {
        setActiveTab(tab.id);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Handle keyboard shortcuts for navigation
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Only handle shortcuts when not typing in input fields
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (event.key) {
        case '1':
          handleTabChange('overview');
          break;
        case '2':
          handleTabChange('add');
          break;
        case '3':
          handleTabChange('remove');
          break;
        case '4':
          handleTabChange('history');
          break;
        case 'Escape':
          setShowWelcome(false);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  // Debug logging for connection state - log every render
  console.log('App: Render - Current state:', { 
    isConnected, 
    isConnecting, 
    account,
    walletState: wallet
  });

  // Debug logging for connection state changes
  useEffect(() => {
    console.log('App: Connection state changed:', { 
      isConnected, 
      isConnecting, 
      account 
    });
  }, [isConnected, isConnecting, account]);

  // Auto-hide welcome message after 5 seconds
  useEffect(() => {
    if (showWelcome) {
      const timer = setTimeout(() => setShowWelcome(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [showWelcome]);

  // Track connection state changes
  useEffect(() => {
    if (isConnected && !wasConnected) {
      // Just connected
      console.log('App: Wallet just connected, updating state...');
      setWasConnected(true);
      const timer = setTimeout(() => {
        addNotification('success', 'Wallet connected successfully! 🎉');
      }, 1000);
      return () => clearTimeout(timer);
    } else if (!isConnected && wasConnected) {
      // Just disconnected
      console.log('App: Wallet just disconnected, updating state...');
      setWasConnected(false);
      addNotification('info', 'Wallet disconnected successfully');
    }
  }, [isConnected, wasConnected]);

  const addNotification = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, type, message }]);
    setTimeout(() => removeNotification(id), 4000);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    const tabConfig = NAVIGATION_TABS.find(t => t.id === tab);
    addNotification('info', `Switched to ${tabConfig?.label || tab} tab`);
  };

  // Get current tab configuration
  const currentTab = NAVIGATION_TABS.find(tab => tab.id === activeTab);

  // Show connection screen if not connected
  if (!isConnected) {
    console.log('App: Rendering connection screen - isConnected:', isConnected, 'isConnecting:', isConnecting);
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg animate-bounce-slow">
              <Wallet className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">Personal Yield Manager</h1>
            <p className="text-gray-600 text-lg">Manage your EURC-USDC LP positions on Base</p>
          </div>
          <div className="flex justify-center">
            <AppKitWalletConnect />
          </div>
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              {isConnecting ? 'Connecting to wallet...' : 'Connect your wallet to get started'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show main app if connected
  console.log('App: Rendering main app - isConnected:', isConnected, 'account:', account);
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`flex items-center p-4 rounded-lg shadow-lg max-w-sm animate-slideIn ${
              notification.type === 'success' ? 'bg-green-500 text-white' :
              notification.type === 'error' ? 'bg-red-500 text-white' :
              'bg-blue-500 text-white'
            }`}
          >
            {notification.type === 'success' && <CheckCircle className="w-5 h-5 mr-2" />}
            {notification.type === 'error' && <AlertCircle className="w-5 h-5 mr-2" />}
            {notification.type === 'info' && <Bell className="w-5 h-5 mr-2" />}
            <span className="flex-1 text-sm">{notification.message}</span>
            <button
              onClick={() => removeNotification(notification.id)}
              className="ml-2 hover:opacity-70 transition-opacity"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Welcome Banner */}
      {showWelcome && (
        <div className="fixed top-0 left-0 right-0 z-40 bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-4 animate-slideIn">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Welcome! Your wallet is connected successfully.</span>
            </div>
            <button
              onClick={() => setShowWelcome(false)}
              className="hover:opacity-70 transition-opacity"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className={`bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10 transition-all duration-300 ${showWelcome ? 'mt-16' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center mr-3 shadow-md hover:scale-105 transition-transform cursor-pointer">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Personal Yield Manager</h1>
                <p className="text-xs text-gray-500">Base Network</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <AppKitWalletConnect />
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb Navigation */}
          <div className="py-2 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <span>Personal Yield Manager</span>
              <span>•</span>
              <span className="font-medium text-gray-700">{currentTab?.label}</span>
            </div>
          </div>
          
          {/* Tab Navigation */}
          <div className="flex space-x-8">
            {NAVIGATION_TABS.map((tab, index) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 flex items-center space-x-2 hover:scale-105 group relative ${
                  activeTab === tab.id
                    ? `border-${tab.color}-500 text-${tab.color}-600`
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                title={`${tab.label} (Press ${index + 1})`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span className="text-xs opacity-50 group-hover:opacity-100 transition-opacity">
                  {index + 1}
                </span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="animate-fadeIn">
          {activeTab === 'overview' && <PositionOverview onNotification={addNotification} />}
          {activeTab === 'add' && <AddLiquidity onNotification={addNotification} />}
          {activeTab === 'remove' && <RemoveLiquidity onNotification={addNotification} />}
          {activeTab === 'history' && <TransactionHistoryNew onNotification={addNotification} />}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center text-sm text-gray-500">
            <div className="flex items-center space-x-4">
              <span>Personal Yield Manager v1.0.0</span>
              <span>•</span>
              <span>Base Network</span>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                className="hover:text-gray-700 transition-colors flex items-center space-x-1"
                onClick={() => addNotification('info', 'Settings panel coming soon')}
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
