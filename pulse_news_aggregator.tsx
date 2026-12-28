import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Newspaper,
  SlidersHorizontal,
  Sparkles,
  ShieldBan,
  Sun,
  Moon,
  Share2,
  ThumbsDown,
  ExternalLink,
  Check,
  Plus,
  Trash2,
  RotateCcw,
  Eye,
  EyeOff,
  Menu,
  X,
  Download,
  Upload,
  Filter,
  CheckCircle2,
  AlertCircle,
  Search,
  ChevronRight
} from 'lucide-react';

// --- INITIAL DATA & DEFAULTS ---

const INITIAL_TOPICS = [
  { id: 'news', name: 'News', color: 'blue' },
  { id: 'finance', name: 'Finance', color: 'emerald' },
  { id: 'f1', name: 'Formula 1', color: 'rose' },
  { id: 'tech', name: 'Technology', color: 'violet' }
];

const INITIAL_SOURCES = [
  // News
  { id: 'polymarket', name: 'Polymarket', topicId: 'news', url: 'https://polymarket.com', initials: 'PM', bg: 'bg-blue-600' },
  { id: 'reuters', name: 'Reuters', topicId: 'news', url: 'https://www.reuters.com', initials: 'RT', bg: 'bg-orange-600' },
  { id: 'bbc', name: 'BBC', topicId: 'news', url: 'https://www.bbc.com/news', initials: 'BBC', bg: 'bg-neutral-900 dark:bg-neutral-200 dark:text-neutral-900' },
  // Finance
  { id: 'polymarket-money', name: 'Polymarket Money', topicId: 'finance', url: 'https://polymarket.com/markets/economy', initials: 'PM$', bg: 'bg-emerald-600' },
  { id: 'reuters-biz', name: 'Reuters Business', topicId: 'finance', url: 'https://www.reuters.com/business', initials: 'RB', bg: 'bg-amber-600' },
  // Formula 1
  { id: 'crash-net', name: 'Crash.net', topicId: 'f1', url: 'https://www.crash.net/f1', initials: 'CN', bg: 'bg-red-600' },
  { id: 'f1-com', name: 'F1.com', topicId: 'f1', url: 'https://www.formula1.com', initials: 'F1', bg: 'bg-rose-700' },
  // Technology
  { id: 'elon-musk', name: 'Elon Musk', topicId: 'tech', url: 'https://x.com/elonmusk', initials: 'EM', bg: 'bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900' },
  { id: 'nasa', name: 'NASA', topicId: 'tech', url: 'https://www.nasa.gov/news', initials: 'NASA', bg: 'bg-indigo-700' },
  { id: '9to5mac', name: '9to5Mac', topicId: 'tech', url: 'https://9to5mac.com', initials: '9to5', bg: 'bg-sky-600' },
  { id: 'macrumors', name: 'MacRumors', topicId: 'tech', url: 'https://www.macrumors.com', initials: 'MR', bg: 'bg-cyan-700' }
];

const SUGGESTED_SOURCES = [
  { id: 'ars-technica', name: 'Ars Technica', topicName: 'Technology', url: 'https://arstechnica.com', initials: 'ARS', bg: 'bg-orange-500', desc: 'In-depth tech news, hardware analysis, and science.' },
  { id: 'ft', name: 'Financial Times', topicName: 'Finance', url: 'https://www.ft.com', initials: 'FT', bg: 'bg-rose-300 text-rose-950', desc: 'Global business, markets, and economic policy.' },
  { id: 'bloomberg', name: 'Bloomberg', topicName: 'Finance', url: 'https://www.bloomberg.com', initials: 'BBG', bg: 'bg-indigo-600', desc: 'Real-time market insights and corporate finance.' },
  { id: 'motorsport', name: 'Motorsport.com', topicName: 'Formula 1', url: 'https://www.motorsport.com/f1', initials: 'MS', bg: 'bg-red-700', desc: 'Trackside F1 coverage, telemetry, and driver interviews.' },
  { id: 'the-race', name: 'The Race', topicName: 'Formula 1', url: 'https://www.the-race.com', initials: 'TR', bg: 'bg-yellow-500 text-yellow-950', desc: 'Technical analysis and independent motorsport journalism.' },
  { id: 'ap-news', name: 'Associated Press', topicName: 'News', url: 'https://apnews.com', initials: 'AP', bg: 'bg-neutral-800', desc: 'Fast, fact-based independent global wire reporting.' },
  { id: 'daring-fireball', name: 'Daring Fireball', topicName: 'Technology', url: 'https://daringfireball.net', initials: 'DF', bg: 'bg-slate-600', desc: 'Sharp commentary on Apple and software design.' },
  { id: 'space-com', name: 'Space.com', topicName: 'Technology', url: 'https://www.space.com', initials: 'SPC', bg: 'bg-purple-700', desc: 'Astronomy, rocket launches, and space exploration.' },
  { id: 'hacker-news', name: 'Hacker News', topicName: 'Technology', url: 'https://news.ycombinator.com', initials: 'HN', bg: 'bg-amber-500 text-amber-950', desc: 'Curated links for engineers, founders, and builders.' },
  { id: 'stratechery', name: 'Stratechery', topicName: 'Finance', url: 'https://stratechery.com', initials: 'ST', bg: 'bg-teal-700', desc: 'Strategy and business impact of technology.' }
];

