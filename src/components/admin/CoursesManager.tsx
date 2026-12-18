import { useRef, useState } from 'react';
import {
  Database,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { CourseItem } from '../../data/siteData';
import { getFriendlyErrorMessage } from '../../lib/firebase';
import {
  CmsCourse,
  deleteCourse,
  saveCourse,
  seedDefaultCourses,
  toggleCoursePublished,
  validateImageFile,
} from '../../services/cmsService';

interface CoursesManagerProps {
  courses: CmsCourse[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

const CATEGORIES: CourseItem['category'][] = [
  'Programming',
  'Office & Diplomas',
  'Accounting & Design',
];

const ICON_OPTIONS: CourseItem['iconName'][] = [
  'Terminal',
  'Cpu',
  'Coffee',
  'Code2',
  'FileSpreadsheet',
  'Award',
  'GraduationCap',
  'Image',
  'Calculator',
  'Layout',
];

export default function CoursesManager({
  courses,
  loading,
  onRefresh,
  onNotify,
}: CoursesManagerProps) {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);

  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CourseItem['category']>('Programming');
  const [level, setLevel] = useState('Foundation');
  const [mode, setMode] = useState('Classroom & Lab');
  const [duration, setDuration] = useState('');
  const [iconName, setIconName] = useState<CourseItem['iconName']>('Code2');
  const [shortDescription, setShortDescription] = useState('');
  const [overview, setOverview] = useState('');
  const [topicsText, setTopicsText] = useState('');
  const [outcomesText, setOutcomesText] = useState('');
  const [idealFor, setIdealFor] = useState('');
  const [published, setPublished] = useState(true);
  const [order, setOrder] = useState(0);
  const [imageUrl, setImageUrl] = useState('');
  const [storagePath, setStoragePath] = useState('');
  const [newFile, setNewFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditId(undefined);
    setTitle('');
    setCategory('Programming');
    setLevel('Foundation');
    setMode('Classroom & Lab');
    setDuration('');
    setIconName('Code2');
    setShortDescription('');
    setOverview('');
    setTopicsText('');
    setOutcomesText('');
    setIdealFor('');
    setPublished(true);
    setOrder(courses.length);
    setImageUrl('');
    setStoragePath('');
    setNewFile(null);
    setPreviewUrl('');
    setEditorOpen(true);
  };

  const openEdit = (course: CmsCourse) => {
    setEditId(course.id);
    setTitle(course.title);
    setCategory(course.category);
    setLevel(course.level);
    setMode(course.mode);
    setDuration(course.duration || '');
    setIconName(course.iconName);
    setShortDescription(course.shortDescription);
    setOverview(course.overview);
    setTopicsText(course.topics.join('\n'));
    setOutcomesText(course.outcomes.join('\n'));
    setIdealFor(course.idealFor);
    setPublished(course.published);
    setOrder(course.order);
    setImageUrl(course.imageUrl || '');
    setStoragePath(course.storagePath || '');
    setNewFile(null);
    setPreviewUrl('');
    setEditorOpen(true);
  };

  const handleFileChange = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      onNotify('error', err);
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setNewFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !shortDescription.trim()) return;
    setSaving(true);
    try {
      await saveCourse({
        id: editId,
        title,
        category,
        level,
        mode,
        duration,
        iconName,
        shortDescription,
        overview: overview || shortDescription,
        topics: topicsText.split('\n').map((s) => s.trim()).filter(Boolean),
        outcomes: outcomesText.split('\n').map((s) => s.trim()).filter(Boolean),
        idealFor,
        published,
        order,
        imageUrl,
        storagePath,
        newFile: newFile ?? undefined,
      });
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setEditorOpen(false);
      await onRefresh();
      onNotify('success', editId ? 'Course updated.' : 'New course created.');
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (course: CmsCourse) => {
    setBusyId(course.id);
    try {
      await toggleCoursePublished(course.id, !course.published);
      await onRefresh();
      onNotify(
        'success',
        `"${course.title}" is now ${!course.published ? 'published' : 'hidden'}.`
      );
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (course: CmsCourse) => {
    if (!window.confirm(`Delete course "${course.title}"?`)) return;
    setBusyId(course.id);
    try {
      await deleteCourse(course.id, course.storagePath);
      await onRefresh();
      onNotify('success', `Deleted "${course.title}".`);
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const count = await seedDefaultCourses();
      await onRefresh();
      onNotify(
        'success',
        count > 0
          ? `Imported ${count} existing ANU Technologies courses.`
          : 'Courses already exist in Firestore.'
      );
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-[#dde6f2] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[20px] font-bold text-[#0b1b3b]">
            Manage Courses
          </h2>
          <p className="mt-1 text-[13px] text-slate-600">
            Add, edit, publish/unpublish, or upload cover images for courses.
            Only published courses appear on the public website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {courses.length === 0 && !loading && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#cfdbe9] bg-white px-4 py-2 text-[13px] font-semibold text-[#0b1b3b] hover:bg-[#f4f7fc] cursor-pointer"
            >
              {seeding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Database className="h-4 w-4" />
              )}
              Import Existing 10 Courses
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1d4ed8] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Course
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-[#dde6f2] bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-[#1d4ed8]" />
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c7d7ee] bg-white px-6 py-12 text-center">
          <p className="font-display text-[17px] font-semibold text-[#0b1b3b]">
            No courses stored in Firestore yet
          </p>
          <p className="mt-1 text-[14px] text-slate-600">
            The public website currently shows your default 10 courses. Import
            them to edit details or click &ldquo;Add Course&rdquo; to create a
            new program.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#dde6f2] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-[14px]">
              <thead className="border-b border-[#dde6f2] bg-[#f8fafd] text-[12px] font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Course</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Duration / Level</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ecf1f8]">
                {courses.map((course) => (
                  <tr key={course.id} className="hover:bg-[#f8fafd]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {course.imageUrl && (
                          <img
                            src={course.imageUrl}
                            alt={course.title}
                            className="h-10 w-14 shrink-0 rounded-md object-cover border border-[#dde6f2]"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-display font-semibold text-[#0b1b3b]">
                            {course.title}
                          </p>
                          <p className="max-w-xs truncate text-[12px] text-slate-500">
                            {course.shortDescription}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[13px] text-slate-600">
                      {course.category}
                    </td>
                    <td className="px-5 py-4 text-[13px] text-slate-600">
                      {course.duration ? `${course.duration} · ` : ''}
                      {course.level}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`text-[12px] font-semibold ${
                          course.published ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {course.published ? 'Published' : 'Unpublished'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === course.id}
                          onClick={() => handleTogglePublish(course)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#cfdbe9] px-2.5 py-1.5 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          {course.published ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              Hide
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              Publish
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(course)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#d6e2f5] bg-[#f8fafd] px-2.5 py-1.5 text-[12px] font-semibold text-[#1d4ed8] hover:bg-[#eff6ff] cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyId === course.id}
                          onClick={() => handleDelete(course)}
                          aria-label={`Delete ${course.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061026]/70 p-4 backdrop-blur-xs"
          onClick={() => setEditorOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#dde6f2] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#dde6f2] pb-4">
              <h3 className="font-display text-[20px] font-bold text-[#0b1b3b]">
                {editId ? 'Edit Course' : 'Add New Course'}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Course Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Python Programming"
                    className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2 text-[14px] outline-none focus:border-[#1d4ed8]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as CourseItem['category'])
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#1d4ed8]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Duration
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g., 2 Months"
                    className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2 text-[14px] outline-none focus:border-[#1d4ed8]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Level
                  </label>
                  <input
                    type="text"
                    maxLength={50}
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2 text-[14px] outline-none focus:border-[#1d4ed8]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Icon Style
                  </label>
                  <select
                    value={iconName}
                    onChange={(e) =>
                      setIconName(e.target.value as CourseItem['iconName'])
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#1d4ed8]"
                  >
                    {ICON_OPTIONS.map((i) => (
                      <option key={i} value={i}>
                        {i}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                  Short Description <span className="text-red-600">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  maxLength={280}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="mt-1.5 w-full resize-none rounded-lg border border-[#cfdbe9] px-3.5 py-2 text-[14px] outline-none focus:border-[#1d4ed8]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                  Detailed Overview
                </label>
                <textarea
                  rows={3}
                  maxLength={1200}
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                  className="mt-1.5 w-full resize-none rounded-lg border border-[#cfdbe9] px-3.5 py-2 text-[14px] outline-none focus:border-[#1d4ed8]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Key Topics (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={topicsText}
                    onChange={(e) => setTopicsText(e.target.value)}
                    placeholder="Variables & data types&#10;Loops & functions"
                    className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2 text-[13px] outline-none focus:border-[#1d4ed8]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Learning Outcomes (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={outcomesText}
                    onChange={(e) => setOutcomesText(e.target.value)}
                    placeholder="Write clean programs&#10;Build lab confidence"
                    className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2 text-[13px] outline-none focus:border-[#1d4ed8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Ideal For
                  </label>
                  <input
                    type="text"
                    maxLength={300}
                    value={idealFor}
                    onChange={(e) => setIdealFor(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2 text-[14px] outline-none focus:border-[#1d4ed8]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Mode
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2 text-[14px] outline-none focus:border-[#1d4ed8]"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#dde6f2] bg-[#f8fafd] p-4">
                <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                  Course Image (optional, JPG/PNG/WebP/GIF, max 5 MB)
                </label>
                <div className="mt-2.5 flex flex-wrap items-center gap-4">
                  {(previewUrl || imageUrl) && (
                    <img
                      src={previewUrl || imageUrl}
                      alt="Course preview"
                      className="h-16 w-24 rounded-lg border border-[#dde6f2] object-cover"
                    />
                  )}
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files)}
                  />
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#cfdbe9] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#0b1b3b] hover:bg-slate-50 cursor-pointer"
                  >
                    <ImagePlus className="h-4 w-4" />
                    {previewUrl || imageUrl ? 'Change Image' : 'Upload Image'}
                  </button>
                  {(previewUrl || imageUrl) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (previewUrl) URL.revokeObjectURL(previewUrl);
                        setPreviewUrl('');
                        setNewFile(null);
                        setImageUrl('');
                        setStoragePath('');
                      }}
                      className="text-[12px] font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-[14px] font-medium text-[#0b1b3b] cursor-pointer">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#1d4ed8]"
                />
                Publish this course on the public website immediately
              </label>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#dde6f2] pt-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-lg border border-[#cfdbe9] px-4 py-2 text-[14px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1d4ed8] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 cursor-pointer"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {saving ? 'Saving...' : editId ? 'Update Course' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
