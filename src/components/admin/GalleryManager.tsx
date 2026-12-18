import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Database,
  Edit3,
  ImagePlus,
  Loader2,
  Replace,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { GalleryPhoto } from '../../data/siteData';
import { getFriendlyErrorMessage } from '../../lib/firebase';
import {
  CmsGalleryPhoto,
  createGalleryPhoto,
  deleteGalleryPhoto,
  seedDefaultGallery,
  swapGalleryOrder,
  updateGalleryPhoto,
  validateImageFile,
} from '../../services/cmsService';

interface GalleryManagerProps {
  photos: CmsGalleryPhoto[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

const CATEGORIES: GalleryPhoto['category'][] = [
  'Lab & Classroom',
  'Student Batches',
  'Campus & Events',
  'Official Records',
];

interface DraftUpload {
  id: string;
  file: File;
  previewUrl: string;
  title: string;
  caption: string;
  category: GalleryPhoto['category'];
}

export default function GalleryManager({
  photos,
  loading,
  onRefresh,
  onNotify,
}: GalleryManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const [drafts, setDrafts] = useState<DraftUpload[]>([]);
  const [uploading, setUploading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [editing, setEditing] = useState<CmsGalleryPhoto | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [editCategory, setEditCategory] =
    useState<GalleryPhoto['category']>('Lab & Classroom');
  const [editRotate, setEditRotate] = useState(0);
  const [editLayout, setEditLayout] = useState<
    'standard' | 'contain-dark' | 'contain-light'
  >('standard');
  const [replaceFile, setReplaceFile] = useState<File | null>(null);
  const [replacePreview, setReplacePreview] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const handleFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const nextDrafts: DraftUpload[] = [];
    for (const file of Array.from(files)) {
      const err = validateImageFile(file);
      if (err) {
        onNotify('error', `${file.name}: ${err}`);
        continue;
      }
      const baseName = file.name
        .replace(/\.[^.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .trim();
      nextDrafts.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        title: baseName ? baseName.slice(0, 80) : 'Institute Photograph',
        caption: '',
        category: 'Lab & Classroom',
      });
    }
    if (nextDrafts.length > 0) {
      setDrafts((prev) => [...prev, ...nextDrafts]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeDraft = (id: string) => {
    setDrafts((prev) => {
      const found = prev.find((d) => d.id === id);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((d) => d.id !== id);
    });
  };

  const handlePublishDrafts = async () => {
    if (drafts.length === 0) return;
    setUploading(true);
    try {
      const maxOrder = photos.reduce((m, p) => Math.max(m, p.order), -1);
      for (let i = 0; i < drafts.length; i += 1) {
        const item = drafts[i];
        if (!item.title.trim()) {
          throw new Error('Every photograph requires a title before publishing.');
        }
        await createGalleryPhoto({
          title: item.title.trim(),
          caption: item.caption.trim(),
          category: item.category,
          file: item.file,
          order: maxOrder + 1 + i,
          rotate: 0,
          layout: 'standard',
        });
      }
      drafts.forEach((d) => URL.revokeObjectURL(d.previewUrl));
      setDrafts([]);
      await onRefresh();
      onNotify(
        'success',
        `Published ${drafts.length} photograph${drafts.length === 1 ? '' : 's'} to the live gallery.`
      );
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  const openEditor = (photo: CmsGalleryPhoto) => {
    setEditing(photo);
    setEditTitle(photo.title);
    setEditCaption(photo.caption);
    setEditCategory(photo.category);
    setEditRotate(photo.rotate ?? 0);
    setEditLayout(
      photo.layout === 'contain-dark' || photo.layout === 'contain-light'
        ? photo.layout
        : 'standard'
    );
    setReplaceFile(null);
    setReplacePreview('');
  };

  const handleReplaceFileSelect = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      onNotify('error', err);
      return;
    }
    if (replacePreview) URL.revokeObjectURL(replacePreview);
    setReplaceFile(file);
    setReplacePreview(URL.createObjectURL(file));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editTitle.trim()) return;
    setSavingEdit(true);
    try {
      await updateGalleryPhoto(editing.id, {
        title: editTitle.trim(),
        caption: editCaption.trim(),
        category: editCategory,
        order: editing.order,
        rotate: editRotate,
        layout: editLayout,
        newFile: replaceFile ?? undefined,
        oldStoragePath: editing.storagePath,
        currentImageUrl: editing.src,
      });
      if (replacePreview) URL.revokeObjectURL(replacePreview);
      setEditing(null);
      await onRefresh();
      onNotify('success', 'Gallery photograph updated.');
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (photo: CmsGalleryPhoto) => {
    if (!window.confirm(`Delete "${photo.title}" from the gallery?`)) return;
    setBusyId(photo.id);
    try {
      await deleteGalleryPhoto(photo.id, photo.storagePath);
      await onRefresh();
      onNotify('success', 'Photograph deleted from gallery.');
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= photos.length) return;
    const photoA = photos[index];
    const photoB = photos[targetIdx];
    setBusyId(photoA.id);
    try {
      await swapGalleryOrder(photoA, photoB);
      await onRefresh();
      onNotify('success', 'Gallery order updated.');
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      const count = await seedDefaultGallery();
      await onRefresh();
      if (count > 0) {
        onNotify(
          'success',
          `Imported ${count} existing ANU Technologies photographs into Firestore.`
        );
      } else {
        onNotify('success', 'Gallery already contains database photographs.');
      }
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
            Upload New Photographs
          </h2>
          <p className="mt-1 text-[13px] text-slate-600">
            Select one or multiple JPG, PNG, WebP, or GIF images (max 5 MB each).
            Preview and add details before publishing live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {photos.length === 0 && !loading && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedDefaults}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#cfdbe9] bg-white px-4 py-2 text-[13px] font-semibold text-[#0b1b3b] transition-colors hover:bg-[#f4f7fc] disabled:opacity-60 cursor-pointer"
            >
              {seeding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Database className="h-4 w-4" />
              )}
              Import Existing 13 Photos
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={(e) => handleFilesSelected(e.target.files)}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#1e40af] cursor-pointer"
          >
            <ImagePlus className="h-4 w-4" />
            Choose Photos
          </button>
        </div>
      </div>

      {drafts.length > 0 && (
        <div className="rounded-2xl border border-[#93c5fd] bg-[#eff6ff] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-[17px] font-semibold text-[#0b1b3b]">
              Ready to Publish ({drafts.length})
            </h3>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  drafts.forEach((d) => URL.revokeObjectURL(d.previewUrl));
                  setDrafts([]);
                }}
                className="rounded-lg border border-[#cfdbe9] bg-white px-3.5 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Clear All
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={handlePublishDrafts}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0b1b3b] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60 cursor-pointer"
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {uploading ? 'Uploading...' : 'Publish All Photos'}
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {drafts.map((draft) => (
              <div
                key={draft.id}
                className="flex flex-col gap-4 rounded-xl border border-[#d6e2f5] bg-white p-4 sm:flex-row"
              >
                <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:w-36">
                  <img
                    src={draft.previewUrl}
                    alt={draft.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <input
                      type="text"
                      maxLength={120}
                      value={draft.title}
                      onChange={(e) =>
                        setDrafts((prev) =>
                          prev.map((d) =>
                            d.id === draft.id ? { ...d, title: e.target.value } : d
                          )
                        )
                      }
                      placeholder="Image title"
                      className="w-full rounded-lg border border-[#cfdbe9] px-3 py-1.5 text-[13px] font-medium outline-none focus:border-[#1d4ed8]"
                    />
                    <button
                      type="button"
                      aria-label="Remove preview"
                      onClick={() => removeDraft(draft.id)}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDrafts((prev) =>
                        prev.map((d) =>
                          d.id === draft.id
                            ? {
                                ...d,
                                category: e.target.value as GalleryPhoto['category'],
                              }
                            : d
                        )
                      )
                    }
                    className="w-full rounded-lg border border-[#cfdbe9] bg-white px-3 py-1.5 text-[13px] outline-none focus:border-[#1d4ed8]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    maxLength={500}
                    value={draft.caption}
                    onChange={(e) =>
                      setDrafts((prev) =>
                        prev.map((d) =>
                          d.id === draft.id ? { ...d, caption: e.target.value } : d
                        )
                      )
                    }
                    placeholder="Optional description / caption"
                    className="w-full rounded-lg border border-[#cfdbe9] px-3 py-1.5 text-[13px] outline-none focus:border-[#1d4ed8]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-[#dde6f2] bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-[#1d4ed8]" />
        </div>
      ) : photos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c7d7ee] bg-white px-6 py-12 text-center">
          <p className="font-display text-[17px] font-semibold text-[#0b1b3b]">
            No gallery records in Firestore yet
          </p>
          <p className="mt-1 text-[14px] text-slate-600">
            The public website currently displays your built-in 13 photos. Click
            &ldquo;Import Existing 13 Photos&rdquo; to manage or reorder them,
            or upload new photos above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#dde6f2] bg-white transition-shadow hover:shadow-md"
            >
              <div
                className={`relative aspect-[4/3] overflow-hidden ${
                  photo.layout === 'contain-dark'
                    ? 'bg-[#1b2b7a]'
                    : photo.layout === 'contain-light'
                      ? 'bg-slate-50'
                      : 'bg-[#0b1b3b]'
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  className={`h-full w-full ${
                    photo.rotate === -90
                      ? 'scale-[1.45] -rotate-90 object-cover'
                      : photo.layout === 'contain-dark' ||
                          photo.layout === 'contain-light'
                        ? 'object-contain p-2'
                        : 'object-cover'
                  }`}
                />
                <span className="absolute left-2.5 top-2.5 rounded-md bg-[#0b1b3b]/80 px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                  #{index + 1}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] font-semibold text-[#1d4ed8]">
                  {photo.category}
                </p>
                <h4 className="mt-0.5 truncate font-display text-[15px] font-semibold text-[#0b1b3b]">
                  {photo.title}
                </h4>
                <p className="mt-1 line-clamp-2 flex-1 text-[12px] leading-relaxed text-slate-500">
                  {photo.caption || 'No description added.'}
                </p>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#ecf1f8] pt-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Move earlier"
                      disabled={index === 0 || busyId === photo.id}
                      onClick={() => handleMove(index, -1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#dde6f2] text-slate-600 hover:bg-[#f4f7fc] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Move later"
                      disabled={
                        index === photos.length - 1 || busyId === photo.id
                      }
                      onClick={() => handleMove(index, 1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#dde6f2] text-slate-600 hover:bg-[#f4f7fc] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditor(photo)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#d6e2f5] bg-[#f8fafd] px-2.5 py-1.5 text-[12px] font-semibold text-[#1d4ed8] hover:bg-[#eff6ff] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busyId === photo.id}
                      onClick={() => handleDelete(photo)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-40 cursor-pointer"
                      aria-label={`Delete ${photo.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061026]/70 p-4 backdrop-blur-xs"
          onClick={() => setEditing(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#dde6f2] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#dde6f2] pb-4">
              <h3 className="font-display text-[19px] font-bold text-[#0b1b3b]">
                Edit Gallery Photograph
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div className="overflow-hidden rounded-xl border border-[#dde6f2] bg-[#0b1b3b]">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={replacePreview || editing.src}
                    alt={editTitle}
                    className={`h-full w-full ${
                      editRotate === -90
                        ? 'scale-[1.35] -rotate-90 object-cover'
                        : editLayout === 'contain-dark' ||
                            editLayout === 'contain-light'
                          ? 'object-contain bg-white/10'
                          : 'object-cover'
                    }`}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={replaceInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => handleReplaceFileSelect(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => replaceInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#cfdbe9] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#0b1b3b] hover:bg-[#f4f7fc] cursor-pointer"
                >
                  <Replace className="h-3.5 w-3.5" />
                  Replace Image
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditRotate((prev) => (prev === -90 ? 0 : -90))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#cfdbe9] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#0b1b3b] hover:bg-[#f4f7fc] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {editRotate === -90 ? 'Reset Rotation' : 'Rotate 90° Left'}
                </button>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                  Title
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2 text-[14px] outline-none focus:border-[#1d4ed8]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Category
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) =>
                      setEditCategory(e.target.value as GalleryPhoto['category'])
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

                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Fit Style
                  </label>
                  <select
                    value={editLayout}
                    onChange={(e) =>
                      setEditLayout(
                        e.target.value as
                          | 'standard'
                          | 'contain-dark'
                          | 'contain-light'
                      )
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#1d4ed8]"
                  >
                    <option value="standard">Fill Card (Photos)</option>
                    <option value="contain-dark">Fit Inside (Dark Banner)</option>
                    <option value="contain-light">Fit Inside (Certificate)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                  Description / Caption
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  className="mt-1.5 w-full resize-none rounded-lg border border-[#cfdbe9] px-3.5 py-2 text-[14px] outline-none focus:border-[#1d4ed8]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg border border-[#cfdbe9] px-4 py-2 text-[14px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1d4ed8] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 cursor-pointer"
                >
                  {savingEdit && <Loader2 className="h-4 w-4 animate-spin" />}
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