const INITIAL_POSTS = [
  {
    id: 'p1',
    sourceId: 'f1-com',
    topicId: 'f1',
    title: '2026 Power Unit Regulations: What Teams Are Learning from Early Bench Tests',
    summary: 'Engineers across Maranello, Brackley, and Milton Keynes share initial data on the 50/50 electric-combustion split and active aero efficiency targets ahead of pre-season testing.',
    url: 'https://www.formula1.com/en/latest/article/2026-power-unit-regs',
    timestamp: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    keywords: ['f1', 'regulations', 'power unit', 'engine'],
    storyCluster: 'f1-2026-regs'
  },
  {
    id: 'p2',
    sourceId: 'crash-net',
    topicId: 'f1',
    title: 'F1 2026 Engine Rules: Teams React to Early Simulation Numbers',
    summary: 'Duplicate coverage from trackside insiders discussing active aerodynamics and energy recovery targets for the upcoming season.',
    url: 'https://www.crash.net/f1/news/2026-engine-rules',
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    keywords: ['f1', 'regulations', 'engine'],
    storyCluster: 'f1-2026-regs' // Will be automatically deduplicated!
  },
  {
    id: 'p3',
    sourceId: 'reuters-biz',
    topicId: 'finance',
    title: 'European Equities Edge Higher as Inflation Data Cools Across Eurozone',
    summary: 'Benchmark indices opened stronger Monday morning following softer-than-expected core CPI prints in Spain and Germany, boosting rate-cut expectations for Q1.',
    url: 'https://www.reuters.com/business/european-markets-inflation',
    timestamp: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    keywords: ['inflation', 'markets', 'eurozone', 'equities'],
    storyCluster: 'eu-inflation-q4'
  },
  {
    id: 'p4',
    sourceId: 'nasa',
    topicId: 'tech',
    title: 'NASA Artemis III Lunar Suit Completes Final Thermal Vacuum Trials',
    summary: 'Next-generation extravehicular mobility units passed extreme lunar south pole temperature simulations at Johnson Space Center, clearing the path for crewed integration.',
    url: 'https://www.nasa.gov/missions/artemis/lunar-suit-trials',
    timestamp: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
    keywords: ['nasa', 'artemis', 'space', 'moon'],
    storyCluster: 'nasa-artemis-suit'
  },
  {
    id: 'p5',
    sourceId: '9to5mac',
    topicId: 'tech',
    title: 'M5 Mac Studio Supply Chain Signals Point to Early Spring Launch',
    summary: 'Display and thermal module shipments suggest Apple is preparing to refresh its desktop workstation lineup with updated silicon and expanded Thunderbolt 5 bandwidth.',
    url: 'https://9to5mac.com/mac-studio-m5-spring-launch',
    timestamp: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
    keywords: ['apple', 'mac', 'm5', 'hardware'],
    storyCluster: 'apple-m5-studio'
  },
  {
    id: 'p6',
    sourceId: 'macrumors',
    topicId: 'tech',
    title: 'Report: Apple Testing M5 Mac Studio Ahead of Expected Spring Debut',
    summary: 'Supply chain notes indicate refreshed workstation hardware is entering mass assembly soon.',
    url: 'https://www.macrumors.com/m5-mac-studio-report',
    timestamp: new Date(Date.now() - 130 * 60 * 1000).toISOString(),
    keywords: ['apple', 'mac', 'm5'],
    storyCluster: 'apple-m5-studio' // Duplicate story cluster
  },
  {
    id: 'p7',
    sourceId: 'polymarket',
    topicId: 'news',
    title: 'Market Shift: Odds of Global High-Speed Rail Pact Rise to 68%',
    summary: 'Traders moved sharply following joint transport ministry statements signaling coordinated cross-border infrastructure funding for the upcoming decade.',
    url: 'https://polymarket.com/event/global-rail-pact',
    timestamp: new Date(Date.now() - 190 * 60 * 1000).toISOString(),
    keywords: ['polymarket', 'odds', 'infrastructure', 'transport'],
    storyCluster: 'pm-rail-pact'
  },
  {
    id: 'p8',
    sourceId: 'bbc',
    topicId: 'news',
    title: 'Global Grid Operators Report Record Renewable Generation Peak in 2026',
    summary: 'Solar and offshore wind supplied over 44% of total electricity demand across major European and Asian grids during the fourth quarter, beating prior forecasts.',
    url: 'https://www.bbc.com/news/science-environment-renewables-2026',
    timestamp: new Date(Date.now() - 240 * 60 * 1000).toISOString(),
    keywords: ['energy', 'solar', 'renewables', 'climate'],
    storyCluster: 'global-renewables-peak'
  },
  {
    id: 'p9',
    sourceId: 'elon-musk',
    topicId: 'tech',
    title: 'Starship Flight Readiness Review Complete — Next Launch Window Opens Soon',
    summary: 'Heat shield tile improvements and upgraded booster catch arms are verified. Full wet dress rehearsal scheduled ahead of orbital payload deployment test.',
    url: 'https://x.com/elonmusk/status/starship-review',
    timestamp: new Date(Date.now() - 310 * 60 * 1000).toISOString(),
    keywords: ['spacex', 'starship', 'rocket', 'elon'],
    storyCluster: 'spacex-starship-test'
  },
  {
    id: 'p10',
    sourceId: 'polymarket-money',
    topicId: 'finance',
    title: 'Prediction Markets Price 74% Chance of Central Bank Rate Pause in January',
    summary: 'Trading volume surged past $18M after recent labor market revisions showed resilient wage growth alongside steady manufacturing output.',
    url: 'https://polymarket.com/event/jan-rate-decision',
    timestamp: new Date(Date.now() - 400 * 60 * 1000).toISOString(),
    keywords: ['rates', 'central bank', 'polymarket', 'finance'],
    storyCluster: 'pm-rate-pause'
  },
  {
    id: 'p11',
    sourceId: 'reuters',
    topicId: 'news',
    title: 'International Maritime Authority Approves Automated Port Standards',
    summary: 'New cybersecurity and interoperability protocols aim to reduce container dwell times by 22% across 40 major shipping hubs worldwide.',
    url: 'https://www.reuters.com/world/maritime-automated-ports',
    timestamp: new Date(Date.now() - 520 * 60 * 1000).toISOString(),
    keywords: ['shipping', 'ports', 'trade', 'global'],
    storyCluster: 'maritime-ports-2026'
  },
  {
    id: 'p12',
    sourceId: 'crash-net',
    topicId: 'f1',
    title: 'Wind Tunnel Allocation Shifts: Who Gains the Most Aero Time for 2027?',
    summary: 'Breaking down the sliding scale aerodynamic testing restrictions as midfield teams prepare aggressive floor and diffuser concepts.',
    url: 'https://www.crash.net/f1/feature/wind-tunnel-allocation',
    timestamp: new Date(Date.now() - 680 * 60 * 1000).toISOString(),
    keywords: ['f1', 'aero', 'wind tunnel', 'teams'],
    storyCluster: 'f1-wind-tunnel'
  }
];

