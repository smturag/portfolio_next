'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import Field from '@/components/admin/Field';
import Repeater from '@/components/admin/Repeater';
import UploadField from '@/components/admin/UploadField';
import Toggle from '@/components/admin/Toggle';
import styles from '@/components/admin/Admin.module.css';

const TABS = [
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'site', label: 'Site copy', icon: 'settings' },
  { id: 'services', label: 'Services', icon: 'layers', collection: 'services' },
  { id: 'experience', label: 'Experience', icon: 'briefcase', collection: 'experience' },
  { id: 'education', label: 'Education', icon: 'graduation', collection: 'education' },
  { id: 'skills', label: 'Skills', icon: 'terminal', collection: 'skills' },
  { id: 'projects', label: 'Projects', icon: 'globe', collection: 'projects' },
];

/** Generates an id for a newly added entry. */
const newId = (prefix) => `${prefix}-${Date.now().toString(36)}`;

const toLines = (value) => (Array.isArray(value) ? value.join('\n') : '');
const fromLines = (value) =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

const toCsv = (value) => (Array.isArray(value) ? value.join(', ') : (value ?? ''));
const fromCsv = (value) =>
  value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

export default function AdminPage() {
  const router = useRouter();

  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const statusTimer = useRef(null);

  const showStatus = useCallback((next) => {
    setStatus(next);
    clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatus(null), 5000);
  }, []);

  // --- load ----------------------------------------------------------------
  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/portfolio', { cache: 'no-store' });
      if (!response.ok) throw new Error('Request failed');
      setData(await response.json());
      setDirty(false);
      setLoadError('');
    } catch {
      setLoadError('Could not load the portfolio content. Please refresh to try again.');
    }
  }, []);

  useEffect(() => {
    load();
    return () => clearTimeout(statusTimer.current);
  }, [load]);

  // Warn before losing unsaved edits.
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // --- mutate --------------------------------------------------------------
  /** Replaces one top-level key, e.g. `set('projects', next)`. */
  const set = useCallback((key, value) => {
    setData((current) => (current ? { ...current, [key]: value } : current));
    setDirty(true);
  }, []);

  /** Patches a field inside `personal` or `siteSettings`. */
  const setIn = useCallback((key, field, value) => {
    setData((current) =>
      current ? { ...current, [key]: { ...current[key], [field]: value } } : current
    );
    setDirty(true);
  }, []);

  const setSocial = useCallback((network, value) => {
    setData((current) =>
      current
        ? {
            ...current,
            siteSettings: {
              ...current.siteSettings,
              socials: { ...(current.siteSettings?.socials ?? {}), [network]: value },
            },
          }
        : current
    );
    setDirty(true);
  }, []);

  // --- save / sign out -----------------------------------------------------
  const save = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json().catch(() => ({}));

      if (response.ok && result.success) {
        setDirty(false);
        showStatus({ type: 'success', text: 'Saved. The live site is updated.' });
      } else if (response.status === 401) {
        showStatus({ type: 'error', text: 'Your session expired. Please sign in again.' });
        router.replace('/login');
      } else {
        showStatus({ type: 'error', text: result.error || 'Could not save the changes.' });
      }
    } catch {
      showStatus({ type: 'error', text: 'Could not save — the server did not respond.' });
    } finally {
      setSaving(false);
    }
  };

  const signOut = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    router.replace('/login');
    router.refresh();
  };

  // Categories already in use, offered as autocomplete on the skill editor.
  const categories = useMemo(
    () => [...new Set((data?.skills ?? []).map((s) => s.category).filter(Boolean))],
    [data]
  );

  const counts = useMemo(() => {
    if (!data) return {};
    return Object.fromEntries(
      TABS.filter((tab) => tab.collection).map((tab) => [tab.id, data[tab.collection]?.length ?? 0])
    );
  }, [data]);

  // --- states --------------------------------------------------------------
  if (loadError) {
    return (
      <div className={`shell ${styles.centered}`}>
        <p className="notice notice--error">
          <Icon name="alert" size="1rem" />
          {loadError}
        </p>
        <button type="button" className="btn btn--ghost" onClick={load}>
          <Icon name="refresh" />
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={`shell ${styles.centered}`}>
        <span className={styles.spinner} aria-hidden="true" />
        <p className="muted">Loading content…</p>
      </div>
    );
  }

  const personal = data.personal ?? {};
  const site = data.siteSettings ?? {};
  const socials = site.socials ?? {};

  return (
    <div className={`shell ${styles.page}`}>
      <header className={styles.topbar}>
        <div className={styles.topbarText}>
          <span className="eyebrow">Content admin</span>
          <h1 className={styles.topbarTitle}>Edit the portfolio</h1>
          <p className={styles.topbarMeta}>
            {dirty ? (
              <>
                <span className={styles.dirtyDot} aria-hidden="true" /> Unsaved changes
              </>
            ) : (
              'All changes saved'
            )}
          </p>
        </div>

        <div className={styles.topbarActions}>
          <button
            type="button"
            className="btn btn--primary"
            onClick={save}
            disabled={saving || !dirty}
          >
            <Icon name="save" />
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
            <Icon name="arrowUpRight" />
            View site
          </a>
          <button type="button" className="btn btn--quiet" onClick={signOut}>
            <Icon name="logout" />
            Sign out
          </button>
        </div>
      </header>

      <div className={styles.tabs} role="tablist" aria-label="Content sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            className={styles.tab}
            onClick={() => setActiveTab(tab.id)}
          >
            <Icon name={tab.icon} size="0.95rem" />
            {tab.label}
            {tab.collection ? <span className={styles.tabCount}>{counts[tab.id]}</span> : null}
          </button>
        ))}
      </div>

      {/* ---------------------------------------------------------------- */}
      {activeTab === 'profile' ? (
        <section
          id="panel-profile"
          role="tabpanel"
          aria-labelledby="tab-profile"
          className={styles.panel}
        >
          <div className={styles.group}>
            <header className={styles.groupHeader}>
              <h2 className={styles.groupTitle}>
                <Icon name="file" size="1rem" />
                Documents & portrait
              </h2>
              <p className={styles.groupHint}>
                Uploading replaces the live file immediately — no save needed.
              </p>
            </header>

            <UploadField
              label="Résumé / CV"
              value={personal.resumeUrl}
              onChange={(url) => setIn('personal', 'resumeUrl', url)}
              uploadType="resume"
              accept=".pdf,.doc,.docx"
              preview="file"
              hint="PDF, DOC or DOCX, up to 8 MB."
              onStatus={showStatus}
            />

            <UploadField
              label="Portrait"
              value={personal.avatar}
              onChange={(url) => setIn('personal', 'avatar', url)}
              uploadType="avatar"
              accept="image/*"
              hint="A portrait image — 4:5 works best. JPG, PNG, WebP or AVIF."
              onStatus={showStatus}
            />
          </div>

          <div className={styles.group}>
            <header className={styles.groupHeader}>
              <h2 className={styles.groupTitle}>
                <Icon name="user" size="1rem" />
                Details
              </h2>
            </header>

            <div className={styles.rows2}>
              <Field
                label="Full name"
                value={personal.name}
                onChange={(v) => setIn('personal', 'name', v)}
              />
              <Field
                label="Email"
                type="email"
                value={personal.email}
                onChange={(v) => setIn('personal', 'email', v)}
              />
              <Field
                label="Phone"
                value={personal.phone}
                onChange={(v) => setIn('personal', 'phone', v)}
              />
              <Field
                label="Location"
                value={personal.location}
                onChange={(v) => setIn('personal', 'location', v)}
              />
            </div>

            <Field
              label="Rotating hero roles"
              value={toCsv(personal.titles)}
              onChange={(v) => setIn('personal', 'titles', fromCsv(v))}
              hint="Comma separated. These type out one after another under your name."
            />

            <Field
              label="Hero subtitle"
              multiline
              rows={3}
              value={personal.heroSubtitle}
              onChange={(v) => setIn('personal', 'heroSubtitle', v)}
            />

            <Field
              label="Biography"
              multiline
              rows={7}
              value={personal.bio}
              onChange={(v) => setIn('personal', 'bio', v)}
              hint="Shown in the About section. Leave a blank line to start a new paragraph."
            />
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------------- */}
      {activeTab === 'site' ? (
        <section
          id="panel-site"
          role="tabpanel"
          aria-labelledby="tab-site"
          className={styles.panel}
        >
          <div className={styles.group}>
            <header className={styles.groupHeader}>
              <h2 className={styles.groupTitle}>
                <Icon name="settings" size="1rem" />
                Section headings
              </h2>
              <p className={styles.groupHint}>The eyebrow and title above each section.</p>
            </header>

            <div className={styles.rows2}>
              <Field
                label="Brand name"
                value={site.brandName}
                onChange={(v) => setIn('siteSettings', 'brandName', v)}
              />
              <Field
                label="Hero greeting"
                value={site.heroGreeting}
                onChange={(v) => setIn('siteSettings', 'heroGreeting', v)}
              />
              <Field
                label="About eyebrow"
                value={site.aboutSubtitle}
                onChange={(v) => setIn('siteSettings', 'aboutSubtitle', v)}
              />
              <Field
                label="About title"
                value={site.aboutTitle}
                onChange={(v) => setIn('siteSettings', 'aboutTitle', v)}
              />
              <Field
                label="Services eyebrow"
                value={site.servicesSubtitle}
                onChange={(v) => setIn('siteSettings', 'servicesSubtitle', v)}
              />
              <Field
                label="Services title"
                value={site.servicesTitle}
                onChange={(v) => setIn('siteSettings', 'servicesTitle', v)}
              />
              <Field
                label="Experience eyebrow"
                value={site.resumeSubtitle}
                onChange={(v) => setIn('siteSettings', 'resumeSubtitle', v)}
              />
              <Field
                label="Experience title"
                value={site.resumeTitle}
                onChange={(v) => setIn('siteSettings', 'resumeTitle', v)}
              />
              <Field
                label="Projects eyebrow"
                value={site.projectsSubtitle}
                onChange={(v) => setIn('siteSettings', 'projectsSubtitle', v)}
              />
              <Field
                label="Projects title"
                value={site.projectsTitle}
                onChange={(v) => setIn('siteSettings', 'projectsTitle', v)}
              />
            </div>

            <Field
              label="Footer line"
              value={site.footerText}
              onChange={(v) => setIn('siteSettings', 'footerText', v)}
            />
          </div>

          <div className={styles.group}>
            <header className={styles.groupHeader}>
              <h2 className={styles.groupTitle}>
                <Icon name="globe" size="1rem" />
                Social links
              </h2>
              <p className={styles.groupHint}>Leave a field empty to hide that link.</p>
            </header>

            <div className={styles.rows2}>
              {['github', 'linkedin', 'facebook', 'twitter'].map((network) => (
                <Field
                  key={network}
                  label={network}
                  type="url"
                  placeholder="https://…"
                  value={socials[network]}
                  onChange={(v) => setSocial(network, v)}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------------- */}
      {activeTab === 'services' ? (
        <section
          id="panel-services"
          role="tabpanel"
          aria-labelledby="tab-services"
          className={styles.panel}
        >
          <div className={styles.group}>
            <header className={styles.groupHeader}>
              <h2 className={styles.groupTitle}>
                <Icon name="layers" size="1rem" />
                Services
              </h2>
            </header>

            <Repeater
              items={data.services ?? []}
              onChange={(next) => set('services', next)}
              createItem={() => ({ id: newId('srv'), icon: 'Web', title: '', description: '' })}
              itemLabel={(item) => item.title}
              addLabel="Add a service"
              emptyLabel="No services yet."
              renderItem={(item, patch) => (
                <>
                  <div className={styles.rows2}>
                    <Field label="Title" value={item.title} onChange={(v) => patch({ title: v })} />
                    <Field
                      label="Icon keyword"
                      value={item.icon}
                      onChange={(v) => patch({ icon: v })}
                      hint="web, mobile, backend, devops or design."
                    />
                  </div>
                  <Field
                    label="Description"
                    multiline
                    rows={3}
                    value={item.description}
                    onChange={(v) => patch({ description: v })}
                  />
                </>
              )}
            />
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------------- */}
      {activeTab === 'experience' ? (
        <section
          id="panel-experience"
          role="tabpanel"
          aria-labelledby="tab-experience"
          className={styles.panel}
        >
          <div className={styles.group}>
            <header className={styles.groupHeader}>
              <h2 className={styles.groupTitle}>
                <Icon name="briefcase" size="1rem" />
                Work experience
              </h2>
              <p className={styles.groupHint}>Listed newest first on the site.</p>
            </header>

            <Repeater
              items={data.experience ?? []}
              onChange={(next) => set('experience', next)}
              createItem={() => ({
                id: newId('exp'),
                year: '',
                title: '',
                company: '',
                companyUrl: '',
                location: '',
                technologies: '',
                responsibilities: [],
                liveProjects: [],
              })}
              itemLabel={(item) => [item.title, item.company].filter(Boolean).join(' · ')}
              addLabel="Add a role"
              emptyLabel="No roles yet."
              renderItem={(item, patch) => (
                <>
                  <div className={styles.rows2}>
                    <Field
                      label="Job title"
                      value={item.title}
                      onChange={(v) => patch({ title: v })}
                    />
                    <Field
                      label="Company"
                      value={item.company}
                      onChange={(v) => patch({ company: v })}
                    />
                    <Field
                      label="Company URL"
                      type="url"
                      value={item.companyUrl}
                      onChange={(v) => patch({ companyUrl: v })}
                    />
                    <Field
                      label="Period"
                      value={item.year}
                      onChange={(v) => patch({ year: v })}
                      hint="For example: 2024 — Present"
                    />
                    <Field
                      label="Location"
                      value={item.location}
                      onChange={(v) => patch({ location: v })}
                    />
                    <Field
                      label="Technologies"
                      value={toCsv(item.technologies)}
                      onChange={(v) => patch({ technologies: v })}
                      hint="Comma separated."
                    />
                  </div>

                  <Field
                    label="Responsibilities"
                    multiline
                    rows={6}
                    value={toLines(item.responsibilities)}
                    onChange={(v) => patch({ responsibilities: fromLines(v) })}
                    hint="One bullet per line."
                  />

                  <Field
                    label="Shipped links"
                    multiline
                    rows={4}
                    value={(item.liveProjects ?? [])
                      .map((p) => `${p.name ?? ''} | ${p.url ?? ''}`)
                      .join('\n')}
                    onChange={(v) =>
                      patch({
                        liveProjects: fromLines(v).map((line) => {
                          const [name, url = ''] = line.split('|');
                          return { name: name.trim(), url: url.trim() || '#' };
                        }),
                      })
                    }
                    hint="One per line, as: Name | https://url"
                  />
                </>
              )}
            />
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------------- */}
      {activeTab === 'education' ? (
        <section
          id="panel-education"
          role="tabpanel"
          aria-labelledby="tab-education"
          className={styles.panel}
        >
          <div className={styles.group}>
            <header className={styles.groupHeader}>
              <h2 className={styles.groupTitle}>
                <Icon name="graduation" size="1rem" />
                Education
              </h2>
            </header>

            <Repeater
              items={data.education ?? []}
              onChange={(next) => set('education', next)}
              createItem={() => ({
                id: newId('edu'),
                year: '',
                background: '',
                institute: '',
                location: '',
              })}
              itemLabel={(item) => item.background}
              addLabel="Add an entry"
              emptyLabel="No education entries yet."
              renderItem={(item, patch) => (
                <div className={styles.rows2}>
                  <Field
                    label="Qualification"
                    value={item.background}
                    onChange={(v) => patch({ background: v })}
                  />
                  <Field
                    label="Institute"
                    value={item.institute}
                    onChange={(v) => patch({ institute: v })}
                  />
                  <Field label="Years" value={item.year} onChange={(v) => patch({ year: v })} />
                  <Field
                    label="Location"
                    value={item.location}
                    onChange={(v) => patch({ location: v })}
                  />
                </div>
              )}
            />
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------------- */}
      {activeTab === 'skills' ? (
        <section
          id="panel-skills"
          role="tabpanel"
          aria-labelledby="tab-skills"
          className={styles.panel}
        >
          <div className={styles.group}>
            <header className={styles.groupHeader}>
              <h2 className={styles.groupTitle}>
                <Icon name="terminal" size="1rem" />
                Technical stack
              </h2>
              <p className={styles.groupHint}>Also feeds the scrolling strip under the hero.</p>
            </header>

            <Repeater
              items={data.skills ?? []}
              onChange={(next) => set('skills', next)}
              createItem={() => ({
                id: newId('sk'),
                name: '',
                category: categories[0] ?? 'Backend',
                level: '',
              })}
              itemLabel={(item) => [item.category, item.name].filter(Boolean).join(' / ')}
              addLabel="Add a technology"
              emptyLabel="No technologies yet."
              renderItem={(item, patch) => (
                <div className={styles.rows3}>
                  <Field
                    label="Technology"
                    value={item.name}
                    onChange={(v) => patch({ name: v })}
                  />
                  <Field
                    label="Category"
                    value={item.category}
                    onChange={(v) => patch({ category: v })}
                    list="stack-categories"
                    hint="Groups the stack section."
                  />
                  <Field
                    label="Level (optional)"
                    value={item.level}
                    onChange={(v) => patch({ level: v })}
                    hint="Expert and Specialist get the accent dot."
                  />
                </div>
              )}
            />
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------------- */}
      {activeTab === 'projects' ? (
        <section
          id="panel-projects"
          role="tabpanel"
          aria-labelledby="tab-projects"
          className={styles.panel}
        >
          <div className={styles.group}>
            <header className={styles.groupHeader}>
              <h2 className={styles.groupTitle}>
                <Icon name="globe" size="1rem" />
                Projects
              </h2>
              <p className={styles.groupHint}>
                The first published project is the featured card. Drafts stay hidden.
              </p>
            </header>

            <Repeater
              items={data.projects ?? []}
              onChange={(next) => set('projects', next)}
              createItem={() => ({
                id: newId('prj'),
                title: '',
                description: '',
                tags: [],
                image: '',
                link: '',
                draft: true,
              })}
              itemLabel={(item) => `${item.title || 'Untitled'}${item.draft ? '  — draft' : ''}`}
              addLabel="Add a project"
              emptyLabel="No projects yet."
              renderItem={(item, patch) => (
                <>
                  <Toggle
                    label="Published"
                    description={
                      item.draft
                        ? 'Draft — hidden from the live site.'
                        : 'Visible on the live site.'
                    }
                    checked={!item.draft}
                    onChange={(on) => patch({ draft: !on })}
                  />

                  <div className={styles.rows2}>
                    <Field label="Title" value={item.title} onChange={(v) => patch({ title: v })} />
                    <Field
                      label="Live URL"
                      type="url"
                      value={item.link}
                      onChange={(v) => patch({ link: v })}
                    />
                  </div>

                  <Field
                    label="Description"
                    multiline
                    rows={3}
                    value={item.description}
                    onChange={(v) => patch({ description: v })}
                  />

                  <Field
                    label="Tags"
                    value={toCsv(item.tags)}
                    onChange={(v) => patch({ tags: fromCsv(v) })}
                    hint="Comma separated. Tags used by more than one project become filters."
                  />

                  <UploadField
                    label="Screenshot"
                    value={item.image}
                    onChange={(url) => patch({ image: url })}
                    uploadType="project"
                    accept="image/*"
                    hint="Optional — 16:10 works best. Left empty, the site generates cover art from the title."
                    onStatus={showStatus}
                  />
                </>
              )}
            />
          </div>
        </section>
      ) : null}

      {status ? (
        <p
          className={`notice notice--${status.type} ${styles.toast}`}
          role={status.type === 'error' ? 'alert' : 'status'}
        >
          <Icon name={status.type === 'error' ? 'alert' : 'check'} size="1rem" />
          {status.text}
        </p>
      ) : null}
    </div>
  );
}
