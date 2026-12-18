import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { GalleryPhoto } from '../data/siteData';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface GallerySectionProps {
  photos: GalleryPhoto[];
}

const GALLERY_CATEGORIES = [
  'All Photos',
  'Lab & Classroom',
  'Student Batches',
  'Campus & Events',
  'Official Records',
] as const;

type GalleryFilter = (typeof GALLERY_CATEGORIES)[number];

export default function GallerySection({ photos }: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryFilter>('All Photos');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const { ref, isVisible } = useScrollReveal();

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'All Photos') return photos;
    return photos.filter((photo) => photo.category === activeCategory);
  }, [activeCategory, photos]);

  const standardPhotos = useMemo(() => {
    if (activeCategory !== 'All Photos') return filteredPhotos;
    return filteredPhotos.filter((photo) => photo.category !== 'Official Records');
  }, [activeCategory, filteredPhotos]);

  const recordPhotos = useMemo(() => {
    if (activeCategory !== 'All Photos') return [];
    return filteredPhotos.filter((photo) => photo.category === 'Official Records');
  }, [activeCategory, filteredPhotos]);

  const activePhoto: GalleryPhoto | null =
    lightboxIndex !== null && filteredPhotos[lightboxIndex]
      ? filteredPhotos[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, filteredPhotos.length]);

  const openLightboxForPhoto = (photoId: string) => {
    const idx = filteredPhotos.findIndex((p) => p.id === photoId);
    if (idx >= 0) setLightboxIndex(idx);
  };

  const renderCard = (photo: GalleryPhoto, aspectClass: string) => {
    const isContainDark = photo.layout === 'contain-dark';
    const isContainLight = photo.layout === 'contain-light';
    const isRotated = photo.rotate === -90;

    return (
      <button
        key={photo.id}
        type="button"
        onClick={() => openLightboxForPhoto(photo.id)}
        className={`group relative overflow-hidden rounded-2xl border border-[#dde6f2] text-left shadow-[0_8px_24px_-18px_rgba(11,27,59,0.22)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#3b82f6] hover:shadow-[0_22px_45px_-20px_rgba(29,78,216,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8] cursor-pointer ${aspectClass} ${
          isContainDark
            ? 'bg-[#1b2b7a]'
            : isContainLight
              ? 'bg-white'
              : 'bg-[#0b1b3b]'
        }`}
      >
        <div className="flex h-full w-full items-center justify-center overflow-hidden">
          {isRotated ? (
            <img
              src={photo.src}
              alt={`${photo.title} – ANU Technologies Narsipatnam`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-[145%] w-[145%] max-w-none -rotate-90 object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
            />
          ) : (
            <img
              src={photo.src}
              alt={`${photo.title} – ANU Technologies Narsipatnam`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className={`h-full w-full transition-transform duration-500 ease-out ${
                isContainDark || isContainLight
                  ? 'object-contain p-3 sm:p-4 group-hover:scale-[1.04]'
                  : `object-cover ${
                      photo.objectPosition || 'object-center'
                    } group-hover:scale-[1.07]`
              }`}
            />
          )}
        </div>

        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061026]/85 via-[#061026]/20 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-300 group-hover:opacity-100"
          aria-hidden="true"
        >
          <span className="inline-flex h-12 w-12 scale-90 items-center justify-center rounded-full border border-white/30 bg-[#0b1b3b]/75 text-white shadow-lg backdrop-blur-xs transition-transform duration-300 group-hover:scale-100">
            <Expand className="h-5 w-5" />
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 transition-transform duration-300 ease-out group-hover:translate-y-[-2px]">
          <p className="text-[11px] font-medium text-blue-200/95">
            {photo.category}
          </p>
          <p className="mt-0.5 truncate font-display text-[15px] font-semibold leading-snug text-white">
            {photo.title}
          </p>
        </div>
      </button>
    );
  };

  return (
    <section id="gallery" className="bg-[#f4f7fc] py-20 sm:py-24">
      <div
        ref={ref}
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold tracking-wide text-[#1d4ed8]">
              Campus Gallery
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-bold leading-[1.18] tracking-[-0.02em] text-[#0b1b3b] [text-wrap:balance]">
              Our Infrastructure &amp; Learning Environment
            </h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-slate-600 sm:text-[16px]">
              Real photographs from our computer lab, classroom batches, campus
              exterior, student moments, and official institute records. Hover to
              preview or click any photo to enlarge.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[#dde6f2] bg-white p-1.5"
            role="tablist"
            aria-label="Filter gallery photographs"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveCategory(category);
                    setLightboxIndex(null);
                  }}
                  className={`rounded-lg px-3 py-2 text-[13px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0b1b3b] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-[#f4f7fc] hover:text-[#0b1b3b]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {standardPhotos.map((photo) =>
            renderCard(
              photo,
              photo.category === 'Official Records'
                ? 'aspect-[16/10]'
                : 'aspect-[4/3]'
            )
          )}
        </div>

        {recordPhotos.length > 0 && (
          <div className="mt-10 border-t border-[#dde6f2] pt-8">
            <h3 className="font-display text-[17px] font-semibold text-[#0b1b3b]">
              Official Banner &amp; Certificate Records
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
              {recordPhotos.map((photo) => renderCard(photo, 'aspect-[16/10]'))}
            </div>
          </div>
        )}
      </div>

      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#061026]/95 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
        >
          <div
            className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 pb-4 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="text-[12px] text-blue-300 tabular-nums">
                {lightboxIndex + 1} / {filteredPhotos.length}
                <span className="mx-2 text-white/30" aria-hidden="true">
                  ·
                </span>
                {activePhoto.category}
              </p>
              <h3 className="truncate font-display text-[18px] font-semibold text-white">
                {activePhoto.title}
              </h3>
            </div>

            <button
              type="button"
              aria-label="Close lightbox"
              onClick={() => setLightboxIndex(null)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Previous photograph"
              onClick={() =>
                setLightboxIndex(
                  (lightboxIndex - 1 + filteredPhotos.length) %
                    filteredPhotos.length
                )
              }
              className="absolute left-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0b1b3b]/85 text-white transition-colors hover:bg-[#1d4ed8] cursor-pointer sm:left-2"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex h-full w-full items-center justify-center overflow-hidden px-12 sm:px-16">
              {activePhoto.rotate === -90 ? (
                <img
                  src={activePhoto.src}
                  alt={activePhoto.title}
                  className="max-h-[62vw] max-w-[68vh] sm:max-h-[70vh] sm:max-w-[70vh] -rotate-90 rounded-lg object-contain shadow-2xl"
                />
              ) : (
                <img
                  src={activePhoto.src}
                  alt={activePhoto.title}
                  className="max-h-[74vh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
                />
              )}
            </div>

            <button
              type="button"
              aria-label="Next photograph"
              onClick={() =>
                setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
              }
              className="absolute right-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0b1b3b]/85 text-white transition-colors hover:bg-[#1d4ed8] cursor-pointer sm:right-2"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <p
            className="mx-auto mt-4 max-w-3xl text-center text-[14px] leading-relaxed text-blue-100/85"
            onClick={(e) => e.stopPropagation()}
          >
            {activePhoto.caption}
          </p>
        </div>
      )}
    </section>
  );
}
