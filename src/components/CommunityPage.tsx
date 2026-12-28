import React, { useState, useMemo } from 'react';
import {
  MessagesSquare,
  Plus,
  Pin,
  CheckCircle2,
  ThumbsUp,
  MessageCircle,
  Edit3,
  RotateCcw,
  X,
  Send,
  ArrowRight
} from 'lucide-react';
import {
  CommunityCategory,
  CommunityPost,
  CommunityReply,
  CommunityStatus,
  KelantanDistrict,
  UserRole
} from '../types';
import { COMMUNITY_CATEGORIES, COMMUNITY_DISTRICTS } from '../data/communityData';
import {
  saveCommunityPostRecord,
  deleteCommunityPostRecord,
  toggleCommunityHelpfulRecord,
  saveCommunityReplyRecord,
  deleteCommunityReplyRecord,
  markAcceptedCommunityReplyRecord
} from '../services/dataService';
import { emitAdminOrMentorNotification } from '../services/notificationStore';
import { showToast } from './ToastNotification';
import { useAuth } from '../context/AuthContext';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { ActionButtonGroup, ReferenceTableToolbar } from './ReferenceTableKit';
import { PaginationBar, usePagination } from './PaginationBar';
import { ToolbarSortOption } from '../utils/sortUtils';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { AcronymText } from './TypographyPrimitives';
import { useLanguage } from '../context/LanguageContext';
import {
  localizeCommunityCategory,
  localizeCommunityPostDisplay,
  localizeCommunityReplyDisplay
} from '../utils/i18nHelpers';
import { useFormValidation, bilingualRules } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { CardHeaderSvgEmblem, EmptyStateSvgArtwork, SectionMotifSvgArtwork } from './PortalSvgArtwork';
import { LivingNumber } from './LivingNumber';

interface CommunityPageProps {
  posts: CommunityPost[];
  replies: CommunityReply[];
  isLoading?: boolean;
  onRefresh: () => void;
}

