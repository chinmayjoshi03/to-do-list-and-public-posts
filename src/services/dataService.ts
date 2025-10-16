const API_BASE_URL = 'http://10.27.233.84:3000';

export interface Post {
  id: string;
  title: string;
  body: string;
  owner_id: string;
  created_at: string;
}

export interface Todo {
  id: string;
  title: string;
  body: string;
  user_id: string;
  created_at: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalCount: number;
  currentPage: number;
  hasMore: boolean;
}

class DataService {
  private getAuthHeaders(token: string) {
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  // Posts API
  async getPosts(token: string, page: number = 1, limit: number = 10): Promise<PaginatedResponse<Post>> {
    try {
      const response = await fetch(`${API_BASE_URL}/posts?page=${page}&limit=${limit}`, {
        method: 'GET',
        headers: this.getAuthHeaders(token),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch posts');
      }

      return {
        data: result.posts,
        totalCount: result.totalCount,
        currentPage: result.currentPage,
        hasMore: result.hasMore,
      };
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Network error');
    }
  }

  async createPost(token: string, title: string, body: string): Promise<Post> {
    try {
      const response = await fetch(`${API_BASE_URL}/posts`, {
        method: 'POST',
        headers: this.getAuthHeaders(token),
        body: JSON.stringify({ title, body }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create post');
      }

      return result.post;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Network error');
    }
  }

  async updatePost(token: string, id: string, title: string, body: string): Promise<Post> {
    try {
      const response = await fetch(`${API_BASE_URL}/posts/${id}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(token),
        body: JSON.stringify({ title, body }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to update post');
      }

      return result.post;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Network error');
    }
  }

  async deletePost(token: string, id: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/posts/${id}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(token),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to delete post');
      }
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Network error');
    }
  }

  // Todos API
  async getTodos(token: string, page: number = 1, limit: number = 10): Promise<PaginatedResponse<Todo>> {
    try {
      const response = await fetch(`${API_BASE_URL}/todos?page=${page}&limit=${limit}`, {
        method: 'GET',
        headers: this.getAuthHeaders(token),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch todos');
      }

      return {
        data: result.todos,
        totalCount: result.totalCount,
        currentPage: result.currentPage,
        hasMore: result.hasMore,
      };
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Network error');
    }
  }

  async createTodo(token: string, title: string, body: string): Promise<Todo> {
    try {
      const response = await fetch(`${API_BASE_URL}/todos`, {
        method: 'POST',
        headers: this.getAuthHeaders(token),
        body: JSON.stringify({ title, body }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create todo');
      }

      return result.todo;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Network error');
    }
  }

  async updateTodo(token: string, id: string, title: string, body: string): Promise<Todo> {
    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(token),
        body: JSON.stringify({ title, body }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to update todo');
      }

      return result.todo;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Network error');
    }
  }

  async deleteTodo(token: string, id: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(token),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to delete todo');
      }
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Network error');
    }
  }
}

export default new DataService();