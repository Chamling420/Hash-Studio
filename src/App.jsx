import { useEffect, useState } from 'react';
import { auth } from './firebase';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Contact', href: '#contact' },
];

const initialContent = {
  hero: {
    eyebrow: 'Premium Web Development',
    heading: 'We Build Modern Websites That Convert 🚀',
    subtext: 'Professional web development for businesses, brands, and startups. Clean, fast, and premium digital experiences designed to convert.',
    imageUrl: '',
    highlights: [
      { title: '24/7 Support', description: 'Responsive and proactive project delivery.' },
      { title: 'Scalable Builds', description: 'Performance-first sites with modern architecture.' },
    ],
  },
  about: {
    eyebrow: 'About Hash Studio',
    heading: 'Crafting digital brands with strategy, code, and beautiful design.',
    text: 'Hash Studio is a premium web development studio focused on building modern websites that deliver clarity, performance, and measurable results.',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'SEO'],
    stats: [
      { value: '20+', label: 'Projects' },
      { value: '10+', label: 'Clients' },
      { value: '1+', label: 'Year Experience' },
    ],
    profileImageUrl: '',
  },
  services: {
    eyebrow: 'Services',
    heading: 'Solutions for growth-focused digital brands.',
    items: [
      { icon: '🌐', title: 'Website Development', description: 'Custom websites built for speed, conversion, and scalability with modern stacks.' },
      { icon: '🎨', title: 'UI/UX Design', description: 'Elegant interfaces that feel premium and guide visitors through your story.' },
      { icon: '⚡', title: 'SEO Optimization', description: 'Technical SEO and performance tuning for better rankings and faster pages.' },
      { icon: '🔧', title: 'Maintenance', description: 'Reliable updates, monitoring, and support to keep your website strong long term.' },
    ],
  },
  portfolio: {
    eyebrow: 'Portfolio',
    heading: 'Featured work built for modern brands.',
    projects: [
      { id: 1, title: 'Strategic Brand Site', description: 'High-end business website focused on conversions and trust.', category: 'business', variant: 'project-1', imageUrl: '', videoUrl: '', websiteLink: '' },
      { id: 2, title: 'Shopify Redesign', description: 'Premium e-commerce experience optimized for product discovery.', category: 'ecommerce', variant: 'project-2', imageUrl: '', videoUrl: '', websiteLink: '' },
      { id: 3, title: 'Creator Portfolio', description: 'Visual portfolio layout with animated storytelling and seamless UX.', category: 'portfolio', variant: 'project-3', imageUrl: '', videoUrl: '', websiteLink: '' },
      { id: 4, title: 'Consulting Platform', description: 'A polished digital presence for B2B services and lead generation.', category: 'business', variant: 'project-4', imageUrl: '', videoUrl: '', websiteLink: '' },
    ],
  },
  testimonials: {
    eyebrow: 'Testimonials',
    heading: 'What clients say about working with us.',
    items: [
      { name: 'Ana Rivera', role: 'Founder, Luma Studio', quote: 'Hash Studio delivered a polished website that elevated our brand and improved engagement immediately.', avatarUrl: '' },
      { name: 'Marcus Lee', role: 'CEO, Veloce', quote: 'Fast, communicative, and creative — the team turned our ideas into a premium digital experience.', avatarUrl: '' },
      { name: 'Jules Ortega', role: 'Marketing Lead, Atlas', quote: 'A modern web presence with exceptional performance and design detail. Highly recommended.', avatarUrl: '' },
    ],
  },
  contact: {
    eyebrow: 'Contact',
    heading: 'Let’s build something exceptional together.',
    text: 'Reach out for custom website projects, ongoing support, and digital strategy.',
    email: 'hello@hashstudio.dev',
    phone: '+1 (555) 024-8899',
    location: 'Remote / Global',
  },
  dashboard: {
    stats: [
      { label: 'Projects', value: '24 Active' },
      { label: 'Messages', value: '12 Unread' },
      { label: 'Updates', value: '3 Pending' },
    ],
  },
};

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [formFeedback, setFormFeedback] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState(initialContent);
  const [admin, setAdmin] = useState({ loggedIn: false, editMode: false });
  const [showLogin, setShowLogin] = useState(false);
  const [authMode, setAuthMode] = useState('signin');
  const [adminError, setAdminError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [editingSection, setEditingSection] = useState(null);
  const [backupContent, setBackupContent] = useState(null);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') || 'light';
    }
    return 'light';
  });


  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setAdmin((prev) => ({ ...prev, loggedIn: true }));
      } else {
        setAdmin({ loggedIn: false, editMode: false });
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.body.className = theme + '-mode';
    localStorage.setItem('theme', theme);
  }, [theme]);

  const filteredProjects = content.portfolio.projects.filter((project) => filter === 'all' || project.category === filter);

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    const email = event.target.email.value;
    const password = event.target.password.value;

    try {
      if (authMode === 'signin') {
        await signInWithEmailAndPassword(auth, email, password);
        setAdmin({ loggedIn: true, editMode: false });
        setShowLogin(false);
        setAdminError('');
        setAuthNotice('');
        setEditingSection(null);
        return;
      }

      if (authMode === 'signup') {
        const confirmPassword = event.target.confirmPassword.value;
        if (password !== confirmPassword) {
          setAdminError('Passwords do not match');
          setAuthNotice('');
          return;
        }
        await createUserWithEmailAndPassword(auth, email, password);
        setAuthNotice('Account created successfully. Please sign in.');
        setAdminError('');
        setAuthMode('signin');
        event.target.reset();
        return;
      }
    } catch (error) {
      setAdminError(error.message);
      setAuthNotice('');
    }
  };

  const handleLogout = async () => {
    const confirmLogout = window.confirm("Do you really want to logout?");
    if (confirmLogout) {
      await signOut(auth);
      setAdmin({ loggedIn: false, editMode: false });
      setEditingSection(null);
    }
  };

  const startEditing = (sectionKey) => {
    if (!backupContent) {
      setBackupContent(JSON.parse(JSON.stringify(content)));
    }
    setEditingSection(sectionKey);
    setTimeout(() => {
      document.getElementById('main-editor-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const handleSave = () => {
    setBackupContent(null);
    setEditingSection(null);
  };

  const handleCancel = () => {
    if (backupContent) {
      setContent(backupContent);
      setBackupContent(null);
    }
    setEditingSection(null);
  };

  const adminEditSection = (sectionKey) => {
    setAdmin((prev) => ({ ...prev, editMode: true }));
    startEditing(sectionKey);
  };

  const toggleEditMode = () => {
    const nextMode = !admin.editMode;
    if (nextMode) {
      startEditing('hero');
    } else {
      handleCancel();
    }
    setAdmin((prev) => ({ ...prev, editMode: nextMode }));
  };

  const updateSectionField = (section, field, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const updateHeroHighlight = (index, key, value) => {
    setContent((prev) => {
      const highlights = [...prev.hero.highlights];
      highlights[index] = { ...highlights[index], [key]: value };
      return { ...prev, hero: { ...prev.hero, highlights } };
    });
  };

  const updateAboutStat = (index, key, value) => {
    setContent((prev) => {
      const stats = [...prev.about.stats];
      stats[index] = { ...stats[index], [key]: value };
      return { ...prev, about: { ...prev.about, stats } };
    });
  };

  const updateService = (index, key, value) => {
    setContent((prev) => {
      const items = [...prev.services.items];
      items[index] = { ...items[index], [key]: value };
      return { ...prev, services: { ...prev.services, items } };
    });
  };

  const updateProject = (index, key, value) => {
    setContent((prev) => {
      const projects = [...prev.portfolio.projects];
      projects[index] = { ...projects[index], [key]: value };
      return { ...prev, portfolio: { ...prev.portfolio, projects } };
    });
  };

  const updateTestimonial = (index, key, value) => {
    setContent((prev) => {
      const items = [...prev.testimonials.items];
      items[index] = { ...items[index], [key]: value };
      return { ...prev, testimonials: { ...prev.testimonials, items } };
    });
  };

  const updateDashboardStat = (index, value) => {
    setContent((prev) => {
      const stats = [...prev.dashboard.stats];
      stats[index] = { ...stats[index], value };
      return { ...prev, dashboard: { ...prev.dashboard, stats } };
    });
  };

  const renderEditorFields = () => {
    switch (editingSection) {
      case 'hero':
        return (
          <div className="editor-grid">
            <h3>Home</h3>
            <label>
              Eyebrow
              <input
                value={content.hero.eyebrow}
                onChange={(e) => updateSectionField('hero', 'eyebrow', e.target.value)}
              />
            </label>
            <label>
              Heading
              <input
                value={content.hero.heading}
                onChange={(e) => updateSectionField('hero', 'heading', e.target.value)}
              />
            </label>
            <label>
              Subtext
              <textarea
                rows="4"
                value={content.hero.subtext}
                onChange={(e) => updateSectionField('hero', 'subtext', e.target.value)}
              />
            </label>
            <label>
              Hero image URL
              <input
                value={content.hero.imageUrl}
                onChange={(e) => updateSectionField('hero', 'imageUrl', e.target.value)}
              />
            </label>
            {content.hero.highlights.map((highlight, index) => (
              <div key={index} className="editor-row">
                <label>
                  Highlight {index + 1} Title
                  <input
                    value={highlight.title}
                    onChange={(e) => updateHeroHighlight(index, 'title', e.target.value)}
                  />
                </label>
                <label>
                  Description
                  <input
                    value={highlight.description}
                    onChange={(e) => updateHeroHighlight(index, 'description', e.target.value)}
                  />
                </label>
              </div>
            ))}
          </div>
        );
      case 'about':
        return (
          <div className="editor-grid">
            <h3>About</h3>
            <label>
              Eyebrow
              <input
                value={content.about.eyebrow}
                onChange={(e) => updateSectionField('about', 'eyebrow', e.target.value)}
              />
            </label>
            <label>
              Heading
              <input
                value={content.about.heading}
                onChange={(e) => updateSectionField('about', 'heading', e.target.value)}
              />
            </label>
            <label>
              Text
              <textarea
                rows="4"
                value={content.about.text}
                onChange={(e) => updateSectionField('about', 'text', e.target.value)}
              />
            </label>
            <label>
              Profile image URL
              <input
                value={content.about.profileImageUrl}
                onChange={(e) => updateSectionField('about', 'profileImageUrl', e.target.value)}
              />
            </label>
            <label className="full-width">
              Skills (comma-separated)
              <input
                value={content.about.skills.join(', ')}
                onChange={(e) => updateSectionField('about', 'skills', e.target.value.split(', '))}
              />
            </label>
            {content.about.stats.map((stat, index) => (
              <div key={index} className="editor-row">
                <label>
                  Stat value
                  <input
                    value={stat.value}
                    onChange={(e) => updateAboutStat(index, 'value', e.target.value)}
                  />
                </label>
                <label>
                  Label
                  <input
                    value={stat.label}
                    onChange={(e) => updateAboutStat(index, 'label', e.target.value)}
                  />
                </label>
              </div>
            ))}
          </div>
        );
      case 'services':
        return (
          <div className="editor-grid">
            <h3>Services</h3>
            <label>
              Eyebrow
              <input
                value={content.services.eyebrow}
                onChange={(e) => updateSectionField('services', 'eyebrow', e.target.value)}
              />
            </label>
            <label>
              Heading
              <input
                value={content.services.heading}
                onChange={(e) => updateSectionField('services', 'heading', e.target.value)}
              />
            </label>
            {content.services.items.map((service, index) => (
              <div key={service.title} className="editor-row">
                <label>
                  Icon
                  <input
                    value={service.icon}
                    onChange={(e) => updateService(index, 'icon', e.target.value)}
                  />
                </label>
                <label>
                  Title
                  <input
                    value={service.title}
                    onChange={(e) => updateService(index, 'title', e.target.value)}
                  />
                </label>
                <label className="full-width">
                  Description
                  <textarea
                    rows="3"
                    value={service.description}
                    onChange={(e) => updateService(index, 'description', e.target.value)}
                  />
                </label>
              </div>
            ))}
          </div>
        );
      case 'portfolio':
        return (
          <div className="editor-grid">
            <h3>Projects</h3>
            <label>
              Eyebrow
              <input
                value={content.portfolio.eyebrow}
                onChange={(e) => updateSectionField('portfolio', 'eyebrow', e.target.value)}
              />
            </label>
            <label>
              Heading
              <input
                value={content.portfolio.heading}
                onChange={(e) => updateSectionField('portfolio', 'heading', e.target.value)}
              />
            </label>
            {content.portfolio.projects.map((project, index) => (
              <div key={project.id} className="editor-row">
                <label>
                  Title
                  <input
                    value={project.title}
                    onChange={(e) => updateProject(index, 'title', e.target.value)}
                  />
                </label>
                <label>
                  Category
                  <select
                    value={project.category}
                    onChange={(e) => updateProject(index, 'category', e.target.value)}
                  >
                    <option value="business">Business</option>
                    <option value="ecommerce">Ecommerce</option>
                    <option value="portfolio">Portfolio</option>
                  </select>
                </label>
                <label className="full-width">
                  Description
                  <textarea
                    rows="3"
                    value={project.description}
                    onChange={(e) => updateProject(index, 'description', e.target.value)}
                  />
                </label>
                <label>
                  Photo URL
                  <input
                    value={project.imageUrl}
                    onChange={(e) => updateProject(index, 'imageUrl', e.target.value)}
                  />
                </label>
                <label>
                  Video URL
                  <input
                    value={project.videoUrl}
                    onChange={(e) => updateProject(index, 'videoUrl', e.target.value)}
                  />
                </label>
                <label className="full-width">
                  Website Link
                  <input
                    value={project.websiteLink}
                    onChange={(e) => updateProject(index, 'websiteLink', e.target.value)}
                  />
                </label>
              </div>
            ))}
          </div>
        );
      case 'testimonials':
        return (
          <div className="editor-grid">
            <h3>Testimonials</h3>
            <label>
              Eyebrow
              <input
                value={content.testimonials.eyebrow}
                onChange={(e) => updateSectionField('testimonials', 'eyebrow', e.target.value)}
              />
            </label>
            <label>
              Heading
              <input
                value={content.testimonials.heading}
                onChange={(e) => updateSectionField('testimonials', 'heading', e.target.value)}
              />
            </label>
            {content.testimonials.items.map((item, index) => (
              <div key={item.name} className="editor-row">
                <label>
                  Name
                  <input
                    value={item.name}
                    onChange={(e) => updateTestimonial(index, 'name', e.target.value)}
                  />
                </label>
                <label>
                  Role
                  <input
                    value={item.role}
                    onChange={(e) => updateTestimonial(index, 'role', e.target.value)}
                  />
                </label>
                <label className="full-width">
                  Quote
                  <textarea
                    rows="3"
                    value={item.quote}
                    onChange={(e) => updateTestimonial(index, 'quote', e.target.value)}
                  />
                </label>
                <label>
                  Avatar URL
                  <input
                    value={item.avatarUrl}
                    onChange={(e) => updateTestimonial(index, 'avatarUrl', e.target.value)}
                  />
                </label>
              </div>
            ))}
          </div>
        );
      case 'contact':
        return (
          <div className="editor-grid">
            <h3>Contact</h3>
            <label>
              Eyebrow
              <input
                value={content.contact.eyebrow}
                onChange={(e) => updateSectionField('contact', 'eyebrow', e.target.value)}
              />
            </label>
            <label>
              Heading
              <input
                value={content.contact.heading}
                onChange={(e) => updateSectionField('contact', 'heading', e.target.value)}
              />
            </label>
            <label>
              Text
              <textarea
                rows="3"
                value={content.contact.text}
                onChange={(e) => updateSectionField('contact', 'text', e.target.value)}
              />
            </label>
            <label>
              Email
              <input
                value={content.contact.email}
                onChange={(e) => updateSectionField('contact', 'email', e.target.value)}
              />
            </label>
            <label>
              Phone
              <input
                value={content.contact.phone}
                onChange={(e) => updateSectionField('contact', 'phone', e.target.value)}
              />
            </label>
            <label>
              Location
              <input
                value={content.contact.location}
                onChange={(e) => updateSectionField('contact', 'location', e.target.value)}
              />
            </label>
          </div>
        );
      case 'dashboard':
        return (
          <div className="editor-grid">
            <h3>Dashboard</h3>
            {content.dashboard.stats.map((stat, index) => (
              <div key={stat.label} className="editor-row">
                <label>
                  Label
                  <input
                    value={stat.label}
                    onChange={(e) => {
                      const updated = [...content.dashboard.stats];
                      updated[index] = { ...updated[index], label: e.target.value };
                      setContent((prev) => ({ ...prev, dashboard: { ...prev.dashboard, stats: updated } }));
                    }}
                  />
                </label>
                <label>
                  Value
                  <input
                    value={stat.value}
                    onChange={(e) => updateDashboardStat(index, e.target.value)}
                  />
                </label>
              </div>
            ))}
          </div>
        );
      default:
        return <p>Select a section to edit from the edit buttons in the page headers.</p>;
    }
  };

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    setFormFeedback('Message sent successfully — we’ll be in touch shortly.');
    event.target.reset();
    setTimeout(() => setFormFeedback(''), 4000);
  };

  const renderSectionEditTrigger = (sectionKey) => {
    if (!admin.loggedIn || !admin.editMode) return null;
    return (
      <button 
        className="section-edit-trigger" 
        type="button" 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          startEditing(sectionKey);
        }}
        style={{ 
          cursor: 'pointer', 
          position: 'relative', 
          zIndex: 100000, 
          pointerEvents: 'auto',
          background: '#4f46e5', 
          color: 'white', 
          padding: '2px 8px', 
          borderRadius: '4px' 
        }}
      >
        Edit
      </button>
    );
  };

  return (
    <div className="app-root">
      {loading && (
        <div className="page-loader">
          <div className="loader-ring" />
          <p>Loading Hash Studio...</p>
        </div>
      )}

      {showLogin && (
        <div className="modal-overlay">
          <div className="admin-login glass-card" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="auth-tabs">
              <button type="button" className={authMode === 'signin' ? 'active' : ''} onClick={() => { setAuthMode('signin'); setAdminError(''); setAuthNotice(''); }}>
                Sign In
              </button>
              <button type="button" className={authMode === 'signup' ? 'active' : ''} onClick={() => { setAuthMode('signup'); setAdminError(''); setAuthNotice(''); }}>
                Sign Up
              </button>
            </div>
            <h2>{authMode === 'signin' ? 'Admin Sign In' : 'Create Account'}</h2>
            <form onSubmit={handleAuthSubmit}>
              {authMode === 'signin' ? (
                <>
                  <label htmlFor="email">Email</label>
                  <input id="email" name="email" type="email" placeholder="Enter your email" required />
                  <label htmlFor="password">Password</label>
                  <input id="password" name="password" type="password" placeholder="Enter your password" required />
                </>
              ) : (
                <>
                  <label htmlFor="firstName">First Name</label>
                  <input id="firstName" name="firstName" type="text" placeholder="Enter your first name" required />
                  <label htmlFor="middleName">Middle Name</label>
                  <input id="middleName" name="middleName" type="text" placeholder="Enter your middle name" />
                  <label htmlFor="lastName">Last Name</label>
                  <input id="lastName" name="lastName" type="text" placeholder="Enter your last name" required />
                  <label htmlFor="email">Email or Phone Number</label>
                  <input id="email" name="email" type="text" placeholder="Enter your email or phone number" required />
                  <label htmlFor="password">Password</label>
                  <input id="password" name="password" type="password" placeholder="Enter your password" required />
                  <label htmlFor="confirmPassword">Retype Password</label>
                  <input id="confirmPassword" name="confirmPassword" type="password" placeholder="Retype your password" required />
                </>
              )}
              {adminError && <p className="admin-error">{adminError}</p>}
              {authNotice && <p className="admin-notice">{authNotice}</p>}
              <div className="editor-actions">
                <button className="btn btn-outline" type="button" onClick={() => { setShowLogin(false); setAdminError(''); setAuthNotice(''); }}>
                  Cancel
                </button>
                <button className="btn btn-primary" type="submit">
                  {authMode === 'signin' ? 'Sign In' : 'Sign Up'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <header className={`topbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container topbar-inner">
          <a href="#home" className="brand">Hash Studio</a>
          <nav className="nav-links">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>{link.label}</a>
            ))}
          </nav>
          <div className="topbar-actions">
            {/* Theme Toggle Button */}
            <button
              className="icon-btn theme-toggle-btn"
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <button className="icon-btn chat-btn" type="button" onClick={() => setChatOpen((value) => !value)} aria-label="Open chat">
              <span className="icon">💬</span>
              <span className="badge" />
            </button>
            {admin.loggedIn && (
              <button
                className={admin.editMode ? 'btn btn-primary' : 'btn btn-outline'}
                type="button"
                onClick={toggleEditMode}
              >
                {admin.editMode ? 'Exit Edit' : 'Edit'}
              </button>
            )}
            <button className="btn btn-outline" type="button" onClick={() => (admin.loggedIn ? handleLogout() : setShowLogin(true))}>
              {admin.loggedIn ? 'Logout' : 'Login'}
            </button>
            <button className="menu-toggle" type="button" onClick={() => setMobileOpen((value) => !value)} aria-label="Open menu">☰</button>
          </div>
        </div>
        <div className={`mobile-menu ${mobileOpen ? '' : 'hidden'}`}>
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>{link.label}</a>
          ))}
          {admin.loggedIn && (
            <button className="btn btn-outline" type="button" onClick={toggleEditMode}>
              {admin.editMode ? 'Exit Edit' : 'Edit'}
            </button>
          )}
          <button className="btn btn-primary" type="button" onClick={() => (admin.loggedIn ? handleLogout() : setShowLogin(true))}>
            {admin.loggedIn ? 'Logout' : 'Login'}
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="section-header-inline">
                <span className="eyebrow">{content.hero.eyebrow}</span>
                {renderSectionEditTrigger('hero')}
              </div>
              <h1>{content.hero.heading}</h1>
              <p>{content.hero.subtext}</p>
              <div className="hero-actions">
                <a href="#contact" className="btn btn-primary">Hire Me</a>
                <a href="#portfolio" className="btn btn-outline">View Projects</a>
              </div>
              <div className="hero-highlights">
                {content.hero.highlights.map((item) => (
                  <div key={item.title}>
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="hero-visual">
              <div
                className="visual-card glass-card"
                style={
                  content.hero.imageUrl
                    ? {
                        backgroundImage: `url(${content.hero.imageUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : undefined
                }
              >
                <div className="visual-screen" />
                <div className="visual-stack">
                  <div className="ui-card ui-card-1">
                    <p>Analytics dashboard</p>
                  </div>
                  <div className="ui-card ui-card-2">
                    <p>High-converting landing page</p>
                  </div>
                </div>
              </div>
              <div className="hero-glow" />
            </div>
          </div>
        </section>

        <section className="about section" id="about">
          <div className="container section-header-inline">
            <div>
              <span className="eyebrow">{content.about.eyebrow}</span>
              <h2>{content.about.heading}</h2>
            </div>
            {renderSectionEditTrigger('about')}
          </div>
          <div className="container about-grid">
            <div className="about-media glass-card">
              <div className="profile-frame">
                <div
                  className="profile-image"
                  style={
                    content.about.profileImageUrl
                      ? {
                          backgroundImage: `url(${content.about.profileImageUrl})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }
                      : undefined
                  }
                />
              </div>
            </div>
            <div className="about-copy">
              <p>{content.about.text}</p>
              <div className="skill-badges">
                {content.about.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
              <div className="stats-grid">
                {content.about.stats.map((stat) => (
                  <div key={stat.label} className="stat-card">
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="services section" id="services">
          <div className="container section-header">
            <div>
              <span className="eyebrow">{content.services.eyebrow}</span>
              <h2>{content.services.heading}</h2>
            </div>
            {renderSectionEditTrigger('services')}
          </div>
          <div className="services-grid">
            {content.services.items.map((service) => (
              <article key={service.title} className="service-card glass-card">
                <div className="service-icon">{service.icon}</div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="portfolio section" id="portfolio">
          <div className="container section-header">
            <div>
              <span className="eyebrow">{content.portfolio.eyebrow}</span>
              <h2>{content.portfolio.heading}</h2>
            </div>
            {renderSectionEditTrigger('portfolio')}
          </div>
          <div className="portfolio-filter">
            {['all', 'business', 'ecommerce', 'portfolio'].map((option) => (
              <button
                key={option}
                type="button"
                className={`filter-btn ${filter === option ? 'active' : ''}`}
                onClick={() => setFilter(option)}
              >
                {option === 'all' ? 'All' : option.charAt(0).toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
          <div className="portfolio-grid">
            {filteredProjects.map((project) => (
              <article key={project.id} className="project-card glass-card">
                <div
                  className={`project-preview ${project.variant}`}
                  style={project.imageUrl ? { backgroundImage: `url(${project.imageUrl})` } : undefined}
                />
                <div className="project-copy">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <div className="project-actions">
                    {project.websiteLink ? (
                  <a href={project.websiteLink} target="_blank" rel="noreferrer" className="btn btn-outline small">
                    Website
                  </a>
                ) : (
                  <button className="btn btn-outline small disabled" type="button" disabled>
                    No Website
                  </button>
                )}
                {project.videoUrl ? (
                  <a href={project.videoUrl} target="_blank" rel="noreferrer" className="btn btn-primary small">
                    Watch Video
                  </a>
                ) : (
                  <button className="btn btn-primary small disabled" type="button" disabled>
                    No Video
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>

        <section className="chat-panel" style={{ display: chatOpen ? 'grid' : 'none' }}>
          <div className="chat-box glass-card">
            <div className="chat-header">
              <div>
                <strong>Hash Studio Chat</strong>
                <span>Online</span>
              </div>
              <button className="close-chat" type="button" onClick={() => setChatOpen(false)}>✕</button>
            </div>
            <div className="chat-messages">
              <div className="message client">
                <p>Hi there! I’m looking to launch a new website for my startup.</p>
                <span>10:32</span>
              </div>
              <div className="message admin">
                <p>Great! We can help with a premium website that converts. What’s your timeline?</p>
                <span>10:33</span>
              </div>
            </div>
            <div className="chat-input">
              <input type="text" placeholder="Write a message..." />
              <button className="btn btn-primary" type="button">Send</button>
            </div>
          </div>
        </section>

        <section className="testimonials section" id="testimonials">
          <div className="container section-header">
            <div>
              <span className="eyebrow">{content.testimonials.eyebrow}</span>
              <h2>{content.testimonials.heading}</h2>
            </div>
            {renderSectionEditTrigger('testimonials')}
          </div>
          <div className="testimonial-slider">
            {content.testimonials.items.map((item, index) => (
              <article key={item.name} className={`testimonial-card glass-card ${index === activeTestimonial ? 'active' : ''}`}>
                <div className="testimonial-meta">
                  <div className="testimonial-avatar" style={item.avatarUrl ? { backgroundImage: `url(${item.avatarUrl})` } : undefined} />
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.role}</span>
                  </div>
                </div>
                <p>"{item.quote}"</p>
                <div className="rating">⭐⭐⭐⭐⭐</div>
              </article>
            ))}
          </div>
          <div className="slider-controls">
            <button className="slider-btn" type="button" onClick={() => setActiveTestimonial((value) => (value - 1 + content.testimonials.length) % content.testimonials.length)}>←</button>
            <button className="slider-btn" type="button" onClick={() => setActiveTestimonial((value) => (value + 1) % content.testimonials.length)}>→</button>
          </div>
        </section>

        <section className="contact section" id="contact">
          <div className="container section-header">
            <div>
              <span className="eyebrow">{content.contact.eyebrow}</span>
              <h2>{content.contact.heading}</h2>
            </div>
            {renderSectionEditTrigger('contact')}
          </div>
          <div className="container contact-grid">
            <div className="contact-info glass-card">
              <p>{content.contact.text}</p>
              <div className="contact-details">
                <div>
                  <strong>Email</strong>
                  <p>{content.contact.email}</p>
                </div>
                <div>
                  <strong>Phone</strong>
                  <p>{content.contact.phone}</p>
                </div>
                <div>
                  <strong>Location</strong>
                  <p>{content.contact.location}</p>
                </div>
              </div>
            </div>
            <form className="contact-form glass-card" onSubmit={handleFormSubmit}>
              <label htmlFor="name">Name</label>
              <input id="name" type="text" placeholder="Your full name" required />
              <label htmlFor="email">Email</label>
              <input id="email" type="email" placeholder="you@example.com" required />
              <label htmlFor="message">Message</label>
              <textarea id="message" rows="5" placeholder="Tell us about your project" required />
              <button className="btn btn-primary" type="submit">Send Message</button>
              <p className="form-feedback">{formFeedback}</p>
            </form>
          </div>
        </section>

        <section className="dashboard section" id="dashboard">
          <div className="container section-header">
            <div>
              <span className="eyebrow">Admin Dashboard</span>
              <h2>Content management made clean and simple.</h2>
            </div>
            {admin.loggedIn && (
              <button
                className="btn btn-primary small dashboard-edit-toggle"
                type="button"
                onClick={() => {
                  if (!admin.editMode) {
                    setAdmin((prev) => ({ ...prev, editMode: true }));
                    startEditing('dashboard');
                  } else {
                    toggleEditMode();
                  }
                }}
              >
                {admin.editMode ? 'Exit Edit' : 'Edit'}
              </button>
            )}
          </div>
          <div className="dashboard-layout glass-card">
            <aside className="dashboard-sidebar">
              <div className="brand-panel">Hash Studio</div>
              <nav className="dashboard-nav">
                <a className="active" href="#">Dashboard</a>
                <a href="#">Projects</a>
                <a href="#">Services</a>
                <a href="#">Messages</a>
                <a href="#">Edit Website</a>
                <a className={!editingSection || editingSection === 'dashboard' ? 'active' : ''} href="#" onClick={(e) => { e.preventDefault(); adminEditSection('dashboard'); }}>Dashboard</a>
                <a className={editingSection === 'hero' ? 'active' : ''} href="#" onClick={(e) => { e.preventDefault(); adminEditSection('hero'); }}>Home</a>
                <a className={editingSection === 'about' ? 'active' : ''} href="#" onClick={(e) => { e.preventDefault(); adminEditSection('about'); }}>About</a>
                <a className={editingSection === 'services' ? 'active' : ''} href="#" onClick={(e) => { e.preventDefault(); adminEditSection('services'); }}>Services</a>
                <a className={editingSection === 'portfolio' ? 'active' : ''} href="#" onClick={(e) => { e.preventDefault(); adminEditSection('portfolio'); }}>Portfolio</a>
                <a className={editingSection === 'contact' ? 'active' : ''} href="#" onClick={(e) => { e.preventDefault(); adminEditSection('contact'); }}>Contact</a>
              </nav>
            </aside>
            <div className="dashboard-main">
              <div className="dashboard-cards">
                {content.dashboard.stats.map((stat) => (
                  <div key={stat.label} className="dash-card">
                    <strong>{stat.label}</strong>
                    <span>{stat.value}</span>
                  </div>
                ))}
              </div>
              <div className="dashboard-actions">
                <div className="panel-block glass-card">
                  <h3>Manage Projects</h3>
                  <p>Quickly add, edit, and remove portfolio items with live previews.</p>
                  <div className="panel-buttons">
                    <button className="btn btn-outline small" type="button">Add Project</button>
                    <button className="btn btn-primary small" type="button">Edit Content</button>
                    <button className="btn btn-primary small" type="button" onClick={() => adminEditSection('portfolio')}>Edit Content</button>
                  </div>
                </div>
                <div className="panel-block glass-card">
                  <h3>Manage Messages</h3>
                  <p>View client conversations, status updates, and team notes in one place.</p>
                  <div className="panel-buttons">
                    <button className="btn btn-outline small" type="button">View Messages</button>
                    <button className="btn btn-primary small" type="button">Resolve</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {admin.loggedIn && admin.editMode && (
          <section className="editor-panel" id="main-editor-panel">
            <div className="container">
              <div className="editor-card glass-card">
                <div className="editor-header">
                  <div>
                    <span className="eyebrow">Editor</span>
                    <h3>{editingSection ? `Editing: ${editingSection}` : 'Select a section to edit'}</h3>
                  </div>
                  <div className="editor-controls" style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-outline small" type="button" onClick={handleCancel}>
                      Cancel Edit (Not Save)
                    </button>
                    <button className="btn btn-primary small" type="button" onClick={handleSave}>
                      Save Edit
                    </button>
                  </div>
                </div>
                <div className="editor-fields">
                  {renderEditorFields()}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <strong>Hash Studio</strong>
            <p>Premium web development for modern brands.</p>
          </div>
          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#services">Services</a>
            <a href="#portfolio">Portfolio</a>
          </div>
          <div className="social-links">
            <a href="#">Dribbble</a>
            <a href="#">LinkedIn</a>
            <a href="#">Github</a>
          </div>
        </div>
        <p className="copyright">© 2026 Hash Studio. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
