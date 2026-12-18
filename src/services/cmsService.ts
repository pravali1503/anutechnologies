import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref as storageRef,
  uploadBytes,
} from 'firebase/storage';
import {
  ABOUT_PILLARS,
  CONTACT_INFO,
  COURSES,
  CourseItem,
  GALLERY_PHOTOS,
  GalleryPhoto,
} from '../data/siteData';
import { db, handleFirestoreError, OperationType, storage } from '../lib/firebase';

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
    return 'Unsupported file type. Please upload a JPG, PNG, WebP, or GIF image.';
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return 'Image file must be smaller than 5 MB.';
  }
  return null;
}

export function formatTimestamp(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }
  return 'Just now';
}

// ============================================================
// CMS Types
// ============================================================

export interface CmsGalleryPhoto extends GalleryPhoto {
  storagePath?: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  isFromDb?: boolean;
}

export interface CmsCourse extends CourseItem {
  duration: string;
  imageUrl: string;
  storagePath?: string;
  published: boolean;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  isFromDb?: boolean;
}

export interface CmsReview {
  id: string;
  studentName: string;
  course: string;
  rating: number;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CmsEnquiry {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  course: string;
  message: string;
  status: 'new' | 'contacted';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CmsContactSettings {
  phoneDisplay: string;
  whatsappNumber: string;
  email: string;
  address: string;
  addressShort: string;
  mapEmbedUrl: string;
  directionsUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
}

export interface CmsSiteSettings {
  heroHeading: string;
  heroDescription: string;
  aboutDescription: string;
  aboutExtended: string;
  mission: string;
  vision: string;
  approach: string;
  footerDescription: string;
}

export const DEFAULT_CONTACT_SETTINGS: CmsContactSettings = {
  phoneDisplay: CONTACT_INFO.phoneDisplay,
  whatsappNumber: CONTACT_INFO.whatsappNumber,
  email: CONTACT_INFO.email,
  address: CONTACT_INFO.address,
  addressShort: CONTACT_INFO.addressShort,
  mapEmbedUrl: CONTACT_INFO.mapEmbedUrl,
  directionsUrl: CONTACT_INFO.directionsUrl,
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
};

export const DEFAULT_SITE_SETTINGS: CmsSiteSettings = {
  heroHeading: 'Build Your Future with the Power of Technology.',
  heroDescription:
    'Learn. Practice. Grow. Empower your career with practical computer education and skill-based training at ANU Technologies.',
  aboutDescription:
    'ANU Technologies is dedicated to providing quality computer education through practical learning, skill development and career-oriented training.',
  aboutExtended:
    'Located on Main Road in Narsipatnam, our computer coaching centre welcomes school and college students, graduates, job seekers, and local professionals seeking dependable computer education in Narsipatnam. As a practical computer training institute in Narsipatnam, we guide learners step by step across DCA, PGDCA, MS Office, Tally, Photoshop, DTP, and programming languages including C, C++, Java, and Python.',
  mission: ABOUT_PILLARS[0].description,
  vision: ABOUT_PILLARS[1].description,
  approach: ABOUT_PILLARS[2].description,
  footerDescription: CONTACT_INFO.tagline,
};

// ============================================================
// Storage Upload & Safe Deletion Helpers
// ============================================================

function sanitizeFileName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9.\-_]/g, '-').slice(0, 80);
}

export async function uploadImageToStorage(
  folder: 'gallery' | 'courses',
  file: File
): Promise<{ imageUrl: string; storagePath: string }> {
  const err = validateImageFile(file);
  if (err) throw new Error(err);

  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${sanitizeFileName(file.name)}`;
  const path = `${folder}/${uniqueName}`;
  const targetRef = storageRef(storage, path);

  await uploadBytes(targetRef, file, {
    contentType: file.type,
    cacheControl: 'public,max-age=31536000',
  });

  const imageUrl = await getDownloadURL(targetRef);
  return { imageUrl, storagePath: path };
}

export async function deleteStorageFile(storagePath?: string): Promise<void> {
  if (!storagePath || !storagePath.trim()) return;
  try {
    await deleteObject(storageRef(storage, storagePath));
  } catch {
    // Ignore missing file errors on delete
  }
}

function assertSafeHttpUrl(url: string, label: string): string {
  const clean = url.trim();
  if (!clean) return '';
  try {
    const parsed = new URL(clean);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error(`${label} must start with https:// or http://`);
    }
    return clean;
  } catch {
    throw new Error(`${label} must be a valid https:// or http:// URL.`);
  }
}

