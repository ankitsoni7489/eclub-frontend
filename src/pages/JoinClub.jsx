import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { teamApi } from '../services/api';

export default function JoinClub() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    enrollment_no: '',
    department: '',
    academic_year: 1,
    team_id: '',
    membership_type: 'member', // 'member' | 'lead'
    avatar_url: '',
  });

  useEffect(() => {
    teamApi.getAll().then((res) => setTeams(res.data.teams)).catch(() => {});
  }, []);

  const requiresPhoto =
    form.membership_type === 'member' || form.membership_type === 'lead';

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (JPG, PNG, or WEBP).');
      return;
    }

    setError('');
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 480;
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);

        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
        setForm((prev) => ({ ...prev, avatar_url: compressedDataUrl }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (requiresPhoto && !form.avatar_url) {
      setError('Please upload your portrait photo for the E-Club Virtual ID card.');
      return;
    }

    try {
      setSubmitting(true);
      await register(form);
      navigate('/dashboard/user');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto my-10 p-6 bg-white rounded-xl shadow border">
      <h2 className="text-2xl font-bold mb-4">Join E-Club Membership</h2>
      {error && <p className="p-3 mb-3 bg-rose-50 text-rose-600 rounded text-sm">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Role Selector (Member vs Lead) */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'member', label: 'Club Member' },
            { value: 'lead', label: 'Team Lead' },
          ].map((role) => (
            <button
              key={role.value}
              type="button"
              onClick={() => setForm({ ...form, membership_type: role.value })}
              className={`py-2 px-3 rounded text-sm font-medium border transition ${
                form.membership_type === role.value
                  ? 'bg-zinc-900 text-white border-zinc-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>

        {/* ID Card Photo Upload (Required for Member & Lead) */}
        {requiresPhoto && (
          <div className="p-3 rounded-lg bg-slate-50 border border-dashed border-slate-300">
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              ID Card Portrait Photo <span className="text-rose-600">*</span>
            </label>
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-lg bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                {form.avatar_url ? (
                  <img
                    src={form.avatar_url}
                    alt="ID Preview"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <Camera size={20} className="text-slate-400" />
                )}
              </div>

              <div>
                <label className="inline-flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition">
                  <Upload size={13} />
                  {form.avatar_url ? 'Change Photo' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                <p className="text-[11px] text-slate-500 mt-1">
                  Front-facing portrait photo for your Virtual ID Card.
                </p>
              </div>
            </div>
          </div>
        )}

        <input
          required
          placeholder="Full Name"
          className="w-full border p-2.5 rounded"
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
        />
        <input
          required
          type="email"
          placeholder="College Email"
          className="w-full border p-2.5 rounded"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          required
          type="password"
          placeholder="Create Password"
          className="w-full border p-2.5 rounded"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            required
            placeholder="Enrollment No."
            className="border p-2.5 rounded"
            value={form.enrollment_no}
            onChange={(e) => setForm({ ...form, enrollment_no: e.target.value })}
          />
          <input
            required
            placeholder="Phone Number"
            className="border p-2.5 rounded"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input
            required
            placeholder="Department (e.g., CSE)"
            className="border p-2.5 rounded"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
          />
          <select
            className="border p-2.5 rounded"
            value={form.academic_year}
            onChange={(e) => setForm({ ...form, academic_year: Number(e.target.value) })}
          >
            <option value={1}>1st Year</option>
            <option value={2}>2nd Year</option>
            <option value={3}>3rd Year</option>
            <option value={4}>4th Year</option>
          </select>
        </div>

        <select
          className="w-full border p-2.5 rounded"
          value={form.team_id}
          onChange={(e) => setForm({ ...form, team_id: e.target.value })}
        >
          <option value="">Preferred Team (Optional)</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-indigo-600 text-white py-2.5 rounded font-medium disabled:opacity-50"
        >
          {submitting ? 'Registering...' : 'Register & Get Virtual ID'}
        </button>
      </form>
    </div>
  );
}