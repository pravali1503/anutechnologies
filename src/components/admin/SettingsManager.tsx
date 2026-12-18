import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { getFriendlyErrorMessage } from '../../lib/firebase';
import {
  CmsContactSettings,
  CmsSiteSettings,
  saveContactSettings,
  saveSiteSettings,
} from '../../services/cmsService';

interface ContactSettingsManagerProps {
  initialData: CmsContactSettings;
  loading: boolean;
  onSaved: (next: CmsContactSettings) => void;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function ContactSettingsManager({
  initialData,
  loading,
  onSaved,
  onNotify,
}: ContactSettingsManagerProps) {
  const [form, setForm] = useState<CmsContactSettings>(initialData);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveContactSettings(form);
      onSaved(form);
      onNotify(
        'success',
        'Contact information updated across the live website.'
      );
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-[#dde6f2] bg-white py-16">
        <Loader2 className="h-6 w-6 animate-spin text-[#1d4ed8]" />
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-[#dde6f2] bg-white p-6 sm:p-8"
    >
      <div>
        <h2 className="font-display text-[20px] font-bold text-[#0b1b3b]">
          Contact Information
        </h2>
        <p className="mt-1 text-[13px] text-slate-600">
          Updates here reflect automatically in the Hero, Contact section,
          Google Map, Floating WhatsApp button, and Footer.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-[13px] font-semibold text-[#0b1b3b]">
            Phone Number
          </label>
          <input
            type="text"
            required
            maxLength={25}
            value={form.phoneDisplay}
            onChange={(e) => setForm({ ...form, phoneDisplay: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#0b1b3b]">
            WhatsApp Number (with country code, e.g. 919010098230)
          </label>
          <input
            type="text"
            required
            maxLength={20}
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#0b1b3b]">
            Email Address
          </label>
          <input
            type="email"
            required
            maxLength={120}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#0b1b3b]">
            Short Location Label (shown in Hero)
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={form.addressShort}
            onChange={(e) => setForm({ ...form, addressShort: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
          />
        </div>
      </div>

      <div>
        <label className="block text-[13px] font-semibold text-[#0b1b3b]">
          Full Institute Address
        </label>
        <textarea
          rows={2}
          required
          maxLength={300}
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="mt-1.5 w-full resize-none rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-[13px] font-semibold text-[#0b1b3b]">
            Google Maps Embed URL
          </label>
          <input
            type="url"
            maxLength={1000}
            value={form.mapEmbedUrl}
            onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[13px] outline-none focus:border-[#1d4ed8]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#0b1b3b]">
            Google Maps Directions URL
          </label>
          <input
            type="url"
            maxLength={1000}
            value={form.directionsUrl}
            onChange={(e) => setForm({ ...form, directionsUrl: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[13px] outline-none focus:border-[#1d4ed8]"
          />
        </div>
      </div>

      <div className="border-t border-[#ecf1f8] pt-5">
        <h3 className="font-display text-[15px] font-semibold text-[#0b1b3b]">
          Social Media Links (optional)
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[12px] font-semibold text-slate-600">
              Facebook URL
            </label>
            <input
              type="url"
              maxLength={500}
              placeholder="https://facebook.com/..."
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#cfdbe9] px-3 py-2 text-[13px] outline-none focus:border-[#1d4ed8]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-slate-600">
              Instagram URL
            </label>
            <input
              type="url"
              maxLength={500}
              placeholder="https://instagram.com/..."
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#cfdbe9] px-3 py-2 text-[13px] outline-none focus:border-[#1d4ed8]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-slate-600">
              YouTube URL
            </label>
            <input
              type="url"
              maxLength={500}
              placeholder="https://youtube.com/..."
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#cfdbe9] px-3 py-2 text-[13px] outline-none focus:border-[#1d4ed8]"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1d4ed8] px-6 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? 'Saving...' : 'Save Contact Information'}
        </button>
      </div>
    </form>
  );
}

interface SiteSettingsManagerProps {
  initialData: CmsSiteSettings;
  loading: boolean;
  onSaved: (next: CmsSiteSettings) => void;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function SiteSettingsManager({
  initialData,
  loading,
  onSaved,
  onNotify,
}: SiteSettingsManagerProps) {
  const [form, setForm] = useState<CmsSiteSettings>(initialData);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(form);
      onSaved(form);
      onNotify('success', 'Website content updated on the live site.');
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-[#dde6f2] bg-white py-16">
        <Loader2 className="h-6 w-6 animate-spin text-[#1d4ed8]" />
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-[#dde6f2] bg-white p-6 sm:p-8"
    >
      <div>
        <h2 className="font-display text-[20px] font-bold text-[#0b1b3b]">
          Website Settings &amp; Content
        </h2>
        <p className="mt-1 text-[13px] text-slate-600">
          Update homepage headings, About Us copy, Mission, Vision, Approach,
          and Footer tagline without editing code.
        </p>
      </div>

      <div>
        <label className="block text-[13px] font-semibold text-[#0b1b3b]">
          Homepage Heading
        </label>
        <input
          type="text"
          required
          minLength={5}
          maxLength={180}
          value={form.heroHeading}
          onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold text-[#0b1b3b]">
          Homepage Description
        </label>
        <textarea
          rows={3}
          required
          minLength={10}
          maxLength={400}
          value={form.heroDescription}
          onChange={(e) =>
            setForm({ ...form, heroDescription: e.target.value })
          }
          className="mt-1.5 w-full resize-none rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-[13px] font-semibold text-[#0b1b3b]">
            About Us Lead Paragraph
          </label>
          <textarea
            rows={4}
            required
            minLength={10}
            maxLength={600}
            value={form.aboutDescription}
            onChange={(e) =>
              setForm({ ...form, aboutDescription: e.target.value })
            }
            className="mt-1.5 w-full resize-none rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#0b1b3b]">
            About Us Extended Paragraph
          </label>
          <textarea
            rows={4}
            maxLength={1000}
            value={form.aboutExtended}
            onChange={(e) =>
              setForm({ ...form, aboutExtended: e.target.value })
            }
            className="mt-1.5 w-full resize-none rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div>
          <label className="block text-[13px] font-semibold text-[#0b1b3b]">
            Our Mission
          </label>
          <textarea
            rows={4}
            required
            minLength={10}
            maxLength={500}
            value={form.mission}
            onChange={(e) => setForm({ ...form, mission: e.target.value })}
            className="mt-1.5 w-full resize-none rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#0b1b3b]">
            Our Vision
          </label>
          <textarea
            rows={4}
            required
            minLength={10}
            maxLength={500}
            value={form.vision}
            onChange={(e) => setForm({ ...form, vision: e.target.value })}
            className="mt-1.5 w-full resize-none rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#0b1b3b]">
            Our Approach
          </label>
          <textarea
            rows={4}
            maxLength={500}
            value={form.approach}
            onChange={(e) => setForm({ ...form, approach: e.target.value })}
            className="mt-1.5 w-full resize-none rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
          />
        </div>
      </div>

      <div>
        <label className="block text-[13px] font-semibold text-[#0b1b3b]">
          Footer Description
        </label>
        <textarea
          rows={2}
          required
          minLength={10}
          maxLength={400}
          value={form.footerDescription}
          onChange={(e) =>
            setForm({ ...form, footerDescription: e.target.value })
          }
          className="mt-1.5 w-full resize-none rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#1d4ed8]"
        />
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1d4ed8] px-6 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? 'Saving...' : 'Save Website Settings'}
        </button>
      </div>
    </form>
  );
}
