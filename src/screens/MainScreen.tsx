import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import PostsTab from '../components/PostsTab';
import TodosTab from '../components/TodosTab';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';

type Tab = 'posts' | 'todos';

const MainScreen = () => {
    const { user, signOut } = useAuth();
    const [activeTab, setActiveTab] = useState<Tab>('posts');
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const confirmLogout = async () => {
        try {
            await signOut();
            setShowLogoutModal(false);
        } catch (error) {
            console.error('Sign out error:', error);
            setShowLogoutModal(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.userEmail}>{user?.email}</Text>
                <TouchableOpacity onPress={handleLogoutClick} style={styles.logoutButton}>
                    <MaterialIcons name="logout" size={20} color="#6B7280" />
                </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'posts' && styles.activeTab]}
                    onPress={() => setActiveTab('posts')}
                >
                    <Text style={styles.tabIcon}>📄</Text>
                    <Text style={[styles.tabText, activeTab === 'posts' && styles.activeTabText]}>
                        Posts
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.tab, activeTab === 'todos' && styles.activeTab]}
                    onPress={() => setActiveTab('todos')}
                >
                    <MaterialIcons name="check-box" size={20} color="#6B7280" />
                    <Text style={[styles.tabText, activeTab === 'todos' && styles.activeTabText]}>
                        To Do
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Tab Content */}
            <View style={styles.content}>
                {activeTab === 'posts' ? <PostsTab /> : <TodosTab />}
            </View>

            {/* Logout Confirmation Modal */}
            <DeleteConfirmationModal
                visible={showLogoutModal}
                title="Log Out"
                message="Are you sure you want to log out? You will need to sign in again to access your account."
                confirmText="Logout"
                onConfirm={confirmLogout}
                onCancel={() => setShowLogoutModal(false)}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    userEmail: {
        fontSize: 16,
        color: '#6B7280',
    },
    logoutButton: {
        padding: 8,
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: '#3B82F6',
    },
    tabIcon: {
        fontSize: 16,
        marginRight: 8,
    },
    tabText: {
        fontSize: 16,
        color: '#6B7280',
        fontWeight: '500',
    },
    activeTabText: {
        color: '#3B82F6',
    },
    content: {
        flex: 1,
    },
});

export default MainScreen;