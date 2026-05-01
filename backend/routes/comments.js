const express = require('express');
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const auth = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

router.get('/', async (req, res, next) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate('author', 'username')
      .sort({ createdAt: 1 });

    return res.json(comments);
  } catch (error) {
    return next(error);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = await Comment.create({
      content,
      author: req.user.id,
      post: req.params.postId
    });

    const populatedComment = await comment.populate('author', 'username');

    // Emit real-time event to all connected clients
    const io = req.app.get('io');
    if (io) {
      io.emit('new_comment', populatedComment);
    }

    return res.status(201).json(populatedComment);
  } catch (error) {
    return next(error);
  }
});

router.delete('/:commentId', auth, async (req, res, next) => {
  try {
    const comment = await Comment.findOne({
      _id: req.params.commentId,
      post: req.params.postId
    });

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the author can delete this comment' });
    }

    await comment.deleteOne();
    return res.json({ message: 'Comment deleted' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
