'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, LayoutGrid, List } from 'lucide-react';
import RichTextEditor from '@/components/admin/RichTextEditor';
import AdminNotificationBell from '@/components/admin/AdminNotificationBell';
import TerritoryManagerPanel from '@/components/admin/TerritoryManagerPanel';
import ContactInboxPanel from '@/components/admin/ContactInboxPanel';
import ProjectGalleryUploader from '@/components/admin/ProjectGalleryUploader';
import ProjectViewerModal from '@/components/portfolio/ProjectViewerModal';
import ProfileSectionShell from '@/components/admin/profile/ProfileSectionShell';
import { supabase, getAdminAuthHeaders } from '@/lib/supabase/client';
import { fetchProjects, createProject, updateProject, deleteProject, uploadProjectAsset } from '@/lib/supabase/projects';
import { fetchJournals, createJournal, updateJournal, deleteJournal, uploadJournalAsset } from '@/lib/supabase/journals';
import { fetchSiteProfile, DEFAULT_SITE_PROFILE } from '@/lib/supabase/profile';
import { fetchTerritories, DEFAULT_TERRITORIES } from '@/lib/supabase/territories';
import { getOptimizedImageUrl, MEDIA_PRESETS, normalizeGalleryImages } from '@/lib/media-url';

const PROFILE_TABS = new Set(['identity', 'career', 'appearance', 'security']);
const KPI_TABS = new Set(['projects', 'journals', 'comments', 'analytics']);

