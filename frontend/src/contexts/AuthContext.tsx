import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import { getMe } from '../api/auth';
import { useTaskStore } from '../store/useTaskStore';

interface User {
    id: string;
    email: string;
    name?: string;
}

interface AuthContextType {
    user: User | null;
    login: (token: string, userData: User) => void;
    logout: () => void;
    isAuthenticated: boolean;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();
    const syncGuestTasks = useTaskStore((state) => state.syncGuestTasks);

    const fetchMe = async (token?: string) => {
        const activeToken = token || localStorage.getItem('token');
        if (activeToken) {
            api.defaults.headers.common['Authorization'] = `Bearer ${activeToken}`;
            console.log(`[AUTH] Fetching profile with token: ${activeToken.substring(0, 10)}...`);
        } else {
            console.log('[AUTH] No token found, skipping profile fetch');
            setIsLoading(false);
            return;
        }

        try {
            console.log('[AUTH] Requesting /auth/me...');
            const { data } = await getMe();
            console.log('[AUTH] Profile fetched successfully:', data.email);
            setUser(data);
            // Trigger guest task migration if authenticated
            await syncGuestTasks();
        } catch (error) {
            console.error('[AUTH] Failed to fetch user profile', error);
            logout();
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const initializeAuth = async () => {
            const params = new URLSearchParams(location.search);
            const tokenFromUrl = params.get('token');

            if (tokenFromUrl) {
                localStorage.setItem('token', tokenFromUrl);
                await fetchMe(tokenFromUrl);
                navigate('/', { replace: true });
                return;
            }

            const storedToken = localStorage.getItem('token');
            if (storedToken) {
                await fetchMe(storedToken);
            } else {
                setIsLoading(false);
            }
        };

        initializeAuth();
    }, []);

    const login = async (token: string, userData: User) => {
        localStorage.setItem('token', token);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(userData);
        await syncGuestTasks();
        navigate('/');
    };

    const logout = () => {
        localStorage.removeItem('token');
        delete api.defaults.headers.common['Authorization'];
        setUser(null);
        if (window.location.pathname !== '/auth') {
            navigate('/auth');
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, isLoading }}>
            {!isLoading && children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
