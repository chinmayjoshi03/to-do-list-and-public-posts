import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import dataService, { Todo } from '../services/dataService';
import TodoItem from './TodoItem';
import CreateTodoModal from './CreateTodoModal';
import EditTodoModal from './EditTodoModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';

const TodosTab = () => {
  const { session } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [deletingTodo, setDeletingTodo] = useState<Todo | null>(null);

  const fetchTodos = useCallback(async (page: number = 1, refresh: boolean = false) => {
    if (!session?.access_token) return;

    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await dataService.getTodos(session.access_token, page, 10);
      
      if (refresh || page === 1) {
        setTodos(response.data);
      } else {
        setTodos(prev => [...prev, ...response.data]);
      }
      
      setTotalCount(response.totalCount);
      setCurrentPage(page);
      setHasMore(response.hasMore);
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to fetch todos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    fetchTodos(1);
  }, [fetchTodos]);

  const handleRefresh = () => {
    fetchTodos(1, true);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      fetchTodos(currentPage + 1);
    }
  };

  const handleCreateTodo = async (title: string, body: string) => {
    if (!session?.access_token) return;

    try {
      await dataService.createTodo(session.access_token, title, body);
      setShowCreateModal(false);
      handleRefresh();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to create todo');
    }
  };

  const handleEditTodo = async (id: string, title: string, body: string) => {
    if (!session?.access_token) return;

    try {
      await dataService.updateTodo(session.access_token, id, title, body);
      setEditingTodo(null);
      handleRefresh();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to update todo');
    }
  };

  const handleDeleteTodo = (todo: Todo) => {
    setDeletingTodo(todo);
  };

  const confirmDeleteTodo = async () => {
    if (!session?.access_token || !deletingTodo) return;

    try {
      await dataService.deleteTodo(session.access_token, deletingTodo.id);
      setDeletingTodo(null);
      handleRefresh();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to delete todo');
    }
  };

  const renderFooter = () => {
    if (!loading) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#3B82F6" />
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyText}>No more todos</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Stats and Actions */}
      <View style={styles.header}>
        <View>
          <Text style={styles.statsTitle}>My To Do Items</Text>
          <Text style={styles.statsNumber}>{totalCount}</Text>
          <Text style={styles.fetchedCount}>{todos.length} tasks fetched</Text>
        </View>
        
        <View style={styles.actions}>
          <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
            <MaterialIcons name="autorenew" size={18} color="#6B7280" />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => setShowCreateModal(true)}
            style={styles.createButton}
          >
            <Text style={styles.createButtonText}>+ New To Do</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Todos List */}
      <FlatList
        data={todos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TodoItem
            todo={item}
            onEdit={() => setEditingTodo(item)}
            onDelete={() => handleDeleteTodo(item)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={todos.length === 0 && !loading ? renderEmptyState : null}
        showsVerticalScrollIndicator={false}
      />

      {/* Modals */}
      <CreateTodoModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateTodo}
      />

      {editingTodo && (
        <EditTodoModal
          visible={!!editingTodo}
          todo={editingTodo}
          onClose={() => setEditingTodo(null)}
          onSubmit={handleEditTodo}
        />
      )}

      <DeleteConfirmationModal
        visible={!!deletingTodo}
        title="Delete To Do"
        message="Are you sure you want to delete this todo? This action cannot be undone."
        onConfirm={confirmDeleteTodo}
        onCancel={() => setDeletingTodo(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  statsTitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  statsNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  fetchedCount: {
    fontSize: 14,
    color: '#6B7280',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  refreshButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
  },
  createButton: {
    backgroundColor: '#111827',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  createButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
});

export default TodosTab;