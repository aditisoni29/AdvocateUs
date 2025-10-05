// src/api/legal/tasksApi.js

import axios from '../axios.js';

// Base path relative to axios baseURL (which is /api/v1)
const TASK_API_BASE = '/tasks';

const tasksApi = {
  // Get all tasks for current user
  getAllTasks: async (params = {}) => {
    try {
      const response = await axios.get(TASK_API_BASE, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching tasks:', error);
      throw error;
    }
  },

  // Get task by ID
  getTaskById: async (taskId) => {
    try {
      const response = await axios.get(`${TASK_API_BASE}/${taskId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching task with ID ${taskId}:`, error);
      throw error;
    }
  },

  // Create a new task
  createTask: async (taskData) => {
    try {
      const response = await axios.post(TASK_API_BASE, taskData);
      return response.data;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  },

  // Update an existing task
  updateTask: async (taskId, taskData) => {
    try {
      const response = await axios.put(`${TASK_API_BASE}/${taskId}`, taskData);
      return response.data;
    } catch (error) {
      console.error(`Error updating task with ID ${taskId}:`, error);
      throw error;
    }
  },

  // Toggle task completion status
  toggleTaskCompletion: async (taskId, isCompleted) => {
    try {
      const response = await axios.patch(`${TASK_API_BASE}/${taskId}/toggle`);
      return response.data;
    } catch (error) {
      console.error(`Error toggling completion for task with ID ${taskId}:`, error);
      throw error;
    }
  },

  // Delete a task
  deleteTask: async (taskId) => {
    try {
      const response = await axios.delete(`${TASK_API_BASE}/${taskId}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting task with ID ${taskId}:`, error);
      throw error;
    }
  },

  // Get priority tasks (for dashboard) - using the main getTasks with filters
  getPriorityTasks: async (limit = 5) => {
    try {
      const response = await axios.get(TASK_API_BASE, { 
        params: { 
          limit,
          sortBy: 'priority',
          sortOrder: 'desc'
        } 
      });
      return response.data.data || response.data; // Handle different response structures
    } catch (error) {
      console.error('Error fetching priority tasks:', error);
      throw error;
    }
  },

  // Get task statistics
  getTaskStats: async () => {
    try {
      const response = await axios.get(`${TASK_API_BASE}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching task stats:', error);
      throw error;
    }
  },
};

export default tasksApi;
