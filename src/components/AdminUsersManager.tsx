import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  Plus,
  X,
  Save,
  Loader2,
  AlertCircle,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  KeyRound
} from 'lucide-react';
import { KelantanDistrict, UserProfile, UserRole } from '../types';
import {
  savePortalUserRecord,
  deletePortalUserRecord,
  subscribePortalUsers,
  saveMentorCredentialHash,
  saveLocalAccountCredentialHash,
  saveMentorProfileRecord
} from '../services/dataService';
import { generateRandomMentorPassword, hashPortalPassword } from '../utils/securityUtils';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { showToast } from './ToastNotification';
import { PaginationBar, usePagination } from './PaginationBar';
import { DEFAULT_SORT_VALUE, buildStandardSortOptions, compareText, sortRecords } from '../utils/sortUtils';
import { getRoleTheme } from '../utils/roleTheme';
import {
  GoogleWorkspaceSplitPane,
  SidePreviewEmptyState,
  SidePreviewHeader,
  SidePreviewMetricsStrip,
  WorkspaceHeaderCard,
  getWorkspaceActiveRowClass
} from './GoogleWorkspaceSplitPane';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { getUniqueDemoAvatarUrl, isLegacyAvatarUrl } from '../utils/visualAssets';
import { RowActionMenu } from './ReferenceTableKit';

const adminTheme = getRoleTheme('admin');

const DISTRICTS: KelantanDistrict[] = [
  'Kota Bharu',
  'Bachok',
  'Pasir Mas',
  'Tumpat',
  'Tanah Merah',
  'Machang',
  'Pasir Puteh',
  'Kuala Krai',
  'Gua Musang',
  'Jeli'
];

interface AdminUsersManagerProps {
  onRefresh?: () => void;
}