// --- HELPER FUNCTIONS ---

const formatRelativeTime = (isoString) => {
  const diffSec = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (diffSec < 60) return `${diffSec}s`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  return `${Math.floor(diffHr / 24)}d`;
};

const getTopicBadgeClasses = (color) => {
  const map = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200/70 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    rose: 'bg-rose-50 text-rose-700 border-rose-200/70 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
    violet: 'bg-violet-50 text-violet-700 border-violet-200/70 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/60',
    amber: 'bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60'
  };
  return map[color] || map.blue;
};

const loadStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

// --- MAIN COMPONENT ---

export default function App() {
  // Theme state (default light Reeder-style crisp off-white)
  const [darkMode, setDarkMode] = useState(() => loadStorage('pulse_theme_dark', false));

  // Core persisted data
  const [topics, setTopics] = useState(() => loadStorage('pulse_topics', INITIAL_TOPICS));
  const [sources, setSources] = useState(() => loadStorage('pulse_sources', INITIAL_SOURCES));
  const [posts, setPosts] = useState(() => loadStorage('pulse_posts', INITIAL_POSTS));
  const [readIds, setReadIds] = useState(() => loadStorage('pulse_read_ids', []));
  const [mutedRules, setMutedRules] = useState(() => loadStorage('pulse_muted_rules', []));

  // Navigation & UI state
  const [activeTab, setActiveTab] = useState('feed'); // 'feed' | 'manage' | 'suggested' | 'muted'
  const [selectedTopicIds, setSelectedTopicIds] = useState(() => topics.map(t => t.id));
  const [showRead, setShowRead] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Feedback / modals / toasts
  const [toast, setToast] = useState(null);
  const [muteModalPost, setMuteModalPost] = useState(null);
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [configJsonText, setConfigJsonText] = useState('');

  // Form states for Manage view
  const [newTopicName, setNewTopicName] = useState('');
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [newSourceTopicId, setNewSourceTopicId] = useState(topics[0]?.id || 'news');

  const scrollContainerRef = useRef(null);
  const observerRef = useRef(null);

  // Persist to localStorage
  useEffect(() => { localStorage.setItem('pulse_theme_dark', JSON.stringify(darkMode)); }, [darkMode]);
  useEffect(() => { localStorage.setItem('pulse_topics', JSON.stringify(topics)); }, [topics]);
  useEffect(() => { localStorage.setItem('pulse_sources', JSON.stringify(sources)); }, [sources]);
  useEffect(() => { localStorage.setItem('pulse_posts', JSON.stringify(posts)); }, [posts]);
  useEffect(() => { localStorage.setItem('pulse_read_ids', JSON.stringify(readIds)); }, [readIds]);
  useEffect(() => { localStorage.setItem('pulse_muted_rules', JSON.stringify(mutedRules)); }, [mutedRules]);

  // Keep selectedTopicIds synced if new topics are added
  useEffect(() => {
    setSelectedTopicIds(prev => {
      const valid = prev.filter(id => topics.some(t => t.id === id));
      return valid.length === 0 && topics.length > 0 ? topics.map(t => t.id) : valid;
    });
  }, [topics]);

  const showToast = useCallback((message, icon = 'check') => {
    setToast({ message, icon });
    setTimeout(() => setToast(null), 2800);
  }, []);

  // --- DEDUPLICATION & FILTERING ---
  const { visiblePosts, duplicateCount, unreadCount } = useMemo(() => {
    const activeSourceIds = new Set(sources.map(s => s.id));
    const seenClusters = new Set();
    let dupes = 0;

    const sorted = [...posts].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    const curated = [];
    for (const post of sorted) {
      // Must belong to a followed source
      if (!activeSourceIds.has(post.sourceId)) continue;

      // Topic filter
      if (selectedTopicIds.length > 0 && !selectedTopicIds.includes(post.topicId)) continue;

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchText = `${post.title} ${post.summary}`.toLowerCase();
        if (!matchText.includes(q)) continue;
      }

      // Mute rules check
      const isMuted = mutedRules.some(rule => {
        if (rule.type === 'post' && rule.value === post.id) return true;
        if (rule.type === 'source' && rule.value === post.sourceId) return true;
        if (rule.type === 'keyword') {
          const kw = rule.value.toLowerCase();
          return (
            post.title.toLowerCase().includes(kw) ||
            post.summary.toLowerCase().includes(kw) ||
            (post.keywords && post.keywords.some(k => k.toLowerCase() === kw))
          );
        }
        return false;
      });
      if (isMuted) continue;

      // Automatic deduplication by storyCluster
      if (post.storyCluster) {
        if (seenClusters.has(post.storyCluster)) {
          dupes++;
          continue;
        }
        seenClusters.add(post.storyCluster);
      }

      curated.push(post);
    }

    const unread = curated.filter(p => !readIds.includes(p.id)).length;
    const finalDisplay = showRead ? curated : curated.filter(p => !readIds.includes(p.id));

    return {
      visiblePosts: finalDisplay,
      duplicateCount: dupes,
      unreadCount: unread
    };
  }, [posts, sources, selectedTopicIds, searchQuery, mutedRules, readIds, showRead]);

  // --- SCROLL-TO-READ (INTERSECTION OBSERVER) ---
  useEffect(() => {
    if (activeTab !== 'feed') return;

    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const newlyRead = [];
        entries.forEach((entry) => {
          // When a post scrolls past the top edge of the viewport
          if (!entry.isIntersecting && entry.boundingClientRect.top < 120) {
            const postId = entry.target.getAttribute('data-post-id');
            if (postId) newlyRead.push(postId);
          }
        });
        if (newlyRead.length > 0) {
          setReadIds(prev => {
            const set = new Set(prev);
            let changed = false;
            newlyRead.forEach(id => {
              if (!set.has(id)) {
                set.add(id);
                changed = true;
              }
            });
            return changed ? Array.from(set) : prev;
          });
        }
      },
      {
        root: null,
        threshold: 0.1
      }
    );

    const elements = document.querySelectorAll('[data-post-id]');
    elements.forEach(el => observerRef.current.observe(el));

    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, [visiblePosts, activeTab]);

  // --- ACTIONS ---

  const handleToggleTopicFilter = (topicId) => {
    setSelectedTopicIds(prev => {
      if (prev.includes(topicId)) {
        return prev.filter(id => id !== topicId);
      }
      return [...prev, topicId];
    });
  };

  const handleSelectAllTopics = () => {
    setSelectedTopicIds(topics.map(t => t.id));
  };

  const handleShare = async (post) => {
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, url: post.url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(post.url);
      showToast('Link copied to clipboard');
    } catch {
      showToast('Copied link', 'check');
    }
  };

  const handleApplyMuteRule = (type, value, label) => {
    const newRule = {
      id: `rule-${Date.now()}`,
      type,
      value,
      label,
      createdAt: new Date().toISOString()
    };
    setMutedRules(prev => [newRule, ...prev]);
    setMuteModalPost(null);
    showToast(`Muted: ${label}`, 'ban');
  };

  const handleRemoveMuteRule = (ruleId) => {
    setMutedRules(prev => prev.filter(r => r.id !== ruleId));
    showToast('Rule removed');
  };

  const handleAddTopic = (e) => {
    e.preventDefault();
    const trimmed = newTopicName.trim();
    if (!trimmed) return;
    const id = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (topics.some(t => t.id === id)) {
      showToast('Topic already exists', 'alert');
      return;
    }
    const colors = ['blue', 'emerald', 'rose', 'violet', 'amber'];
    const color = colors[topics.length % colors.length];
    setTopics(prev => [...prev, { id, name: trimmed, color }]);
    setSelectedTopicIds(prev => [...prev, id]);
    setNewTopicName('');
    showToast(`Added topic "${trimmed}"`);
  };

  const handleRemoveTopic = (topicId) => {
    setTopics(prev => prev.filter(t => t.id !== topicId));
    setSources(prev => prev.filter(s => s.topicId !== topicId));
    setSelectedTopicIds(prev => prev.filter(id => id !== topicId));
    showToast('Topic removed');
  };

  const handleAddSource = (e) => {
    e.preventDefault();
    const name = newSourceName.trim();
    if (!name || !newSourceTopicId) return;
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(Math.random() * 100);
    const initials = name.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase();
    const newSrc = {
      id,
      name,
      topicId: newSourceTopicId,
      url: newSourceUrl.trim() || 'https://news.ycombinator.com',
      initials,
      bg: 'bg-slate-700'
    };
    setSources(prev => [...prev, newSrc]);
    setNewSourceName('');
    setNewSourceUrl('');
    showToast(`Following ${name}`);
  };

  const handleRemoveSource = (sourceId) => {
    setSources(prev => prev.filter(s => s.id !== sourceId));
    showToast('Source unfollowed');
  };

  const handleFollowSuggested = (suggested) => {
    // Check if topic exists, else create it
    let topic = topics.find(t => t.name.toLowerCase() === suggested.topicName.toLowerCase());
    if (!topic) {
      topic = {
        id: suggested.topicName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: suggested.topicName,
        color: 'amber'
      };
      setTopics(prev => [...prev, topic]);
      setSelectedTopicIds(prev => [...prev, topic.id]);
    }

    if (sources.some(s => s.id === suggested.id)) {
      showToast(`Already following ${suggested.name}`);
      return;
    }

    const newSrc = {
      id: suggested.id,
      name: suggested.name,
      topicId: topic.id,
      url: suggested.url,
      initials: suggested.initials,
      bg: suggested.bg
    };
    setSources(prev => [...prev, newSrc]);

    // Inject a sample post from this newly followed source
    const samplePost = {
      id: `p-sug-${suggested.id}-${Date.now()}`,
      sourceId: suggested.id,
      topicId: topic.id,
      title: `Latest Briefing from ${suggested.name}: Key Stories to Watch Today`,
      summary: suggested.desc,
      url: suggested.url,
      timestamp: new Date().toISOString(),
      keywords: [suggested.topicName.toLowerCase(), suggested.name.toLowerCase()]
    };
    setPosts(prev => [samplePost, ...prev]);
    showToast(`Now following ${suggested.name}`);
  };

  const handleResetRead = () => {
    setReadIds([]);
    showToast('All posts marked unread');
  };

  const openExportModal = () => {
    const config = {
      exportedAt: new Date().toISOString(),
      app: 'Pulse',
      topics,
      sources,
      mutedRules
    };
    setConfigJsonText(JSON.stringify(config, null, 2));
    setConfigModalOpen(true);
  };

  const handleImportConfig = () => {
    try {
      const parsed = JSON.parse(configJsonText);
      if (Array.isArray(parsed.topics)) setTopics(parsed.topics);
      if (Array.isArray(parsed.sources)) setSources(parsed.sources);
      if (Array.isArray(parsed.mutedRules)) setMutedRules(parsed.mutedRules);
      setConfigModalOpen(false);
      showToast('Configuration imported');
    } catch {
      showToast('Invalid JSON format', 'alert');
    }
  };

  // --- SUB-COMPONENTS ---

  const sourceMap = useMemo(() => Object.fromEntries(sources.map(s => [s.id, s])), [sources]);
  const topicMap = useMemo(() => Object.fromEntries(topics.map(t => [t.id, t])), [topics]);

  const navItems = [
    { id: 'feed', label: 'Consolidated Feed', icon: Newspaper, badge: unreadCount > 0 ? unreadCount : null },
    { id: 'manage', label: 'Topics & Sources', icon: SlidersHorizontal, badge: sources.length },
    { id: 'suggested', label: 'Suggested Sources', icon: Sparkles, badge: null },
    { id: 'muted', label: 'Hidden / Muted', icon: ShieldBan, badge: mutedRules.length > 0 ? mutedRules.length : null }
  ];

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0D0F12] text-zinc-900 dark:text-zinc-100 transition-colors duration-200 font-sans">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#FAF9F6]/90 dark:bg-[#0D0F12]/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 -ml-2 rounded-lg hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-emerald-400 dark:bg-emerald-600" />
              </div>
              <span className="font-semibold tracking-tight text-base">Pulse</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowRead(!showRead)}
              className="p-2 rounded-lg hover:bg-zinc-200/60 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
              title={showRead ? 'Hide read' : 'Show read'}
            >
              {showRead ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg hover:bg-zinc-200/60 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Main 3-Column Layout */}
        <div className="max-w-7xl mx-auto flex">
          {/* Mobile Overlay */}
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
          )}

          {/* LEFT SIDEBAR */}
          <aside
            className={`fixed lg:sticky top-0 left-0 z-50 lg:z-10 h-screen w-64 shrink-0 bg-[#FAF9F6] dark:bg-[#0D0F12] border-r border-zinc-200/80 dark:border-zinc-800/80 flex flex-col transition-transform duration-200 ease-out ${
              mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            }`}
          >
            {/* Brand */}
            <div className="px-5 py-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center shadow-xs">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 dark:bg-emerald-600" />
                </div>
                <div>
                  <span className="font-semibold tracking-tight text-lg leading-none block">Pulse</span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Personal Reader</span>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden p-1.5 rounded-md hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Primary Nav */}
            <nav className="px-3 space-y-0.5">
              {navItems.map(item => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-zinc-200/80 dark:bg-zinc-800/90 text-zinc-900 dark:text-zinc-100'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/40 dark:hover:bg-zinc-800/40'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 opacity-80" />
                      {item.label}
                    </span>
                    {item.badge !== null && (
                      <span className="text-xs px-1.5 py-0.5 rounded-md bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200/80 dark:border-zinc-700/80">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Quick Topic Filters */}
            <div className="mt-6 px-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <Filter className="w-3 h-3" /> Topics
                </span>
                <button
                  onClick={handleSelectAllTopics}
                  className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-medium"
                >
                  All
                </button>
              </div>
              <div className="space-y-1">
                {topics.map(topic => {
                  const checked = selectedTopicIds.includes(topic.id);
                  return (
                    <label
                      key={topic.id}
                      className="flex items-center justify-between py-1.5 px-2 -mx-2 rounded-md cursor-pointer hover:bg-zinc-200/40 dark:hover:bg-zinc-800/40 text-sm transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            handleToggleTopicFilter(topic.id);
                            if (activeTab !== 'feed') setActiveTab('feed');
                          }}
                          className="rounded border-zinc-300 dark:border-zinc-700 text-zinc-900 focus:ring-0"
                        />
                        <span className={checked ? 'text-zinc-900 dark:text-zinc-100 font-medium' : 'text-zinc-500 dark:text-zinc-500'}>
                          {topic.name}
                        </span>
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        {sources.filter(s => s.topicId === topic.id).length}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Footer Controls */}
            <div className="mt-auto p-4 border-t border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 px-2 py-1.5 rounded-md hover:bg-zinc-200/50 dark:hover:bg-zinc-800"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {darkMode ? 'Light mode' : 'Dark mode'}
              </button>
              <span className="text-[10px] text-zinc-400 uppercase tracking-wider">No Ads</span>
            </div>
          </aside>

          {/* CENTER TIMELINE / VIEWS */}
          <main ref={scrollContainerRef} className="flex-1 min-w-0 max-w-2xl mx-auto px-4 sm:px-6 py-6">
            {/* FEED VIEW */}
            {activeTab === 'feed' && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div>
                    <h1 className="text-xl font-semibold tracking-tight">Timeline</h1>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <span>{unreadCount} unread</span>
                      <span>•</span>
                      <span>{visiblePosts.length} shown</span>
                      {duplicateCount > 0 && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-medium">
                            {duplicateCount} {duplicateCount === 1 ? 'duplicate' : 'duplicates'} filtered
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1 sm:w-44">
                      <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="text"
                        placeholder="Filter feed..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-zinc-400"
                      />
                    </div>
                    <button
                      onClick={() => setShowRead(!showRead)}
                      className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 transition-colors"
                    >
                      {showRead ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {showRead ? 'Hide Read' : 'Show Read'}
                    </button>
                  </div>
                </div>

                {/* Posts List */}
                <div className="space-y-3">
                  {visiblePosts.length === 0 ? (
                    <div className="py-16 text-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/30">
                      <Newspaper className="w-8 h-8 mx-auto text-zinc-400 mb-2 opacity-60" />
                      <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">All caught up</p>
                      <p className="text-xs text-zinc-400 mt-1">Adjust your topic filters or reset read status to see more posts.</p>
                    </div>
                  ) : (
                    visiblePosts.map(post => {
                      const source = sourceMap[post.sourceId];
                      const topic = topicMap[post.topicId];
                      const isRead = readIds.includes(post.id);

                      return (
                        <article
                          key={post.id}
                          data-post-id={post.id}
                          className={`group rounded-xl border p-4 transition-all duration-300 ${
                            isRead
                              ? 'bg-zinc-50/70 dark:bg-zinc-900/30 border-zinc-200/60 dark:border-zinc-800/50 opacity-60 hover:opacity-100'
                              : 'bg-white dark:bg-[#14171C] border-zinc-200/90 dark:border-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-zinc-300 dark:hover:border-zinc-700'
                          }`}
                        >
                          {/* Meta Row */}
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold text-white shadow-xs ${
                                  source?.bg || 'bg-zinc-600'
                                }`}
                              >
                                {source?.initials || '?'}
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                                <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                                  {source?.name || 'Source'}
                                </span>
                                <span className="text-zinc-400">·</span>
                                <span className="text-zinc-500 dark:text-zinc-400">
                                  {formatRelativeTime(post.timestamp)}
                                </span>
                                {topic && (
                                  <span
                                    className={`ml-1 text-[10px] font-medium px-2 py-0.5 rounded-full border ${getTopicBadgeClasses(
                                      topic.color
                                    )}`}
                                  >
                                    {topic.name}
                                  </span>
                                )}
                              </div>
                            </div>
                            {isRead && (
                              <span className="text-[10px] uppercase tracking-wider font-medium text-zinc-400 shrink-0">
                                Read
                              </span>
                            )}
                          </div>

                          {/* Content */}
                          <a
                            href={post.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              if (!readIds.includes(post.id)) setReadIds(prev => [...prev, post.id]);
                            }}
                            className="block group/link"
                          >
                            <h2
                              className={`text-[15px] sm:text-base font-semibold leading-snug mb-1.5 group-hover/link:text-blue-600 dark:group-hover/link:text-blue-400 transition-colors ${
                                isRead ? 'text-zinc-600 dark:text-zinc-400' : 'text-zinc-900 dark:text-zinc-100'
                              }`}
                            >
                              {post.title}
                            </h2>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                              {post.summary}
                            </p>
                          </a>

                          {/* Action Bar */}
                          <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs">
                            <a
                              href={post.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => {
                                if (!readIds.includes(post.id)) setReadIds(prev => [...prev, post.id]);
                              }}
                              className="inline-flex items-center gap-1 font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
                            >
                              Read full post <ExternalLink className="w-3 h-3" />
                            </a>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleShare(post)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                                title="Share link"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Share</span>
                              </button>
                              <button
                                onClick={() => setMuteModalPost(post)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                                title="Don't show items like this"
                              >
                                <ThumbsDown className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Less like this</span>
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* MANAGE TOPICS & SOURCES VIEW */}
            {activeTab === 'manage' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-xl font-semibold tracking-tight">Topics & Sources</h1>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Manage your RSS feeds and X accounts. Changes save automatically to localStorage.
                    </p>
                  </div>
                  <button
                    onClick={openExportModal}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  >
                    <Download className="w-3.5 h-3.5" /> Export / Import JSON
                  </button>
                </div>

                {/* Add Topic Form */}
                <form
                  onSubmit={handleAddTopic}
                  className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14171C] space-y-3"
                >
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Add New Topic</h2>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g., Science, Design, Cycling"
                      value={newTopicName}
                      onChange={e => setNewTopicName(e.target.value)}
                      className="flex-1 px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-400"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                </form>

                {/* Add Source Form */}
                <form
                  onSubmit={handleAddSource}
                  className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14171C] space-y-3"
                >
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Follow New Source</h2>
                  <div className="grid sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Source Name (e.g., TechCrunch)"
                      value={newSourceName}
                      onChange={e => setNewSourceName(e.target.value)}
                      className="px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 focus:outline-none"
                    />
                    <select
                      value={newSourceTopicId}
                      onChange={e => setNewSourceTopicId(e.target.value)}
                      className="px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 focus:outline-none"
                    >
                      {topics.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="RSS / Feed URL (optional)"
                      value={newSourceUrl}
                      onChange={e => setNewSourceUrl(e.target.value)}
                      className="flex-1 px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90"
                    >
                      <Plus className="w-4 h-4" /> Follow
                    </button>
                  </div>
                </form>

                {/* List by Topic */}
                <div className="space-y-4">
                  {topics.map(topic => {
                    const topicSources = sources.filter(s => s.topicId === topic.id);
                    return (
                      <div
                        key={topic.id}
                        className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14171C] overflow-hidden"
                      >
                        <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getTopicBadgeClasses(topic.color)}`}>
                              {topic.name}
                            </span>
                            <span className="text-xs text-zinc-400">{topicSources.length} sources</span>
                          </div>
                          <button
                            onClick={() => handleRemoveTopic(topic.id)}
                            className="text-xs text-zinc-400 hover:text-rose-600 p-1 rounded"
                            title="Remove topic"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                          {topicSources.length === 0 ? (
                            <p className="px-4 py-3 text-xs text-zinc-400">No sources followed in this topic yet.</p>
                          ) : (
                            topicSources.map(src => (
                              <div key={src.id} className="px-4 py-2.5 flex items-center justify-between">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white ${src.bg}`}>
                                    {src.initials}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium truncate">{src.name}</p>
                                    <p className="text-[11px] text-zinc-400 truncate">{src.url}</p>
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleRemoveSource(src.id)}
                                  className="text-xs font-medium text-zinc-400 hover:text-rose-600 px-2 py-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/30"
                                >
                                  Unfollow
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SUGGESTED SOURCES VIEW */}
            {activeTab === 'suggested' && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">Suggested Sources</h1>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    High-signal publications curated to complement your current topics.
                  </p>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {SUGGESTED_SOURCES.map(sug => {
                    const alreadyFollowed = sources.some(s => s.id === sug.id);
                    return (
                      <div
                        key={sug.id}
                        className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14171C] flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2.5">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${sug.bg}`}>
                                {sug.initials}
                              </div>
                              <div>
                                <h3 className="text-sm font-semibold leading-tight">{sug.name}</h3>
                                <span className="text-[11px] text-zinc-400">{sug.topicName}</span>
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{sug.desc}</p>
                        </div>
                        <button
                          onClick={() => handleFollowSuggested(sug)}
                          disabled={alreadyFollowed}
                          className={`w-full py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1 ${
                            alreadyFollowed
                              ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-default'
                              : 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90'
                          }`}
                        >
                          {alreadyFollowed ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Following
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" /> Follow
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* HIDDEN / MUTED RULES VIEW */}
            {activeTab === 'muted' && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">Hidden & Muted Rules</h1>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Posts matching these keywords, sources, or items are automatically filtered from your timeline.
                  </p>
                </div>
                {mutedRules.length === 0 ? (
                  <div className="py-14 text-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800">
                    <ShieldBan className="w-8 h-8 mx-auto text-zinc-400 opacity-60 mb-2" />
                    <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">No muted rules</p>
                    <p className="text-xs text-zinc-400 mt-1">Click "Less like this" on any post in your timeline to train your feed.</p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14171C] divide-y divide-zinc-100 dark:divide-zinc-800/70">
                    {mutedRules.map(rule => (
                      <div key={rule.id} className="px-4 py-3 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 mr-2">
                            {rule.type}
                          </span>
                          <span className="text-sm font-medium">{rule.label}</span>
                        </div>
                        <button
                          onClick={() => handleRemoveMuteRule(rule.id)}
                          className="text-xs text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>

          {/* RIGHT PANEL (Desktop) */}
          <aside className="hidden xl:block w-72 shrink-0 px-5 py-6 sticky top-0 h-screen">
            <div className="space-y-4">
              {/* Quick Stats Card */}
              <div className="p-4 rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#14171C]">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-3">
                  Feed Overview
                </h3>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-900/60">
                    <div className="text-lg font-semibold">{unreadCount}</div>
                    <div className="text-[10px] text-zinc-500">Unread</div>
                  </div>
                  <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-900/60">
                    <div className="text-lg font-semibold">{selectedTopicIds.length}</div>
                    <div className="text-[10px] text-zinc-500">Topics</div>
                  </div>
                  <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-900/60">
                    <div className="text-lg font-semibold">{sources.length}</div>
                    <div className="text-[10px] text-zinc-500">Sources</div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="p-4 rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#14171C] space-y-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                  Actions
                </h3>
                <button
                  onClick={() => setActiveTab('manage')}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Plus className="w-3.5 h-3.5" /> Add topic / source
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                </button>
                <button
                  onClick={handleResetRead}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <RotateCcw className="w-3.5 h-3.5" /> Reset read status
                  </span>
                </button>
              </div>

              {/* GitHub Pages note */}
              <div className="p-4 rounded-xl bg-zinc-100/70 dark:bg-zinc-900/40 border border-zinc-200/60 dark:border-zinc-800/60 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                <p className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">Scroll-to-Read Active</p>
                Posts automatically grey out as you scroll past them. Export your JSON config anytime for GitHub Pages backup.
              </div>
            </div>
          </aside>
        </div>

        {/* MUTE CONFIRMATION MODAL */}
        {muteModalPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#14171C] border border-zinc-200 dark:border-zinc-800 p-5 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold">Show fewer items like this</h3>
                <button onClick={() => setMuteModalPost(null)} className="text-zinc-400 hover:text-zinc-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4 line-clamp-2">
                "{muteModalPost.title}"
              </p>
              <div className="space-y-2">
                <button
                  onClick={() => handleApplyMuteRule('post', muteModalPost.id, `Single post`)}
                  className="w-full text-left px-3 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  Hide just this post
                </button>
                <button
                  onClick={() => {
                    const srcName = sourceMap[muteModalPost.sourceId]?.name || 'source';
                    handleApplyMuteRule('source', muteModalPost.sourceId, `Source: ${srcName}`);
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  Mute source: <span className="font-semibold">{sourceMap[muteModalPost.sourceId]?.name}</span>
                </button>
                {muteModalPost.keywords?.slice(0, 2).map(kw => (
                  <button
                    key={kw}
                    onClick={() => handleApplyMuteRule('keyword', kw, `Keyword: "${kw}"`)}
                    className="w-full text-left px-3 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  >
                    Mute posts about <span className="font-semibold">"{kw}"</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* EXPORT / IMPORT JSON MODAL */}
        {configModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#14171C] border border-zinc-200 dark:border-zinc-800 p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Export / Import Configuration (JSON)</h3>
                <button onClick={() => setConfigModalOpen(false)} className="text-zinc-400 hover:text-zinc-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-zinc-500">
                Copy this JSON to back up your topics, sources, and mute rules, or paste a backup below to import.
              </p>
              <textarea
                value={configJsonText}
                onChange={e => setConfigJsonText(e.target.value)}
                rows={10}
                className="w-full p-3 text-xs font-mono rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(configJsonText);
                    showToast('JSON copied to clipboard');
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  Copy JSON
                </button>
                <button
                  onClick={handleImportConfig}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90"
                >
                  <Upload className="w-3.5 h-3.5" /> Import JSON
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TOAST NOTIFICATION */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium shadow-lg animate-fade-in">
            {toast.icon === 'alert' ? (
              <AlertCircle className="w-4 h-4 text-amber-400 dark:text-amber-600" />
            ) : toast.icon === 'ban' ? (
              <ShieldBan className="w-4 h-4 text-rose-400 dark:text-rose-600" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
            )}
            {toast.message}
          </div>
        )}
      </div>
    </div>
  );
}