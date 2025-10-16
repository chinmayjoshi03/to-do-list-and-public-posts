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
import dataService, { Post } from '../services/dataService';
import PostItem from './PostItem';
import CreatePostModal from './CreatePostModal';
import EditPostModal from './EditPostModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';

const PostsTab = () => {
  const { session, user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [deletingPost, setDeletingPost] = useState<Post | null>(null);

  const fetchPosts = useCallback(async (page: number = 1, refresh: boolean = false) => {
    if (!session?.access_token) return;

    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await dataService.getPosts(session.access_token, page, 10);
      
      if (refresh || page === 1) {
        setPosts(response.data);
      } else {
        setPosts(prev => [...prev, ...response.data]);
      }
      
      setTotalCount(response.totalCount);
      setCurrentPage(page);
      setHasMore(response.hasMore);
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to fetch posts');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    fetchPosts(1);
  }, [fetchPosts]);

  const handleRefresh = () => {
    fetchPosts(1, true);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      fetchPosts(currentPage + 1);
    }
  };

  const handleCreatePost = async (title: string, body: string) => {
    if (!session?.access_token) return;

    try {
      await dataService.createPost(session.access_token, title, body);
      setShowCreateModal(false);
      handleRefresh();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to create post');
    }
  };

  const handleEditPost = async (id: string, title: string, body: string) => {
    if (!session?.access_token) return;

    try {
      await dataService.updatePost(session.access_token, id, title, body);
      setEditingPost(null);
      handleRefresh();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to update post');
    }
  };

  const handleDeletePost = (post: Post) => {
    setDeletingPost(post);
  };

  const confirmDeletePost = async () => {
    if (!session?.access_token || !deletingPost) return;

    try {
      await dataService.deletePost(session.access_token, deletingPost.id);
      setDeletingPost(null);
      handleRefresh();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to delete post');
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

  return (
    <View style={styles.container}>
      {/* Stats and Actions */}
      <View style={styles.header}>
        <View>
          <Text style={styles.statsTitle}>Total Posts</Text>
          <Text style={styles.statsNumber}>{totalCount}</Text>
          <Text style={styles.fetchedCount}>{posts.length} posts fetched</Text>
        </View>
        
        <View style={styles.actions}>
          <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
            <MaterialIcons name="autorenew" size={18} color="#6B7280" />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => setShowCreateModal(true)}
            style={styles.createButton}
          >
            <Text style={styles.createButtonText}>+ New Post</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Posts List */}
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PostItem
            post={item}
            currentUserId={user?.id || ''}
            onEdit={() => setEditingPost(item)}
            onDelete={() => handleDeletePost(item)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
      />

      {/* Modals */}
      <CreatePostModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreatePost}
      />

      {editingPost && (
        <EditPostModal
          visible={!!editingPost}
          post={editingPost}
          onClose={() => setEditingPost(null)}
          onSubmit={handleEditPost}
        />
      )}

      <DeleteConfirmationModal
        visible={!!deletingPost}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone."
        onConfirm={confirmDeletePost}
        onCancel={() => setDeletingPost(null)}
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
});

export default PostsTab;