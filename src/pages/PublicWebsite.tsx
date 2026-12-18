import { useEffect, useMemo, useState } from 'react';
import AboutSection from '../components/AboutSection';
import ContactSection from '../components/ContactSection';
import CoursesSection from '../components/CoursesSection';
import FloatingControls from '../components/FloatingControls';
import Footer from '../components/Footer';
import GallerySection from '../components/GallerySection';
import Hero from '../components/Hero';
import LearningJourney from '../components/LearningJourney';
import Navbar from '../components/Navbar';
import TestimonialsSection from '../components/TestimonialsSection';
import WhyChooseUs from '../components/WhyChooseUs';
import {
  COURSES,
  CourseItem,
  GALLERY_PHOTOS,
  GalleryPhoto,
} from '../data/siteData';
import {
  CmsContactSettings,
  CmsCourse,
  CmsGalleryPhoto,
  CmsReview,
  CmsSiteSettings,
  DEFAULT_CONTACT_SETTINGS,
  DEFAULT_SITE_SETTINGS,
  subscribeApprovedReviews,
  subscribePublicCourses,
  subscribePublicGallery,
  subscribePublicSettings,
} from '../services/cmsService';

const DEFAULT_CMS_COURSES: CmsCourse[] = COURSES.map((course, idx) => ({
  ...course,
  duration: '',
  imageUrl: '',
  published: true,
  order: idx,
}));

export default function PublicWebsite() {
  const [selectedCourseModal, setSelectedCourseModal] =
    useState<CourseItem | null>(null);
  const [prefilledCourse, setPrefilledCourse] = useState('');
  const [focusTrigger, setFocusTrigger] = useState(0);

  const [dbGallery, setDbGallery] = useState<CmsGalleryPhoto[] | null>(null);
  const [dbCourses, setDbCourses] = useState<CmsCourse[] | null>(null);
  const [approvedReviews, setApprovedReviews] = useState<CmsReview[]>([]);
  const [contactSettings, setContactSettings] = useState<CmsContactSettings>(
    DEFAULT_CONTACT_SETTINGS
  );
  const [siteSettings, setSiteSettings] = useState<CmsSiteSettings>(
    DEFAULT_SITE_SETTINGS
  );

  useEffect(() => {
    document.title =
      'ANU Technologies | Computer Training Institute in Narsipatnam';
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) robotsMeta.setAttribute('content', 'index, follow');
    const canonicalUrl = `${window.location.origin}/`;
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) canonicalLink.setAttribute('href', canonicalUrl);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);
  }, []);

  useEffect(() => {
    const unsubGallery = subscribePublicGallery(
      (photos) => setDbGallery(photos),
      () => setDbGallery([])
    );
    const unsubCourses = subscribePublicCourses(
      (courses) => setDbCourses(courses),
      () => setDbCourses([])
    );
    const unsubReviews = subscribeApprovedReviews(
      (reviews) => setApprovedReviews(reviews),
      () => setApprovedReviews([])
    );
    const unsubSettings = subscribePublicSettings(
      (contact) => setContactSettings(contact),
      (site) => setSiteSettings(site)
    );

    return () => {
      unsubGallery();
      unsubCourses();
      unsubReviews();
      unsubSettings();
    };
  }, []);

  const galleryPhotos: GalleryPhoto[] = useMemo(() => {
    if (dbGallery && dbGallery.length > 0) return dbGallery;
    return GALLERY_PHOTOS;
  }, [dbGallery]);

  const activeCourses: CmsCourse[] = useMemo(() => {
    if (dbCourses && dbCourses.length > 0) return dbCourses;
    return DEFAULT_CMS_COURSES;
  }, [dbCourses]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleEnquireClick = () => {
    scrollToSection('contact');
    setFocusTrigger((prev) => prev + 1);
  };

  const handleEnquireForCourse = (courseTitle: string) => {
    setPrefilledCourse(courseTitle);
    scrollToSection('contact');
    setFocusTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar onEnquireClick={handleEnquireClick} />

      <main>
        <Hero
          siteSettings={siteSettings}
          contactSettings={contactSettings}
          onExploreCourses={() => scrollToSection('courses')}
          onContactClick={handleEnquireClick}
        />
        <AboutSection
          siteSettings={siteSettings}
          courseCount={activeCourses.length}
        />
        <CoursesSection
          courses={activeCourses}
          selectedCourseModal={selectedCourseModal}
          onSelectCourse={setSelectedCourseModal}
          onEnquireForCourse={handleEnquireForCourse}
        />
        <LearningJourney />
        <WhyChooseUs />
        <GallerySection photos={galleryPhotos} />
        <TestimonialsSection reviews={approvedReviews} courses={activeCourses} />
        <ContactSection
          courses={activeCourses}
          contactSettings={contactSettings}
          prefilledCourse={prefilledCourse}
          focusTrigger={focusTrigger}
        />
      </main>

      <Footer
        courses={activeCourses}
        contactSettings={contactSettings}
        siteSettings={siteSettings}
        onSelectCourse={(course) => setSelectedCourseModal(course)}
      />
      <FloatingControls whatsappNumber={contactSettings.whatsappNumber} />
    </div>
  );
}
