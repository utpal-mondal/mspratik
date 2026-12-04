import type { FC } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { MessageSquare, ChevronDown, Menu } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import NotificationBell from './NotificationBell';

interface NavbarProps {
  onToggleSidebar: () => void;
  isSidebarOpen?: boolean; // Made optional since it's not used
}

const Navbar: FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [languageOpen, setLanguageOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'nl'>('en');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const profileTimeout = useRef<ReturnType<typeof setTimeout>>();
  let languageTimeout: NodeJS.Timeout;

  // Close the profile menu on outside tap/click (needed on touch devices,
  // where there is no mouseleave) and on route change.
  useEffect(() => {
    if (!profileDropdownOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [profileDropdownOpen]);

  useEffect(() => {
    setProfileDropdownOpen(false);
  }, [router.pathname]);

  // Don't render navbar on login or register pages
  if (router.pathname === '/login' || router.pathname === '/register' || router.pathname === '/404' || router.pathname === '/_error') {
    return null;
  }

  // Hover-to-open only for real mouse pointers; touch uses tap-to-toggle.
  const openProfileOnHover = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(profileTimeout.current);
    setProfileDropdownOpen(true);
  };
  const closeProfileOnLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    profileTimeout.current = setTimeout(() => {
      setProfileDropdownOpen(false);
    }, 200);
  };

  // console.log('Navbar user data:', user);

  const languages = {
    en: { flag: '/images/en.png', name: 'English' },
    nl: { flag: '/images/nl.png', name: 'Dutch' }
  };

  const handleLogout = () => {
    logout();
  };

  const toggleLanguage = () => {
    setLanguageOpen(!languageOpen);
  };

  const toggleProfile = () => {
    setProfileDropdownOpen((open) => !open);
  };

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-cream-200 shadow-sm animate-fade-in print:hidden">
      <div className="flex items-center justify-between h-14 sm:h-16 px-2 sm:px-3 md:px-4">
        <div className="flex items-center gap-2 md:gap-4 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-cream-100 rounded-xl transition-all duration-300 hover:scale-110 active:scale-95"
            title="Toggle sidebar"
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>

          {/* Compact brand mark on mobile/tablet, where the sidebar is hidden */}
          <Link href="/dashboard" className="lg:hidden flex items-center shrink-0" aria-label="Go to dashboard">
            <img
              src="/images/pratik-transport-logo-mini.png"
              alt="Pratik Transport"
              className="h-8 w-8 object-contain"
            />
          </Link>

          {/* <nav className="hidden md:flex items-center space-x-1">
            <Link 
              href="/products" 
              className="no-underline px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-cream-100 rounded-lg transition-all duration-300"
            >
              Product
            </Link>
            <Link 
              href="/customers" 
              className="no-underline px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-cream-100 rounded-lg transition-all duration-300"
            >
              Customer
            </Link>
            <Link 
              href="/help" 
              className="no-underline px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-cream-100 rounded-lg transition-all duration-300"
            >
              Help
            </Link>
          </nav> */}
        </div>

        <div className="flex items-center space-x-2 md:space-x-4">
          <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-cream-100 rounded-xl transition-all duration-300 hover:scale-110 active:scale-95">
            <MessageSquare size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          </button>

          {/* <NotificationBell /> */}
{/*           
          <div className="relative hidden sm:block">
            <div 
              className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-cream-100 rounded-lg transition-all duration-300 cursor-pointer"
              onMouseEnter={() => {
                clearTimeout(languageTimeout);
                setLanguageOpen(true);
              }}
              onMouseLeave={() => {
                languageTimeout = setTimeout(() => {
                  setLanguageOpen(false);
                }, 200);
              }}
              onClick={toggleLanguage}
            >
              <img 
  src={languages[selectedLanguage].flag} 
  alt={`${languages[selectedLanguage].name} flag`}
  className="w-6 h-4 object-cover rounded-sm"
/>
              <span className="font-medium hidden sm:inline">{languages[selectedLanguage].name}</span>
              <ChevronDown size={16} className={`transition-transform duration-300 ${languageOpen ? 'rotate-180' : ''}`} />
            </div>
            
            {languageOpen && (
              <div 
                className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-cream-200 py-2 animate-scale-in"
                onMouseEnter={() => {
                  clearTimeout(languageTimeout);
                  setLanguageOpen(true);
                }}
                onMouseLeave={() => {
                  languageTimeout = setTimeout(() => {
                    setLanguageOpen(false);
                  }, 200);
                }}
              >
                {Object.entries(languages).map(([code, lang]) => (
                  <button
                    key={code}
                    onClick={() => {
                      setSelectedLanguage(code as 'en' | 'nl');
                      setLanguageOpen(false);
                    }}
                    className={`w-full flex items-center space-x-3 px-4 py-2.5 text-sm hover:bg-cream-50 transition-colors ${
                      selectedLanguage === code ? 'bg-cream-100 text-gray-900 font-medium' : 'text-gray-700'
                    }`}
                  >
                    <img 
  src={lang.flag} 
  alt={`${lang.name} flag`}
  className="w-6 h-4 object-cover rounded-sm"
/>
                    <span>{lang.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div> */}

          <div className="flex items-center ml-2">
            <div
              className="relative"
              ref={profileRef}
              onPointerEnter={openProfileOnHover}
              onPointerLeave={closeProfileOnLeave}
            >
              <div
                role="button"
                tabIndex={0}
                aria-haspopup="menu"
                aria-expanded={profileDropdownOpen}
                className="flex items-center bg-gradient-to-r from-blue-900 to-blue-800 text-white px-2 py-1.5 sm:px-3 sm:py-2 md:px-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer"
                onClick={(e) => {
                  // Mouse users already opened it on hover; a click shouldn't
                  // immediately close it. Touch/pen taps toggle.
                  if ((e.nativeEvent as PointerEvent).pointerType === 'mouse') {
                    setProfileDropdownOpen(true);
                  } else {
                    toggleProfile();
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleProfile();
                  } else if (e.key === 'Escape') {
                    setProfileDropdownOpen(false);
                  }
                }}
              >
                <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-gradient-to-br from-blue-700 to-blue-600 flex items-center justify-center text-white text-sm font-semibold shadow-md">
                  {user?.firstName?.[0]}{user?.lastName?.[0] || 'U'}
                </div>
                <div className="ml-2 md:ml-3 flex items-center">
                  <span className="text-xs text-blue-200 hidden sm:inline">Hello,</span>
                  <span className="text-sm font-semibold ml-0 sm:ml-1 hidden md:inline">{user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : 'User'}</span>
                </div>
                <ChevronDown size={16} className="ml-2 text-blue-300" />
              </div>
              
              {profileDropdownOpen && (
                <div 
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-48 max-w-[calc(100vw-1rem)] bg-white rounded-xl shadow-lg border border-cream-200 py-2 animate-scale-in z-30"
                >
                  {/* <div className="px-4 py-2 border-b border-cream-200">
                    <p className="text-xs text-gray-500">No packing station selected</p>
                  </div> */}
                  {user?.is_cadmin === '1' && (
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        router.push('/change-password');
                      }}
                      className="w-full flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-cream-50 transition-colors"
                    >
                      Change Password
                    </button>
                  )}
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </header>
  );
};

export default Navbar;
