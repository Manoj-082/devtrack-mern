const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');

const router = express.Router();

// GET /api/tasks - Fetch tasks with optional status and priority filters (newest first)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    const { status, priority } = req.query;

    if (typeof status === 'string' && status.trim() !== '') {
      filter.status = status.trim();
    }

    if (typeof priority === 'string' && priority.trim() !== '') {
      filter.priority = priority.trim();
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return res.status(500).json({ message: 'Failed to fetch tasks' });
  }
});

// POST /api/tasks - Create a new task
router.post('/', async (req, res) => {
  try {
    const { title, description, priority, status } = req.body || {};

    if (typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ message: 'Title is required and cannot be empty' });
    }

    const taskData = {
      title: title.trim(),
    };

    if (typeof description === 'string') {
      taskData.description = description.trim();
    }

    if (priority !== undefined) {
      taskData.priority = priority;
    }

    if (status !== undefined) {
      taskData.status = status;
    }

    const task = await Task.create(taskData);
    return res.status(201).json(task);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join('. ') });
    }

    console.error('Error creating task:', error);
    return res.status(500).json({ message: 'Failed to create task' });
  }
});

// PATCH /api/tasks/:id - Update task fields/status
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    const { title, description, priority, status } = req.body || {};
    const updates = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({ message: 'Title cannot be empty' });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== 'string') {
        return res.status(400).json({ message: 'Description must be a string' });
      }
      updates.description = description.trim();
    }

    if (priority !== undefined) {
      updates.priority = priority;
    }

    if (status !== undefined) {
      updates.status = status;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid fields provided for update' });
    }

    const updatedTask = await Task.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedTask) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json(updatedTask);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join('. ') });
    }

    console.error('Error updating task:', error);
    return res.status(500).json({ message: 'Failed to update task' });
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json({
      message: 'Task deleted successfully',
      id: deletedTask._id,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    console.error('Error deleting task:', error);
    return res.status(500).json({ message: 'Failed to delete task' });
  }
});

module.exports = router;
