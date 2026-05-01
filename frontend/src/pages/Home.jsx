import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import { api } from '../api';

const formatDate = (date) =>
  new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(date));

const excerpt = (content) => {
  if (content.length <= 180) {
    return content;
  }

  return `${content.slice(0, 180).trim()}...`;
};

function Home() {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const data = await api('/posts');
        setPosts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadPosts();

    // Set up Socket.IO connection
    const socketUrl = import.meta.env.VITE_API_URL 
      ? import.meta.env.VITE_API_URL.replace('/api', '') 
      : 'http://localhost:5000';
    
    const socket = io(socketUrl);

    socket.on('new_post', (newPost) => {
      setPosts((prevPosts) => [newPost, ...prevPosts]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  if (loading) {
    return <p className="text-slate-600">Loading posts...</p>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-950">Latest stories</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Fresh thoughts, field notes, and essays from the community.
        </p>
      </div>

      {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {posts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
          <h2 className="text-xl font-semibold text-slate-900">No posts yet</h2>
          <p className="mt-2 text-slate-600">Be the first voice in the room.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {posts.map((post) => (
            <article
              className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
              key={post._id}
            >
              <p className="text-sm text-slate-500">
                By {post.author?.username || 'Unknown'} on {formatDate(post.createdAt)}
              </p>
              <h2 className="mt-3 text-2xl font-bold text-slate-950">{post.title}</h2>
              <p className="mt-3 whitespace-pre-line text-slate-600">{excerpt(post.content)}</p>
              <Link
                className="mt-5 inline-block font-semibold text-indigo-600 hover:text-indigo-700"
                to={`/posts/${post._id}`}
              >
                Read More
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;
