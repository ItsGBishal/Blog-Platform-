import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { api, getToken } from '../api';

const formatDate = (date) =>
  new Intl.DateTimeFormat('en', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(date));

function PostDetail({ currentUser }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentContent, setCommentContent] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const isAuthor = currentUser && post?.author?._id === currentUser.id;

  useEffect(() => {
    const loadPost = async () => {
      try {
        const [postData, commentsData] = await Promise.all([
          api(`/posts/${id}`),
          api(`/posts/${id}/comments`)
        ]);
        setPost(postData);
        setComments(commentsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadPost();

    // Set up Socket.IO connection
    const socketUrl = import.meta.env.VITE_API_URL 
      ? import.meta.env.VITE_API_URL.replace('/api', '') 
      : 'http://localhost:5000';
    
    const socket = io(socketUrl);

    socket.on('new_comment', (newComment) => {
      if (newComment.post === id) {
        setComments((prevComments) => {
          if (prevComments.some((c) => c._id === newComment._id)) {
            return prevComments;
          }
          return [...prevComments, newComment];
        });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [id]);

  const handleDeletePost = async () => {
    if (!window.confirm('Delete this post and all comments?')) {
      return;
    }

    try {
      await api(`/posts/${id}`, { method: 'DELETE' });
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();

    if (!commentContent.trim()) {
      return;
    }

    try {
      const newComment = await api(`/posts/${id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: commentContent })
      });
      setComments([...comments, newComment]);
      setCommentContent('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api(`/posts/${id}/comments/${commentId}`, { method: 'DELETE' });
      setComments(comments.filter((comment) => comment._id !== commentId));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <p className="text-slate-600">Loading post...</p>;
  }

  if (error && !post) {
    return <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>;
  }

  return (
    <div className="space-y-6">
      {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">
          By {post.author?.username || 'Unknown'} on {formatDate(post.createdAt)}
        </p>
        <h1 className="mt-3 text-4xl font-bold text-slate-950">{post.title}</h1>
        <div className="mt-6 whitespace-pre-line leading-8 text-slate-700">{post.content}</div>

        {isAuthor && (
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700" to={`/edit/${post._id}`}>
              Edit
            </Link>
            <button
              className="rounded-md border border-red-200 px-4 py-2 text-red-700 hover:bg-red-50"
              type="button"
              onClick={handleDeletePost}
            >
              Delete
            </button>
          </div>
        )}
      </article>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-950">Comments</h2>
        <div className="mt-5 space-y-4">
          {comments.length === 0 ? (
            <p className="text-slate-600">No comments yet.</p>
          ) : (
            comments.map((comment) => (
              <div className="border-b border-slate-100 pb-4 last:border-0 last:pb-0" key={comment._id}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-900">{comment.author?.username || 'Unknown'}</p>
                  <p className="text-sm text-slate-500">{formatDate(comment.createdAt)}</p>
                </div>
                <p className="mt-2 whitespace-pre-line text-slate-700">{comment.content}</p>
                {currentUser?.id === comment.author?._id && (
                  <button
                    className="mt-2 text-sm font-semibold text-red-600 hover:text-red-700"
                    type="button"
                    onClick={() => handleDeleteComment(comment._id)}
                  >
                    Delete comment
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        {getToken() ? (
          <form className="mt-6 space-y-3" onSubmit={handleAddComment}>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Add a comment</span>
              <textarea
                className="mt-1 min-h-28 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                value={commentContent}
                onChange={(event) => setCommentContent(event.target.value)}
                required
              />
            </label>
            <button className="rounded-md bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700" type="submit">
              Post comment
            </button>
          </form>
        ) : (
          <p className="mt-6 text-slate-600">
            <Link className="font-semibold text-indigo-600 hover:text-indigo-700" to="/login">
              Login
            </Link>{' '}
            to leave a comment.
          </p>
        )}
      </section>
    </div>
  );
}

export default PostDetail;
