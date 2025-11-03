
import React, { useState } from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import BettingPage from './components/BettingPage';
import ReportsPage from './components/ReportsPage';
import ProfilePage from './components/ProfilePage';
import { useClock } from './hooks/useClock';
import { formatFullDate, formatTime } from './utils/formatters';
import LoginPage from './components/LoginPage';
import BettingIcon from './components/icons/BettingIcon';
import ReportsIcon from './components/icons/ReportsIcon';
import ProfileIcon from './components/icons/ProfileIcon';
import ResultsIcon from './components/icons/ResultsIcon';
import ResultsPage from './components/ResultsPage';

type View = 'betting' | 'reports' | 'profile' | 'results';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [view, setView] = useState<View>('betting');
  const currentTime = useClock();

  const handleLoginSuccess = (username: string) => {
    setIsAuthenticated(true);
    setCurrentUser(username);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setView('betting');
  };

  const Header: React.FC = () => (
    <header className="bg-white text-gray-800 shadow-md print:hidden">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center border-b border-gray-200">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-blue-600">AGENCIA DE QUINIELA</h1>
        </div>
        <div className="text-right bg-gray-100 p-2 rounded-md border border-gray-200">
          <p className="text-lg text-blue-600">{formatTime(currentTime)}</p>
          <p className="text-xs text-gray-500">{formatFullDate(currentTime)}</p>
        </div>
      </div>
    </header>
  );

  interface BottomNavProps {
    view: View;
    setView: React.Dispatch<React.SetStateAction<View>>;
  }
  
  const BottomNav: React.FC<BottomNavProps> = ({ view, setView }) => {
    const { isProcessingPdf } = useAppContext();
    const navItems = [
        { id: 'betting', label: 'Apuestas', Icon: BettingIcon },
        { id: 'reports', label: 'Reportes', Icon: ReportsIcon },
        { id: 'results', label: 'Resultados', Icon: ResultsIcon },
        { id: 'profile', label: 'Perfil', Icon: ProfileIcon },
    ];
    const activeIndex = navItems.findIndex(item => item.id === view);

    return (
        <div className="fixed bottom-0 left-0 right-0 p-3 print:hidden z-10">
            <nav className="relative bg-white rounded-3xl shadow-lg flex items-center h-[72px] max-w-md mx-auto px-2">
                
                {/* Sliding Bubble */}
                <div
                    className="absolute top-[-14px] left-0 w-1/4 h-[56px] flex justify-center transition-transform duration-300 ease-in-out"
                    style={{ transform: `translateX(${activeIndex * 100}%)` }}
                    aria-hidden="true"
                >
                    <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center shadow-lg">
                        {navItems[activeIndex] && navItems[activeIndex].Icon({ active: true })}
                    </div>
                </div>

                {navItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setView(item.id as View)}
                        className={`relative z-10 flex flex-col items-center justify-end w-1/4 h-full text-center pb-2 transition-colors duration-300 ${view === item.id ? 'text-blue-500' : 'text-gray-500'}`}
                        aria-current={view === item.id}
                    >
                        {/* Icon for inactive state, gets hidden when active */}
                        <div className={`transition-opacity duration-150 mb-1 ${view === item.id ? 'opacity-0' : 'opacity-100'}`}>
                           <item.Icon />
                        </div>
                        <span className={`text-xs flex items-center justify-center gap-1.5 ${view === item.id ? 'font-bold' : ''}`}>
                            {item.label}
                            {item.id === 'results' && isProcessingPdf && (
                                <svg className="animate-spin h-3 w-3 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            )}
                        </span>
                    </button>
                ))}
            </nav>
        </div>
    );
  };

  const Footer: React.FC = () => {
    return (
      <footer className="text-center text-xs text-gray-500 py-4 mt-8 print:hidden">
        <p>&copy; {new Date().getFullYear()} Desarrollado por Sebastián. Todos los derechos reservados.</p>
      </footer>
    );
  };


  return (
    <AppProvider>
      {!isAuthenticated ? (
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      ) : (
        <div className="min-h-screen bg-gray-100">
          <Header />
          <main className="container mx-auto p-2 md:p-4 pb-28">
            {view === 'betting' && <BettingPage />}
            {view === 'reports' && <ReportsPage />}
            {view === 'results' && <ResultsPage />}
            {view === 'profile' && currentUser && <ProfilePage username={currentUser} onLogout={handleLogout} />}
            <Footer />
          </main>
          <BottomNav view={view} setView={setView} />
        </div>
      )}
    </AppProvider>
  );
};

export default App;
