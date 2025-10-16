import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import authService from '../services/authService';

interface User {
    id: string;
    email: string;
    [key: string]: any;
}

interface AuthContextType {
    user: User | null;
    session: any;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Check for existing session on app start
    useEffect(() => {
        checkAuthState();
    }, []);

    const checkAuthState = async () => {
        try {
            const storedSession = await AsyncStorage.getItem('session');
            const storedUser = await AsyncStorage.getItem('user');

            if (storedSession && storedUser) {
                const sessionData = JSON.parse(storedSession);
                const userData = JSON.parse(storedUser);

                // Verify the session is still valid
                try {
                    await authService.getCurrentUser(sessionData.access_token);
                    setSession(sessionData);
                    setUser(userData);
                } catch (error) {
                    // Session is invalid, clear stored data
                    await AsyncStorage.multiRemove(['session', 'user']);
                }
            }
        } catch (error) {
            console.error('Error checking auth state:', error);
        } finally {
            setLoading(false);
        }
    };

    const signIn = async (email: string, password: string) => {
        try {
            const response = await authService.login({ email, password });

            if (response.user && response.session) {
                setUser(response.user);
                setSession(response.session);

                // Store session and user data
                await AsyncStorage.setItem('session', JSON.stringify(response.session));
                await AsyncStorage.setItem('user', JSON.stringify(response.user));
            }
        } catch (error) {
            throw error;
        }
    };

    const signUp = async (email: string, password: string) => {
        try {
            const response = await authService.signup({ email, password });

            // Note: Supabase might require email confirmation before session is created
            if (response.user && response.session) {
                setUser(response.user);
                setSession(response.session);

                // Store session and user data
                await AsyncStorage.setItem('session', JSON.stringify(response.session));
                await AsyncStorage.setItem('user', JSON.stringify(response.user));
            }
        } catch (error) {
            throw error;
        }
    };

    const signOut = async () => {
        try {
            await authService.logout();
            setUser(null);
            setSession(null);

            // Clear stored data
            await AsyncStorage.multiRemove(['session', 'user']);
        } catch (error) {
            console.error('Error signing out:', error);
            // Even if the API call fails, clear local state
            setUser(null);
            setSession(null);
            await AsyncStorage.multiRemove(['session', 'user']);
        }
    };

    const value: AuthContextType = {
        user,
        session,
        loading,
        signIn,
        signUp,
        signOut,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};