const TAB_META = {
  projects: {
    eyebrow: 'Content Management',
    title: 'All Works',
    subtitle: 'Upload, publish, edit, and organize selected works across your Creative Territories.',
    heading: 'Portfolio Works',
  },
  journals: {
    eyebrow: 'Content Management',
    title: 'Journal',
    subtitle: 'Create, edit and publish articles, essays, poetry, stories and personal journal entries.',
    heading: 'Journal Posts',
  },
  territories: {
    eyebrow: 'Dynamic Taxonomy',
    title: 'Territories & Categories',
    subtitle: 'Create, edit, organize, and manage Creative Territories and their public categories.',
    heading: 'Creative Territories & Categories',
  },
  comments: {
    eyebrow: 'Content Management',
    title: 'Visitor Comments Moderation',
    subtitle: 'Review, approve, reject, or delete visitor comments across all artworks and essays.',
    heading: 'Submitted Visitor Comments',
  },
  analytics: {
    eyebrow: 'Audience Activity & Metrics',
    title: 'Visitor Engagement & Analytics Hub',
    subtitle: 'Live audience engagement metrics, reaction counts, visitor comments, and social share tracking.',
    heading: 'Engagement Overview',
  },
  inbox: {
    eyebrow: 'Client & Collaborator Inquiries',
    title: 'Contact Message Inbox',
    subtitle: 'Read, manage, and reply to inquiries sent from your portfolio Contact form.',
    heading: 'Contact Messages',
  },
  identity: {
    eyebrow: 'Studio & Identity',
    title: 'Identity, Hero & Contact',
    subtitle: 'Manage brand name, hero banner copy/photo, identity highlight cards, and contact links.',
    heading: 'Identity, Hero & Contact Details',
  },
  career: {
    eyebrow: 'Studio & Identity',
    title: 'Career, Education & CV Builder',
    subtitle: 'Build LinkedIn-style experience timeline, education, skills, awards, and automated 1–2 page CV.',
    heading: 'Career Timeline, Skills & Auto-CV',
  },
  appearance: {
    eyebrow: 'Studio & Identity',
    title: 'Theme & Typography',
    subtitle: 'Select curated color themes and editorial font pairings for the public portfolio.',
    heading: 'Curated Theme & Font Presets',
  },
  security: {
    eyebrow: 'Studio & Identity',
    title: 'Account & Security',
    subtitle: 'Manage admin password, session logout, and portable JSON blueprint export/import.',
    heading: 'Security & Site Blueprint',
  },
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('projects');
  const [activeTerritory, setActiveTerritory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [journalStatusFilter, setJournalStatusFilter] = useState('all');
  const [togglingId, setTogglingId] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const urlTab = params.get('tab');
    if (urlTab && TAB_META[urlTab]) {
      setActiveTab(urlTab);
    }
  }, []);

  const selectTab = (nextTab) => {
    setActiveTab(nextTab);
    setSearchQuery('');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', nextTab);
      window.history.replaceState({}, '', url.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const [projects, setProjects] = useState([]);
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewProject, setPreviewProject] = useState(null);
  const [projectViewMode, setProjectViewMode] = useState('list');
  const [formMessage, setFormMessage] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Project Form State
  const [projectData, setProjectData] = useState({
    title: '',
    work_type: '',
    category: '',
    project_year: '2026',
    client_name: '',
    description: '',
    full_content: '',
    image_url: '',
    gallery_images: [],
    behance_url: '',
    video_url: '',
    sort_order: 1,
    is_published: true,
    is_featured: true,
  });

  // Journal Form State
  const [journalData, setJournalData] = useState({
    title: '',
    slug: '',
    category: 'Essay',
    status: 'draft',
    excerpt: '',
    content: '',
    cover_image_url: '',
    is_featured: false,
  });

  const [comments, setComments] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [territories, setTerritories] = useState(DEFAULT_TERRITORIES);
  const [siteProfile, setSiteProfile] = useState(DEFAULT_SITE_PROFILE);
  const [contactMessages, setContactMessages] = useState([]);

  // Inline quick-add Territory / Category inside Add New Project
  const [showNewTerritoryInput, setShowNewTerritoryInput] = useState(false);
  const [inlineNewTerritory, setInlineNewTerritory] = useState('');
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [inlineNewCategory, setInlineNewCategory] = useState('');
  const [inlineTaxonomyBusy, setInlineTaxonomyBusy] = useState(false);

  // Admin Auth & Session State
  const [authChecking, setAuthChecking] = useState(true);
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState({ text: '', state: '' });

  // Change Password Modal State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({ text: '', state: '' });

  async function verifyAdminSession(activeSession) {
    if (!activeSession?.user) {
      setSession(null);
      setIsAdmin(false);
      setAuthChecking(false);
      return;
    }

    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', activeSession.user.id)
        .single();

      if (error || !profile?.is_admin) {
        await supabase.auth.signOut();
        setSession(null);
        setIsAdmin(false);
        setAuthMessage({
          text: 'Access denied: this account is not authorized as an admin.',
          state: 'error',
        });
      } else {
        setSession(activeSession);
        setIsAdmin(true);
        setAuthMessage({ text: '', state: '' });
      }
    } catch (err) {
      console.error('Admin verification failed:', err);
      setSession(null);
      setIsAdmin(false);
    } finally {
      setAuthChecking(false);
    }
  }

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) verifyAdminSession(data?.session || null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) verifyAdminSession(nextSession);
    });

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (ev) => {
      if (ev.key === 'Escape') {
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isModalOpen]);

  async function loadTaxonomyAndProfile() {
    try {
      const authHeaders = await getAdminAuthHeaders();
      const [terrRes, profData, inboxRes] = await Promise.all([
        fetch('/api/v1/territories?includeInactive=true', { headers: authHeaders }).then((r) => r.json()).catch(() => null),
        fetchSiteProfile(),
        fetch('/api/v1/contact', { headers: authHeaders }).then((r) => r.json()).catch(() => null),
      ]);
      if (terrRes?.success && Array.isArray(terrRes.data) && terrRes.data.length > 0) {
        setTerritories(terrRes.data);
      } else {
        const fallbackTerr = await fetchTerritories({ activeOnly: false });
        setTerritories(fallbackTerr);
      }
      if (profData) setSiteProfile(profData);
      if (inboxRes?.success && Array.isArray(inboxRes.data)) {
        setContactMessages(inboxRes.data);
      }
    } catch (err) {
      console.warn('Error loading taxonomy/profile:', err);
    }
  }

  useEffect(() => {
    if (session && isAdmin) {
      loadTaxonomyAndProfile();
    }
  }, [session, isAdmin]);

  useEffect(() => {
    if (session && isAdmin) {
      loadData();
    }
  }, [activeTab, activeTerritory, session, isAdmin]);

  async function loadData() {
    setLoading(true);
    try {
      const authHeaders = await getAdminAuthHeaders();

      // Always fetch latest engagement analytics overview for KPI stats
      fetch('/api/v1/analytics/overview', { headers: authHeaders })
        .then((r) => r.json())
        .then((res) => {
          if (res.success) setAnalyticsData(res.data);
        })
        .catch((e) => console.error('Error fetching analytics overview:', e));

      if (activeTab === 'projects') {
        const data = await fetchProjects({ territory: activeTerritory, isPublishedOnly: false, limit: 200 });
        setProjects(data);
      } else if (activeTab === 'journals') {
        const data = await fetchJournals({ status: 'all', includeContent: true, limit: 200 });
        setJournals(data);
      } else if (activeTab === 'comments') {
        const res = await fetch('/api/v1/comments?status=all', { headers: authHeaders });
        const json = await res.json();
        setComments(json.data || []);
      } else if (activeTab === 'inbox') {
        const res = await fetch('/api/v1/contact', { headers: authHeaders });
        const json = await res.json();
        setContactMessages(json.data || []);
      } else if (PROFILE_TABS.has(activeTab)) {
        const prof = await fetchSiteProfile();
        setSiteProfile(prof);
      } else if (activeTab === 'analytics') {
        const [projData, jourData, commRes] = await Promise.all([
          fetchProjects({ territory: 'all', isPublishedOnly: false, limit: 200 }),
          fetchJournals({ status: 'all', includeContent: false, limit: 200 }),
          fetch('/api/v1/comments?status=all', { headers: authHeaders }).then((r) => r.json()),
        ]);
        setProjects(projData);
        setJournals(jourData);
        setComments(commRes.data || []);
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  }

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthMessage({ text: '', state: '' });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) {
        setAuthMessage({ text: error.message, state: 'error' });
      } else if (data?.session) {
        await verifyAdminSession(data.session);
      }
    } catch (err) {
      setAuthMessage({ text: err.message || 'Sign-in failed.', state: 'error' });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleMagicLinkLogin = async () => {
    const email = loginEmail.trim();
    if (!email) {
      setAuthMessage({ text: 'Please enter your admin email address first.', state: 'error' });
      return;
    }
    setAuthBusy(true);
    setAuthMessage({ text: '', state: '' });
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/admin`,
          shouldCreateUser: false,
        },
      });
      if (error) {
        setAuthMessage({ text: error.message, state: 'error' });
      } else {
        setAuthMessage({
          text: `One-click magic login link sent to ${email}. Check your inbox.`,
          state: 'success',
        });
      }
    } catch (err) {
      setAuthMessage({ text: err.message || 'Could not send magic link.', state: 'error' });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setIsAdmin(false);
    setLoginPassword('');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage({ text: '', state: '' });
    if (newPassword.length < 8) {
      setPasswordMessage({ text: 'Password must be at least 8 characters.', state: 'error' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ text: 'Passwords do not match.', state: 'error' });
      return;
    }
    setPasswordBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordMessage({ text: error.message, state: 'error' });
      } else {
        setPasswordMessage({ text: 'Password updated successfully!', state: 'success' });
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setIsPasswordModalOpen(false), 900);
      }
    } catch (err) {
      setPasswordMessage({ text: err.message || 'Failed to update password.', state: 'error' });
    } finally {
      setPasswordBusy(false);
    }
  };

  const handleModerateComment = async (id, status) => {
    try {
      const authHeaders = await getAdminAuthHeaders();
      await fetch('/api/v1/comments', {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      setComments((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    } catch (err) {
      console.error('Error moderating comment:', err);
    }
  };

  const handleDeleteComment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;
    try {
      const authHeaders = await getAdminAuthHeaders();
      await fetch(`/api/v1/comments?id=${id}`, {
        method: 'DELETE',
        headers: authHeaders,
      });
      setComments((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error('Error deleting comment:', err);
    }
  };

  const handleOpenModal = (item = null, forcedMode = null) => {
    const mode = forcedMode || (activeTab === 'journals' ? 'journals' : 'projects');
    if (mode === 'projects' && activeTab !== 'projects') {
      selectTab('projects');
    } else if (mode === 'journals' && activeTab !== 'journals') {
      selectTab('journals');
    }
    setFormMessage('');
    setUploadError('');
    setShowNewTerritoryInput(false);
    setInlineNewTerritory('');
    setShowNewCategoryInput(false);
    setInlineNewCategory('');
    if (mode === 'projects') {
      if (item) {
        setEditingItem(item);
        setProjectData({
          title: item.title || '',
          work_type: item.work_type || 'Professional Works',
          category: item.category || 'Campaign',
          project_year: item.project_year || item.year || '2026',
          client_name: item.client_name || item.client || '',
          description: item.short_description || item.description || '',
          full_content: item.full_description || item.full_content || '',
          image_url: item.cover_image_url || item.image_url || '',
          gallery_images: normalizeGalleryImages(item.gallery_images),
          behance_url: item.behance_url || '',
          video_url: item.video_url || '',
          sort_order: item.sort_order || 1,
          is_published: item.is_published ?? true,
          is_featured: item.is_featured ?? true,
        });
      } else {
        setEditingItem(null);
        setProjectData({
          title: '',
          work_type: '',
          category: '',
          project_year: '2026',
          client_name: '',
          description: '',
          full_content: '',
          image_url: '',
          gallery_images: [],
          behance_url: '',
          video_url: '',
          sort_order: 1,
          is_published: true,
          is_featured: true,
        });
      }
    } else {
      if (item) {
        setEditingItem(item);
        setJournalData({
          title: item.title || '',
          slug: item.slug || '',
          category: item.category || 'Essay',
          status: item.status || 'published',
          excerpt: item.excerpt || '',
          content: item.content || '',
          cover_image_url: item.cover_image_url || item.cover_image || '',
          is_featured: item.is_featured ?? false,
        });
      } else {
        setEditingItem(null);
        setJournalData({
          title: '',
          slug: '',
          category: 'Essay',
          status: 'draft',
          excerpt: '',
          content: '',
          cover_image_url: '',
          is_featured: false,
        });
      }
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e, overridePublished = null) => {
    if (e?.preventDefault) e.preventDefault();
    setFormMessage('Saving project...');
    try {
      if (activeTab === 'projects') {
        if (!projectData.title?.trim()) {
          setFormMessage('Error: Please enter a project title.');
          return;
        }
        if (!projectData.work_type || !projectData.category) {
          setFormMessage('Error: Please select both Creative Territory and Category.');
          return;
        }
        const resolvedPublished =
          overridePublished !== null ? overridePublished : projectData.is_published;
        if (overridePublished !== null) {
          setProjectData((prev) => ({ ...prev, is_published: overridePublished }));
        }
        const rawPayload = {
          title: projectData.title,
          slug: editingItem?.slug || undefined,
          work_type: projectData.work_type,
          category: projectData.category,
          project_year: projectData.project_year,
          year: projectData.project_year,
          client_name: projectData.client_name,
          client: projectData.client_name,
          description: projectData.description,
          short_description: projectData.description,
          full_content: projectData.full_content,
          full_description: projectData.full_content,
          cover_image_url: projectData.image_url,
          image_url: projectData.image_url,
          gallery_images: Array.isArray(projectData.gallery_images) ? projectData.gallery_images : [],
          behance_url: projectData.behance_url,
          video_url: projectData.video_url,
          sort_order: parseInt(projectData.sort_order, 10) || 1,
          is_published: resolvedPublished,
          is_featured: projectData.is_featured,
        };

        if (editingItem) {
          await updateProject(editingItem.id, rawPayload);
        } else {
          await createProject(rawPayload);
        }
      } else {
        const slug = journalData.slug || journalData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
        const payload = {
          title: journalData.title,
          slug: slug,
          category: journalData.category,
          status: journalData.status,
          excerpt: journalData.excerpt,
          content: journalData.content,
          cover_image: journalData.cover_image_url,
          cover_image_url: journalData.cover_image_url,
          is_featured: journalData.is_featured,
        };
        if (editingItem) {
          await updateJournal(editingItem.id, payload);
        } else {
          await createJournal(payload);
        }
      }
      setFormMessage('Saved successfully!');
      setTimeout(() => {
        setIsModalOpen(false);
        loadData();
      }, 400);
    } catch (err) {
      console.error(err);
      setFormMessage(`Error: ${err.message || 'Could not save project.'}`);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      if (activeTab === 'projects') {
        await deleteProject(id);
      } else {
        await deleteJournal(id);
      }
      loadData();
    } catch (err) {
      alert('Error deleting item: ' + err.message);
    }
  };

  const handleQuickAddTerritory = async () => {
    const name = inlineNewTerritory.trim();
    if (!name) return;
    setInlineTaxonomyBusy(true);
    setFormMessage('');
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch('/api/v1/territories', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          kicker: 'Creative Territory',
          eyebrow: name.toUpperCase(),
          categories: [],
          sort_order: territories.length + 1,
          is_active: true,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setTerritories((prev) => [...prev, json.data]);
      } else {
        // Local fallback if SQL table isn't created yet
        setTerritories((prev) => [
          ...prev,
          { id: `local-${Date.now()}`, name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), categories: [] },
        ]);
      }
      setProjectData((prev) => ({ ...prev, work_type: name, category: '' }));
      setInlineNewTerritory('');
      setShowNewTerritoryInput(false);
    } catch (err) {
      setFormMessage(`Error adding territory: ${err.message}`);
    } finally {
      setInlineTaxonomyBusy(false);
    }
  };

  const handleQuickAddCategory = async () => {
    const cat = inlineNewCategory.trim();
    if (!cat || !projectData.work_type) return;
    setInlineTaxonomyBusy(true);
    setFormMessage('');
    try {
      const target = territories.find((t) => t.name === projectData.work_type);
      const updatedCategories = Array.from(new Set([...(target?.categories || []), cat]));
      if (target && !String(target.id).startsWith('default-') && !String(target.id).startsWith('local-')) {
        const headers = await getAdminAuthHeaders();
        await fetch(`/api/v1/territories/${target.id}`, {
          method: 'PATCH',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ categories: updatedCategories }),
        });
      }
      setTerritories((prev) =>
        prev.map((t) =>
          t.name === projectData.work_type ? { ...t, categories: updatedCategories } : t
        )
      );
      setProjectData((prev) => ({ ...prev, category: cat }));
      setInlineNewCategory('');
      setShowNewCategoryInput(false);
    } catch (err) {
      setFormMessage(`Error adding category: ${err.message}`);
    } finally {
      setInlineTaxonomyBusy(false);
    }
  };

  // Get available categories dynamically for selected project territory
  const selectedTerritoryObj = territories.find(
    (t) =>
      t.name.toLowerCase() === String(projectData.work_type || '').toLowerCase() ||
      (projectData.work_type === 'Professional' && t.name === 'Professional Works')
  );
  const currentCategories = Array.from(
    new Set([
      ...(selectedTerritoryObj?.categories || []),
      ...(projectData.category ? [projectData.category] : []),
    ])
  );
  const handleToggleProjectPublish = async (project) => {
    const nextVal = !(project.is_published ?? true);
    setTogglingId(project.id);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch(`/api/v1/projects/${project.id}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_published: nextVal }),
      });
      const json = await res.json();
      if (json.success) {
        setProjects((prev) =>
          prev.map((p) => (p.id === project.id ? { ...p, is_published: nextVal } : p))
        );
      }
    } catch (err) {
      console.error('Failed to toggle project visibility:', err);
    } finally {
      setTogglingId('');
    }
  };

  const handleToggleJournalPublish = async (journal) => {
    const nextStatus = journal.status === 'published' ? 'draft' : 'published';
    setTogglingId(journal.id);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch(`/api/v1/journals/${journal.id}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (json.success) {
        setJournals((prev) =>
          prev.map((j) => (j.id === journal.id ? { ...j, status: nextStatus } : j))
        );
      }
    } catch (err) {
      console.error('Failed to toggle journal status:', err);
    } finally {
      setTogglingId('');
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProjects = normalizedQuery
    ? projects.filter((p) =>
        [p.title, p.work_type, p.category, p.client_name, p.client, p.project_year, p.year]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(normalizedQuery))
      )
    : projects;

  const filteredJournals = journals.filter((j) => {
    const matchesStatus =
      journalStatusFilter === 'all' || (j.status || 'draft') === journalStatusFilter;
    const matchesQuery =
      !normalizedQuery ||
      [j.title, j.slug, j.category, j.excerpt]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(normalizedQuery));
    return matchesStatus && matchesQuery;
  });

  const unreadInboxCount = contactMessages.filter((m) => m.status === 'unread').length;

  if (authChecking) {
    return (
      <main className="admin-auth">
        <div className="admin-auth-panel">
          <Link href="/" className="admin-brand">
            SHAH MAHMUD<span>•</span>
          </Link>
          <div className="admin-auth-content">
            <p className="admin-eyebrow">ADMIN STUDIO</p>
            <h1>Checking Session…</h1>
            <p className="admin-intro">Verifying your Supabase admin credentials.</p>
          </div>
        </div>
      </main>
    );
  }

  if (!session || !isAdmin) {
    return (
      <main className="admin-auth">
        <div className="admin-auth-panel">
          <Link href="/" className="admin-brand">
            SHAH MAHMUD<span>•</span>
          </Link>

          <div className="admin-auth-content">
            <p className="admin-eyebrow">PROTECTED STUDIO ACCESS</p>
            <h1>Admin Sign In</h1>
            <p className="admin-intro">
              Sign in with your authorized Supabase admin account to manage portfolio works, journal essays, and comments.
            </p>

            <form className="admin-login-form" onSubmit={handlePasswordLogin}>
              <div className="admin-field">
                <label htmlFor="admin-email">ADMIN EMAIL</label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="johnymahmud@gmail.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="admin-password">PASSWORD</label>
                <div className="admin-password-wrap">
                  <input
                    id="admin-password"
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="admin-password-toggle"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                    title={showLoginPassword ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {authMessage.text && (
                <p className="admin-login-message" data-state={authMessage.state}>
                  {authMessage.text}
                </p>
              )}

              <button type="submit" disabled={authBusy}>
                {authBusy ? 'Signing In…' : 'Sign In to Studio'}
              </button>

              <button
                type="button"
                disabled={authBusy}
                onClick={handleMagicLinkLogin}
                style={{
                  background: 'transparent',
                  color: '#f4f4f5',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  marginTop: 0,
                }}
              >
                Send One-Click Magic Link to Email
              </button>
            </form>

            <p className="admin-security-note">
              Protected by Supabase Auth & Row Level Security ·{' '}
              <Link href="/" style={{ color: '#a1a1aa' }}>
                ← Back to Portfolio
              </Link>
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="admin-layout">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Link href="/admin">Portfolio Admin</Link>
        </div>

        <nav className="admin-navigation" aria-label="Admin navigation">
          <p className="admin-nav-group-label">Content</p>
          <a
            href="?tab=projects"
            className={activeTab === 'projects' && !isModalOpen ? 'is-active' : ''}
            onClick={(e) => { e.preventDefault(); setIsModalOpen(false); selectTab('projects'); }}
          >
            <span>🎨 All Works</span>
          </a>
          <button
            type="button"
            className={`admin-sidebar-quick-add ${activeTab === 'projects' && isModalOpen && !editingItem ? 'is-active' : ''}`}
            onClick={() => handleOpenModal(null, 'projects')}
          >
            <span>＋ Add New Project</span>
          </button>
          <a
            href="?tab=journals"
            className={activeTab === 'journals' ? 'is-active' : ''}
            onClick={(e) => { e.preventDefault(); selectTab('journals'); }}
          >
            <span>✍️ Journal</span>
          </a>
          <a
            href="?tab=territories"
            className={activeTab === 'territories' ? 'is-active' : ''}
            onClick={(e) => { e.preventDefault(); selectTab('territories'); }}
          >
            <span>🗂️ Territories & Categories</span>
          </a>

          <p className="admin-nav-group-label">Audience</p>
          <a
            href="?tab=comments"
            className={activeTab === 'comments' ? 'is-active' : ''}
            onClick={(e) => { e.preventDefault(); selectTab('comments'); }}
          >
            <span>💬 Comments Moderation</span>
            {(analyticsData?.totals?.pending_comments ?? 0) > 0 && (
              <span className="admin-nav-badge">{analyticsData.totals.pending_comments}</span>
            )}
          </a>
          <a
            href="?tab=analytics"
            className={activeTab === 'analytics' ? 'is-active' : ''}
            onClick={(e) => { e.preventDefault(); selectTab('analytics'); }}
          >
            <span>📊 Engagement Analytics</span>
          </a>
          <a
            href="?tab=inbox"
            className={activeTab === 'inbox' ? 'is-active' : ''}
            onClick={(e) => { e.preventDefault(); selectTab('inbox'); }}
          >
            <span>✉️ Contact Inbox</span>
            {unreadInboxCount > 0 && (
              <span className="admin-nav-badge">{unreadInboxCount}</span>
            )}
          </a>

          <p className="admin-nav-group-label">Studio & Identity</p>
          <a
            href="?tab=identity"
            className={activeTab === 'identity' ? 'is-active' : ''}
            onClick={(e) => { e.preventDefault(); selectTab('identity'); }}
          >
            <span>🪪 Identity, Hero & Contact</span>
          </a>
          <a
            href="?tab=career"
            className={activeTab === 'career' ? 'is-active' : ''}
            onClick={(e) => { e.preventDefault(); selectTab('career'); }}
          >
            <span>🎓 Career, Education & CV</span>
          </a>
          <a
            href="?tab=appearance"
            className={activeTab === 'appearance' ? 'is-active' : ''}
            onClick={(e) => { e.preventDefault(); selectTab('appearance'); }}
          >
            <span>🎨 Theme & Typography</span>
          </a>
          <a
            href="?tab=security"
            className={activeTab === 'security' ? 'is-active' : ''}
            onClick={(e) => { e.preventDefault(); selectTab('security'); }}
          >
            <span>🔐 Account & Security</span>
          </a>

          <p className="admin-nav-group-label">Live Site</p>
          <Link href="/" target="_blank" rel="noopener noreferrer">
            <span>🌐 View Website ↗</span>
          </Link>
        </nav>

        <button
          type="button"
          className="admin-sidebar-footer-pill"
          onClick={() => selectTab('security')}
          title="Account & Security Settings"
        >
          <span style={{ color: '#4ade80' }}>●</span>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {session?.user?.email}
          </span>
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main id="admin-dashboard" className="admin-main">
        <header className="admin-page-header">
          <div>
            <p className="admin-page-eyebrow">
              {TAB_META[activeTab]?.eyebrow || 'Content Management'}
            </p>
            <h1>{TAB_META[activeTab]?.title || 'Admin Studio'}</h1>
            <p>{TAB_META[activeTab]?.subtitle || ''}</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <AdminNotificationBell
              onSelectNotification={(notif) =>
                selectTab(notif?.type === 'contact' ? 'inbox' : 'comments')
              }
            />
            {(activeTab === 'projects' || activeTab === 'journals') && (
              <button
                type="button"
                id="new-project-button"
                className="admin-primary-button"
                onClick={() => handleOpenModal(null)}
              >
                + {activeTab === 'projects' ? 'Add New Project' : 'New Journal Post'}
              </button>
            )}
          </div>
        </header>

        {/* TOP KPI STATS CARDS (SHOWN ON OVERVIEW & CONTENT TABS) */}
        {KPI_TABS.has(activeTab) && (
          <section className="admin-stats-grid" aria-label="Engagement KPI overview">
            <div className="admin-stat-card">
              <div className="stat-icon-wrapper stat-icon-reactions">💖</div>
              <div className="stat-info">
                <span className="stat-number">{analyticsData?.totals?.reactions ?? 0}</span>
                <span className="stat-label">Total Likes</span>
              </div>
            </div>
            <div className="admin-stat-card">
              <div className="stat-icon-wrapper stat-icon-comments">💬</div>
              <div className="stat-info">
                <span className="stat-number">{analyticsData?.totals?.comments ?? 0}</span>
                <span className="stat-label">Comments</span>
                {(analyticsData?.totals?.pending_comments ?? 0) > 0 && (
                  <span className="stat-subtext">⚠️ {analyticsData.totals.pending_comments} Pending</span>
                )}
              </div>
            </div>
            <div className="admin-stat-card">
              <div className="stat-icon-wrapper stat-icon-shares">🔗</div>
              <div className="stat-info">
                <span className="stat-number">{analyticsData?.totals?.shares ?? 0}</span>
                <span className="stat-label">Total Shares</span>
              </div>
            </div>
            <div className="admin-stat-card">
              <div className="stat-icon-wrapper stat-icon-works">🎨</div>
              <div className="stat-info">
                <span className="stat-number">{projects.length + journals.length}</span>
                <span className="stat-label">Total Works</span>
              </div>
            </div>
          </section>
        )}

        {loading && (
          <div className="admin-status-message" role="status">
            Loading {activeTab}...
          </div>
        )}

        {/* TOOLBAR FILTERS + LIVE SEARCH */}
        {activeTab === 'projects' ? (
          <section
            className="admin-toolbar"
            aria-label="Project territory filters"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}
          >
            <div className="admin-filter-group">
              <button
                type="button"
                className={`journal-filter-button ${activeTerritory === 'all' ? 'is-active' : ''}`}
                onClick={() => setActiveTerritory('all')}
              >
                All Projects
              </button>
              {territories.map((t) => {
                const filterVal = t.name === 'Professional Works' ? 'Professional' : t.name;
                return (
                  <button
                    key={t.id || t.name}
                    type="button"
                    className={`journal-filter-button ${activeTerritory === filterVal ? 'is-active' : ''}`}
                    onClick={() => setActiveTerritory(filterVal)}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
            <div className="admin-toolbar-right">
              <div className="admin-view-toggle" role="group" aria-label="Project layout view">
                <button
                  type="button"
                  className={`admin-view-toggle-btn ${projectViewMode === 'list' ? 'is-active' : ''}`}
                  onClick={() => setProjectViewMode('list')}
                  title="List view"
                >
                  <List size={15} />
                  <span>List</span>
                </button>
                <button
                  type="button"
                  className={`admin-view-toggle-btn ${projectViewMode === 'grid' ? 'is-active' : ''}`}
                  onClick={() => setProjectViewMode('grid')}
                  title="Visual Grid view"
                >
                  <LayoutGrid size={15} />
                  <span>Grid</span>
                </button>
              </div>
              <input
                type="search"
                placeholder="Search title, category, client..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  minWidth: '240px',
                  minHeight: '38px',
                  padding: '0.45rem 0.85rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.14)',
                  background: 'rgba(255,255,255,0.04)',
                  color: '#f4f4f5',
                  fontSize: '0.85rem',
                }}
              />
            </div>
          </section>
        ) : activeTab === 'journals' ? (
          <section
            className="admin-toolbar"
            aria-label="Journal status filters"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}
          >
            <div className="admin-filter-group">
              {[
                { id: 'all', label: 'All Posts' },
                { id: 'published', label: 'Published' },
                { id: 'draft', label: 'Drafts' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`journal-filter-button ${journalStatusFilter === opt.id ? 'is-active' : ''}`}
                  onClick={() => setJournalStatusFilter(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <input
              type="search"
              placeholder="Search essays by title, category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                minWidth: '240px',
                minHeight: '38px',
                padding: '0.45rem 0.85rem',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(255,255,255,0.04)',
                color: '#f4f4f5',
                fontSize: '0.85rem',
              }}
            />
          </section>
        ) : null}

        {/* CONTENT LIST */}
        <section className="admin-content-section">
          <div className="admin-section-heading">
            <div>
              <h2>{TAB_META[activeTab]?.heading || 'Studio Overview'}</h2>
              <p>
                {activeTab === 'projects'
                  ? `${filteredProjects.length} ${filteredProjects.length === 1 ? 'project' : 'projects'}${normalizedQuery ? ` (of ${projects.length})` : ''}`
                  : activeTab === 'journals'
                  ? `${filteredJournals.length} ${filteredJournals.length === 1 ? 'post' : 'posts'}`
                  : activeTab === 'territories'
                  ? `${territories.length} active territories`
                  : activeTab === 'inbox'
                  ? `${contactMessages.length} inquiries (${unreadInboxCount} unread)`
                  : PROFILE_TABS.has(activeTab)
                  ? siteProfile?.full_name || 'Shah Mahmud'
                  : `${comments.length} total comments`}
              </p>
            </div>
          </div>

          {activeTab === 'projects' ? (
            <div className={projectViewMode === 'grid' ? 'dashboard-project-grid' : 'dashboard-project-list'}>
              {filteredProjects.length === 0 ? (
                <p style={{ color: 'var(--muted)', padding: '2rem', textAlign: 'center', gridColumn: '1 / -1' }}>
                  No projects match your current filter or search.
                </p>
              ) : (
                filteredProjects.map((project) => {
                  const isPub = project.is_published ?? true;
                  const gallerySlides = normalizeGalleryImages(project.gallery_images);
                  return (
                    <article
                      key={project.id}
                      className="dashboard-project-item is-clickable"
                      onClick={(e) => {
                        if (e.target.closest('.dashboard-project-actions')) return;
                        handleOpenModal(project);
                      }}
                      title="Click card to open in Project Studio"
                    >
                      <div className="dashboard-project-image">
                        {project.cover_image_url || project.image_url ? (
                          <img
                            src={getOptimizedImageUrl(project.cover_image_url || project.image_url, MEDIA_PRESETS.thumb)}
                            alt={project.title}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <span>No Media</span>
                        )}
                      </div>

                      <div className="dashboard-project-content">
                        <span className="dashboard-project-category">
                          {project.work_type || 'Territory'} · {project.category || 'General'}
                        </span>
                        <h3>{project.title}</h3>
                        <p className="dashboard-project-details">
                          {project.project_year || project.year || '2026'} · {project.client_name || project.client || 'Self'} · Order: {project.sort_order || 1}
                        </p>
                        <div className="admin-item-metrics">
                          <span className="metric-pill pill-likes" title="Total Likes">❤️ {analyticsData?.item_metrics?.[project.id]?.reactions ?? 0}</span>
                          <span className="metric-pill pill-comments" title="Total Comments">💬 {analyticsData?.item_metrics?.[project.id]?.comments ?? 0}</span>
                          <span className="metric-pill pill-shares" title="Total Shares">🔗 {analyticsData?.item_metrics?.[project.id]?.shares ?? 0}</span>
                          {gallerySlides.length > 0 && (
                            <span className="metric-pill dashboard-slide-badge" title="Behance Gallery Slides">
                              🖼️ {gallerySlides.length} {gallerySlides.length === 1 ? 'Slide' : 'Slides'}
                            </span>
                          )}
                        </div>

                        {gallerySlides.length > 0 && (
                          <div className="dashboard-gallery-strip" aria-label={`${gallerySlides.length} gallery slides`}>
                            {gallerySlides.slice(0, 5).map((slide, idx) => (
                              <div
                                key={`${project.id}-slide-${idx}`}
                                className="dashboard-gallery-thumb"
                                title={slide.caption || `Slide ${idx + 1}`}
                              >
                                <img
                                  src={getOptimizedImageUrl(slide.url, MEDIA_PRESETS.thumb)}
                                  alt={slide.caption || `${project.title} slide ${idx + 1}`}
                                  loading="lazy"
                                  decoding="async"
                                />
                              </div>
                            ))}
                            {gallerySlides.length > 5 && (
                              <span className="dashboard-gallery-more">+{gallerySlides.length - 5}</span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="dashboard-project-actions">
                        <button
                          type="button"
                          className="admin-secondary-button"
                          disabled={togglingId === project.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleProjectPublish(project);
                          }}
                          style={{
                            color: isPub ? '#4ade80' : '#fcd34d',
                            borderColor: isPub ? 'rgba(74,222,128,0.35)' : 'rgba(252,211,77,0.35)',
                          }}
                          title="Click to toggle Published / Draft"
                        >
                          {isPub ? '● Published' : '○ Draft'}
                        </button>
                        <button
                          type="button"
                          className="admin-secondary-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewProject(project);
                          }}
                          title="Preview live Behance-style view"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                        >
                          <Eye size={14} /> Preview
                        </button>
                        <button
                          type="button"
                          className="admin-secondary-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenModal(project);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-danger-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(project.id);
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          ) : activeTab === 'journals' ? (
            <div className="dashboard-project-list">
              {filteredJournals.length === 0 ? (
                <p style={{ color: 'var(--muted)', padding: '2rem', textAlign: 'center' }}>
                  No journal posts match your current filter or search.
                </p>
              ) : (
                filteredJournals.map((journal) => {
                  const isPub = journal.status === 'published';
                  return (
                    <article key={journal.id} className="dashboard-project-item">
                      <div className="dashboard-project-image">
                        {journal.cover_image_url || journal.cover_image ? (
                          <img
                            src={getOptimizedImageUrl(journal.cover_image_url || journal.cover_image, MEDIA_PRESETS.thumb)}
                            alt={journal.title}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <span>No Media</span>
                        )}
                      </div>

                      <div className="dashboard-project-content">
                        <span className="dashboard-project-category">
                          {journal.status || 'draft'} · {journal.category || 'Essay'}
                        </span>
                        <h3>{journal.title}</h3>
                        <p className="dashboard-project-details">
                          {journal.excerpt || 'No excerpt'}
                        </p>
                        <div className="admin-item-metrics">
                          <span className="metric-pill pill-likes" title="Total Likes">❤️ {analyticsData?.item_metrics?.[journal.id]?.reactions ?? 0}</span>
                          <span className="metric-pill pill-comments" title="Total Comments">💬 {analyticsData?.item_metrics?.[journal.id]?.comments ?? 0}</span>
                          <span className="metric-pill pill-shares" title="Total Shares">🔗 {analyticsData?.item_metrics?.[journal.id]?.shares ?? 0}</span>
                        </div>
                      </div>

                      <div className="dashboard-project-actions">
                        <button
                          type="button"
                          className="admin-secondary-button"
                          disabled={togglingId === journal.id}
                          onClick={() => handleToggleJournalPublish(journal)}
                          style={{
                            color: isPub ? '#4ade80' : '#fcd34d',
                            borderColor: isPub ? 'rgba(74,222,128,0.35)' : 'rgba(252,211,77,0.35)',
                          }}
                          title="Click to toggle Published / Draft"
                        >
                          {isPub ? '● Published' : '○ Draft'}
                        </button>
                        <button
                          type="button"
                          className="admin-secondary-button"
                          onClick={() => handleOpenModal(journal)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-danger-button"
                          onClick={() => handleDelete(journal.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          ) : activeTab === 'analytics' ? (
            <div className="admin-analytics-container">
              {/* SOCIAL PLATFORMS SHARE METRICS */}
              <div className="analytics-card">
                <h3>🌐 Social Media Shares Distribution</h3>
                <div className="analytics-platforms-list">
                  <div className="platform-stat-badge">
                    <span>💬 WhatsApp:</span>
                    <strong>{analyticsData?.platforms?.whatsapp ?? 0}</strong>
                  </div>
                  <div className="platform-stat-badge">
                    <span>💼 LinkedIn:</span>
                    <strong>{analyticsData?.platforms?.linkedin ?? 0}</strong>
                  </div>
                  <div className="platform-stat-badge">
                    <span>📘 Facebook:</span>
                    <strong>{analyticsData?.platforms?.facebook ?? 0}</strong>
                  </div>
                  <div className="platform-stat-badge">
                    <span>📋 Direct Link Copy:</span>
                    <strong>{analyticsData?.platforms?.copy_link ?? 0}</strong>
                  </div>
                </div>
              </div>

              {/* TOP ENGAGEMENT RANKING TABLE */}
              <div className="analytics-card">
                <h3>🏆 Content Performance Ranking (All Works & Essays)</h3>
                <table className="analytics-table">
                  <thead>
                    <tr>
                      <th className="analytics-rank">#</th>
                      <th>Title</th>
                      <th>Type / Category</th>
                      <th>Likes</th>
                      <th>Comments</th>
                      <th>Shares</th>
                      <th>Engagement Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ...projects.map((p) => ({ ...p, item_type: 'Project', sub_cat: p.work_type || p.category })),
                      ...journals.map((j) => ({ ...j, item_type: 'Journal', sub_cat: j.category })),
                    ]
                      .map((item) => {
                        const m = analyticsData?.item_metrics?.[item.id] || { reactions: 0, comments: 0, shares: 0 };
                        const score = m.reactions * 1 + m.comments * 2 + m.shares * 3;
                        return { ...item, metrics: m, score };
                      })
                      .sort((a, b) => b.score - a.score)
                      .map((item, idx) => (
                        <tr key={item.id}>
                          <td className="analytics-rank">#{idx + 1}</td>
                          <td className="analytics-title">{item.title}</td>
                          <td>
                            <small style={{ color: '#a1a1aa' }}>{item.item_type} · {item.sub_cat || 'General'}</small>
                          </td>
                          <td style={{ color: '#fca5a5' }}>❤️ {item.metrics.reactions}</td>
                          <td style={{ color: '#93c5fd' }}>💬 {item.metrics.comments}</td>
                          <td style={{ color: '#6ee7b7' }}>🔗 {item.metrics.shares}</td>
                          <td>
                            <span className="analytics-score-badge">{item.score} pts</span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'territories' ? (
            <TerritoryManagerPanel
              territories={territories}
              onUpdated={loadTaxonomyAndProfile}
            />
          ) : activeTab === 'inbox' ? (
            <ContactInboxPanel messages={contactMessages} onRefresh={loadData} />
          ) : PROFILE_TABS.has(activeTab) ? (
            <ProfileSectionShell
              section={activeTab}
              initialProfile={siteProfile}
              territories={territories}
              adminEmail={session?.user?.email}
              onProfileSaved={(updated) => setSiteProfile(updated)}
              onBlueprintImported={() => loadTaxonomyAndProfile()}
              onOpenPasswordModal={() => {
                setPasswordMessage({ text: '', state: '' });
                setNewPassword('');
                setConfirmPassword('');
                setIsPasswordModalOpen(true);
              }}
              onLogout={handleLogout}
            />
          ) : (
            <div className="dashboard-comments-moderation-list" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {comments.length === 0 ? (
                <p style={{ color: '#71717a', padding: '2rem', textAlign: 'center' }}>No visitor comments recorded yet.</p>
              ) : (
                comments.map((comment) => (
                  <article key={comment.id} style={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                      <div>
                        <strong style={{ color: '#f4f4f5', fontSize: '0.95rem' }}>{comment.author_name}</strong>
                        {comment.author_email && (
                          <span style={{ color: '#a1a1aa', fontSize: '0.8rem', marginLeft: '0.5rem' }}>({comment.author_email})</span>
                        )}
                        <span style={{ color: '#71717a', fontSize: '0.75rem', marginLeft: '0.75rem' }}>
                          Target: {comment.target_type}
                        </span>
                      </div>
                      <div>
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          background: comment.status === 'approved' ? 'rgba(16,185,129,0.15)' : comment.status === 'pending' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
                          color: comment.status === 'approved' ? '#6ee7b7' : comment.status === 'pending' ? '#fcd34d' : '#fca5a5',
                        }}>
                          {comment.status}
                        </span>
                      </div>
                    </div>

                    <p style={{ color: '#d4d4d8', fontSize: '0.9rem', lineHeight: '1.5', margin: '0.5rem 0 1rem 0' }}>
                      {comment.content}
                    </p>

                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                      {comment.status !== 'approved' && (
                        <button
                          type="button"
                          className="admin-secondary-button"
                          style={{ color: '#4ade80', borderColor: 'rgba(74,222,128,0.4)', padding: '0.35rem 0.85rem', fontSize: '0.8rem' }}
                          onClick={() => handleModerateComment(comment.id, 'approved')}
                        >
                          ✓ Approve & Publish
                        </button>
                      )}
                      {comment.status !== 'rejected' && (
                        <button
                          type="button"
                          className="admin-secondary-button"
                          style={{ color: '#fb7185', borderColor: 'rgba(251,113,133,0.4)', padding: '0.35rem 0.85rem', fontSize: '0.8rem' }}
                          onClick={() => handleModerateComment(comment.id, 'rejected')}
                        >
                          ✗ Reject
                        </button>
                      )}
                      <button
                        type="button"
                        className="admin-danger-button"
                        style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem', marginLeft: 'auto' }}
                        onClick={() => handleDeleteComment(comment.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}
        </section>
      </main>

      {/* FULL-VIEW BEHANCE PROJECT STUDIO OR JOURNAL MODAL */}
      {isModalOpen && activeTab === 'projects' && (
        <div className="project-studio-overlay" role="dialog" aria-modal="true" aria-label={editingItem ? 'Edit Project Studio' : 'Add New Project Studio'}>
          {/* Sticky Studio Top Action Bar */}
          <header className="project-studio-topbar">
            <div className="project-studio-topbar-left">
              <button
                type="button"
                className="project-studio-back-btn"
                onClick={() => setIsModalOpen(false)}
              >
                ← Back to All Works
              </button>
              <div className="project-studio-title-group">
                <span className="project-studio-eyebrow">
                  {editingItem ? 'EDIT PORTFOLIO WORK' : 'BEHANCE-STYLE PROJECT STUDIO'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <strong>{projectData.title?.trim() || 'Untitled Project'}</strong>
                  <span className={`project-studio-status-pill ${projectData.is_published ? 'is-live' : 'is-draft'}`}>
                    {projectData.is_published ? '● Published' : '○ Draft'}
                  </span>
                </div>
              </div>
            </div>

            <div className="project-studio-topbar-right">
              {formMessage && (
                <span
                  className="project-studio-feedback"
                  style={{ color: formMessage.includes('Error') ? '#f87171' : '#4ade80' }}
                >
                  {formMessage}
                </span>
              )}
              <button
                type="button"
                className="admin-secondary-button"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-secondary-button"
                onClick={() => handleSave(null, false)}
              >
                Save as Draft
              </button>
              <button
                type="submit"
                form="behance-project-studio-form"
                className="admin-primary-button"
              >
                {editingItem ? 'Update & Save Work' : 'Publish Project'}
              </button>
            </div>
          </header>

          {/* Two-Column Full-Screen Behance Studio Workspace */}
          <form id="behance-project-studio-form" className="project-studio-workspace" onSubmit={(e) => handleSave(e, null)}>
            {/* LEFT: VISUAL STORY & CASE STUDY CANVAS */}
            <div className="project-studio-canvas">
              <div className="project-studio-card">
                <div className="admin-field admin-field-full">
                  <label htmlFor="project-title">PROJECT TITLE *</label>
                  <input
                    id="project-title"
                    type="text"
                    required
                    placeholder="Enter your artwork, campaign, or project title..."
                    value={projectData.title}
                    onChange={(e) => setProjectData({ ...projectData, title: e.target.value })}
                    className="project-studio-title-input"
                  />
                </div>

                <div className="admin-field admin-field-full" style={{ marginTop: '1rem' }}>
                  <label htmlFor="project-description">SHORT OVERVIEW / SUBTITLE</label>
                  <textarea
                    id="project-description"
                    rows={2}
                    placeholder="Concise creative summary shown on gallery cards and viewer header..."
                    value={projectData.description}
                    onChange={(e) => setProjectData({ ...projectData, description: e.target.value })}
                  />
                </div>
              </div>

              {/* Cover Media Frame */}
              <div className="project-studio-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                  <div>
                    <label htmlFor="project-image" style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', color: '#a1a1aa' }}>
                      COVER ARTWORK / THUMBNAIL
                    </label>
                    <small style={{ color: '#71717a' }}>
                      JPG, PNG, WebP or GIF (Max 12 MB — Cloudinary CDN + WebP optimized).
                    </small>
                  </div>
                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                    <label
                      htmlFor="project-image"
                      className="admin-secondary-button"
                      style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                    >
                      {uploadingCover ? 'Uploading...' : projectData.image_url ? 'Replace Cover Image' : 'Upload Cover Image'}
                    </label>
                    {projectData.image_url && (
                      <button
                        type="button"
                        className="admin-secondary-button"
                        onClick={() => setProjectData((prev) => ({ ...prev, image_url: '' }))}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    type="file"
                    id="project-image"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setUploadError('');
                        setUploadingCover(true);
                        try {
                          const publicUrl = await uploadProjectAsset(file, 'project-covers');
                          setProjectData((prev) => ({ ...prev, image_url: publicUrl }));
                        } catch (err) {
                          console.error(err);
                          setUploadError(err.message || 'Cover upload failed.');
                          e.target.value = '';
                        } finally {
                          setUploadingCover(false);
                        }
                      }
                    }}
                  />
                </div>

                {uploadingCover && (
                  <small style={{ color: '#60a5fa', marginBottom: '0.6rem', display: 'block' }}>
                    Optimizing & uploading cover artwork...
                  </small>
                )}
                {uploadError && (
                  <small style={{ color: '#f87171', marginBottom: '0.6rem', display: 'block' }}>
                    {uploadError}
                  </small>
                )}

                <label htmlFor="project-image" className="project-studio-cover-frame" style={{ cursor: 'pointer' }}>
                  {projectData.image_url ? (
                    <img
                      src={getOptimizedImageUrl(projectData.image_url, MEDIA_PRESETS.card)}
                      alt="Cover preview"
                      decoding="async"
                    />
                  ) : (
                    <div className="project-studio-cover-empty">
                      <strong>Click to Upload Cover Image</strong>
                      <span>Recommended high-resolution artwork or campaign key visual</span>
                    </div>
                  )}
                </label>
              </div>

              {/* Behance Multi-Image Gallery Stack */}
              <ProjectGalleryUploader
                images={projectData.gallery_images}
                onChange={(nextImages) => setProjectData((prev) => ({ ...prev, gallery_images: nextImages }))}
              />

              {/* Behance-Style Case Study Canvas */}
              <div className="project-studio-card project-studio-editor-card">
                <div style={{ marginBottom: '0.75rem' }}>
                  <label htmlFor="project-full-content" style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', color: '#a1a1aa' }}>
                    FULL CASE STUDY / MULTI-IMAGE STORY
                  </label>
                  <small style={{ color: '#71717a' }}>
                    Build a multi-image Behance-style presentation, creative brief, process notes, or poetry lines.
                  </small>
                </div>
                <RichTextEditor
                  value={projectData.full_content}
                  onChange={(newHtml) => setProjectData({ ...projectData, full_content: newHtml })}
                  uploadFolder="project-inline"
                  placeholder="Start building your case study: write concept notes, headings, or click the image button in the toolbar to insert multiple artworks..."
                />
              </div>
            </div>

            {/* RIGHT: STICKY PROJECT SETTINGS INSPECTOR */}
            <aside className="project-studio-inspector">
              <div className="project-studio-inspector-card">
                <h3 className="project-studio-inspector-title">Project Settings</h3>

                {/* CREATIVE TERRITORY & CATEGORY */}
                <div className="admin-field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label htmlFor="project-work-type">CREATIVE TERRITORY *</label>
                    <button
                      type="button"
                      onClick={() => setShowNewTerritoryInput((prev) => !prev)}
                      style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', fontSize: '0.75rem', padding: 0 }}
                    >
                      {showNewTerritoryInput ? 'Cancel' : '+ New'}
                    </button>
                  </div>
                  <select
                    id="project-work-type"
                    required
                    value={projectData.work_type}
                    onChange={(e) => {
                      const newTerritory = e.target.value;
                      const found = territories.find(
                        (t) =>
                          t.name.toLowerCase() === newTerritory.toLowerCase() ||
                          (newTerritory === 'Professional' && t.name === 'Professional Works')
                      );
                      const newCatList = found?.categories || [];
                      setProjectData({
                        ...projectData,
                        work_type: newTerritory,
                        category: newCatList[0] || '',
                      });
                    }}
                  >
                    <option value="">Select territory</option>
                    {territories.map((t) => (
                      <option key={t.id || t.name} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                    {projectData.work_type &&
                      !territories.some((t) => t.name === projectData.work_type) && (
                        <option value={projectData.work_type}>{projectData.work_type}</option>
                      )}
                  </select>
                  {showNewTerritoryInput && (
                    <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.45rem' }}>
                      <input
                        type="text"
                        placeholder="New territory name..."
                        value={inlineNewTerritory}
                        onChange={(e) => setInlineNewTerritory(e.target.value)}
                        style={{ flex: 1, minHeight: '36px' }}
                      />
                      <button
                        type="button"
                        className="admin-secondary-button"
                        disabled={inlineTaxonomyBusy}
                        onClick={handleQuickAddTerritory}
                      >
                        Add
                      </button>
                    </div>
                  )}
                </div>

                <div className="admin-field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label htmlFor="project-category">CATEGORY *</label>
                    {projectData.work_type && (
                      <button
                        type="button"
                        onClick={() => setShowNewCategoryInput((prev) => !prev)}
                        style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', fontSize: '0.75rem', padding: 0 }}
                      >
                        {showNewCategoryInput ? 'Cancel' : '+ New'}
                      </button>
                    )}
                  </div>
                  <select
                    id="project-category"
                    required
                    disabled={!projectData.work_type}
                    value={projectData.category}
                    onChange={(e) => setProjectData({ ...projectData, category: e.target.value })}
                  >
                    {!projectData.work_type ? (
                      <option value="">Select creative territory first</option>
                    ) : currentCategories.length === 0 ? (
                      <option value="">Add a category using + New</option>
                    ) : (
                      currentCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))
                    )}
                  </select>
                  {showNewCategoryInput && projectData.work_type && (
                    <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.45rem' }}>
                      <input
                        type="text"
                        placeholder={`New category under ${projectData.work_type}...`}
                        value={inlineNewCategory}
                        onChange={(e) => setInlineNewCategory(e.target.value)}
                        style={{ flex: 1, minHeight: '36px' }}
                      />
                      <button
                        type="button"
                        className="admin-secondary-button"
                        disabled={inlineTaxonomyBusy}
                        onClick={handleQuickAddCategory}
                      >
                        Add
                      </button>
                    </div>
                  )}
                </div>

                <div className="project-studio-two-fields">
                  <div className="admin-field">
                    <label htmlFor="project-year">YEAR</label>
                    <input
                      id="project-year"
                      type="text"
                      placeholder="e.g. 2026"
                      value={projectData.project_year}
                      onChange={(e) => setProjectData({ ...projectData, project_year: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label htmlFor="project-order">SORT ORDER</label>
                    <input
                      id="project-order"
                      type="number"
                      min="1"
                      max="999"
                      required
                      value={projectData.sort_order}
                      onChange={(e) => setProjectData({ ...projectData, sort_order: e.target.value })}
                    />
                  </div>
                </div>

                <div className="admin-field">
                  <label htmlFor="project-client">CLIENT / ORGANIZATION</label>
                  <input
                    id="project-client"
                    type="text"
                    placeholder="e.g. Self / Client Name"
                    value={projectData.client_name}
                    onChange={(e) => setProjectData({ ...projectData, client_name: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="project-behance">BEHANCE / EXTERNAL LINK</label>
                  <input
                    id="project-behance"
                    type="url"
                    placeholder="https://www.behance.net/gallery/..."
                    value={projectData.behance_url}
                    onChange={(e) => setProjectData({ ...projectData, behance_url: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="project-video">YOUTUBE VIDEO EMBED URL</label>
                  <input
                    id="project-video"
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={projectData.video_url}
                    onChange={(e) => setProjectData({ ...projectData, video_url: e.target.value })}
                  />
                </div>

                <div className="project-studio-toggles">
                  <label className="admin-checkbox-label">
                    <input
                      type="checkbox"
                      checked={projectData.is_featured}
                      onChange={(e) => setProjectData({ ...projectData, is_featured: e.target.checked })}
                    />
                    <span>FEATURE IN GALLERY</span>
                  </label>

                  <label className="admin-checkbox-label">
                    <input
                      type="checkbox"
                      checked={projectData.is_published}
                      onChange={(e) => setProjectData({ ...projectData, is_published: e.target.checked })}
                    />
                    <span>PUBLISHED ON WEBSITE</span>
                  </label>
                </div>
              </div>
            </aside>
          </form>
        </div>
      )}

      {isModalOpen && activeTab === 'journals' && (
        <>
          <div className="project-form-backdrop" onClick={() => setIsModalOpen(false)}></div>
          <div className="project-form-panel is-open journal-editor-panel">
            <header className="project-form-header">
              <div>
                <p className="admin-page-eyebrow">JOURNAL EDITOR</p>
                <h2>{editingItem ? 'Edit Post' : 'Create New Post'}</h2>
              </div>
              <button
                type="button"
                className="project-form-close"
                onClick={() => setIsModalOpen(false)}
              >
                ×
              </button>
            </header>

            <form className="project-form" onSubmit={handleSave}>
                <div className="admin-form-grid">
                  <div className="admin-field admin-field-full">
                    <label htmlFor="journal-title">TITLE</label>
                    <input
                      id="journal-title"
                      type="text"
                      required
                      placeholder="Enter journal title"
                      value={journalData.title}
                      onChange={(e) => {
                        const newTitle = e.target.value;
                        const autoSlug = newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
                        setJournalData({ ...journalData, title: newTitle, slug: journalData.slug ? journalData.slug : autoSlug });
                      }}
                    />
                  </div>

                  <div className="admin-field admin-field-full">
                    <label htmlFor="journal-slug">URL SLUG</label>
                    <input
                      id="journal-slug"
                      type="text"
                      required
                      placeholder="example-journal-title"
                      value={journalData.slug}
                      onChange={(e) => setJournalData({ ...journalData, slug: e.target.value })}
                    />
                    <small>Used in the public article URL.</small>
                  </div>

                  <div className="admin-field">
                    <label htmlFor="journal-category">CATEGORY</label>
                    <select
                      id="journal-category"
                      value={journalData.category}
                      onChange={(e) => setJournalData({ ...journalData, category: e.target.value })}
                    >
                      <option value="">Select category</option>
                      <option value="Blog">Blog</option>
                      <option value="Essay">Essay</option>
                      <option value="Poetry">Poetry</option>
                      <option value="Short Story">Short Story</option>
                      <option value="Art Journal">Art Journal</option>
                      <option value="Research">Research</option>
                      <option value="Travel">Travel</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="admin-field">
                    <label htmlFor="journal-status">STATUS</label>
                    <select
                      id="journal-status"
                      value={journalData.status}
                      onChange={(e) => setJournalData({ ...journalData, status: e.target.value })}
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>

                  <div className="admin-field admin-field-full">
                    <label htmlFor="journal-excerpt">EXCERPT</label>
                    <textarea
                      id="journal-excerpt"
                      rows={3}
                      placeholder="Write a brief summary or excerpt..."
                      value={journalData.excerpt}
                      onChange={(e) => setJournalData({ ...journalData, excerpt: e.target.value })}
                    />
                  </div>

                  <div className="admin-field admin-field-full">
                    <label>CONTENT</label>
                    <RichTextEditor
                      value={journalData.content}
                      onChange={(newContent) => setJournalData({ ...journalData, content: newContent })}
                      placeholder="Write your article, essay, poem or story here..."
                    />
                    <small>Write and format your article using the rich text editor toolbar.</small>
                  </div>

                  <div className="admin-field admin-field-full">
                    <label htmlFor="journal-cover-image">COVER IMAGE</label>
                    <input
                      type="file"
                      id="journal-cover-image"
                      name="cover_image"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setUploadError('');
                          setUploadingCover(true);
                          try {
                            const publicUrl = await uploadJournalAsset(file);
                            setJournalData((prev) => ({ ...prev, cover_image_url: publicUrl }));
                          } catch (err) {
                            console.error(err);
                            setUploadError(err.message || 'Cover upload failed.');
                            e.target.value = '';
                          } finally {
                            setUploadingCover(false);
                          }
                        }
                      }}
                    />
                    <small>JPG, PNG, WebP or GIF (Max 12 MB — Cloudinary CDN + WebP optimized).</small>

                    {uploadingCover && (
                      <small style={{ color: '#3b82f6', marginTop: '0.4rem', display: 'block' }}>
                        Optimizing & uploading image...
                      </small>
                    )}
                    {uploadError && (
                      <small style={{ color: '#f87171', marginTop: '0.4rem', display: 'block' }}>
                        {uploadError}
                      </small>
                    )}

                    {journalData.cover_image_url && (
                      <div id="journal-cover-preview" className="journal-cover-preview" style={{ marginTop: '1rem' }}>
                        <img
                          id="journal-cover-preview-image"
                          src={journalData.cover_image_url}
                          alt="Journal cover preview"
                          style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px', objectFit: 'cover', display: 'block', marginBottom: '0.5rem' }}
                        />

                        <button
                          type="button"
                          className="admin-secondary-button"
                          onClick={() => setJournalData((prev) => ({ ...prev, cover_image_url: '' }))}
                        >
                          Remove Cover
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="admin-field admin-field-full">
                    <label className="admin-checkbox-label">
                      <input
                        type="checkbox"
                        checked={journalData.is_featured}
                        onChange={(e) => setJournalData({ ...journalData, is_featured: e.target.checked })}
                      />
                      <span>FEATURE THIS POST ON THE JOURNAL PAGE</span>
                    </label>
                  </div>
                </div>

                {formMessage && (
                  <p className="project-form-message" data-state="info" style={{ marginTop: '1rem', color: formMessage.includes('Error') ? '#f87171' : '#4ade80' }}>
                    {formMessage}
                  </p>
                )}

                <div className="project-form-actions">
                  <button
                    type="button"
                    className="project-secondary-button"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="admin-primary-button">
                    Save Post
                  </button>
                </div>
              </form>
          </div>
        </>
      )}

      {/* CHANGE PASSWORD MODAL */}
      {isPasswordModalOpen && (
        <>
          <div className="project-modal-backdrop" onClick={() => setIsPasswordModalOpen(false)} />
          <div className="project-modal" role="dialog" aria-modal="true" style={{ maxWidth: '460px' }}>
            <div className="project-modal-header">
              <h2>Update Admin Password</h2>
              <button
                type="button"
                className="project-modal-close"
                onClick={() => setIsPasswordModalOpen(false)}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form className="project-form" onSubmit={handleChangePassword}>
              <div className="project-form-grid">
                <div className="admin-field admin-field-full">
                  <label htmlFor="new-admin-password">NEW PASSWORD</label>
                  <div className="admin-password-wrap">
                    <input
                      id="new-admin-password"
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      placeholder="Minimum 8 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="admin-password-toggle"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      title={showNewPassword ? 'Hide password' : 'Show password'}
                    >
                      {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div className="admin-field admin-field-full">
                  <label htmlFor="confirm-admin-password">CONFIRM PASSWORD</label>
                  <input
                    id="confirm-admin-password"
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              {passwordMessage.text && (
                <p
                  className="project-form-message"
                  data-state={passwordMessage.state}
                  style={{
                    marginTop: '1rem',
                    color: passwordMessage.state === 'error' ? '#f87171' : '#4ade80',
                  }}
                >
                  {passwordMessage.text}
                </p>
              )}

              <div className="project-form-actions">
                <button
                  type="button"
                  className="project-secondary-button"
                  onClick={() => setIsPasswordModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-primary-button" disabled={passwordBusy}>
                  {passwordBusy ? 'Updating…' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {previewProject && (
        <ProjectViewerModal
          project={previewProject}
          onClose={() => setPreviewProject(null)}
        />
      )}
    </div>
  );
}
