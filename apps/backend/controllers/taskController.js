import Task from '../models/Task.js';
import { asyncHandler } from '../utils/legal/asyncHandler.js';

// Get all tasks with filtering, searching, and sorting
export const getTasks = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    priority,
    assignedTo,
    createdBy,
    dueDateFrom,
    dueDateTo,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 20
  } = req.query;

  const userId = req.user._id;
  const userRole = req.user.role;

  // Build query based on user role and permissions
  let query = {};

  // Different access levels based on role
  if (userRole === 'admin' || userRole === 'firm') {
    // Admins can see all tasks
    query = {};
  } else if (userRole === 'lawyer' || userRole === 'employee') {
    // Lawyers and employees can see tasks assigned to them or created by them
    query = {
      $or: [
        { assignedTo: userId },
        { createdBy: userId }
      ]
    };
  } else {
    // Clients can only see tasks assigned to them
    query = { assignedTo: userId };
  }

  // Apply filters
  if (status) {
    query.status = status;
  }

  if (priority) {
    query.priority = priority;
  }

  if (assignedTo) {
    query.assignedTo = assignedTo;
  }

  if (createdBy) {
    query.createdBy = createdBy;
  }

  // Date range filter
  if (dueDateFrom || dueDateTo) {
    query.dueDate = {};
    if (dueDateFrom) {
      query.dueDate.$gte = new Date(dueDateFrom);
    }
    if (dueDateTo) {
      query.dueDate.$lte = new Date(dueDateTo);
    }
  }

  // Search functionality
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }

  // Build sort object
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query with population
  const tasks = await Task.find(query)
    .populate('assignedTo', 'email role', null, { strictPopulate: false })
    .populate('createdBy', 'email role', null, { strictPopulate: false })
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count for pagination
  const total = await Task.countDocuments(query);

  res.json({
    success: true,
    data: tasks,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
});

// Get a single task by ID
export const getTaskById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const userRole = req.user.role;

  const task = await Task.findById(id)
    .populate('assignedTo', 'email role', null, { strictPopulate: false })
    .populate('createdBy', 'email role', null, { strictPopulate: false });

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  // Check permissions
  const canAccess = 
    userRole === 'admin' || 
    userRole === 'firm' ||
    task.assignedTo._id.equals(userId) ||
    task.createdBy._id.equals(userId);

  if (!canAccess) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  res.json({
    success: true,
    data: task
  });
});

// Create a new task
export const createTask = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    priority,
    status,
    dueDate,
    assignedTo,
    tags,
    notes,
    estimatedHours
  } = req.body;

  const userId = req.user._id;
  const userRole = req.user.role;

  // Validate required fields
  if (!title) {
    return res.status(400).json({
      success: false,
      message: 'Title is required'
    });
  }

  // Check if assignedTo is valid (for non-admin users)
  if (assignedTo && userRole !== 'admin' && userRole !== 'firm') {
    // Regular users can only assign tasks to themselves
    if (assignedTo !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only assign tasks to yourself'
      });
    }
  }

  const taskData = {
    title,
    description: description || '',
    priority: priority || 'medium',
    status: status || 'pending',
    dueDate: dueDate ? new Date(dueDate) : null,
    assignedTo: assignedTo || userId,
    createdBy: userId,
    tags: tags || [],
    notes: notes || '',
    estimatedHours: estimatedHours || 0
  };

  const task = new Task(taskData);
  await task.save();

  // Populate user details
  await task.populate('assignedTo', 'email role', null, { strictPopulate: false });
  await task.populate('createdBy', 'email role', null, { strictPopulate: false });

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task
  });
});

// Update a task
export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const userRole = req.user.role;

  const task = await Task.findById(id);
  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  // Check permissions
  const canEdit = 
    userRole === 'admin' || 
    userRole === 'firm' ||
    task.assignedTo.equals(userId) ||
    task.createdBy.equals(userId);

  if (!canEdit) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  // Handle status change to completed
  if (req.body.status === 'completed' && task.status !== 'completed') {
    req.body.completedAt = new Date();
  } else if (req.body.status !== 'completed' && task.status === 'completed') {
    req.body.completedAt = null;
  }

    const updatedTask = await Task.findByIdAndUpdate(
    id,
    req.body,
    { new: true, runValidators: true }
  ).populate('assignedTo', 'email role', null, { strictPopulate: false })
    .populate('createdBy', 'email role', null, { strictPopulate: false });

  res.json({
    success: true,
    message: 'Task updated successfully',
    data: updatedTask
  });
});

// Delete a task
export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const userRole = req.user.role;

  const task = await Task.findById(id);
  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  // Check permissions - only creator or admin can delete
  const canDelete = 
    userRole === 'admin' || 
    userRole === 'firm' ||
    task.createdBy.equals(userId);

  if (!canDelete) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  await Task.findByIdAndDelete(id);

  res.json({
    success: true,
    message: 'Task deleted successfully'
  });
});

// Toggle task completion status
export const toggleTaskStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const userRole = req.user.role;

  const task = await Task.findById(id);
  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  // Check permissions
  const canToggle = 
    userRole === 'admin' || 
    userRole === 'firm' ||
    task.assignedTo.equals(userId) ||
    task.createdBy.equals(userId);

  if (!canToggle) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  // Toggle status
  const newStatus = task.status === 'completed' ? 'pending' : 'completed';
  const completedAt = newStatus === 'completed' ? new Date() : null;

    const updatedTask = await Task.findByIdAndUpdate(
    id,
    { status: newStatus, completedAt },
    { new: true, runValidators: true }
  ).populate('assignedTo', 'email role', null, { strictPopulate: false })
    .populate('createdBy', 'email role', null, { strictPopulate: false });

  res.json({
    success: true,
    message: `Task ${newStatus}`,
    data: updatedTask
  });
});

// Get task statistics
export const getTaskStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const userRole = req.user.role;

  // Build query based on user role
  let query = {};
  if (userRole !== 'admin' && userRole !== 'firm') {
    query = {
      $or: [
        { assignedTo: userId },
        { createdBy: userId }
      ]
    };
  }

  const stats = await Task.aggregate([
    { $match: query },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  // Get overdue tasks count
  const overdueCount = await Task.countDocuments({
    ...query,
    dueDate: { $lt: new Date() },
    status: { $ne: 'completed' }
  });

  // Get tasks due today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dueTodayCount = await Task.countDocuments({
    ...query,
    dueDate: { $gte: today, $lt: tomorrow },
    status: { $ne: 'completed' }
  });

  // Format stats
  const statusStats = {};
  stats.forEach(stat => {
    statusStats[stat._id] = stat.count;
  });

  res.json({
    success: true,
    data: {
      statusStats,
      overdueCount,
      dueTodayCount
    }
  });
}); 