export const CommunityPage: React.FC<CommunityPageProps> = ({
  posts,
  replies,
  isLoading = false,
  onRefresh
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const roleLabel = (role: UserRole) =>
    role === 'admin'
      ? isEn
        ? 'Admin'
        : 'Pentadbir'
      : role === 'mentor'
      ? 'Mentor'
      : isEn
      ? 'Youth Entrepreneur'
      : 'Usahawan Belia';
  const { user, userProfile, isAdmin, isMentor } = useAuth();
  const { confirmDelete } = useConfirmDelete();
  const dashboardRole = getDashboardRole(isAdmin, isMentor);
  const roleTheme = getRoleTheme(dashboardRole);
  const currentUserId = user?.uid || (isAdmin ? 'admin' : isMentor ? userProfile?.mentorId || 'mentor' : 'guest');
  const currentUserName =
    userProfile?.fullName ||
    user?.displayName ||
    (isAdmin
      ? isEn
        ? 'K-Belia Admin'
        : 'Pentadbir K-Belia'
      : isMentor
      ? isEn
        ? 'Guidance Mentor'
        : 'Mentor Bimbingan'
      : isEn
      ? 'Youth Entrepreneur'
      : 'Usahawan Belia');
  const currentUserRole: UserRole = isAdmin ? 'admin' : isMentor ? 'mentor' : 'user';
  const defaultDistrict: KelantanDistrict =
    (userProfile?.district as KelantanDistrict) &&
    COMMUNITY_DISTRICTS.includes(userProfile?.district as KelantanDistrict)
      ? (userProfile?.district as KelantanDistrict)
      : 'Kota Bharu';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | CommunityCategory>('Semua');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'resolved' | 'pinned'>('all');
  const [sortBy, setSortBy] = useState<'latest' | 'active' | 'helpful'>('latest');

  // Create / Edit Modal
  const [showPostModal, setShowPostModal] = useState(false);
  const [editingPost, setEditingPost] = useState<CommunityPost | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formCategory, setFormCategory] = useState<CommunityCategory>('Soal Jawab Geran');
  const [formDistrict, setFormDistrict] = useState<KelantanDistrict>(defaultDistrict);
  const [isSavingPost, setIsSavingPost] = useState(false);
  const [postSubmitError, setPostSubmitError] = useState<string | null>(null);

  // Thread Detail & Reply State
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [replySubmitError, setReplySubmitError] = useState<string | null>(null);
  const [confirmDeleteReplyId, setConfirmDeleteReplyId] = useState<string | null>(null);
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editReplyDraft, setEditReplyDraft] = useState('');
  const [isSavingReplyEdit, setIsSavingReplyEdit] = useState(false);

  const postValidation = useFormValidation<{ title: string; content: string }>(
    {
      title: bilingualRules.required('tajuk topik perbincangan', 'a discussion title'),
      content: bilingualRules.required('keterangan atau soalan topik anda', 'your discussion details'),
    },
    language
  );

  const replyValidation = useFormValidation<{ replyDraft: string }>(
    {
      replyDraft: bilingualRules.required('balasan atau pandangan anda', 'your reply'),
    },
    language
  );

  // Live selected post from props so votes/replies update instantaneously
  const selectedPost = useMemo(
    () => posts.find(p => p.id === selectedPostId) || null,
    [posts, selectedPostId]
  );

  const postFormDismiss = useModalDismiss(
    showPostModal,
    () => setShowPostModal(false),
    isSavingPost
  );
  const threadModalDismiss = useModalDismiss(Boolean(selectedPost), () => {
    setSelectedPostId(null);
    setConfirmDeleteReplyId(null);
  });

  // Actual reply count per post combining persisted count and loaded replies
  const replyMap = useMemo(() => {
    const map = new Map<string, CommunityReply[]>();
    for (const r of replies) {
      const list = map.get(r.postId) || [];
      list.push(r);
      map.set(r.postId, list);
    }
    for (const [postId, list] of map.entries()) {
      list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      map.set(postId, list);
    }
    return map;
  }, [replies]);

  const getReplyCount = (post: CommunityPost) => {
    const loaded = replyMap.get(post.id)?.length;
    return typeof loaded === 'number' && loaded > 0 ? loaded : post.replyCount || 0;
  };

  const getPostTimestamp = (post: CommunityPost) =>
    new Date(post.updatedAt || post.createdAt || 0).getTime() || 0;

  // Sorotan Utama: topik dipin atau paling bermanfaat, diikuti terkini
  const featuredPost = useMemo(() => {
    if (posts.length === 0) return null;
    return [...posts].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      const helpfulDiff = (b.helpfulCount || 0) - (a.helpfulCount || 0);
      if (helpfulDiff !== 0) return helpfulDiff;
      return getPostTimestamp(b) - getPostTimestamp(a);
    })[0];
  }, [posts]);

  // 3 Kad Sorotan Topik: topik terkini lain selepas Topik Utama
  const highlightPosts = useMemo(() => {
    if (!featuredPost) return [];
    return [...posts]
      .filter(p => p.id !== featuredPost.id)
      .sort((a, b) => {
        const timeDiff = getPostTimestamp(b) - getPostTimestamp(a);
        if (timeDiff !== 0) return timeDiff;
        return (b.helpfulCount || 0) - (a.helpfulCount || 0);
      })
      .slice(0, 3);
  }, [posts, featuredPost]);

  const sortOptions: ToolbarSortOption[] = [
    { value: 'latest', label: isEn ? 'Latest' : 'Terkini' },
    { value: 'active', label: isEn ? 'Most Active (Replies)' : 'Paling Aktif (Balasan)' },
    { value: 'helpful', label: isEn ? 'Most Helpful' : 'Paling Bermanfaat' }
  ];

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = posts.filter(post => {
      if (selectedCategory !== 'Semua' && post.category !== selectedCategory) return false;
      if (statusFilter === 'open' && post.status !== 'open') return false;
      if (statusFilter === 'resolved' && post.status !== 'resolved') return false;
      if (statusFilter === 'pinned' && !post.isPinned) return false;
      if (!q) return true;
      const displayPost = localizeCommunityPostDisplay(post, language);
      return (
        post.title.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q) ||
        displayPost.title.toLowerCase().includes(q) ||
        displayPost.content.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q) ||
        post.district.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (sortBy === 'helpful') {
        return (b.helpfulCount || 0) - (a.helpfulCount || 0);
      }
      if (sortBy === 'active') {
        return getReplyCount(b) - getReplyCount(a);
      }
      return getPostTimestamp(b) - getPostTimestamp(a);
    });
  }, [posts, selectedCategory, statusFilter, searchQuery, sortBy, replyMap, language]);

  const pagination = usePagination(filteredPosts, 8, [
    searchQuery,
    selectedCategory,
    statusFilter,
    sortBy,
    filteredPosts.length
  ]);

  const activeFilterCount =
    (selectedCategory !== 'Semua' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (sortBy !== 'latest' ? 1 : 0);

  const formatDate = (iso?: string) => {
    if (!iso) return '';
    try {
      return new Intl.DateTimeFormat(isEn ? 'en-MY' : 'ms-MY', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  const openCreateModal = () => {
    setEditingPost(null);
    setFormTitle('');
    setFormContent('');
    setFormCategory('Soal Jawab Geran');
    setFormDistrict(defaultDistrict);
    setPostSubmitError(null);
    postValidation.resetValidation();
    setShowPostModal(true);
  };

  const openEditModal = (post: CommunityPost) => {
    setEditingPost(post);
    setFormTitle(post.title);
    setFormContent(post.content);
    setFormCategory(post.category);
    setFormDistrict(post.district);
    setPostSubmitError(null);
    postValidation.resetValidation();
    setShowPostModal(true);
  };

  const executeSavePost = async () => {
    setPostSubmitError(null);
    const nextErrors = postValidation.validateAll({ title: formTitle, content: formContent });
    if (Object.keys(nextErrors).length > 0) return;

    setIsSavingPost(true);
    try {
      const saved = await saveCommunityPostRecord({
        id: editingPost?.id,
        title: formTitle,
        content: formContent,
        category: formCategory,
        district: formDistrict,
        authorId: editingPost?.authorId || currentUserId,
        authorName: editingPost?.authorName || currentUserName,
        authorRole: editingPost?.authorRole || currentUserRole,
        status: editingPost?.status || 'open',
        isPinned: editingPost?.isPinned || false,
        helpfulUserIds: editingPost?.helpfulUserIds || [],
        helpfulCount: editingPost?.helpfulCount || 0,
        replyCount: editingPost?.replyCount || 0,
        acceptedReplyId: editingPost?.acceptedReplyId,
        createdAt: editingPost?.createdAt
      });

      showToast(
        editingPost
          ? isEn
            ? 'Discussion topic updated.'
            : 'Topik perbincangan berjaya dikemaskini.'
          : isEn
          ? 'New topic published to Community.'
          : 'Topik baharu telah diterbitkan ke Komuniti.',
        'success'
      );
      setShowPostModal(false);
      setEditingPost(null);
      postValidation.resetValidation();
      if (!editingPost) {
        setSelectedPostId(saved.id);
      }
      onRefresh();
    } catch {
      setPostSubmitError(
        isEn
          ? 'Failed to save discussion topic. Please check your connection and retry.'
          : 'Gagal menyimpan topik perbincangan. Sila semak sambungan dan cuba semula.'
      );
    } finally {
      setIsSavingPost(false);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSavePost();
  };

  const handleToggleHelpful = async (e: React.MouseEvent, post: CommunityPost) => {
    e.stopPropagation();
    try {
      await toggleCommunityHelpfulRecord(post, currentUserId);
      onRefresh();
    } catch {
      showToast(isEn ? 'Failed to update helpful vote.' : 'Gagal mengemaskini undian bermanfaat.', 'error');
    }
  };

  const handleAdminPinToggle = async (e: React.MouseEvent, post: CommunityPost) => {
    e.stopPropagation();
    if (!isAdmin) return;
    try {
      await saveCommunityPostRecord({
        ...post,
        isPinned: !post.isPinned
      });
      showToast(
        !post.isPinned
          ? isEn
            ? 'Topic pinned to the top of the forum.'
            : 'Topik dipin di bahagian atas forum.'
          : isEn
          ? 'Topic unpinned.'
          : 'Topik dinyahpin.',
        'info'
      );
      onRefresh();
    } catch {
      showToast(isEn ? 'Failed to update pin status.' : 'Gagal mengubah status pin.', 'error');
    }
  };

  const handleTogglePostStatus = async (e: React.MouseEvent, post: CommunityPost) => {
    e.stopPropagation();
    if (!isAdmin && post.authorId !== currentUserId) return;
    const nextStatus: CommunityStatus = post.status === 'resolved' ? 'open' : 'resolved';
    try {
      await saveCommunityPostRecord({
        ...post,
        status: nextStatus
      });
      showToast(
        nextStatus === 'resolved'
          ? isEn
            ? 'Topic marked as Answered.'
            : 'Topik ditanda sebagai Terjawab.'
          : isEn
          ? 'Topic reopened for discussion.'
          : 'Topik dibuka semula untuk perbincangan.',
        'success'
      );
      onRefresh();
    } catch {
      showToast(isEn ? 'Failed to update topic status.' : 'Gagal menukar status topik.', 'error');
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deleteCommunityPostRecord(postId);
      showToast(isEn ? 'Discussion topic deleted.' : 'Topik perbincangan telah dipadam.', 'info');
      if (selectedPostId === postId) {
        setSelectedPostId(null);
      }
      onRefresh();
    } catch {
      showToast(isEn ? 'Failed to delete topic.' : 'Gagal memadam topik.', 'error');
    }
  };

  const executeSubmitReply = async () => {
    if (!selectedPost) return;
    setReplySubmitError(null);
    const nextErrors = replyValidation.validateAll({ replyDraft });
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmittingReply(true);
    try {
      await saveCommunityReplyRecord(
        {
          postId: selectedPost.id,
          content: replyDraft,
          authorId: currentUserId,
          authorName: currentUserName,
          authorRole: currentUserRole
        },
        selectedPost
      );

      // Emit notification only when permitted by Firestore notification rules across roles
      const canNotifyAuthor =
        selectedPost.authorId !== currentUserId &&
        (isAdmin ||
          (isMentor && selectedPost.authorRole !== 'mentor') ||
          (!isAdmin && !isMentor && selectedPost.authorRole !== 'user'));

      if (canNotifyAuthor) {
        emitAdminOrMentorNotification({
          title: isEn ? 'New Community Reply' : 'Balasan Baharu di Komuniti',
          message: isEn
            ? `${currentUserName} replied to topic “${selectedPost.title.slice(0, 70)}”.`
            : `${currentUserName} membalas topik “${selectedPost.title.slice(0, 70)}”.`,
          sender: currentUserName,
          senderRole: currentUserRole,
          targetRole:
            selectedPost.authorRole === 'admin'
              ? 'admin'
              : selectedPost.authorRole === 'mentor'
              ? 'mentor'
              : 'youth',
          targetUserId: selectedPost.authorId,
          actionTab: 'community'
        });
      }

      setReplyDraft('');
      replyValidation.resetValidation();
      showToast(isEn ? 'Your reply has been posted.' : 'Balasan anda telah ditambah.', 'success');
      onRefresh();
    } catch {
      setReplySubmitError(
        isEn
          ? 'Failed to send reply. Please check your connection and retry.'
          : 'Gagal menghantar balasan. Sila semak sambungan dan cuba semula.'
      );
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSubmitReply();
  };

  const handleDeleteReply = async (replyId: string) => {
    if (!selectedPost) return;
    try {
      await deleteCommunityReplyRecord(replyId, selectedPost);
      setConfirmDeleteReplyId(null);
      showToast(isEn ? 'Reply deleted.' : 'Balasan telah dipadam.', 'info');
      onRefresh();
    } catch {
      showToast(isEn ? 'Failed to delete reply.' : 'Gagal memadam balasan.', 'error');
    }
  };

  const handleStartEditReply = (reply: CommunityReply) => {
    setEditingReplyId(reply.id);
    setEditReplyDraft(reply.content);
    setConfirmDeleteReplyId(null);
  };

  const handleCancelEditReply = () => {
    setEditingReplyId(null);
    setEditReplyDraft('');
  };

  const handleSaveEditReply = async (reply: CommunityReply) => {
    if (!selectedPost) return;
    const trimmed = editReplyDraft.trim();
    if (!trimmed) {
      showToast(isEn ? 'Reply text cannot be empty.' : 'Teks balasan tidak boleh kosong.', 'warning');
      return;
    }
    setIsSavingReplyEdit(true);
    try {
      await saveCommunityReplyRecord({ ...reply, content: trimmed }, selectedPost);
      setEditingReplyId(null);
      setEditReplyDraft('');
      showToast(isEn ? 'Reply updated.' : 'Balasan berjaya dikemas kini.', 'success');
      onRefresh();
    } catch {
      showToast(isEn ? 'Failed to update reply.' : 'Gagal mengemas kini balasan.', 'error');
    } finally {
      setIsSavingReplyEdit(false);
    }
  };

  const handleMarkAccepted = async (reply: CommunityReply) => {
    if (!selectedPost) return;
    if (!isAdmin && selectedPost.authorId !== currentUserId) return;
    const repliesForPost = replyMap.get(selectedPost.id) || [];
    try {
      await markAcceptedCommunityReplyRecord(selectedPost, reply, repliesForPost);
      const unmarking = selectedPost.acceptedReplyId === reply.id;
      showToast(
        unmarking
          ? isEn
            ? 'Verified answer badge removed.'
            : 'Tanda jawapan disahkan dikeluarkan.'
          : isEn
          ? 'Reply marked as Verified Answer.'
          : 'Balasan ditanda sebagai Jawapan Disahkan.',
        'success'
      );
      onRefresh();
    } catch {
      showToast(isEn ? 'Failed to update verified answer.' : 'Gagal mengemaskini jawapan disahkan.', 'error');
    }
  };

  const selectedPostReplies = selectedPost ? replyMap.get(selectedPost.id) || [] : [];
  const displayFeaturedPost = featuredPost ? localizeCommunityPostDisplay(featuredPost, language) : null;
  const displaySelectedPost = selectedPost ? localizeCommunityPostDisplay(selectedPost, language) : null;

  return (
    <div className="w-full space-y-4 animate-dashboard-tab">
      {/* Slim Header with Community Constellation Motif */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <SectionMotifSvgArtwork variant="komunitiKelarai" className="w-20 h-14 shrink-0 hidden sm:block" />
          <CardHeaderSvgEmblem kind="communityImpact" role={dashboardRole} className="w-10 h-10 sm:hidden" />
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight kbelia-trim">
              {isEn ? 'Entrepreneur Community' : 'Komuniti Usahawan'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 mt-0.5 truncate">
              {isEn
                ? 'Submit questions, exchange business insights, and communicate with entrepreneurs, mentors, and administrators.'
                : 'Kemukakan pertanyaan, kongsi pengalaman perniagaan, dan berhubung bersama usahawan, mentor serta pentadbir.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className={`${roleTheme.compactPrimaryButtonClass} px-3.5 py-2 text-xs sm:text-sm shadow-xs shrink-0`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{isEn ? 'New Topic' : 'Topik Baharu'}</span>
        </button>
      </div>

      {/* 1. Topik Utama Kompak & 2. 3 Kad Sorotan Topik */}
      {featuredPost && (
        <div className="space-y-3">
          {/* Compact Featured Topic Card */}
          <article
            style={{ '--stagger': 0, '--kbelia-sheen-duration': '12s' } as React.CSSProperties}
            onClick={() => setSelectedPostId(featuredPost.id)}
            className="animate-dashboard-card kbelia-motion-sheen-card group relative rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 hover:border-slate-300 dark:hover:border-zinc-500 overflow-hidden shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
          >
            <div className="p-3.5 sm:p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold tabular-nums">
                  <span className={`kbelia-small-caps ${featuredPost.isPinned ? 'text-amber-700 dark:text-amber-400' : roleTheme.accentTextClass}`}>
                    {featuredPost.isPinned
                      ? isEn
                        ? 'Pinned Topic'
                        : 'Topik Dipin'
                      : isEn
                      ? 'Featured Topic'
                      : 'Topik Utama'}
                  </span>
                  <span className="text-slate-400 dark:text-zinc-500" aria-hidden="true">·</span>
                  <span className="text-slate-700 dark:text-zinc-200">
                    {localizeCommunityCategory(featuredPost.category, language)}
                  </span>
                  <span className="text-slate-400 dark:text-zinc-500" aria-hidden="true">·</span>
                  <span className="text-slate-600 dark:text-zinc-300">{featuredPost.district}</span>
                  <span className="text-slate-400 dark:text-zinc-500" aria-hidden="true">·</span>
                  <span className={featuredPost.status === 'resolved' ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-amber-700 dark:text-amber-400 font-bold'}>
                    {featuredPost.status === 'resolved'
                      ? isEn
                        ? 'Answered'
                        : 'Terjawab'
                      : isEn
                      ? 'Unanswered'
                      : 'Belum Terjawab'}
                  </span>
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={(e) => handleAdminPinToggle(e, featuredPost)}
                    className={`${roleTheme.compactSecondaryButtonClass} px-2.5 py-1 text-xs`}
                    title={
                      featuredPost.isPinned
                        ? isEn
                          ? 'Unpin Topic'
                          : 'Nyahpin Topik'
                        : isEn
                        ? 'Pin Topic to Top'
                        : 'Pin Topik di Atas'
                    }
                  >
                    <Pin className="w-3 h-3" />
                    <span>{featuredPost.isPinned ? (isEn ? 'Unpin' : 'Nyahpin') : 'Pin'}</span>
                  </button>
                )}
              </div>

              <div className="space-y-1 max-w-4xl">
                <h2
                  title={displayFeaturedPost?.title || featuredPost.title}
                  className="font-display text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug tracking-tight kbelia-clamp-2 kbelia-trim"
                >
                  <AcronymText text={displayFeaturedPost?.title || featuredPost.title} />
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed line-clamp-2 kbelia-prose">
                  <AcronymText text={displayFeaturedPost?.content || featuredPost.content} />
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-600 dark:text-zinc-300 tabular-nums">
                  <span className="font-bold text-slate-900 dark:text-white">{featuredPost.authorName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{roleLabel(featuredPost.authorRole)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDate(featuredPost.createdAt)}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleToggleHelpful(e, featuredPost)}
                    className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                      featuredPost.helpfulUserIds.includes(currentUserId)
                        ? roleTheme.activeMiniBtnClass
                        : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-700 text-black dark:text-white hover:bg-slate-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span>
                      <LivingNumber value={featuredPost.helpfulCount || 0} tone="inherit" />{' '}
                      {isEn ? 'Helpful' : 'Bermanfaat'}
                    </span>
                  </button>

                  <span className="px-2 py-1 text-xs font-semibold text-slate-600 dark:text-zinc-300 inline-flex items-center gap-1 tabular-nums whitespace-nowrap">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>
                      <LivingNumber value={getReplyCount(featuredPost)} role={dashboardRole} highlight="secondary" />{' '}
                      {isEn ? 'replies' : 'balasan'}
                    </span>
                  </span>

                  <span className={`${roleTheme.primaryButtonClass} py-1.5 px-3 text-xs sm:text-sm inline-flex items-center gap-1.5`}>
                    <span>{isEn ? 'Open' : 'Buka'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </div>
          </article>

          {/* 3 Kad Sorotan Topik (Kompak) */}
          {highlightPosts.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {isEn ? 'Latest Topic Highlights' : 'Sorotan Topik Terkini'}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
                {highlightPosts.map((post, idx) => {
                  const displayPost = localizeCommunityPostDisplay(post, language);
                  const hasVoted = post.helpfulUserIds.includes(currentUserId);
                  const totalReplies = getReplyCount(post);
                  return (
                    <article
                      key={post.id}
                      style={{ '--stagger': idx + 1 } as React.CSSProperties}
                      onClick={() => setSelectedPostId(post.id)}
                      className="animate-dashboard-card group relative flex flex-col justify-between rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 hover:border-slate-300 dark:hover:border-zinc-500 shadow-2xs overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
                    >
                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-slate-600 dark:text-zinc-300 tabular-nums">
                            <span className={roleTheme.accentTextClass}>
                              {localizeCommunityCategory(post.category, language)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{post.district}</span>
                            <span aria-hidden="true">·</span>
                            <span className={post.status === 'resolved' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                              {post.status === 'resolved'
                                ? isEn
                                  ? 'Answered'
                                  : 'Terjawab'
                                : isEn
                                ? 'Open'
                                : 'Dibuka'}
                            </span>
                          </div>

                          <h3
                            title={displayPost.title}
                            className="text-[0.9375rem] font-bold text-slate-900 dark:text-white leading-snug kbelia-clamp-2 kbelia-trim"
                          >
                            <AcronymText text={displayPost.title} />
                          </h3>

                          <p className="text-xs sm:text-[0.8125rem] text-slate-600 dark:text-zinc-300 leading-relaxed kbelia-clamp-2 kbelia-prose">
                            <AcronymText text={displayPost.content} />
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                          <span className={`text-xs sm:text-sm font-bold inline-flex items-center gap-1 whitespace-nowrap ${roleTheme.accentTextClass}`}>
                            <span>{isEn ? 'View' : 'Lihat'}</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => handleToggleHelpful(e, post)}
                              className={`px-2 py-1 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer tabular-nums ${
                                hasVoted
                                  ? roleTheme.activeMiniBtnClass
                                  : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-700 text-black dark:text-white hover:bg-slate-100 dark:hover:bg-zinc-800'
                              }`}
                            >
                              <ThumbsUp className="w-3 h-3" />
                              <span>
                                <LivingNumber value={post.helpfulCount || 0} tone="inherit" revealOnScroll />
                              </span>
                            </button>

                            <span className="text-xs font-semibold text-slate-600 dark:text-zinc-300 inline-flex items-center gap-1 tabular-nums">
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>
                                <LivingNumber value={totalReplies} role={dashboardRole} highlight="secondary" revealOnScroll />
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Senarai Penuh Topik dengan Bar Carian & Butang Penapis Bersepadu */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 shadow-2xs overflow-visible">
        <ReferenceTableToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder={isEn ? 'Search title, topic, or author...' : 'Cari tajuk, topik atau penulis...'}
          filterCount={activeFilterCount}
          onResetFilters={() => {
            setSelectedCategory('Semua');
            setStatusFilter('all');
            setSortBy('latest');
          }}
          sortOptions={sortOptions}
          sortValue={sortBy}
          onSortChange={(val) => setSortBy(val as 'latest' | 'active' | 'helpful')}
          sortLabel={isEn ? 'Sort Topics By' : 'Susun Topik Mengikut'}
          rightSlot={
            <button
              id="btn-community-new-post"
              type="button"
              onClick={openCreateModal}
              className={`${roleTheme.compactPrimaryButtonClass} px-3.5 py-2 text-sm shadow-xs`}
            >
              <Plus className="w-4 h-4" />
              <span>{isEn ? 'New Topic' : 'Topik Baharu'}</span>
            </button>
          }
          filterContent={
            <div className="space-y-3">
              <div>
                <label className="block text-[0.8125rem] font-bold text-black/70 dark:text-white/75 mb-1.5">
                  {isEn ? 'Topic Category' : 'Kategori Topik'}
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as 'Semua' | CommunityCategory)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white cursor-pointer"
                >
                  <option value="Semua">{isEn ? 'All Categories' : 'Semua Kategori'}</option>
                  {COMMUNITY_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>
                      {localizeCommunityCategory(cat, language)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[0.8125rem] font-bold text-black/70 dark:text-white/75 mb-1.5">
                  {isEn ? 'Topic Status' : 'Status Topik'}
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | 'open' | 'resolved' | 'pinned')}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white cursor-pointer"
                >
                  <option value="all">{isEn ? 'All Statuses' : 'Semua Status'}</option>
                  <option value="open">{isEn ? 'Unanswered' : 'Belum Terjawab'}</option>
                  <option value="resolved">{isEn ? 'Answered' : 'Terjawab'}</option>
                  <option value="pinned">{isEn ? 'Pinned Only' : 'Dipin Sahaja'}</option>
                </select>
              </div>
            </div>
          }
        />

        {/* Loading Skeleton State */}
        {isLoading && posts.length === 0 ? (
          <div className="divide-y divide-slate-200 dark:divide-zinc-800" aria-busy="true" aria-label={isEn ? 'Loading community topics' : 'Memuatkan topik komuniti'}>
            {[1, 2, 3].map(n => (
              <div key={n} className="p-5 sm:p-6 space-y-3">
                <div className="kbelia-skeleton-box h-3.5 w-64 rounded" />
                <div className="kbelia-skeleton-box h-5 w-3/4 rounded" />
                <div className="kbelia-skeleton-box h-3.5 w-full rounded" />
              </div>
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          /* Empty State */
          <div className="p-10 text-center space-y-3">
            <EmptyStateSvgArtwork
              variant="community"
              role={getDashboardRole(isAdmin, isMentor)}
            />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isEn ? 'No discussion topics found' : 'Tiada topik perbincangan ditemui'}
            </h3>
            <p className="text-[0.9375rem] text-slate-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
              {searchQuery || selectedCategory !== 'Semua' || statusFilter !== 'all' || sortBy !== 'latest'
                ? isEn
                  ? 'Try changing your search keywords or resetting filters to view other discussions.'
                  : 'Cuba tukar kata kunci carian atau set semula penapis untuk melihat perbincangan lain.'
                : isEn
                ? 'No questions or posts yet. Be the first entrepreneur to start a discussion.'
                : 'Belum ada soalan atau perkongsian lagi. Jadilah usahawan pertama yang memulakan perbincangan.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {(searchQuery || selectedCategory !== 'Semua' || statusFilter !== 'all' || sortBy !== 'latest') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('Semua');
                    setStatusFilter('all');
                    setSortBy('latest');
                  }}
                  className={`${roleTheme.secondaryButtonClass} px-4 py-2 text-sm inline-flex items-center gap-1.5`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Reset' : 'Reset'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={openCreateModal}
                className={`${roleTheme.primaryButtonClass} px-4 py-2 text-sm inline-flex items-center gap-1.5`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isEn ? 'New Topic' : 'Topik Baharu'}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Structured Minimalist Forum Topic List */}
            <div className="flex flex-col divide-y divide-slate-200 dark:divide-zinc-800">
              {pagination.paginatedItems.map(post => {
                const displayPost = localizeCommunityPostDisplay(post, language);
                const hasVoted = post.helpfulUserIds.includes(currentUserId);
                const totalReplies = getReplyCount(post);
                const canManagePost = isAdmin || post.authorId === currentUserId;

                return (
                  <article
                    key={post.id}
                    onClick={() => setSelectedPostId(post.id)}
                    className={`kbelia-table-row p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 cursor-pointer ${
                      post.isPinned ? 'bg-slate-50/70 dark:bg-zinc-950/60' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div
                        className={`w-16 h-16 rounded-xl border flex flex-col items-center justify-center shrink-0 ${
                          post.isPinned
                            ? roleTheme.activeMiniBtnClass
                            : post.status === 'resolved'
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-50 dark:bg-zinc-950 border-slate-300 dark:border-zinc-700 text-slate-600 dark:text-zinc-300'
                        }`}
                      >
                        {post.isPinned ? <Pin className="w-4 h-4" /> : <MessagesSquare className="w-4 h-4" />}
                        <span className="text-[0.8125rem] font-bold tabular-nums mt-0.5 leading-snug whitespace-nowrap">
                          {totalReplies} {isEn ? 'rep' : 'bls'}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <h2
                            title={displayPost.title}
                            className="text-sm sm:text-base font-bold text-slate-900 dark:text-white kbelia-clamp-1 kbelia-trim"
                          >
                            <AcronymText text={displayPost.title} />
                          </h2>
                          <span
                            className={`text-[0.8125rem] font-bold whitespace-nowrap shrink-0 ${
                              post.status === 'resolved'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            · {post.status === 'resolved'
                              ? isEn
                                ? 'Answered'
                                : 'Terjawab'
                              : isEn
                              ? 'Unanswered'
                              : 'Belum Terjawab'}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-zinc-300 truncate tabular-nums">
                          {localizeCommunityCategory(post.category, language)} · {post.district} · {post.authorName} ({roleLabel(post.authorRole)}) · {formatDate(post.createdAt)} · {displayPost.content}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={(e) => handleToggleHelpful(e, post)}
                        className={`px-2.5 py-2 rounded-xl border text-[0.8125rem] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer tabular-nums ${
                          hasVoted
                            ? roleTheme.activeMiniBtnClass
                            : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-black dark:text-white hover:bg-slate-100 dark:hover:bg-zinc-800'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{post.helpfulCount || 0}</span>
                      </button>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={(e) => handleAdminPinToggle(e, post)}
                          className={roleTheme.iconButtonClass}
                          title={
                            post.isPinned
                              ? isEn
                                ? 'Unpin Topic'
                                : 'Nyahpin Topik'
                              : isEn
                              ? 'Pin Topic to Top'
                              : 'Pin Topik di Atas'
                          }
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {canManagePost && (
                        <button
                          type="button"
                          onClick={(e) => handleTogglePostStatus(e, post)}
                          className={roleTheme.iconButtonClass}
                          title={
                            post.status === 'resolved'
                              ? isEn
                                ? 'Reopen Topic'
                                : 'Buka Semula Topik'
                              : isEn
                              ? 'Mark as Answered'
                              : 'Tanda Sudah Terjawab'
                          }
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <span className={`${roleTheme.compactPrimaryButtonClass} px-3 py-2 text-sm`}>
                        <span>{isEn ? 'View' : 'Lihat'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            <PaginationBar
              currentPage={pagination.currentPage}
              totalItems={pagination.totalItems}
              itemsPerPage={8}
              onPageChange={pagination.setCurrentPage}
              itemLabel={isEn ? 'topics' : 'topik'}
              variant="compact"
            />
          </>
        )}
      </div>

      {/* Create / Edit Topic Modal */}
      {showPostModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
          onClick={postFormDismiss.handleBackdropClick}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  {editingPost
                    ? isEn
                      ? 'Edit Discussion Topic'
                      : 'Sunting Topik Perbincangan'
                    : isEn
                    ? 'New Community Topic'
                    : 'Topik Baharu Komuniti'}
                </h2>
                <p className="text-[0.9375rem] text-slate-500 dark:text-zinc-400">
                  {isEn
                    ? 'Your questions and insights can be read and answered by Youth, Mentors, and Admin.'
                    : 'Perkongsian dan soalan anda dapat dibaca serta dijawab oleh Belia, Mentor dan Pentadbir.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className={roleTheme.iconButtonClass}
                aria-label={isEn ? 'Close topic form' : 'Tutup borang topik'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form noValidate onSubmit={handleSavePost} className="p-6 space-y-4">
              {postSubmitError && (
                <ErrorRetryPanel
                  compact
                  message={postSubmitError}
                  onRetry={() => void executeSavePost()}
                  isRetrying={isSavingPost}
                />
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-black dark:text-white">
                    {isEn ? 'Topic Category' : 'Kategori Topik'}
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as CommunityCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-black dark:text-white focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    {COMMUNITY_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>
                        {localizeCommunityCategory(cat, language)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-black dark:text-white">
                    {isEn ? 'District' : 'Daerah'}
                  </label>
                  <select
                    value={formDistrict}
                    onChange={(e) => setFormDistrict(e.target.value as KelantanDistrict)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-black dark:text-white focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    {COMMUNITY_DISTRICTS.map(dist => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <label className="font-bold text-black dark:text-white">
                    {isEn ? 'Topic Title' : 'Tajuk Topik'}
                  </label>
                  <span className="text-slate-400 tabular-nums">{formTitle.length} {isEn ? 'chars' : 'aksara'}</span>
                </div>
                <input
                  type="text"
                  required
                  maxLength={200}
                  aria-invalid={Boolean(postValidation.errors.title)}
                  value={formTitle}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setFormTitle(nextVal);
                    postValidation.handleFieldChange('title', nextVal, { title: nextVal, content: formContent });
                  }}
                  onBlur={(e) => postValidation.handleFieldBlur('title', e.target.value, { title: e.target.value, content: formContent })}
                  placeholder={isEn ? 'Enter topic title' : 'Masukkan tajuk topik'}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-zinc-950 border ${
                    postValidation.errors.title ? 'border-rose-500 focus:ring-rose-500/30' : 'border-slate-200 dark:border-zinc-800 focus:ring-blue-500/20'
                  } text-black dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2`}
                />
                {postValidation.errors.title && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                    {postValidation.errors.title}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <label className="font-bold text-black dark:text-white">
                    {isEn ? 'Topic Details' : 'Keterangan Topik'}
                  </label>
                  <span className="text-slate-400 tabular-nums">{formContent.length} {isEn ? 'chars' : 'aksara'}</span>
                </div>
                <textarea
                  required
                  rows={6}
                  maxLength={5000}
                  aria-invalid={Boolean(postValidation.errors.content)}
                  value={formContent}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setFormContent(nextVal);
                    postValidation.handleFieldChange('content', nextVal, { title: formTitle, content: nextVal });
                  }}
                  onBlur={(e) => postValidation.handleFieldBlur('content', e.target.value, { title: formTitle, content: e.target.value })}
                  placeholder={isEn ? 'Enter topic details' : 'Masukkan keterangan topik'}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-zinc-950 border ${
                    postValidation.errors.content ? 'border-rose-500 focus:ring-rose-500/30' : 'border-slate-200 dark:border-zinc-800 focus:ring-blue-500/20'
                  } text-black dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 resize-y`}
                />
                {postValidation.errors.content && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                    {postValidation.errors.content}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className={`${roleTheme.secondaryButtonClass} px-4 py-2 text-sm`}
                >
                  {isEn ? 'Cancel' : 'Batal'}
                </button>
                <button
                  type="submit"
                  disabled={isSavingPost}
                  className={`${roleTheme.primaryButtonClass} px-5 py-2 text-sm inline-flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isSavingPost
                      ? editingPost
                        ? isEn
                          ? 'Saving changes...'
                          : 'Menyimpan perubahan...'
                        : isEn
                        ? 'Publishing topic...'
                        : 'Menerbitkan topik...'
                      : editingPost
                      ? isEn
                        ? 'Save'
                        : 'Simpan'
                      : isEn
                      ? 'Publish'
                      : 'Terbit'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Topic Discussion & Replies Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
          onClick={threadModalDismiss.handleBackdropClick}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Modal Header */}
            <div className="sticky top-0 z-10 px-5 sm:px-6 py-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-zinc-400 tabular-nums min-w-0">
                <span className={`font-bold ${roleTheme.accentTextClass}`}>
                  {localizeCommunityCategory(selectedPost.category, language)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedPost.district}</span>
                <span aria-hidden="true">·</span>
                <span className={selectedPost.status === 'resolved' ? 'font-bold text-emerald-700 dark:text-emerald-400' : 'font-bold text-amber-700 dark:text-amber-400'}>
                  {selectedPost.status === 'resolved'
                    ? isEn
                      ? 'Answered'
                      : 'Terjawab'
                    : isEn
                    ? 'Awaiting Answer'
                    : 'Menunggu Jawapan'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPostId(null)}
                className={roleTheme.iconButtonClass}
                aria-label={isEn ? 'Close discussion' : 'Tutup perbincangan'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-7 space-y-6">
              {/* Post Body */}
              <div className="space-y-4 pb-5 border-b border-slate-200 dark:border-zinc-800">
                <div className="space-y-2">
                  <h2 className="font-display text-fluid-title font-black text-slate-900 dark:text-white tracking-tight text-balance kbelia-trim">
                    <AcronymText text={displaySelectedPost?.title || selectedPost.title} />
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-zinc-400 tabular-nums">
                    <span className="font-semibold text-slate-800 dark:text-zinc-200">
                      {selectedPost.authorName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{roleLabel(selectedPost.authorRole)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(selectedPost.createdAt)}</span>
                  </div>
                </div>

                <div className="space-y-3 text-sm text-slate-700 dark:text-zinc-300 leading-relaxed kbelia-prose">
                  {(displaySelectedPost?.content || selectedPost.content).split(/\n\s*\n/).map((para, idx) => (
                    <p key={idx} className="whitespace-pre-line">
                      <AcronymText text={para} />
                    </p>
                  ))}
                </div>

                {/* Post Interaction & Author/Admin Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={(e) => handleToggleHelpful(e, selectedPost)}
                    className={`px-3.5 py-2 rounded-xl border text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer tabular-nums ${
                      selectedPost.helpfulUserIds.includes(currentUserId)
                        ? roleTheme.activeMiniBtnClass
                        : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-black dark:text-white hover:bg-slate-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>
                      {isEn ? 'Helpful' : 'Bermanfaat'} ({selectedPost.helpfulCount || 0})
                    </span>
                  </button>

                  {(isAdmin || selectedPost.authorId === currentUserId) && (
                    <ActionButtonGroup
                      compact
                      primaryActions={[
                        ...(isAdmin
                          ? [
                              {
                                label: selectedPost.isPinned
                                  ? isEn
                                    ? 'Unpin'
                                    : 'Nyahpin'
                                  : isEn
                                  ? 'Pin'
                                  : 'Pin',
                                icon: <Pin className="w-3.5 h-3.5" />,
                                tone: 'secondary' as const,
                                title: selectedPost.isPinned
                                  ? isEn
                                    ? 'Unpin Topic'
                                    : 'Nyahpin Topik'
                                  : isEn
                                  ? 'Pin Topic'
                                  : 'Pin Topik',
                                onClick: () =>
                                  handleAdminPinToggle({ stopPropagation: () => {} } as React.MouseEvent, selectedPost)
                              }
                            ]
                          : []),
                        {
                          label:
                            selectedPost.status === 'resolved'
                              ? isEn
                                ? 'Reopen'
                                : 'Buka Semula'
                              : isEn
                              ? 'Mark Answered'
                              : 'Tandakan Terjawab',
                          icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                          tone: selectedPost.status === 'resolved' ? 'secondary' : 'primary',
                          onClick: () =>
                            handleTogglePostStatus({ stopPropagation: () => {} } as React.MouseEvent, selectedPost)
                        }
                      ]}
                      onEdit={() => openEditModal(selectedPost)}
                      editLabel={isEn ? 'Edit Topic' : 'Sunting Topik'}
                      onDelete={() =>
                        confirmDelete({
                          itemName: selectedPost.title,
                          itemType: isEn ? 'Discussion Topic' : 'Topik Perbincangan',
                          onConfirm: () => handleDeletePost(selectedPost.id)
                        })
                      }
                      deleteLabel={isEn ? 'Delete Topic' : 'Padam Topik'}
                    />
                  )}
                </div>
              </div>

              {/* Replies List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                    {isEn ? 'Replies & Insights' : 'Balasan & Pandangan'} ({selectedPostReplies.length})
                  </h3>
                </div>

                {selectedPostReplies.length === 0 ? (
                  <div className="p-6 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200/80 dark:border-zinc-800 text-center text-sm text-slate-500 dark:text-zinc-400">
                    {isEn
                      ? 'No replies yet. Share your answer or perspective below.'
                      : 'Belum ada balasan lagi. Kongsikan jawapan atau pandangan anda di bawah.'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedPostReplies.map(reply => {
                      const displayReply = localizeCommunityReplyDisplay(reply, language);
                      const isAccepted = selectedPost.acceptedReplyId === reply.id || Boolean(reply.isAccepted);
                      const canAccept = isAdmin || selectedPost.authorId === currentUserId;
                      const canDeleteReply = isAdmin || reply.authorId === currentUserId;

                      return (
                        <div
                          key={reply.id}
                          className={`p-4 rounded-xl border space-y-2.5 ${
                            isAccepted
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                              : 'bg-slate-50/70 dark:bg-zinc-950/70 border-slate-200/80 dark:border-zinc-800'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                            <div className="flex flex-wrap items-center gap-2 text-slate-500 dark:text-zinc-400 tabular-nums">
                              <span className="font-bold text-slate-900 dark:text-white">
                                {reply.authorName}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  reply.authorRole === 'mentor'
                                    ? 'font-semibold text-teal-700 dark:text-teal-400'
                                    : reply.authorRole === 'admin'
                                    ? 'font-semibold text-blue-700 dark:text-blue-400'
                                    : ''
                                }
                              >
                                {roleLabel(reply.authorRole)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{formatDate(reply.createdAt)}</span>
                            </div>

                            {isAccepted && (
                              <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Verified Answer' : 'Jawapan Disahkan'}</span>
                              </span>
                            )}
                          </div>

                          {editingReplyId === reply.id ? (
                            <form
                              noValidate
                              onSubmit={(e) => {
                                e.preventDefault();
                                void handleSaveEditReply(reply);
                              }}
                              className="space-y-2"
                            >
                              <textarea
                                rows={3}
                                maxLength={3000}
                                value={editReplyDraft}
                                onChange={(e) => setEditReplyDraft(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-zinc-900 border border-blue-400 dark:border-blue-600 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-y"
                              />
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  disabled={isSavingReplyEdit}
                                  onClick={handleCancelEditReply}
                                  className={`${roleTheme.compactSecondaryButtonClass} px-3 py-1 text-[0.8125rem]`}
                                >
                                  {isEn ? 'Cancel' : 'Batal'}
                                </button>
                                <button
                                  type="submit"
                                  disabled={isSavingReplyEdit || !editReplyDraft.trim()}
                                  className={`${roleTheme.compactPrimaryButtonClass} px-3 py-1 text-[0.8125rem] disabled:opacity-60 disabled:cursor-not-allowed`}
                                >
                                  {isSavingReplyEdit
                                    ? isEn
                                      ? 'Saving reply...'
                                      : 'Menyimpan...'
                                    : isEn
                                    ? 'Save'
                                    : 'Simpan'}
                                </button>
                              </div>
                            </form>
                          ) : (
                            <p className="text-[0.9375rem] text-slate-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                              {displayReply.content}
                            </p>
                          )}

                          {(canAccept || canDeleteReply) && editingReplyId !== reply.id && (
                            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                              {canAccept && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkAccepted(reply)}
                                  className={`${roleTheme.compactSecondaryButtonClass} px-2.5 py-1 text-[0.8125rem]`}
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>
                                    {isAccepted
                                      ? isEn
                                        ? 'Unverify'
                                        : 'Nyahsah'
                                      : isEn
                                      ? 'Verify Answer'
                                      : 'Sah Jawapan'}
                                  </span>
                                </button>
                              )}

                              {canDeleteReply && (
                                <button
                                  type="button"
                                  onClick={() => handleStartEditReply(reply)}
                                  className={`${roleTheme.compactSecondaryButtonClass} px-2.5 py-1 text-[0.8125rem]`}
                                >
                                  <Edit3 className="w-3 h-3" />
                                  <span>{isEn ? 'Edit' : 'Sunting'}</span>
                                </button>
                              )}

                              {canDeleteReply && (
                                confirmDeleteReplyId === reply.id ? (
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteReply(reply.id)}
                                      className={`${roleTheme.dangerButtonClass} px-2.5 py-1 text-[0.8125rem]`}
                                    >
                                      {isEn ? 'Delete' : 'Padam'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteReplyId(null)}
                                      className={`${roleTheme.compactSecondaryButtonClass} px-2.5 py-1 text-[0.8125rem]`}
                                    >
                                      {isEn ? 'Cancel' : 'Batal'}
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteReplyId(reply.id)}
                                    className={`${roleTheme.dangerOutlineButtonClass} px-2.5 py-1 text-[0.8125rem]`}
                                  >
                                    {isEn ? 'Delete' : 'Padam'}
                                  </button>
                                )
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Reply Composer */}
                <form noValidate onSubmit={handleSubmitReply} className="pt-3 border-t border-slate-200 dark:border-zinc-800 space-y-2.5">
                  {replySubmitError && (
                    <ErrorRetryPanel
                      compact
                      message={replySubmitError}
                      onRetry={() => void executeSubmitReply()}
                      isRetrying={isSubmittingReply}
                    />
                  )}
                  <div className="flex items-center justify-between text-sm">
                    <label className="font-bold text-black dark:text-white">
                      {isEn ? 'Your Reply' : 'Balasan Anda'}
                    </label>
                    <span className="text-slate-400 tabular-nums">{replyDraft.length} {isEn ? 'chars' : 'aksara'}</span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={3000}
                    aria-invalid={Boolean(replyValidation.errors.replyDraft)}
                    value={replyDraft}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setReplyDraft(nextVal);
                      replyValidation.handleFieldChange('replyDraft', nextVal, { replyDraft: nextVal });
                    }}
                    onBlur={(e) => replyValidation.handleFieldBlur('replyDraft', e.target.value, { replyDraft: e.target.value })}
                    placeholder={isEn ? 'Enter your reply' : 'Masukkan balasan anda'}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none resize-y ${roleTheme.inputClass} ${
                      replyValidation.errors.replyDraft ? 'border-rose-500 focus:ring-rose-500/30' : ''
                    }`}
                  />
                  {replyValidation.errors.replyDraft && (
                    <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                      {replyValidation.errors.replyDraft}
                    </p>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmittingReply}
                      className={`${roleTheme.primaryButtonClass} px-4 py-2 text-sm inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {isSubmittingReply
                          ? isEn
                            ? 'Sending reply...'
                            : 'Menghantar balasan...'
                          : isEn
                          ? 'Post Reply'
                          : 'Hantar'}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
