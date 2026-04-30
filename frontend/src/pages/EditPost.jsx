import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';

function EditPost({ currentUser }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadPost = async () => {
      try {
        const post = await api(`/posts/${id}`);

        if (currentUser && post.author?._id !== currentUser.id) {
          navigate(`/posts/${id}`);
          return;
        }

        setForm({ title: post.title, content: post.content });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [currentUser, id, navigate]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      const post = await api(`/posts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(form)
      });
      navigate(`/posts/${post._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-slate-600">Loading editor...</p>;
  }

  return (
    <div className="mx-auto max-w-3xl rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-3xl font-bold text-slate-950">Edit post</h1>
      <p className="mt-2 text-slate-600">Tune the draft until it lands cleanly.</p>

      {error && <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Title</span>
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            name="title"
            value={form.title}
            onChange={handleChange}
            required
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Content</span>
          <textarea
            className="mt-1 min-h-72 w-full rounded-md border border-slate-300 px-3 py-2 leading-7 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            name="content"
            value={form.content}
            onChange={handleChange}
            required
          />
        </label>
        <button
          className="rounded-md bg-indigo-600 px-5 py-2 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={saving}
          type="submit"
        >
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}

export default EditPost;