// ============================================================
// Gallery CRUD & Live Subscription
// ============================================================

export function mapGalleryDoc(id: string, data: Record<string, unknown>): CmsGalleryPhoto {
  const rawLayout = String(data.layout || 'standard');
  const layout: CmsGalleryPhoto['layout'] =
    rawLayout === 'contain-dark' || rawLayout === 'contain-light'
      ? rawLayout
      : 'standard';

  return {
    id,
    src: String(data.imageUrl || ''),
    title: String(data.title || 'Institute Photograph'),
    caption: String(data.caption || ''),
    category: (data.category as GalleryPhoto['category']) || 'Lab & Classroom',
    layout,
    rotate: typeof data.rotate === 'number' ? data.rotate : 0,
    storagePath: typeof data.storagePath === 'string' ? data.storagePath : '',
    order: typeof data.order === 'number' ? data.order : 0,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    isFromDb: true,
  };
}

export function subscribePublicGallery(
  onData: (photos: CmsGalleryPhoto[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(collection(db, 'gallery'), orderBy('order', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const photos = snapshot.docs.map((d) => mapGalleryDoc(d.id, d.data()));
      onData(photos);
    },
    (error) => {
      if (onError) onError(error);
      else console.error('Gallery subscription error:', error);
    }
  );
}

export async function listAllGalleryAdmin(): Promise<CmsGalleryPhoto[]> {
  try {
    const q = query(collection(db, 'gallery'), orderBy('order', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapGalleryDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'gallery');
  }
}

export async function createGalleryPhoto(input: {
  title: string;
  caption: string;
  category: GalleryPhoto['category'];
  file?: File;
  imageUrl?: string;
  storagePath?: string;
  order: number;
  rotate?: number;
  layout?: 'standard' | 'contain-dark' | 'contain-light';
}): Promise<string> {
  let finalUrl = input.imageUrl?.trim() || '';
  let finalStoragePath = input.storagePath || '';

  let uploadedNewPath = '';
  if (input.file) {
    const uploaded = await uploadImageToStorage('gallery', input.file);
    finalUrl = uploaded.imageUrl;
    finalStoragePath = uploaded.storagePath;
    uploadedNewPath = uploaded.storagePath;
  }

  if (!finalUrl) throw new Error('Please select an image file to upload.');

  try {
    const payload = {
      title: input.title.trim().slice(0, 120),
      caption: input.caption.trim().slice(0, 500),
      category: input.category,
      imageUrl: finalUrl,
      storagePath: finalStoragePath,
      order: Math.max(0, Math.min(10000, Math.round(input.order))),
      rotate: input.rotate ?? 0,
      layout: input.layout ?? 'standard',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'gallery'), payload);
    return docRef.id;
  } catch (error) {
    if (uploadedNewPath) await deleteStorageFile(uploadedNewPath);
    handleFirestoreError(error, OperationType.CREATE, 'gallery');
  }
}

export async function updateGalleryPhoto(
  id: string,
  updates: {
    title: string;
    caption: string;
    category: GalleryPhoto['category'];
    order: number;
    rotate?: number;
    layout?: 'standard' | 'contain-dark' | 'contain-light';
    newFile?: File;
    oldStoragePath?: string;
    currentImageUrl: string;
  }
): Promise<void> {
  let imageUrl = updates.currentImageUrl;
  let storagePath = updates.oldStoragePath || '';
  let uploadedNewPath = '';

  if (updates.newFile) {
    const uploaded = await uploadImageToStorage('gallery', updates.newFile);
    imageUrl = uploaded.imageUrl;
    storagePath = uploaded.storagePath;
    uploadedNewPath = uploaded.storagePath;
  }

  try {
    await updateDoc(doc(db, 'gallery', id), {
      title: updates.title.trim().slice(0, 120),
      caption: updates.caption.trim().slice(0, 500),
      category: updates.category,
      order: Math.max(0, Math.min(10000, Math.round(updates.order))),
      rotate: updates.rotate ?? 0,
      layout: updates.layout ?? 'standard',
      imageUrl,
      storagePath,
      updatedAt: serverTimestamp(),
    });
    if (uploadedNewPath && updates.oldStoragePath) {
      await deleteStorageFile(updates.oldStoragePath);
    }
  } catch (error) {
    if (uploadedNewPath) await deleteStorageFile(uploadedNewPath);
    handleFirestoreError(error, OperationType.UPDATE, `gallery/${id}`);
  }
}

export async function deleteGalleryPhoto(id: string, storagePath?: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
    if (storagePath) {
      await deleteStorageFile(storagePath);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
  }
}

export async function swapGalleryOrder(
  photoA: CmsGalleryPhoto,
  photoB: CmsGalleryPhoto
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'gallery', photoA.id), {
      order: photoB.order,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'gallery', photoB.id), {
      order: photoA.order,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'gallery');
  }
}