export const AdminUsersManager: React.FC<AdminUsersManagerProps> = ({ onRefresh }) => {
  const { user, isAdmin, firebaseAuthUid } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { confirmDelete } = useConfirmDelete();

  const roleLabels = useMemo<Record<UserRole, string>>(
    () => ({
      user: isEn ? 'Youth Entrepreneur' : 'Usahawan Belia',
      mentor: 'Mentor',
      admin: isEn ? 'System Admin' : 'Pentadbir Sistem'
    }),
    [isEn]
  );

  const [portalUsers, setPortalUsers] = useState<UserProfile[]>([]);
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [districtFilter, setDistrictFilter] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<string>(DEFAULT_SORT_VALUE);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Kota Bharu');
  const [role, setRole] = useState<UserRole>('user');
  const [businessName, setBusinessName] = useState('');
  const [ssmNumber, setSsmNumber] = useState('');
  const [institution, setInstitution] = useState('');
  const [designation, setDesignation] = useState('');
  const [mentorId, setMentorId] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [showUserPassword, setShowUserPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useModalDismiss(showUserModal, () => setShowUserModal(false), isSaving);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribePortalUsers(isAdmin, (loaded) => {
      setPortalUsers(loaded);
    });
    return () => unsub();
  }, [isAdmin, firebaseAuthUid]);

  const nonAdminUsers = useMemo(
    () => portalUsers.filter((u) => u.role !== 'admin'),
    [portalUsers]
  );

  const userSortOptions = useMemo(
    () =>
      buildStandardSortOptions(
        [
          { value: 'role_asc', label: isEn ? 'Account Role (A - Z)' : 'Peranan Akaun (A - Z)' },
          { value: 'district_asc', label: isEn ? 'District (A - Z)' : 'Daerah (A - Z)' }
        ],
        isEn
      ),
    [isEn]
  );

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = nonAdminUsers.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (districtFilter !== 'Semua' && (u.district || 'Kota Bharu') !== districtFilter) return false;
      if (!q) return true;
      return (
        (u.fullName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.businessName || '').toLowerCase().includes(q) ||
        (u.district || '').toLowerCase().includes(q)
      );
    });

    return sortRecords(filtered, {
      sortBy,
      getName: (u) => u.fullName || u.email || '',
      customCompare: (a, b, mode) => {
        if (mode === 'role_asc') return compareText(roleLabels[a.role], roleLabels[b.role]);
        if (mode === 'district_asc') return compareText(a.district || 'Kota Bharu', b.district || 'Kota Bharu');
        return null;
      }
    });
  }, [nonAdminUsers, roleFilter, districtFilter, searchQuery, sortBy, roleLabels]);

  const pagination = usePagination(filteredUsers, 7, [
    roleFilter,
    districtFilter,
    searchQuery,
    sortBy,
    filteredUsers.length
  ]);

  const selectedUser = useMemo(
    () =>
      filteredUsers.find((u) => u.userId === selectedUserId) ||
      pagination.paginatedItems[0] ||
      filteredUsers[0] ||
      null,
    [filteredUsers, selectedUserId, pagination.paginatedItems]
  );

  const activeFilterCount =
    (roleFilter !== 'all' ? 1 : 0) +
    (districtFilter !== 'Semua' ? 1 : 0) +
    (sortBy !== DEFAULT_SORT_VALUE ? 1 : 0);

  const isCurrentActiveUser = (target: UserProfile) => {
    if (!user) return false;
    return (
      target.userId === user.uid ||
      (Boolean(user.email) && target.email.toLowerCase() === user.email!.toLowerCase())
    );
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setDistrict('Kota Bharu');
    setRole('user');
    setBusinessName('');
    setSsmNumber('');
    setInstitution('');
    setDesignation('');
    setMentorId('');
    setUserPassword('');
    setShowUserPassword(false);
    setFormError(null);
    setShowUserModal(true);
  };

  const openEditModal = (u: UserProfile) => {
    setEditingUser(u);
    setFullName(u.fullName || '');
    setEmail(u.email || '');
    setPhone(u.phone || '');
    setDistrict(u.district || 'Kota Bharu');
    setRole(u.role || 'user');
    setBusinessName(u.businessName || '');
    setSsmNumber(u.ssmNumber || '');
    setInstitution(u.institution || '');
    setDesignation(u.designation || '');
    setMentorId(u.mentorId || '');
    setUserPassword('');
    setShowUserPassword(false);
    setFormError(null);
    setShowUserModal(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!fullName.trim() || !email.trim()) {
      setFormError(
        isEn
          ? 'Please enter the user full name and email address.'
          : 'Sila masukkan nama penuh dan alamat emel pengguna.'
      );
      return;
    }

    const effectiveRole: UserRole = editingUser
      ? editingUser.role
      : role === 'mentor'
      ? 'mentor'
      : 'user';

    const trimmedPass = userPassword.trim();
    if (!editingUser && trimmedPass.length < 6) {
      setFormError(
        isEn
          ? 'Please set a password of at least 6 characters.'
          : 'Sila tetapkan kata laluan sekurang-kurangnya 6 aksara.'
      );
      return;
    }
    if (editingUser && trimmedPass.length > 0 && trimmedPass.length < 6) {
      setFormError(
        isEn
          ? 'New password must be at least 6 characters.'
          : 'Kata laluan baharu mestilah sekurang-kurangnya 6 aksara.'
      );
      return;
    }

    setIsSaving(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const nowIso = new Date().toISOString();
      const resolvedMentorId =
        effectiveRole === 'mentor'
          ? mentorId.trim() || editingUser?.mentorId || `mentor-${Date.now()}`
          : undefined;
      const resolvedUserId =
        editingUser?.userId ||
        (effectiveRole === 'mentor' && resolvedMentorId ? `user-${resolvedMentorId}` : `user-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`);

      const passwordHash = trimmedPass.length >= 6 ? await hashPortalPassword(trimmedPass) : editingUser?.passwordHash;

      await savePortalUserRecord({
        ...(editingUser || {}),
        userId: resolvedUserId,
        fullName: fullName.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        district,
        role: effectiveRole,
        businessName: businessName.trim(),
        ssmNumber: ssmNumber.trim(),
        institution: institution.trim(),
        designation: designation.trim(),
        mentorId: resolvedMentorId,
        ...(passwordHash ? { passwordHash, passwordUpdatedAt: nowIso } : {})
      });

      if (passwordHash) {
        saveLocalAccountCredentialHash({
          userId: resolvedUserId,
          fullName: fullName.trim(),
          email: cleanEmail,
          phone: phone.trim(),
          district,
          businessName: businessName.trim(),
          role: effectiveRole,
          mentorId: resolvedMentorId,
          passwordHash,
          avatarUrl:
            editingUser?.avatarUrl && !isLegacyAvatarUrl(editingUser.avatarUrl)
              ? editingUser.avatarUrl
              : getUniqueDemoAvatarUrl({
                  id: resolvedUserId,
                  fullName: fullName.trim(),
                  role: effectiveRole
                }),
          createdAt: editingUser?.createdAt || nowIso
        });
        if (effectiveRole === 'mentor' && resolvedMentorId) {
          saveMentorCredentialHash(resolvedMentorId, cleanEmail, passwordHash);
        }
      }

      if (effectiveRole === 'mentor' && resolvedMentorId && !editingUser) {
        await saveMentorProfileRecord({
          id: resolvedMentorId,
          name: fullName.trim(),
          title: designation.trim() || 'Mentor Keusahawanan Belia KBelia',
          agency: institution.trim() || 'Hab Usahawan KBelia (Mentor Dalaman)',
          expertise: ['Bimbingan Keusahawanan', 'Pengurusan Perniagaan'],
          avatarUrl: getUniqueDemoAvatarUrl({
            id: resolvedMentorId,
            fullName: fullName.trim(),
            role: 'mentor'
          }),
          email: cleanEmail,
          phone: phone.trim() || '60190000000',
          bio: 'Mentor bertauliah yang didaftarkan oleh Pentadbir Portal KBelia.',
          availableDays: 'Isnin - Khamis (9:00 PG - 4:30 PTG)',
          activeMenteesCount: 0
        }).catch(() => {});
      }

      showToast(
        editingUser
          ? (isEn ? 'User account details updated!' : 'Maklumat akaun pengguna berjaya dikemas kini!')
          : (isEn ? 'New user account added!' : 'Akaun pengguna baharu berjaya ditambah!'),
        'success'
      );
      setShowUserModal(false);
      setEditingUser(null);
      onRefresh?.();
    } catch {
      setFormError(
        isEn
          ? 'Failed to save user account details. Please try again.'
          : 'Gagal menyimpan maklumat akaun pengguna. Sila cuba lagi.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteUser = async (target: UserProfile) => {
    if (isCurrentActiveUser(target)) {
      showToast(
        isEn
          ? 'You cannot delete your own account during an active session.'
          : 'Anda tidak boleh memadam akaun anda sendiri semasa sesi aktif.',
        'warning'
      );
      return;
    }
    try {
      await deletePortalUserRecord(target.userId);
      showToast(
        isEn ? `Account ${target.fullName} deleted.` : `Akaun ${target.fullName} berjaya dipadam.`,
        'info'
      );
      onRefresh?.();
    } catch {
      showToast(isEn ? 'Failed to delete user account.' : 'Gagal memadam akaun pengguna.', 'error');
    }
  };

  const hasActiveFilters = Boolean(searchQuery.trim() || activeFilterCount > 0);

  const getUserOrgLabel = (u: UserProfile) =>
    u.role === 'user'
      ? u.businessName || (isEn ? 'Business not registered yet' : 'Belum daftar perniagaan')
      : u.role === 'mentor'
      ? u.institution || (isEn ? 'Entrepreneur Hub · Industry Partner' : 'Hab Usahawan · Rakan Industri')
      : u.designation || (isEn ? 'KBelia Portal Admin' : 'Pentadbir Portal KBelia');

  return (
    <div className="space-y-4 animate-dashboard-tab">
      <WorkspaceHeaderCard
        role="admin"
        icon={<Users className="w-5 h-5" />}
        title={isEn ? 'User Management' : 'Pengurusan Pengguna'}
        subtitle={
          isEn
            ? 'Review youth entrepreneur accounts, SSM details, and certified mentors.'
            : 'Semak akaun usahawan belia, maklumat SSM serta senarai mentor bertauliah.'
        }
        rightActions={
          <button
            type="button"
            onClick={openCreateModal}
            className={`px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap shrink-0 transition-colors ${adminTheme.primaryButtonClass}`}
          >
            <Plus className="w-4 h-4" />
            <span>{isEn ? 'Add' : 'Tambah'}</span>
          </button>
        }
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={isEn ? 'Search name, email, or business...' : 'Cari nama, emel atau perniagaan...'}
        filterCount={activeFilterCount}
        onResetFilters={() => {
          setRoleFilter('all');
          setDistrictFilter('Semua');
          setSortBy(DEFAULT_SORT_VALUE);
        }}
        sortOptions={userSortOptions}
        sortValue={sortBy}
        onSortChange={setSortBy}
        filterContent={
          <>
            <div>
              <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                {isEn ? 'Account Role' : 'Peranan Akaun'}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'all', label: isEn ? 'All' : 'Semua' },
                    { id: 'user', label: isEn ? 'Youth' : 'Usahawan' },
                    { id: 'mentor', label: 'Mentor' }
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setRoleFilter(opt.id);
                      setMobilePreviewOpen(false);
                    }}
                    className={`px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                      roleFilter === opt.id
                        ? adminTheme.activeMiniBtnClass
                        : adminTheme.secondaryButtonClass
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                {isEn ? 'District' : 'Daerah'}
              </label>
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
              >
                <option value="Semua">{isEn ? 'All Districts' : 'Semua Daerah'}</option>
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </>
        }
      />

      {pagination.paginatedItems.length === 0 ? (
        <div className={`rounded-2xl border backdrop-blur-xs p-10 text-center space-y-2 ${adminTheme.surfaceClass}`}>
          <Users className="w-9 h-9 text-black/30 dark:text-white/30 mx-auto" />
          <p className="text-sm font-bold text-black dark:text-white kbelia-trim">
            {isEn
              ? 'No user account records match the current filter.'
              : 'Tiada rekod akaun pengguna sepadan dengan tapisan semasa.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setRoleFilter('all');
                setDistrictFilter('Semua');
                setSortBy(DEFAULT_SORT_VALUE);
              }}
              className={`text-sm font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
            >
              {isEn ? 'Reset Search & Filters' : 'Set Semula Carian & Penapis'}
            </button>
          )}
        </div>
      ) : (
        <GoogleWorkspaceSplitPane
          role="admin"
          mobileOpen={mobilePreviewOpen && Boolean(selectedUser)}
          onMobileClose={() => setMobilePreviewOpen(false)}
          mobileTitle={selectedUser?.fullName}
          leftHeader={
            <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-black/65 dark:text-white/70 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              <span>
                {isEn
                  ? `${filteredUsers.length} users displayed`
                  : `${filteredUsers.length} pengguna dipaparkan`}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setRoleFilter('all');
                    setDistrictFilter('Semua');
                    setSortBy(DEFAULT_SORT_VALUE);
                  }}
                  className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                >
                  {isEn ? 'Reset' : 'Set Semula'}
                </button>
              )}
            </div>
          }
          leftContent={pagination.paginatedItems.map((u) => {
            const isSelected = selectedUser?.userId === u.userId;
            const isSelf = isCurrentActiveUser(u);
            return (
              <div
                key={u.userId}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedUserId(u.userId);
                  setMobilePreviewOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedUserId(u.userId);
                    setMobilePreviewOpen(true);
                  }
                }}
                className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                  isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                }`}
              >
                <img
                  src={
                    u.avatarUrl && !isLegacyAvatarUrl(u.avatarUrl)
                      ? u.avatarUrl
                      : getUniqueDemoAvatarUrl({ id: u.userId, fullName: u.fullName, role: u.role })
                  }
                  alt={u.fullName}
                  width={44}
                  height={44}
                  decoding="async"
                  className={`w-11 h-11 rounded-xl object-cover object-top border shrink-0 ${adminTheme.dividerClass}`}
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-black dark:text-white leading-snug truncate kbelia-trim">
                      {u.fullName}
                      {isSelf ? (isEn ? ' (You)' : ' (Anda)') : ''}
                    </p>
                    <span
                      className={`text-[11px] font-bold shrink-0 px-2 py-0.5 rounded-lg ${
                        u.role === 'mentor'
                          ? 'bg-[#0E7490]/12 text-[#0E7490] dark:text-[#22D3EE]'
                          : 'bg-[#0B6E52]/12 text-[#0B6E52] dark:text-[#34D399]'
                      }`}
                    >
                      {roleLabels[u.role] || roleLabels.user}
                    </span>
                  </div>
                  <p className="text-xs text-black/65 dark:text-white/65 truncate">
                    {u.email} · {u.district || 'Kota Bharu'}
                  </p>
                </div>
              </div>
            );
          })}
          leftFooter={
            <PaginationBar
              currentPage={pagination.currentPage}
              totalItems={pagination.totalItems}
              itemsPerPage={7}
              onPageChange={pagination.setCurrentPage}
              itemLabel={isEn ? 'user accounts' : 'akaun pengguna'}
              accent="amber"
            />
          }
          rightContent={
            selectedUser ? (
              <div>
                <SidePreviewHeader
                  role="admin"
                  media={
                    <img
                      src={
                        selectedUser.avatarUrl && !isLegacyAvatarUrl(selectedUser.avatarUrl)
                          ? selectedUser.avatarUrl
                          : getUniqueDemoAvatarUrl({
                              id: selectedUser.userId,
                              fullName: selectedUser.fullName,
                              role: selectedUser.role
                            })
                      }
                      alt={selectedUser.fullName}
                      width={56}
                      height={56}
                      decoding="async"
                      className={`w-14 h-14 rounded-xl object-cover object-top border ${adminTheme.dividerClass}`}
                    />
                  }
                  title={`${selectedUser.fullName}${isCurrentActiveUser(selectedUser) ? (isEn ? ' (You)' : ' (Anda)') : ''}`}
                  status={
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                        selectedUser.role === 'mentor'
                          ? 'bg-[#0E7490]/15 text-[#0E7490] dark:text-[#22D3EE]'
                          : 'bg-[#0B6E52]/15 text-[#0B6E52] dark:text-[#34D399]'
                      }`}
                    >
                      {roleLabels[selectedUser.role] || roleLabels.user}
                    </span>
                  }
                  subtitle={getUserOrgLabel(selectedUser)}
                  meta={<span>{selectedUser.email}</span>}
                  actions={
                    <RowActionMenu
                      buttonClassName={adminTheme.iconButtonClass}
                      menuWidthClass="w-52"
                      ariaLabel={isEn ? `Actions for ${selectedUser.fullName}` : `Tindakan untuk ${selectedUser.fullName}`}
                      items={[
                        {
                          label: isEn ? 'Edit Profile' : 'Edit Profil',
                          icon: <Edit3 className="w-3.5 h-3.5" />,
                          tone: 'accent',
                          onClick: () => openEditModal(selectedUser)
                        },
                        {
                          label: isEn ? 'Delete Account' : 'Padam Akaun',
                          icon: <Trash2 className="w-3.5 h-3.5" />,
                          tone: 'danger',
                          dividerBefore: true,
                          disabled: isCurrentActiveUser(selectedUser),
                          onClick: () =>
                            confirmDelete({
                              itemName: `${selectedUser.fullName} (${selectedUser.email})`,
                              itemType: isEn ? 'User Account' : 'Akaun Pengguna',
                              description: isEn
                                ? 'Deleted accounts are removed from the portal active user directory.'
                                : 'Akaun yang dipadam akan dikeluarkan daripada senarai pengguna aktif portal.',
                              onConfirm: () => handleDeleteUser(selectedUser)
                            })
                        }
                      ]}
                    />
                  }
                />

                <div className="p-4 sm:p-5 space-y-4">
                  <SidePreviewMetricsStrip
                    role="admin"
                    columns={3}
                    items={[
                      { label: isEn ? 'Account Role' : 'Peranan Akaun', value: roleLabels[selectedUser.role] || roleLabels.user },
                      { label: isEn ? 'District' : 'Daerah', value: selectedUser.district || 'Kota Bharu' },
                      { label: isEn ? 'Phone Number' : 'Nombor Telefon', value: selectedUser.phone || '-', mono: true }
                    ]}
                  />

                  <div className={`p-4 rounded-xl border space-y-2.5 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <span className="text-[11px] kbelia-small-caps text-slate-500 dark:text-stone-400 block">
                      {selectedUser.role === 'mentor'
                        ? (isEn ? 'Mentor & Agency Details' : 'Maklumat Mentor & Agensi')
                        : (isEn ? 'Business & SSM Details' : 'Maklumat Perniagaan & SSM')}
                    </span>
                    {selectedUser.role === 'mentor' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-xs text-slate-500 dark:text-stone-400 block">
                            {isEn ? 'Institution or Agency' : 'Institusi atau Agensi'}
                          </span>
                          <span className="font-semibold text-black dark:text-white kbelia-trim">
                            {selectedUser.institution || (isEn ? 'Entrepreneur Hub · Industry Partner' : 'Hab Usahawan · Rakan Industri')}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-slate-500 dark:text-stone-400 block">
                            {isEn ? 'Mentor Reference ID' : 'ID Rujukan Mentor'}
                          </span>
                          <span className="font-mono font-semibold text-black dark:text-white">
                            {selectedUser.mentorId || '-'}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-xs text-slate-500 dark:text-stone-400 block">
                            {isEn ? 'Business Name' : 'Nama Perniagaan'}
                          </span>
                          <span className="font-semibold text-black dark:text-white kbelia-trim">
                            {selectedUser.businessName || (isEn ? 'Not registered yet' : 'Belum didaftarkan')}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-slate-500 dark:text-stone-400 block">
                            {isEn ? 'SSM Registration Number' : 'Nombor Pendaftaran SSM'}
                          </span>
                          <span className="font-mono font-semibold text-black dark:text-white">
                            {selectedUser.ssmNumber || '-'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <SidePreviewEmptyState
                icon={<Users className="w-10 h-10" />}
                title={isEn ? 'No User Selected' : 'Tiada Pengguna Dipilih'}
                description={isEn ? 'User profile details and edit options will appear here.' : 'Maklumat profil pengguna dan pilihan suntingan akan dipaparkan di sini.'}
              />
            )
          }
        />
      )}

      {/* Add / Edit User Modal */}
      {showUserModal && (
        <div
          className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => !isSaving && setShowUserModal(false)}
        >
          <div
            className={`animate-popover-enter relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border shadow-2xl ${adminTheme.surfaceClass}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`sticky top-0 z-10 border-b px-5 py-3.5 flex items-center justify-between ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${adminTheme.activeMiniBtnClass}`}>
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-black dark:text-white">
                    {editingUser
                      ? (isEn ? 'Edit User Account Profile' : 'Edit Profil Akaun Pengguna')
                      : (isEn ? 'Add New User Account' : 'Tambah Akaun Pengguna Baharu')}
                  </h3>
                  <p className="text-[0.875rem] text-black/70 dark:text-white/75">
                    {isEn
                      ? 'Configure personal details, district, role, and business or agency info.'
                      : 'Tetapkan butiran diri, daerah, peranan dan maklumat perniagaan atau agensi.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isSaving && setShowUserModal(false)}
                aria-label={isEn ? 'Close' : 'Tutup'}
                className="p-2 rounded-xl text-black/70 dark:text-white/75 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-4 sm:p-5 space-y-3.5">
              {formError && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm font-medium text-black dark:text-white flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Full Name *' : 'Nama Penuh *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isEn ? 'Enter full name' : 'Masukkan nama penuh'}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Email Address *' : 'Alamat Emel *'}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isEn ? 'name@example.com' : 'nama@contoh.com'}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Phone Number' : 'Nombor Telefon'}
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+601XXXXXXXX"
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-mono focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'District' : 'Daerah'}
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Account Role' : 'Peranan Akaun'}
                  </label>
                  {editingUser ? (
                    <div className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold border text-black dark:text-white ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                      {roleLabels[editingUser.role] || roleLabels.user}
                    </div>
                  ) : (
                    <select
                      value={role === 'mentor' ? 'mentor' : 'user'}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
                    >
                      <option value="user">{isEn ? 'Youth Entrepreneur' : 'Usahawan Belia'}</option>
                      <option value="mentor">Mentor</option>
                    </select>
                  )}
                </div>

                {(editingUser ? editingUser.role : role) === 'user' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                        {isEn ? 'Business Name' : 'Nama Perniagaan'}
                      </label>
                      <input
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder={isEn ? 'Company or business name' : 'Nama syarikat atau perniagaan'}
                        className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none ${adminTheme.inputClass}`}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                        {isEn ? 'SSM Registration Number' : 'Nombor Pendaftaran SSM'}
                      </label>
                      <input
                        type="text"
                        value={ssmNumber}
                        onChange={(e) => setSsmNumber(e.target.value)}
                        placeholder={isEn ? 'Example: 202403123456 (KT0123456-X)' : 'Contoh: 202403123456 (KT0123456-X)'}
                        className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-mono focus:outline-none ${adminTheme.inputClass}`}
                      />
                    </div>
                  </>
                )}

                {(editingUser ? editingUser.role : role) === 'mentor' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                        {isEn ? 'Institution or Agency' : 'Institusi atau Agensi'}
                      </label>
                      <input
                        type="text"
                        value={institution}
                        onChange={(e) => setInstitution(e.target.value)}
                        placeholder={isEn ? 'Entrepreneur Hub · Industry Partner' : 'Hab Usahawan · Rakan Industri'}
                        className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none ${adminTheme.inputClass}`}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                        {isEn ? 'Mentor Reference ID' : 'ID Rujukan Mentor'}
                      </label>
                      <input
                        type="text"
                        value={mentorId}
                        onChange={(e) => setMentorId(e.target.value)}
                        placeholder={isEn ? 'Leave blank to auto-generate' : 'Biarkan kosong untuk jana automatik'}
                        className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-mono focus:outline-none ${adminTheme.inputClass}`}
                      />
                    </div>
                  </>
                )}

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-semibold text-black dark:text-white inline-flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>
                        {isEn ? 'Login Password ' : 'Kata Laluan Log Masuk '}
                        {!editingUser ? '*' : (isEn ? '(Optional — fill to change)' : '(Pilihan — isi untuk tukar)')}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setUserPassword(generateRandomMentorPassword());
                        setShowUserPassword(true);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${adminTheme.secondaryButtonClass}`}
                    >
                      {isEn ? 'Generate Password' : 'Jana Kata Laluan'}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showUserPassword ? 'text' : 'password'}
                      required={!editingUser}
                      value={userPassword}
                      onChange={(e) => setUserPassword(e.target.value)}
                      placeholder={!editingUser
                        ? (isEn ? 'Minimum 6 characters' : 'Minimum 6 aksara')
                        : (isEn ? 'Leave blank to keep current password' : 'Biarkan kosong jika kekal kata laluan semasa')}
                      className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl text-sm font-mono focus:outline-none ${adminTheme.inputClass}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowUserPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-black/65 dark:text-white/70 hover:text-black dark:hover:text-white cursor-pointer"
                      aria-label={showUserPassword ? (isEn ? 'Hide password' : 'Sembunyi kata laluan') : (isEn ? 'Show password' : 'Papar kata laluan')}
                    >
                      {showUserPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className={`flex flex-col-reverse sm:flex-row justify-end items-center gap-3 pt-4 border-t ${adminTheme.dividerClass}`}>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowUserModal(false)}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Cancel' : 'Batal'}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className={`w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${adminTheme.primaryButtonClass}`}
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>
                    {isSaving
                      ? (isEn ? 'Saving...' : 'Menyimpan...')
                      : editingUser
                        ? (isEn ? 'Save Changes' : 'Simpan Perubahan')
                        : (isEn ? 'Register User' : 'Daftar Pengguna')}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