export async function seedDefaultGallery(): Promise<number> {
  try {
    const existing = await getDocs(query(collection(db, 'gallery'), limit(1)));
    if (!existing.empty) return 0;

    const batch = writeBatch(db);
    GALLERY_PHOTOS.forEach((photo, idx) => {
      const ref = doc(db, 'gallery', photo.id);
      batch.set(ref, {
        title: photo.title,
        caption: photo.caption,
        category: photo.category,
        imageUrl: photo.src,
        storagePath: '',
        order: idx,
        rotate: photo.rotate ?? 0,
        layout:
          photo.layout === 'contain-dark' || photo.layout === 'contain-light'
            ? photo.layout
            : 'standard',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
    return GALLERY_PHOTOS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'gallery');
  }
}

// ============================================================
// Courses CRUD & Live Subscription
// ============================================================

export function mapCourseDoc(id: string, data: Record<string, unknown>): CmsCourse {
  return {
    id,
    title: String(data.title || 'Course'),
    category: (data.category as CourseItem['category']) || 'Programming',
    level: String(data.level || 'Foundation'),
    mode: String(data.mode || 'Classroom & Lab'),
    duration: typeof data.duration === 'string' ? data.duration : '',
    iconName: (data.iconName as CourseItem['iconName']) || 'Code2',
    shortDescription: String(data.shortDescription || ''),
    overview: String(data.overview || ''),
    topics: Array.isArray(data.topics) ? data.topics.map(String) : [],
    outcomes: Array.isArray(data.outcomes) ? data.outcomes.map(String) : [],
    idealFor: typeof data.idealFor === 'string' ? data.idealFor : '',
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
    storagePath: typeof data.storagePath === 'string' ? data.storagePath : '',
    published: Boolean(data.published),
    order: typeof data.order === 'number' ? data.order : 0,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    isFromDb: true,
  };
}

export function subscribePublicCourses(
  onData: (courses: CmsCourse[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(
    collection(db, 'courses'),
    where('published', '==', true),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const courses = snapshot.docs
        .map((d) => mapCourseDoc(d.id, d.data()))
        .sort((a, b) => a.order - b.order);
      onData(courses);
    },
    (error) => {
      if (onError) onError(error);
      else console.error('Courses subscription error:', error);
    }
  );
}

export async function listAllCoursesAdmin(): Promise<CmsCourse[]> {
  try {
    const q = query(collection(db, 'courses'), orderBy('order', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapCourseDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'courses');
  }
}

export async function saveCourse(input: {
  id?: string;
  title: string;
  category: CourseItem['category'];
  level: string;
  mode: string;
  duration: string;
  iconName: CourseItem['iconName'];
  shortDescription: string;
  overview: string;
  topics: string[];
  outcomes: string[];
  idealFor: string;
  published: boolean;
  order: number;
  imageUrl?: string;
  storagePath?: string;
  newFile?: File;
}): Promise<string> {
  let imageUrl = input.imageUrl || '';
  let storagePath = input.storagePath || '';

  let uploadedNewPath = '';
  const previousStoragePath = input.storagePath || '';

  if (input.newFile) {
    const uploaded = await uploadImageToStorage('courses', input.newFile);
    imageUrl = uploaded.imageUrl;
    storagePath = uploaded.storagePath;
    uploadedNewPath = uploaded.storagePath;
  }

  const basePayload = {
    title: input.title.trim().slice(0, 80),
    category: input.category,
    level: input.level.trim().slice(0, 50) || 'Foundation',
    mode: input.mode.trim().slice(0, 60) || 'Classroom & Lab',
    duration: input.duration.trim().slice(0, 60),
    iconName: input.iconName,
    shortDescription: input.shortDescription.trim().slice(0, 280),
    overview: (input.overview.trim() || input.shortDescription.trim()).slice(0, 1200),
    topics: input.topics.map((t) => t.trim()).filter(Boolean).slice(0, 12),
    outcomes: input.outcomes.map((o) => o.trim()).filter(Boolean).slice(0, 10),
    idealFor: input.idealFor.trim().slice(0, 300),
    imageUrl,
    storagePath,
    published: input.published,
    order: Math.max(0, Math.min(10000, Math.round(input.order))),
    updatedAt: serverTimestamp(),
  };

  try {
    if (input.id) {
      await updateDoc(doc(db, 'courses', input.id), basePayload);
      if (uploadedNewPath && previousStoragePath) {
        await deleteStorageFile(previousStoragePath);
      }
      return input.id;
    }
    const created = await addDoc(collection(db, 'courses'), {
      ...basePayload,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    if (uploadedNewPath) await deleteStorageFile(uploadedNewPath);
    handleFirestoreError(
      error,
      input.id ? OperationType.UPDATE : OperationType.CREATE,
      input.id ? `courses/${input.id}` : 'courses'
    );
  }
}

export async function toggleCoursePublished(id: string, published: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'courses', id), {
      published,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `courses/${id}`);
  }
}

export async function deleteCourse(id: string, storagePath?: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'courses', id));
    if (storagePath) await deleteStorageFile(storagePath);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `courses/${id}`);
  }
}

export async function seedDefaultCourses(): Promise<number> {
  try {
    const existing = await getDocs(query(collection(db, 'courses'), limit(1)));
    if (!existing.empty) return 0;

    const batch = writeBatch(db);
    COURSES.forEach((course, idx) => {
      batch.set(doc(db, 'courses', course.id), {
        title: course.title,
        category: course.category,
        level: course.level,
        mode: course.mode,
        duration: '',
        iconName: course.iconName,
        shortDescription: course.shortDescription,
        overview: course.overview,
        topics: course.topics,
        outcomes: course.outcomes,
        idealFor: course.idealFor,
        imageUrl: '',
        storagePath: '',
        published: true,
        order: idx,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
    return COURSES.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'courses');
  }
}

// ============================================================
// Student Reviews (Public Submit Pending, Public Read Approved, Admin Moderate)
// ============================================================

function mapReviewDoc(id: string, data: Record<string, unknown>): CmsReview {
  return {
    id,
    studentName: String(data.studentName || ''),
    course: String(data.course || ''),
    rating: typeof data.rating === 'number' ? data.rating : 5,
    description: String(data.description || ''),
    status: (data.status as CmsReview['status']) || 'pending',
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export function subscribeApprovedReviews(
  onData: (reviews: CmsReview[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(
    collection(db, 'reviews'),
    where('status', '==', 'approved'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const reviews = snapshot.docs
        .map((d) => mapReviewDoc(d.id, d.data()))
        .sort((a, b) => {
          const ta = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : 0;
          const tb = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : 0;
          return tb - ta;
        });
      onData(reviews);
    },
    (error) => {
      if (onError) onError(error);
      else console.error('Approved reviews subscription error:', error);
    }
  );
}

export async function submitPublicReview(input: {
  studentName: string;
  course: string;
  rating: number;
  description: string;
}): Promise<string> {
  const cleanRating = Math.round(Number(input.rating));
  if (cleanRating < 1 || cleanRating > 5) {
    throw new Error('Please choose a rating between 1 and 5 stars.');
  }
  try {
    const created = await addDoc(collection(db, 'reviews'), {
      studentName: input.studentName.trim().slice(0, 80),
      course: input.course.trim().slice(0, 80),
      rating: cleanRating,
      description: input.description.trim().slice(0, 600),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'reviews');
  }
}

export async function listAllReviewsAdmin(): Promise<CmsReview[]> {
  try {
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapReviewDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function updateReviewStatus(
  id: string,
  status: 'pending' | 'approved' | 'rejected'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reviews', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${id}`);
  }
}

export async function deleteReview(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reviews', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
  }
}

// ============================================================
// Student Enquiries (Public Create, Admin Read/Update/Delete)
// ============================================================

function mapEnquiryDoc(id: string, data: Record<string, unknown>): CmsEnquiry {
  return {
    id,
    fullName: String(data.fullName || ''),
    phone: String(data.phone || ''),
    email: String(data.email || ''),
    course: String(data.course || ''),
    message: String(data.message || ''),
    status: data.status === 'contacted' ? 'contacted' : 'new',
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export async function submitPublicEnquiry(input: {
  fullName: string;
  phone: string;
  email: string;
  course: string;
  message: string;
}): Promise<string> {
  try {
    const created = await addDoc(collection(db, 'enquiries'), {
      fullName: input.fullName.trim().slice(0, 100),
      phone: input.phone.trim().slice(0, 20),
      email: input.email.trim().slice(0, 120),
      course: input.course.trim().slice(0, 100),
      message: input.message.trim().slice(0, 1000),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'enquiries');
  }
}

export async function listAllEnquiriesAdmin(): Promise<CmsEnquiry[]> {
  try {
    const q = query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapEnquiryDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enquiries');
  }
}

export async function updateEnquiryStatus(
  id: string,
  status: 'new' | 'contacted'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `enquiries/${id}`);
  }
}

export async function deleteEnquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `enquiries/${id}`);
  }
}

// ============================================================
// Contact & Site Settings
// ============================================================

export function subscribePublicSettings(
  onContact: (data: CmsContactSettings) => void,
  onSite: (data: CmsSiteSettings) => void
) {
  const unsubContact = onSnapshot(
    doc(db, 'settings', 'contact'),
    (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      onContact({
        phoneDisplay: String(d.phoneDisplay || DEFAULT_CONTACT_SETTINGS.phoneDisplay),
        whatsappNumber: String(d.whatsappNumber || DEFAULT_CONTACT_SETTINGS.whatsappNumber),
        email: String(d.email || DEFAULT_CONTACT_SETTINGS.email),
        address: String(d.address || DEFAULT_CONTACT_SETTINGS.address),
        addressShort: String(d.addressShort || DEFAULT_CONTACT_SETTINGS.addressShort),
        mapEmbedUrl: String(d.mapEmbedUrl || DEFAULT_CONTACT_SETTINGS.mapEmbedUrl),
        directionsUrl: String(d.directionsUrl || DEFAULT_CONTACT_SETTINGS.directionsUrl),
        facebookUrl: String(d.facebookUrl || ''),
        instagramUrl: String(d.instagramUrl || ''),
        youtubeUrl: String(d.youtubeUrl || ''),
      });
    },
    (error) => console.error('Contact settings error:', error)
  );

  const unsubSite = onSnapshot(
    doc(db, 'settings', 'site'),
    (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      onSite({
        heroHeading: String(d.heroHeading || DEFAULT_SITE_SETTINGS.heroHeading),
        heroDescription: String(d.heroDescription || DEFAULT_SITE_SETTINGS.heroDescription),
        aboutDescription: String(d.aboutDescription || DEFAULT_SITE_SETTINGS.aboutDescription),
        aboutExtended: String(d.aboutExtended || DEFAULT_SITE_SETTINGS.aboutExtended),
        mission: String(d.mission || DEFAULT_SITE_SETTINGS.mission),
        vision: String(d.vision || DEFAULT_SITE_SETTINGS.vision),
        approach: String(d.approach || DEFAULT_SITE_SETTINGS.approach),
        footerDescription: String(d.footerDescription || DEFAULT_SITE_SETTINGS.footerDescription),
      });
    },
    (error) => console.error('Site settings error:', error)
  );

  return () => {
    unsubContact();
    unsubSite();
  };
}

export async function getContactSettingsAdmin(): Promise<CmsContactSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'contact'));
    if (!snap.exists()) return DEFAULT_CONTACT_SETTINGS;
    const d = snap.data();
    return {
      phoneDisplay: String(d.phoneDisplay || DEFAULT_CONTACT_SETTINGS.phoneDisplay),
      whatsappNumber: String(d.whatsappNumber || DEFAULT_CONTACT_SETTINGS.whatsappNumber),
      email: String(d.email || DEFAULT_CONTACT_SETTINGS.email),
      address: String(d.address || DEFAULT_CONTACT_SETTINGS.address),
      addressShort: String(d.addressShort || DEFAULT_CONTACT_SETTINGS.addressShort),
      mapEmbedUrl: String(d.mapEmbedUrl || DEFAULT_CONTACT_SETTINGS.mapEmbedUrl),
      directionsUrl: String(d.directionsUrl || DEFAULT_CONTACT_SETTINGS.directionsUrl),
      facebookUrl: String(d.facebookUrl || ''),
      instagramUrl: String(d.instagramUrl || ''),
      youtubeUrl: String(d.youtubeUrl || ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/contact');
  }
}

export async function saveContactSettings(input: CmsContactSettings): Promise<void> {
  const mapEmbedUrl = assertSafeHttpUrl(input.mapEmbedUrl, 'Google Maps Embed URL').slice(0, 1000);
  const directionsUrl = assertSafeHttpUrl(input.directionsUrl, 'Google Maps Directions URL').slice(0, 1000);
  const facebookUrl = assertSafeHttpUrl(input.facebookUrl, 'Facebook URL').slice(0, 500);
  const instagramUrl = assertSafeHttpUrl(input.instagramUrl, 'Instagram URL').slice(0, 500);
  const youtubeUrl = assertSafeHttpUrl(input.youtubeUrl, 'YouTube URL').slice(0, 500);

  try {
    await setDoc(doc(db, 'settings', 'contact'), {
      phoneDisplay: input.phoneDisplay.trim().slice(0, 25),
      whatsappNumber: input.whatsappNumber.replace(/\D/g, '').slice(0, 20),
      email: input.email.trim().slice(0, 120),
      address: input.address.trim().slice(0, 300),
      addressShort: input.addressShort.trim().slice(0, 120),
      mapEmbedUrl,
      directionsUrl,
      facebookUrl,
      instagramUrl,
      youtubeUrl,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/contact');
  }
}

export async function getSiteSettingsAdmin(): Promise<CmsSiteSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) return DEFAULT_SITE_SETTINGS;
    const d = snap.data();
    return {
      heroHeading: String(d.heroHeading || DEFAULT_SITE_SETTINGS.heroHeading),
      heroDescription: String(d.heroDescription || DEFAULT_SITE_SETTINGS.heroDescription),
      aboutDescription: String(d.aboutDescription || DEFAULT_SITE_SETTINGS.aboutDescription),
      aboutExtended: String(d.aboutExtended || DEFAULT_SITE_SETTINGS.aboutExtended),
      mission: String(d.mission || DEFAULT_SITE_SETTINGS.mission),
      vision: String(d.vision || DEFAULT_SITE_SETTINGS.vision),
      approach: String(d.approach || DEFAULT_SITE_SETTINGS.approach),
      footerDescription: String(d.footerDescription || DEFAULT_SITE_SETTINGS.footerDescription),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/site');
  }
}

export async function saveSiteSettings(input: CmsSiteSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'site'), {
      heroHeading: input.heroHeading.trim().slice(0, 180),
      heroDescription: input.heroDescription.trim().slice(0, 400),
      aboutDescription: input.aboutDescription.trim().slice(0, 600),
      aboutExtended: input.aboutExtended.trim().slice(0, 1000),
      mission: input.mission.trim().slice(0, 500),
      vision: input.vision.trim().slice(0, 500),
      approach: input.approach.trim().slice(0, 500),
      footerDescription: input.footerDescription.trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/site');
  }
}
