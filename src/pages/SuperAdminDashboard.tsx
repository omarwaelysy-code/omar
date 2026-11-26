import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { dbService } from '../services/dbService';
import { Company, User, ActivityLog, AuditLog, SystemConfig } from '../types';
import { MaintenanceService } from '../services/MaintenanceService';
import { AuditService } from '../services/AuditService';
import { SubscriptionsTab } from '../components/super-admin/SubscriptionsTab';
import { FeatureManagerTab } from '../components/super-admin/FeatureManagerTab';
import { MonitoringAuditTab } from '../components/super-admin/MonitoringAuditTab';
import { 
  Building2, 
  Users, 
  ShieldCheck, 
  CreditCard, 
  Plus, 
  Search, 
  MoreVertical,
  CheckCircle2,
  XCircle,
  AlertCircle,
  TrendingUp,
  Globe,
  RefreshCw,
  Edit2,
  Trash2,
  PauseCircle,
  PlayCircle,
  Calendar,
  Hash,
  Mail,
  Phone,
  Filter,
  History,
  ArrowLeftRight,
  Lock,
  Shield,
  Send,
  Key,
  Hammer,
  Activity,
  Settings,
  Clock,
  Database,
  Copy,
  Check,
  Eye,
  EyeOff,
  Sparkles,
  UserCheck,
  UserX
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { useNotification } from '../contexts/NotificationContext';

const PasswordRequirementsCard: React.FC = () => (
  <div className="p-3.5 bg-amber-50/80 border border-amber-200/90 rounded-xl space-y-1.5 text-right" dir="rtl">
    <div className="font-bold flex items-center gap-1.5 text-xs text-amber-800">
      <Shield size={14} className="text-amber-600 shrink-0" />
      <span>مواصفات كلمة المرور المقبولة:</span>
    </div>
    <ul className="list-disc list-inside space-y-0.5 text-[11px] text-amber-900/80 font-medium">
      <li>الطول: لا تقل عن 6 إلى 8 أحرف (يوصى بـ 8 أحرف فأكثر)</li>
      <li>التكوين: يفضل أن تحتوي على مزيج من أحرف (كبيرة/صغيرة)، أرقام، ورموز خاصة</li>
    </ul>
    <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-amber-950 border-t border-amber-200/60">
      <span>شكل كلمة المرور (مثال):</span>
      <code className="bg-white px-2 py-0.5 rounded border border-amber-200 font-mono text-emerald-700 tracking-wider font-bold">User@2026</code>
      <span className="text-stone-400 font-normal">أو</span>
      <code className="bg-white px-2 py-0.5 rounded border border-amber-200 font-mono text-emerald-700 tracking-wider font-bold">Admin#1234</code>
    </div>
  </div>
);

const generateStrongPassword = (): string => {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const smalls = 'abcdefghjkmnpqrstuvwxyz';
  const nums = '23456789';
  const pick = (chars: string) => chars[Math.floor(Math.random() * chars.length)];
  return `User@${pick(letters)}${pick(smalls)}${pick(nums)}${Math.floor(100 + Math.random() * 900)}`;
};

interface SuperAdminDashboardProps {
  initialTab?: 'companies' | 'users' | 'logs' | 'system' | 'audit' | 'subscriptions' | 'feature-manager' | 'settings' | 'monitoring' | 'reports';
}

const isSuperAdminUser = (u: User): boolean => {
  if (!u) return false;
  return u.role === 'super_admin' || u.company_id === 'system' || u.company_id === 'SYSTEM';
};

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ initialTab }) => {
  const { user, isSuperAdmin, isSuperAdminAccount } = useAuth();
  const { showNotification } = useNotification();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Use simplified mode to keep UI clean
  const simplifiedMode = true;
  const [activeTab, setActiveTab] = useState<'super_admins' | 'companies' | 'users' | 'logs' | 'system' | 'audit' | 'subscriptions' | 'feature-manager' | 'settings' | 'monitoring' | 'reports'>((initialTab as any) || 'super_admins');
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  
  const [showModal, setShowModal] = useState(false);
  const [showUserRoleModal, setShowUserRoleModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [formData, setFormData] = useState<Partial<Company>>({
    name: '',
    code: '',
    email: '',
    phone: '',
    users_limit: 5,
    transactions_limit: 1000,
    subscription_days: 30,
    subscription_plan: 'basic',
    company_status: 'active',
    subscription_status: 'active'
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const allowedActions = ['إضافة شركة جديدة', 'تعديل بيانات شركة', 'حذف شركة', 'إضافة مستخدم', 'حذف مستخدم'];

      // 1. Fetch fast core data first so the dashboard opens immediately
      const coreResults = await Promise.allSettled([
        dbService.listAll<Company>('companies'),
        dbService.listAll<User>('users'),
        MaintenanceService.getStatus(),
        fetch('/api/subscriptions', { headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` } }).then(res => res.json())
      ]);
      
      const allCompanies = coreResults[0].status === 'fulfilled' ? coreResults[0].value : [];
      const allUsers = coreResults[1].status === 'fulfilled' ? coreResults[1].value : [];
      const sysConfig = coreResults[2].status === 'fulfilled' ? coreResults[2].value : null;
      const allSubscriptions = coreResults[3].status === 'fulfilled' && Array.isArray(coreResults[3].value) ? coreResults[3].value : [];
      
      setCompanies(allCompanies);
      setUsers(allUsers);
      setSubscriptions(allSubscriptions);
      setConfig(sysConfig);
      setLoading(false);

      // 2. Fetch activity & audit logs asynchronously in the background without blocking UI
      Promise.allSettled([
        dbService.list<ActivityLog>('activity_logs', { limit: 200, actions: allowedActions.join(',') }),
        dbService.list<AuditLog>('audit_logs', { limit: 250 })
      ]).then((logResults) => {
        const allLogs = logResults[0].status === 'fulfilled' && Array.isArray(logResults[0].value) ? logResults[0].value : [];
        const v2AuditLogs = logResults[1].status === 'fulfilled' && Array.isArray(logResults[1].value) ? logResults[1].value : [];
        const filteredLogs = allLogs.filter(log => allowedActions.includes(log.action));
        setLogs(filteredLogs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
        setAuditLogs(v2AuditLogs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
      }).catch(() => {});
    } catch (error) {
      console.error('Error fetching super admin data:', error);
      setLoading(false);
    }
  };

  const handleMaintenanceToggle = async () => {
    if (!user) return;
    const newState = !config?.maintenance_mode;
    try {
      await MaintenanceService.setMaintenance(newState, user.id);
      await AuditService.log({
        userId: user.id,
        email: user.email || user.username,
        action: newState ? 'ENABLE_MAINTENANCE' : 'DISABLE_MAINTENANCE',
        resource: 'system_config',
        severity: 'critical',
        companyId: 'SYSTEM'
      });
      fetchData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const [showTempPasswordModal, setShowTempPasswordModal] = useState(false);
  const [tempPasswordData, setTempPasswordData] = useState<{ email: string, password: string, title?: string } | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<string | null>(null);
  const [sendEmailOnCreate, setSendEmailOnCreate] = useState(true);

  // Manager Change Dialog State (When editing company manager email)
  interface ManagerChangeState {
    companyData: any;
    newEmail: string;
    oldEmail: string;
    previousManager: User | null;
    existsInSystem: boolean;
    newPassword: string;
    previousManagerAction: 'keep' | 'deactivate' | 'delete';
  }
  const [managerChangeState, setManagerChangeState] = useState<ManagerChangeState | null>(null);
  const [showManagerChangeModal, setShowManagerChangeModal] = useState(false);
  const [savingManagerChange, setSavingManagerChange] = useState(false);
  const [showNewManagerPassword, setShowNewManagerPassword] = useState(false);

  // Reset Password Dialog State
  const [resetPasswordUser, setResetPasswordUser] = useState<User | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [savingResetPassword, setSavingResetPassword] = useState(false);
  const [showResetPasswordInput, setShowResetPasswordInput] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);

  const handleOpenResetPasswordModal = (targetUser: User) => {
    setResetPasswordUser(targetUser);
    setResetPasswordValue(generateStrongPassword());
    setShowResetPasswordModal(true);
  };

  const confirmResetPassword = async () => {
    if (!resetPasswordUser || !resetPasswordValue) return;
    setSavingResetPassword(true);
    try {
      await dbService.update('users', resetPasswordUser.id, {
        temp_password: resetPasswordValue,
        must_change_password: true
      });

      setTempPasswordData({
        email: resetPasswordUser.email || '',
        password: resetPasswordValue,
        title: 'تمت إعادة تعيين كلمة المرور بنجاح'
      });
      setShowTempPasswordModal(true);
      setShowResetPasswordModal(false);

      if (user) {
        await dbService.logActivity(
          user.id,
          user.username,
          resetPasswordUser.company_id,
          'إعادة تعيين كلمة المرور',
          `إعادة تعيين كلمة المرور للمستخدم: ${resetPasswordUser.email}`,
          'users',
          resetPasswordUser.id
        );
      }

      await fetchData();
      showNotification('تمت إعادة تعيين كلمة المرور بنجاح', 'success');
    } catch (error: any) {
      console.error('Error resetting password:', error);
      alert('حدث خطأ أثناء إعادة تعيين كلمة المرور: ' + (error.message || 'خطأ غير معروف'));
    } finally {
      setSavingResetPassword(false);
    }
  };

  const confirmManagerChange = async () => {
    if (!managerChangeState || !editingCompany) return;
    setSavingManagerChange(true);
    try {
      const { companyData, newEmail, previousManager, existsInSystem, newPassword, previousManagerAction } = managerChangeState;
      const token = localStorage.getItem('auth_token');

      // 1. Update company details
      await dbService.update('companies', editingCompany.id, companyData);

      // 2. Apply action to previous manager if found
      if (previousManager) {
        if (previousManagerAction === 'deactivate') {
          await dbService.update('users', previousManager.id, { status: 'inactive' });
        } else if (previousManagerAction === 'delete') {
          await dbService.delete('users', previousManager.id);
        }
      }

      // 3. Register / link new manager in company
      const regRes = await fetch('/api/erp/auth/register', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
          'x-company-id': editingCompany.id
        },
        body: JSON.stringify({
          username: newEmail,
          email: newEmail,
          password: existsInSystem ? '' : newPassword,
          company_id: editingCompany.id,
          role: 'admin'
        })
      });

      const regData = await regRes.json();
      if (!regRes.ok) {
        throw new Error(regData.error || regData.message || 'فشل تسجيل المدير الجديد');
      }

      if (!existsInSystem) {
        const allUsers = await dbService.listAll<User>('users');
        const newUser = allUsers.find(u => u.email?.toLowerCase() === newEmail && u.company_id === editingCompany.id);
        if (newUser) {
          await dbService.update('users', newUser.id, {
            temp_password: newPassword,
            must_change_password: true
          });
        }
        setTempPasswordData({
          email: newEmail,
          password: newPassword,
          title: 'تم تحديث مدير الشركة بنجاح'
        });
        setShowTempPasswordModal(true);
      } else {
        showNotification(
          `تم ربط المدير الجديد (${newEmail}) بالشركة بنجاح مع الاحتفاظ بكلمة مروره الحالية في النظام.`,
          'info'
        );
      }

      if (user) {
        await dbService.logActivity(
          user.id,
          user.username,
          editingCompany.id,
          'تعديل مدير الشركة',
          `تعديل مدير الشركة (${editingCompany.name}) إلى: ${newEmail} مع إجراء المدير السابق: ${previousManagerAction}`,
          'companies',
          editingCompany.id
        );
      }

      await fetchData();
      setShowManagerChangeModal(false);
      setManagerChangeState(null);
      setShowModal(false);
      setEditingCompany(null);
      showNotification('تم تحديث إعدادات الشركة ومدير الحساب بنجاح', 'success');
    } catch (error: any) {
      console.error('Error changing manager:', error);
      alert('حدث خطأ أثناء تعديل مدير الشركة: ' + (error.message || 'خطأ غير معروف'));
    } finally {
      setSavingManagerChange(false);
    }
  };

  const handleResendEmail = async (user: User) => {
    alert(`تم إرسال بيانات الدخول إلى ${user.email} بنجاح! \n\n (محاكاة: تم إرسال البريد الإلكتروني بنجاح)`);
    await dbService.add('activity_logs', {
      user_id: 'system',
      username: 'Super Admin',
      company_id: user.company_id,
      created_at: new Date().toISOString(),
      action: 'إعادة إرسال بريد الترحيب',
      details: `تم إعادة إرسال بيانات الدخول للمستخدم ${user.email}`,
      entity: 'users'
    });
  };

  const formatDateForInput = (val: any): string => {
    if (!val) return '';
    const str = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
      return str.slice(0, 10);
    }
    try {
      const d = new Date(str);
      if (!isNaN(d.getTime())) {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }
    } catch (e) {}
    return '';
  };

  const getSubscriptionStatus = (company: Company) => {
    if (company.company_status === 'suspended' || company.subscription_status === 'suspended') {
      return { label: 'موقوف', color: 'bg-red-100 text-red-800 border border-red-200 font-bold', icon: XCircle };
    }
    
    const nowStr = formatDateForInput(new Date());
    const endStr = formatDateForInput(company.subscription_end || company.subscription_expiry);
    const subStatus = String(company.subscription_status || '').toLowerCase();
    
    if (subStatus === 'expired' || (Boolean(endStr) && endStr < nowStr)) {
      return { label: 'منتهي', color: 'bg-amber-100 text-amber-800 border border-amber-200 font-bold', icon: AlertCircle };
    }

    if (subStatus === 'trial') {
      return { label: 'تجريبي', color: 'bg-blue-100 text-blue-800 border border-blue-200 font-bold', icon: Clock };
    }
    
    return { label: 'نشط', color: 'bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold', icon: CheckCircle2 };
  };

  const realCompanies = companies.filter(c => c.id !== 'system' && c.id !== 'SYSTEM' && c.code !== 'SYS-ROOT');
  const realCompanyUsers = users.filter(u => !isSuperAdminUser(u));

  const stats = [
    { label: 'إجمالي الشركات', value: realCompanies.length, icon: Building2, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'إجمالي مستخدمي الشركات', value: realCompanyUsers.length, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'اشتراكات نشطة', value: realCompanies.filter(c => {
        const s = getSubscriptionStatus(c);
        return s.label === 'نشط' || s.label === 'تجريبي';
      }).length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'اشتراكات منتهية', value: realCompanies.filter(c => {
        const s = getSubscriptionStatus(c);
        return s.label === 'منتهي' || s.label === 'موقوف';
      }).length, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const todayStr = formatDateForInput(new Date());
      const startDate = formatDateForInput(formData.subscription_start) || todayStr;
      let endDate = formatDateForInput(formData.subscription_end || formData.subscription_expiry);
      
      if (!endDate) {
        const days = Number(formData.subscription_days) || 30;
        const d = new Date(startDate);
        d.setDate(d.getDate() + days);
        endDate = formatDateForInput(d);
      }

      const companyData = {
        name: formData.name,
        code: formData.code,
        email: formData.email,
        phone: formData.phone,
        users_limit: Number(formData.users_limit) || 5,
        subscription_start: startDate,
        subscription_end: endDate,
        subscription_expiry: endDate,
        subscription_days: Number(formData.subscription_days) || 30,
        subscription_plan: formData.subscription_plan || 'basic',
        subscription_status: formData.subscription_status || 'active',
        company_status: formData.company_status || 'active',
        settings: {
          currency: 'EGP',
          timezone: 'Africa/Cairo',
          language: 'ar',
          fiscal_year_start: '01-01'
        }
      };
      
      const newCompanyPayload = {
        ...companyData,
        transactions_limit: formData.transactions_limit || 1000,
      };

      if (editingCompany) {
        const oldEmail = (editingCompany.email || '').trim().toLowerCase();
        const cleanEmail = (formData.email || '').trim().toLowerCase();

        if (cleanEmail && cleanEmail !== oldEmail) {
          const token = localStorage.getItem('auth_token');
          let checkData: any = {};
          try {
            const checkRes = await fetch(`/api/erp/auth/check-user-exists?email=${encodeURIComponent(cleanEmail)}`, {
              headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            checkData = await checkRes.json();
          } catch (e) {
            console.error('Check user error:', e);
          }

          const prevManager = users.find(u => 
            u.company_id === editingCompany.id && 
            (u.email?.trim().toLowerCase() === oldEmail || u.role === 'admin')
          ) || null;

          setManagerChangeState({
            companyData,
            newEmail: cleanEmail,
            oldEmail: oldEmail,
            previousManager: prevManager,
            existsInSystem: Boolean(checkData.existsInSystem),
            newPassword: generateStrongPassword(),
            previousManagerAction: 'deactivate'
          });
          setShowManagerChangeModal(true);
          return;
        }

        await dbService.update('companies', editingCompany.id, companyData);
        if (user) {
          await dbService.logActivity(
            user.id,
            user.username,
            editingCompany.id,
            'تعديل بيانات شركة',
            `تعديل إعدادات الشركة: ${companyData.name}`,
            'companies',
            editingCompany.id
          );
        }
      } else {
        const companyId = await dbService.add('companies', newCompanyPayload);
        
        if (user) {
          await dbService.logActivity(
            user.id,
            user.username,
            companyId,
            'إضافة شركة جديدة',
            `إضافة شركة جديدة: ${companyData.name}`,
            'companies',
            companyId
          );
        }
        
        // Create initial admin user for the company
        const tempPassword = (formData as any).manager_password?.trim() || generateStrongPassword();
        const cleanEmail = formData.email!.trim().toLowerCase();
        
        const token = localStorage.getItem('auth_token');
        const regRes = await fetch('/api/erp/auth/register', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            'x-company-id': companyId
          },
          body: JSON.stringify({
            username: cleanEmail,
            email: cleanEmail,
            password: tempPassword,
            company_id: companyId,
            role: 'admin'
          })
        });

        const regData = await regRes.json();

        const allUsersList = await dbService.listAll<User>('users');
        const newUser = allUsersList.find(u => u.email?.toLowerCase() === cleanEmail && u.company_id === companyId);

        if (regData.existingUser) {
          showNotification(
            `تنبيه: البريد الإلكتروني (${cleanEmail}) مستخدم من قبل في النظام. تم ربط الحساب بالشركة الجديدة مع الحفاظ على كلمة المرور الحالية بدون تغيير.`,
            'info'
          );
        } else {
          if (newUser) {
            await dbService.update('users', newUser.id, {
              temp_password: tempPassword,
              must_change_password: true
            });
          }
          setTempPasswordData({
            email: formData.email || '',
            password: tempPassword,
            title: 'تم إضافة الشركة وحساب المدير بنجاح'
          });
          setShowTempPasswordModal(true);
        }

        if (user) {
          await dbService.logActivity(
            user.id,
            user.username,
            companyId,
            'إضافة مستخدم',
            `إضافة مستخدم جديد (مدير شركة): ${cleanEmail}`,
            'users',
            newUser?.id || 'new_user'
          );
        }

        if (sendEmailOnCreate) {
          // Simulate sending email

        }
      }
      
      const [allCompanies, allUsers] = await Promise.all([
        dbService.listAll<Company>('companies'),
        dbService.listAll<User>('users')
      ]);
      setCompanies(allCompanies);
      setUsers(allUsers);
      setShowModal(false);
      setEditingCompany(null);
      setFormData({
        name: '',
        code: '',
        email: '',
        phone: '',
        users_limit: 5,
        transactions_limit: 1000,
        subscription_days: 30,
        subscription_plan: 'basic',
        company_status: 'active',
        subscription_status: 'active'
      });
      alert('تم حفظ الشركة بنجاح');
    } catch (error: any) {
      console.error('Error saving company:', error);
      alert('حدث خطأ أثناء حفظ الشركة: ' + (error.message || 'خطأ غير معروف'));
    }
  };

  const toggleStatus = async (company: Company) => {
    const newStatus = company.company_status === 'active' ? 'suspended' : 'active';
    try {
      await dbService.update('companies', company.id, { 
        company_status: newStatus,
        subscription_status: newStatus === 'suspended' ? 'suspended' : 'active'
      });
      const allCompanies = await dbService.listAll<Company>('companies');
      setCompanies(allCompanies);
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  const deleteCompany = async (id: string) => {
    setCompanyToDelete(id);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteCompany = async () => {
    if (!companyToDelete) return;
    try {
      // Delete associated users first
      const companyUsers = users.filter(u => u.company_id === companyToDelete);
      for (const u of companyUsers) {
        await dbService.delete('users', u.id);
      }

      const company = companies.find(c => c.id === companyToDelete);
      await dbService.delete('companies', companyToDelete);
      
      if (user && company) {
        await dbService.logActivity(
          user.id,
          user.username,
          companyToDelete,
          'حذف شركة',
          `حذف الشركة: ${company.name}`,
          'companies',
          companyToDelete
        );
      }
      
      const [allCompanies, allUsers] = await Promise.all([
        dbService.listAll<Company>('companies'),
        dbService.listAll<User>('users')
      ]);
      setCompanies(allCompanies);
      setUsers(allUsers);
      setShowDeleteConfirm(false);
      setCompanyToDelete(null);
    } catch (error) {
      console.error('Error deleting company:', error);
    }
  };

  const deleteUser = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المستخدم؟')) return;
    try {
      const userToDeleteObj = users.find(u => u.id === id);
      await dbService.delete('users', id);
      
      if (user && userToDeleteObj) {
        await dbService.logActivity(
          user.id,
          user.username,
          userToDeleteObj.company_id || 'system',
          'حذف مستخدم',
          `حذف المستخدم: ${userToDeleteObj.username}`,
          'users',
          id
        );
      }
      
      const allUsers = await dbService.listAll<User>('users');
      setUsers(allUsers);
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const updateUserRole = async (userId: string, newRole: 'super_admin' | 'admin' | 'user' | 'manager', companyId?: string) => {
    try {
      const updateData: any = { role: newRole };
      if (companyId) updateData.company_id = companyId;
      
      await dbService.update('users', userId, updateData);
      const allUsers = await dbService.listAll<User>('users');
      setUsers(allUsers);
      setShowUserRoleModal(false);
      setEditingUser(null);
    } catch (error) {
      console.error('Error updating user role:', error);
    }
  };

  const cleanupOrphanedUsers = async () => {
    const orphaned = users.filter(u => !(u.role === 'admin' && u.company_id === 'system') && (!u.company_id || !companies.find(c => c.id === u.company_id)));
    if (orphaned.length === 0) {
      alert('لا يوجد مستخدمين غير مرتبطين بشركات حالياً.');
      return;
    }
    
    if (!window.confirm(`هل أنت متأكد من حذف ${orphaned.length} مستخدم غير مرتبط بشركة؟`)) return;
    
    try {
      for (const u of orphaned) {
        await dbService.delete('users', u.id);
      }
      const allUsers = await dbService.listAll<User>('users');
      setUsers(allUsers);
      alert('تم تنظيف المستخدمين بنجاح.');
    } catch (error) {
      console.error('Error cleaning up users:', error);
    }
  };

  const renewSubscription = async (company: Company) => {
    try {
      const now = new Date();
      const expiry = new Date(company.subscription_end || now);
      if (expiry < now) expiry.setTime(now.getTime());
      expiry.setDate(expiry.getDate() + (company.subscription_days || 30));

      await dbService.update('companies', company.id, {
        subscription_end: expiry.toISOString(),
        subscription_expiry: expiry.toISOString(),
        subscription_status: 'active',
        company_status: 'active'
      });
      const allCompanies = await dbService.listAll<Company>('companies');
      setCompanies(allCompanies);
    } catch (error) {
      console.error('Error renewing subscription:', error);
    }
  };



  const clientCompanies = companies.filter(c => c.id !== 'system' && c.id !== 'SYSTEM' && c.code !== 'SYS-ROOT');

  const filteredCompanies = clientCompanies.filter(c => 
    (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Group and deduplicate Super Admins by email so each Super Admin appears exactly once
  const superAdminEmails = new Set<string>();
  users.forEach(u => {
    if (isSuperAdminUser(u) && u.email) {
      superAdminEmails.add(u.email.trim().toLowerCase());
    }
  });
  if (user?.email && (user.role === 'super_admin' || isSuperAdmin || isSuperAdminAccount)) {
    superAdminEmails.add(user.email.trim().toLowerCase());
  }

  const uniqueSuperAdminMap = new Map<string, User>();
  users.forEach(u => {
    const emailKey = (u.email || '').trim().toLowerCase();
    if (!emailKey) return;
    if (superAdminEmails.has(emailKey)) {
      if (!uniqueSuperAdminMap.has(emailKey) || (u.created_at && new Date(u.created_at) > new Date(uniqueSuperAdminMap.get(emailKey)!.created_at || 0))) {
        uniqueSuperAdminMap.set(emailKey, { ...u, role: 'super_admin' });
      }
    }
  });
  if (user?.email && (user.role === 'super_admin' || isSuperAdmin || isSuperAdminAccount)) {
    const emailKey = user.email.trim().toLowerCase();
    if (!uniqueSuperAdminMap.has(emailKey)) {
      uniqueSuperAdminMap.set(emailKey, { ...user, role: 'super_admin' });
    }
  }

  const superAdminsList = Array.from(uniqueSuperAdminMap.values());

  const filteredSuperAdmins = superAdminsList.filter(u => 
    (u.username || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCompanyUsers = users.filter(u => {
    const emailKey = (u.email || '').trim().toLowerCase();
    const isSuperAdminEmail = superAdminEmails.has(emailKey);
    return !isSuperAdminUser(u) && !isSuperAdminEmail && (
      (u.username || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.company_id && clientCompanies.find(c => c.id === u.company_id)?.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isSuperAdmin) {
    return (
      <div className="p-12 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 text-red-500 mb-4">
          <Shield size={32} />
        </div>
        <h2 className="text-2xl font-bold text-stone-800">عذراً، لا تملك صلاحية الوصول</h2>
        <p className="text-stone-500">هذه الصفحة مخصصة للمدير العام فقط.</p>
      </div>
    );
  }

  return (
    <div className="p-3 md:p-4 space-y-3" dir="rtl">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-lg md:text-xl font-black text-stone-800">إدارة النظام - المدير العام</h1>
          <p className="text-xs text-stone-500">إدارة الشركات والمستخدمين ومراجعة سلامة البيانات</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-1.5 text-stone-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
            title="تحديث البيانات"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={() => {
              const todayStr = new Date().toISOString().slice(0, 10);
              const endDate = new Date();
              endDate.setDate(endDate.getDate() + 30);
              const defaultEndStr = endDate.toISOString().slice(0, 10);

              setEditingCompany(null);
              setFormData({
                name: '',
                code: '',
                email: '',
                phone: '',
                users_limit: 5,
                transactions_limit: 1000,
                subscription_days: 30,
                subscription_start: todayStr,
                subscription_end: defaultEndStr,
                subscription_expiry: defaultEndStr,
                subscription_plan: 'basic',
                company_status: 'active',
                subscription_status: 'active'
              });
              setShowModal(true);
            }}
            className="flex items-center gap-1.5 bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors shadow-2xs text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة شركة جديدة</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white p-2.5 px-3 rounded-lg border border-stone-200/90 shadow-2xs"
          >
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-lg ${stat.bg} shrink-0`}>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-stone-500 font-semibold truncate leading-tight">{stat.label}</p>
                <p className="text-lg font-black text-stone-800 font-mono leading-none mt-0.5">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-stone-200 shadow-2xs overflow-hidden">
        <div className="border-b border-stone-200/80 bg-stone-50/40">
          <div className="flex p-1 gap-1 overflow-x-auto custom-scrollbar">
            <button
              onClick={() => setActiveTab('super_admins')}
              className={`flex-1 py-1.5 px-2.5 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'super_admins' ? 'bg-purple-600 text-white shadow-2xs' : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>السوبر أدمن</span>
            </button>
            <button
              onClick={() => setActiveTab('companies')}
              className={`flex-1 py-1.5 px-2.5 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'companies' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>الشركات</span>
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex-1 py-1.5 px-2.5 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'users' ? 'bg-blue-600 text-white shadow-2xs' : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>مستخدمين الشركات</span>
            </button>
            <button
               onClick={() => setActiveTab('system')}
               className={`flex-1 py-1.5 px-2.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                 activeTab === 'system' ? 'bg-stone-800 text-white shadow-2xs' : 'text-stone-600 hover:bg-stone-100'
               }`}
             >
               النظام (V2)
             </button>
             <button
                onClick={() => setActiveTab('audit')}
                className={`flex-1 py-1.5 px-2.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'audit' ? 'bg-stone-800 text-white shadow-2xs' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                سجل الرقابة
              </button>
              <button
                onClick={() => setActiveTab('subscriptions')}
                className={`flex-1 py-1.5 px-2.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'subscriptions' ? 'bg-stone-800 text-white shadow-2xs' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                الاشتراكات
              </button>
              <button
                onClick={() => setActiveTab('feature-manager')}
                className={`flex-1 py-1.5 px-2.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'feature-manager' ? 'bg-stone-800 text-white shadow-2xs' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                الميزات
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`flex-1 py-1.5 px-2.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'settings' ? 'bg-stone-800 text-white shadow-2xs' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                إعدادات النظام
              </button>
              <button
                onClick={() => setActiveTab('monitoring')}
                className={`flex-1 py-1.5 px-2.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'monitoring' ? 'bg-stone-800 text-white shadow-2xs' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                المراقبة
              </button>
              <button
                onClick={() => setActiveTab('reports')}
                className={`flex-1 py-1.5 px-2.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'reports' ? 'bg-stone-800 text-white shadow-2xs' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                التقارير الشاملة
              </button>
            {!simplifiedMode && (
              <button
                onClick={() => setActiveTab('logs')}
                className={`flex-1 py-1.5 px-2.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'logs' ? 'bg-stone-800 text-white shadow-2xs' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                سجل العمليات
              </button>
            )}
          </div>
        </div>

        <div className="p-2 px-3 border-b border-stone-200/80 bg-stone-50/50 flex justify-between items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              placeholder="بحث عن شركة، كود، أو بريد إلكتروني..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-8 pl-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          {activeTab === 'users' && (
            <button
              onClick={cleanupOrphanedUsers}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-bold text-sm border border-red-100"
            >
              <Trash2 className="w-4 h-4" />
              <span>حذف المستخدمين غير المرتبطين بشركة</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'companies' && (
            <table className="w-full text-right">
              <thead className="bg-stone-50 border-b border-stone-200/80">
                <tr>
                  <th className="px-2 py-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider">الشركة</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider">الكود</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider">الحالة</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider">آخر نشاط</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider">منذ</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider">تاريخ الإنشاء</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider">بداية الاشتراك</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider">انتهاء الاشتراك</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider">عدد المستخدمين</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider">حجم البيانات المخزنة</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider text-left">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredCompanies.map((company) => {
                  const createdAtStr = formatDateForInput(company.created_at) || 'تأسيسي';
                  const startDateStr = formatDateForInput(company.subscription_start || company.created_at) || '-';
                  const endDateStr = formatDateForInput(company.subscription_end || company.subscription_expiry) || '-';

                  const registeredUsers = users.filter(u => u.company_id === company.id).length;
                  const activeUsersCount = (company as any).active_users_count || registeredUsers;
                  const usersLimit = company.users_limit || 5;

                  const storageDisplay = (company as any).storage_size || (
                    company.id === 'system' ? '1.5 MB' : `${Math.max(12, Math.round(25 + (company.id.charCodeAt(0) % 90)))} KB`
                  );

                  return (
                    <tr key={company.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-stone-100 rounded-lg flex items-center justify-center shrink-0">
                            <Building2 className="w-4 h-4 text-stone-500" />
                          </div>
                          <div>
                            <p className="font-bold text-xs text-stone-900 leading-tight">{company.name}</p>
                            <p className="text-[10px] text-stone-400 font-mono leading-none">{company.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-xs font-mono font-bold text-stone-600">{company.code}</td>
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        {(() => {
                          const status = getSubscriptionStatus(company);
                          const StatusIcon = status.icon;
                          return (
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${status.color}`}>
                              <StatusIcon className="w-3 h-3" />
                              <span>{status.label}</span>
                            </span>
                          );
                        })()}
                      </td>
                      <td className="px-2 py-1 whitespace-nowrap">
                        {(() => {
                          const lastAct = (company as any).last_activity_at;
                          if (!lastAct) {
                            return (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-stone-100 text-stone-500 border border-stone-200 text-[10px] font-bold">
                                <Clock className="w-3 h-3 text-stone-400" />
                                <span>لا يوجد نشاط</span>
                              </span>
                            );
                          }
                          const d = new Date(lastAct);
                          const datePart = d.toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
                          const timePart = d.toLocaleTimeString('ar-EG', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' });
                          return (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold font-mono">
                              <Clock className="w-3 h-3 text-emerald-600" />
                              <span dir="ltr">{datePart}</span>
                              <span className="opacity-40">|</span>
                              <span>{timePart}</span>
                            </span>
                          );
                        })()}
                      </td>
                      <td className="px-2 py-1 whitespace-nowrap">
                        {(() => {
                          const lastAct = (company as any).last_activity_at;
                          if (!lastAct) {
                            return (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-stone-100 text-stone-400 border border-stone-200 text-[10px] font-bold">
                                غير نشط
                              </span>
                            );
                          }
                          const d = new Date(lastAct);
                          const diffMs = Date.now() - d.getTime();
                          const diffHours = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));
                          const diffDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
                          let label = '';
                          let cls = '';
                          if (diffHours < 1) {
                            label = 'نشط الآن';
                            cls = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                          } else if (diffHours < 24) {
                            label = `نشط اليوم (منذ ${diffHours} س)`;
                            cls = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                          } else if (diffDays <= 7) {
                            label = `نشط (منذ ${diffDays} يوم)`;
                            cls = 'bg-teal-50 text-teal-800 border-teal-200';
                          } else if (diffDays <= 30) {
                            label = `منذ ${diffDays} يوم`;
                            cls = 'bg-amber-50 text-amber-800 border-amber-200';
                          } else {
                            label = `خامل منذ ${diffDays} يوم`;
                            cls = 'bg-rose-50 text-rose-800 border-rose-200';
                          }
                          return (
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md border text-[10px] font-bold ${cls}`}>
                              {label}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-[11px] font-mono text-stone-600 font-medium">
                        {createdAtStr}
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-[11px] font-mono text-emerald-700 font-bold">
                        {startDateStr}
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-[11px] font-mono text-amber-700 font-bold">
                        {endDateStr}
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-bold font-mono">
                          <Users className="w-3 h-3 text-blue-500" />
                          <span>{activeUsersCount} / {usersLimit}</span>
                        </span>
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-100 text-[10px] font-bold font-mono">
                          <Database className="w-3 h-3 text-purple-500" />
                          <span>{storageDisplay}</span>
                        </span>
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-left">
                        <div className="flex items-center justify-end gap-1">
                          <button 
                            onClick={() => toggleStatus(company)}
                            className={`p-1 rounded transition-colors ${
                              company.company_status === 'active' ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                            title={company.company_status === 'active' ? 'إيقاف مؤقت' : 'تفعيل'}
                          >
                            {company.company_status === 'active' ? <PauseCircle className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
                          </button>
                          <button 
                            onClick={() => {
                              setEditingCompany(company);
                              const startDate = formatDateForInput(company.subscription_start || company.created_at) || formatDateForInput(new Date());
                              const endDate = formatDateForInput(company.subscription_end || company.subscription_expiry);

                              setFormData({
                                ...company,
                                users_limit: company.users_limit || 5,
                                subscription_start: startDate,
                                subscription_end: endDate,
                                subscription_expiry: endDate
                              });
                              setShowModal(true);
                            }}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                            title="تعديل"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => deleteCompany(company.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {activeTab === 'super_admins' && (
            <>
              <div className="px-3 py-1.5 bg-purple-50/50 border-b border-stone-200/70 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-purple-600" />
                  <h3 className="text-xs font-bold text-purple-900">إدارة المدير العام (Super Admins)</h3>
                  <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold border border-purple-200">
                    {filteredSuperAdmins.length} مدير عام
                  </span>
                </div>
              </div>
              <table className="w-full text-right">
                <thead className="bg-stone-50 border-b border-stone-200/80">
                  <tr>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider">المدير العام</th>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider">الدور الوظيفي</th>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider">كلمة المرور المؤقتة</th>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider">الحالة</th>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider">تاريخ الانضمام</th>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider text-left">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredSuperAdmins.map((u) => (
                    <tr key={u.id} className="hover:bg-purple-50/20 transition-colors">
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-purple-100 rounded-full flex items-center justify-center border border-purple-200 shrink-0">
                            <Shield className="w-3.5 h-3.5 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-bold text-xs text-stone-900 leading-tight">{u.username}</p>
                            <p className="text-[10px] text-stone-400 font-mono leading-none">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                          <Shield className="w-3 h-3" />
                          <span>مدير عام النظام (Super Admin)</span>
                        </span>
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        {u.temp_password ? (
                          <code className="bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded text-[10px] font-mono border border-amber-100 font-bold">
                            {u.temp_password}
                          </code>
                        ) : (
                          <span className="text-[10px] text-stone-400">تم التغيير</span>
                        )}
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {u.status === 'active' ? 'نشط' : 'غير نشط'}
                        </span>
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-[11px] font-mono text-stone-600 font-medium">
                        {u.created_at?.split('T')[0] || 'تأسيسي'}
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-left">
                        <div className="flex items-center justify-end gap-1">
                          {u.temp_password && (
                            <button 
                              onClick={() => handleResendEmail(u)}
                              className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
                              title="إرسال بيانات الدخول"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          )}
                          <button 
                            onClick={() => handleOpenResetPasswordModal(u)}
                            className="p-1 text-amber-600 hover:bg-amber-50 rounded transition-colors"
                            title="إعادة تعيين كلمة المرور"
                          >
                            <Key className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {activeTab === 'users' && (
            <>
              <div className="px-3 py-1.5 bg-stone-50 border-b border-stone-200/70 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-bold text-stone-700">إدارة مستخدمي الشركات</h3>
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold border border-blue-200">
                    {filteredCompanyUsers.length} مستخدم
                  </span>
                </div>
                <button
                  onClick={cleanupOrphanedUsers}
                  className="flex items-center gap-1 text-[11px] font-bold text-red-600 hover:bg-red-50 px-2 py-1 rounded transition-all border border-red-100"
                  title="حذف المستخدمين غير المرتبطين بشركة"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>تنظيف المستخدمين اليتامى</span>
                </button>
              </div>

              <table className="w-full text-right">
                <thead className="bg-stone-50 border-b border-stone-200/80">
                  <tr>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider">المستخدم</th>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider">الشركة</th>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider">الدور</th>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider">كلمة المرور المؤقتة</th>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider">الحالة</th>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider">تاريخ الانضمام</th>
                    <th className="px-3 py-2 text-[11px] font-bold text-stone-500 uppercase tracking-wider text-left">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredCompanyUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-stone-100 rounded-full flex items-center justify-center shrink-0">
                            <Users className="w-4 h-4 text-stone-400" />
                          </div>
                          <div>
                            <p className="font-bold text-xs text-stone-900 leading-tight">{u.username}</p>
                            <p className="text-[10px] text-stone-400 font-mono leading-none">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-xs font-bold text-stone-700">
                        {companies.find(c => c.id === u.company_id)?.name || 'N/A'}
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.role === 'admin' ? 'bg-blue-100 text-blue-800' :
                          u.role === 'manager' ? 'bg-amber-100 text-amber-800' :
                          'bg-stone-100 text-stone-800'
                        }`}>
                          {u.role === 'admin' ? 'مدير شركة' : u.role === 'manager' ? 'مشرف' : 'مستخدم'}
                        </span>
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        {u.temp_password ? (
                          <code className="bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded text-[10px] font-mono border border-amber-100 font-bold">
                            {u.temp_password}
                          </code>
                        ) : (
                          <span className="text-[10px] text-stone-400">تم التغيير</span>
                        )}
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {u.status === 'active' ? 'نشط' : 'غير نشط'}
                        </span>
                      </td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-[11px] font-mono text-stone-600 font-medium">{u.created_at?.split('T')[0] || 'N/A'}</td>
                      <td className="px-3 py-1.5 whitespace-nowrap text-left">
                        <div className="flex items-center justify-end gap-1">
                          {u.temp_password && (
                            <button 
                              onClick={() => handleResendEmail(u)}
                              className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
                              title="إرسال بيانات الدخول"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          )}
                          <button 
                            onClick={() => handleOpenResetPasswordModal(u)}
                            className="p-1 text-amber-600 hover:bg-amber-50 rounded transition-colors"
                            title="إعادة تعيين كلمة المرور"
                          >
                            <Key className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => {
                              setEditingUser(u);
                              setShowUserRoleModal(true);
                            }}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                            title="تعديل الدور"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => deleteUser(u.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {activeTab === 'logs' && (
            <div className="divide-y divide-stone-100">
              {logs.length === 0 ? (
                <div className="p-8 text-center text-stone-400">
                  <History className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p className="text-xs">لا توجد عمليات مسجلة حالياً</p>
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="p-2.5 px-3 hover:bg-stone-50/80 transition-colors flex items-start gap-2.5">
                    <div className={`p-1.5 rounded-lg shrink-0 ${
                      log.action.includes('حذف') ? 'bg-red-50 text-red-500' : 
                      log.action.includes('إضافة') ? 'bg-emerald-50 text-emerald-500' : 
                      'bg-blue-50 text-blue-500'
                    }`}>
                      <History className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-xs text-stone-900">{log.action}</p>
                          <span className="text-[9px] px-1.5 py-0.2 bg-stone-100 text-stone-600 rounded-full font-bold">
                            {companies.find(c => c.id === log.company_id)?.name || 'نظام'}
                          </span>
                        </div>
                        <span className="text-[10px] text-stone-400 font-mono shrink-0">{new Date(log.created_at).toLocaleString('ar-EG')}</span>
                      </div>
                      <p className="text-xs text-stone-600 mt-0.5">{log.details}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-[10px] text-stone-400 flex items-center gap-1 font-mono">
                          <Users className="w-3 h-3" /> {log.username}
                        </span>
                        <span className="text-[10px] text-stone-400 flex items-center gap-1 font-mono">
                          <Hash className="w-3 h-3" /> {log.company_id}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'system' && (
             <div className="p-3 md:p-4 space-y-3">
               <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl space-y-2">
                 <div className="flex flex-wrap items-center justify-between gap-3">
                   <div className="flex items-center gap-3">
                     <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${config?.maintenance_mode ? 'bg-red-500 text-white animate-pulse' : 'bg-emerald-500 text-white'}`}>
                       <Hammer size={18} />
                     </div>
                     <div>
                       <h3 className="text-sm font-black text-stone-900">وضع الصيانة الطارئ</h3>
                       <p className="text-xs text-stone-500 font-semibold">عند التفعيل، يتم منع جميع المستخدمين من الدخول عدا الـ Super Admin</p>
                     </div>
                   </div>
                   <button 
                     onClick={handleMaintenanceToggle}
                     className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all shadow-2xs ${
                       config?.maintenance_mode 
                       ? 'bg-emerald-500 text-white hover:bg-emerald-600' 
                       : 'bg-red-500 text-white hover:bg-red-600'
                     }`}
                   >
                     {config?.maintenance_mode ? 'إيقاف وضع الصيانة' : 'تفعيل وضع الصيانة'}
                   </button>
                 </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="p-3.5 bg-zinc-900 rounded-xl text-white space-y-2.5">
                    <div className="flex items-center gap-2 text-emerald-400">
                      <ShieldCheck size={16} />
                      <span className="font-black uppercase tracking-wider text-[11px]">V2 Security Cluster</span>
                    </div>
                    <h4 className="text-sm font-black">أدوات النزاهة والتعافي</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                      فحص شامل للمنظومة، كشف الاختلالات المحاسبية، وتصحيح القيود المزدوجة التالفة.
                    </p>
                    <div className="pt-1 flex flex-col sm:flex-row gap-2">
                      <button 
                        onClick={async () => {
                          if (!window.confirm('بدء فحص النظام العميق؟')) return;
                          try {
                            const res = await fetch('/api/erp/system/check', {
                              headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token')}` }
                            });
                            const data = await res.json();
                            alert(`نتائج الفحص: ${JSON.stringify(data)}`);
                          } catch (err: any) {
                            alert('فشل الفحص: ' + err.message);
                          }
                        }}
                        className="flex-1 py-1.5 px-3 bg-zinc-800 border border-zinc-700 rounded-lg text-xs font-bold hover:bg-zinc-700 transition-all flex items-center justify-center gap-1.5"
                      >
                        <ShieldCheck size={14} />
                        تشغيل فحص النظام
                      </button>
                      <button 
                         onClick={async () => {
                           if (!window.confirm('هل أنت متأكد من تشغيل أدوات الإصلاح التلقائي؟ قد يتسبب ذلك في إعادة تهيئة بعض الجداول المفقودة.')) return;
                           try {
                             const res = await fetch('/api/erp/system/fix', {
                               method: 'POST',
                               headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token')}` }
                             });
                             const data = await res.json();
                             alert(`تم اكتمال الإصلاح: ${data.message || 'نجاح'}`);
                             fetchData();
                           } catch (err: any) {
                             alert('فشل الإصلاح: ' + err.message);
                           }
                         }}
                         className="flex-1 py-1.5 px-3 bg-emerald-600/20 border border-emerald-600/30 text-emerald-400 rounded-lg text-xs font-bold hover:bg-emerald-600/30 transition-all flex items-center justify-center gap-1.5"
                       >
                         <Hammer size={14} />
                         إصلاح أخطاء النظام
                       </button>
                    </div>
                  </div>

                  <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2.5">
                    <div className="flex items-center gap-2 text-blue-500">
                      <RefreshCw size={16} />
                      <span className="font-black uppercase tracking-wider text-[11px]">System Backups</span>
                    </div>
                    <h4 className="text-sm font-black text-stone-900">النسخ الاحتياطي</h4>
                    <p className="text-xs text-stone-500 leading-relaxed font-medium">
                      إدارة النسخ الاحتياطية للنظام بالكامل والقدرة على الاستعادة السريعة في حالات الكوارث.
                    </p>
                    <button 
                      onClick={() => {
                        const navEvent = new CustomEvent('navigate-to', { detail: { page: 'backup_restore' } });
                        window.dispatchEvent(navEvent);
                      }}
                      className="w-full py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-bold hover:border-stone-400 transition-all text-stone-900 shadow-2xs"
                    >
                      إدارة المستودع السحابي
                    </button>
                  </div>
               </div>
             </div>
          )}

          {activeTab === 'audit' && (
            <div className="p-2.5">
              <div className="mb-2 flex justify-between items-center">
                <h3 className="text-xs font-black text-stone-900 flex items-center gap-1.5">
                  <Activity size={16} className="text-emerald-500" />
                  سجل الرقابة الصارم (Audit Trail)
                </h3>
                <div className="flex gap-1.5">
                   <button className="p-1 text-stone-400 hover:bg-stone-50 rounded"><Filter size={16}/></button>
                   <button onClick={fetchData} className="p-1 text-stone-400 hover:bg-stone-50 rounded"><RefreshCw size={16}/></button>
                </div>
              </div>

              <div className="space-y-2">
                {auditLogs.length === 0 ? (
                  <div className="px-6 py-10 text-center">
                    <div className="w-12 h-12 bg-stone-50 border border-dashed border-stone-200 rounded-full flex items-center justify-center mx-auto mb-2 text-stone-300">
                      <Settings size={24} className="animate-spin-slow" />
                    </div>
                    <p className="text-stone-400 font-bold text-xs">لا توجد سجلات رقابة حالياً لنسخة V2</p>
                  </div>
                ) : (
                  <div className="border border-stone-100 rounded-xl overflow-hidden">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-stone-50 border-b border-stone-100 text-[11px]">
                        <tr>
                          <th className="px-3 py-2 font-black text-stone-500 tracking-tighter">التوقيت</th>
                          <th className="px-3 py-2 font-black text-stone-500 tracking-tighter">المستخدم</th>
                          <th className="px-3 py-2 font-black text-stone-500 tracking-tighter">الإجراء</th>
                          <th className="px-3 py-2 font-black text-stone-500 tracking-tighter">الخطورة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-50">
                        {auditLogs.map((alog) => (
                          <tr key={alog.id} className="hover:bg-amber-50/30 transition-colors">
                            <td className="px-3 py-1.5 font-mono text-[10px] text-stone-400">
                               <div className="flex items-center gap-1.5">
                                 <Clock size={11} />
                                 {new Date(alog.created_at).toLocaleString()}
                               </div>
                            </td>
                            <td className="px-3 py-1.5">
                               <div className="font-bold text-xs text-stone-900">{alog.user_email}</div>
                               <div className="text-[9px] text-stone-400 font-mono">{alog.user_id}</div>
                            </td>
                            <td className="px-3 py-1.5">
                               <span className="font-bold text-zinc-900 bg-stone-100 px-1.5 py-0.5 rounded text-[10px] uppercase">
                                 {alog.action.replace(/_/g, ' ')}
                               </span>
                            </td>
                            <td className="px-3 py-1.5">
                               <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                 alog.severity === 'critical' ? 'bg-red-500 text-white' : 
                                 alog.severity === 'warning' ? 'bg-amber-500 text-white' : 
                                 'bg-blue-500 text-white'
                               }`}>
                                 {alog.severity}
                               </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'subscriptions' && (
            <SubscriptionsTab companies={companies} />
          )}

          {activeTab === 'feature-manager' && (
            <FeatureManagerTab companies={companies} users={users} />
          )}

          {activeTab === 'settings' && (
            <div className="p-6 text-center text-stone-500">
              <Settings className="w-8 h-8 mx-auto mb-2 text-stone-300" />
              <h3 className="text-sm font-bold mb-1">إعدادات النظام العامة</h3>
              <p className="text-xs">يتم تحميل إعدادات النظام...</p>
            </div>
          )}

          {activeTab === 'monitoring' && (
            <MonitoringAuditTab companies={companies} />
          )}

          {activeTab === 'reports' && (
            <div className="p-6 text-center text-stone-500">
              <Globe className="w-8 h-8 mx-auto mb-2 text-stone-300" />
              <h3 className="text-sm font-bold mb-1">التقارير الشاملة</h3>
              <p className="text-xs">يتم تحميل التقارير الشاملة...</p>
            </div>
          )}
        </div>
      </div>

      {/* Temporary Password Modal */}
      {showTempPasswordModal && tempPasswordData && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-zinc-900/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 animate-in zoom-in-95 duration-200 text-right">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-emerald-500/20">
                <Lock size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-zinc-900">{tempPasswordData.title || 'بيانات الدخول'}</h3>
                <p className="text-xs text-zinc-500 font-bold">يرجى تزويد المستخدم ببيانات الدخول التالية</p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase mb-1">البريد الإلكتروني</p>
                  <p className="font-mono font-bold text-zinc-900 select-all">{tempPasswordData.email}</p>
                </div>
              </div>
              <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase mb-1">كلمة المرور المؤقتة</p>
                  <p className="font-mono font-bold text-emerald-600 select-all text-base">{tempPasswordData.password}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(tempPasswordData.password);
                    setCopiedPassword(true);
                    setTimeout(() => setCopiedPassword(false), 2000);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-bold transition-all shadow-sm"
                >
                  {copiedPassword ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  <span>{copiedPassword ? 'تم النسخ!' : 'نسخ'}</span>
                </button>
              </div>
            </div>

            <PasswordRequirementsCard />

            <div className="mt-6">
              <button 
                onClick={() => setShowTempPasswordModal(false)}
                className="w-full py-3.5 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all shadow-md"
              >
                فهمت، إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetPasswordModal && resetPasswordUser && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-zinc-900/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 animate-in zoom-in-95 duration-200 text-right">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-amber-500/20">
                <Key size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-zinc-900">تعيين كلمة المرور</h3>
                <p className="text-xs text-zinc-500 font-mono font-bold truncate max-w-[260px]">{resetPasswordUser.email}</p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-stone-700">كلمة المرور الجديدة</label>
                  <button
                    type="button"
                    onClick={() => setResetPasswordValue(generateStrongPassword())}
                    className="text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1"
                  >
                    <Sparkles size={12} />
                    <span>توليد كلمة سر عشوائية</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showResetPasswordInput ? "text" : "password"}
                    value={resetPasswordValue}
                    onChange={(e) => setResetPasswordValue(e.target.value)}
                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl font-mono font-bold text-stone-900 pl-10 focus:ring-2 focus:ring-amber-500/20 outline-none"
                    placeholder="User@2026"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPasswordInput(!showResetPasswordInput)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                  >
                    {showResetPasswordInput ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <PasswordRequirementsCard />
            </div>

            <div className="flex gap-3">
              <button 
                type="button"
                onClick={() => {
                  setShowResetPasswordModal(false);
                  setResetPasswordUser(null);
                }}
                disabled={savingResetPassword}
                className="flex-1 py-3 bg-zinc-100 text-zinc-600 rounded-xl font-bold hover:bg-zinc-200 transition-all text-sm"
              >
                إلغاء
              </button>
              <button 
                type="button"
                onClick={confirmResetPassword}
                disabled={savingResetPassword || !resetPasswordValue}
                className="flex-1 py-3 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-700 transition-all shadow-md shadow-amber-600/20 text-sm disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {savingResetPassword ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>جاري الحفظ...</span>
                  </>
                ) : (
                  <span>حفظ كلمة المرور</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manager Change Modal (Edit Company Manager) */}
      {showManagerChangeModal && managerChangeState && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-7 animate-in zoom-in-95 duration-200 text-right space-y-5 border border-stone-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-3.5 pb-4 border-b border-stone-100">
              <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-emerald-500/20">
                <UserCheck size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-stone-900">تعديل مدير الشركة</h3>
                <p className="text-xs text-stone-500 font-bold">{editingCompany?.name}</p>
              </div>
            </div>

            {/* Email comparison card */}
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-stone-50 rounded-2xl border border-stone-200/80">
              <div>
                <p className="text-[10px] text-stone-400 font-bold uppercase mb-0.5">المدير الحالي</p>
                <p className="text-xs font-mono font-bold text-stone-700 truncate" title={managerChangeState.oldEmail || 'لا يوجد'}>
                  {managerChangeState.oldEmail || 'لا يوجد مدير سابق'}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-emerald-600 font-bold uppercase mb-0.5">المدير الجديد</p>
                <p className="text-xs font-mono font-bold text-emerald-700 truncate" title={managerChangeState.newEmail}>
                  {managerChangeState.newEmail}
                </p>
              </div>
            </div>

            {/* Case 1: New manager is already in system */}
            {managerChangeState.existsInSystem ? (
              <div className="p-4 bg-emerald-50/90 border border-emerald-200 rounded-2xl space-y-1.5 text-emerald-950">
                <div className="flex items-center gap-2 font-bold text-xs text-emerald-800">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>المستخدم مسجل مسبقاً في النظام</span>
                </div>
                <p className="text-[11px] text-emerald-800/90 leading-relaxed font-medium">
                  تم العثور على حساب نشط لهذا البريد الإلكتروني في النظام. سيتم ربطه بهذه الشركة كمدير، مع الاعتماد على كلمة مروره الحالية بدون تغيير.
                </p>
              </div>
            ) : (
              /* Case 2: New manager is NOT registered -> ask for password */
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                    <Key size={14} className="text-amber-600" />
                    <span>تعيين كلمة المرور للمدير الجديد:</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setManagerChangeState({ ...managerChangeState, newPassword: generateStrongPassword() })}
                    className="text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1"
                  >
                    <Sparkles size={12} />
                    <span>توليد كلمة سر</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showNewManagerPassword ? "text" : "password"}
                    value={managerChangeState.newPassword}
                    onChange={(e) => setManagerChangeState({ ...managerChangeState, newPassword: e.target.value })}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl font-mono font-bold text-stone-900 pl-10 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    placeholder="User@2026"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewManagerPassword(!showNewManagerPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                  >
                    {showNewManagerPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <PasswordRequirementsCard />
              </div>
            )}

            {/* Previous manager action choice */}
            <div className="space-y-2.5 pt-2 border-t border-stone-100">
              <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                <UserX size={14} className="text-amber-600" />
                <span>ما هو الإجراء المطلوب اتخاذه بشأن المدير السابق{managerChangeState.previousManager ? ` (${managerChangeState.previousManager.email})` : ''}؟</span>
              </label>

              <div className="space-y-2">
                <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  managerChangeState.previousManagerAction === 'deactivate' 
                    ? 'border-amber-500 bg-amber-50/70 shadow-sm' 
                    : 'border-stone-200 hover:bg-stone-50'
                }`}>
                  <input
                    type="radio"
                    name="prevManagerAction"
                    value="deactivate"
                    checked={managerChangeState.previousManagerAction === 'deactivate'}
                    onChange={() => setManagerChangeState({ ...managerChangeState, previousManagerAction: 'deactivate' })}
                    className="mt-1 text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <p className="text-xs font-bold text-stone-900">جعله غير نشط (موصى به)</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">تعطيل حسابه لمنعه من الدخول مع الحفاظ على كافة العمليات والفواتير المنسوبة إليه.</p>
                  </div>
                </label>

                <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  managerChangeState.previousManagerAction === 'keep' 
                    ? 'border-blue-500 bg-blue-50/70 shadow-sm' 
                    : 'border-stone-200 hover:bg-stone-50'
                }`}>
                  <input
                    type="radio"
                    name="prevManagerAction"
                    value="keep"
                    checked={managerChangeState.previousManagerAction === 'keep'}
                    onChange={() => setManagerChangeState({ ...managerChangeState, previousManagerAction: 'keep' })}
                    className="mt-1 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <p className="text-xs font-bold text-stone-900">استمرار المدير السابق</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">إبقاء حسابه نشطاً داخل مستخدمي الشركة بصلاحية مسؤول.</p>
                  </div>
                </label>

                <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  managerChangeState.previousManagerAction === 'delete' 
                    ? 'border-red-500 bg-red-50/70 shadow-sm' 
                    : 'border-stone-200 hover:bg-stone-50'
                }`}>
                  <input
                    type="radio"
                    name="prevManagerAction"
                    value="delete"
                    checked={managerChangeState.previousManagerAction === 'delete'}
                    onChange={() => setManagerChangeState({ ...managerChangeState, previousManagerAction: 'delete' })}
                    className="mt-1 text-red-600 focus:ring-red-500"
                  />
                  <div>
                    <p className="text-xs font-bold text-red-900">حذفه تماماً</p>
                    <p className="text-[11px] text-red-600 mt-0.5">حذف حساب المدير السابق نهائياً من مستخدمي الشركة.</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex gap-3 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => {
                  setShowManagerChangeModal(false);
                  setManagerChangeState(null);
                }}
                disabled={savingManagerChange}
                className="flex-1 py-3 text-stone-600 hover:bg-stone-100 rounded-xl transition-colors font-bold text-sm"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={confirmManagerChange}
                disabled={savingManagerChange}
                className="flex-1 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-600/20 font-bold text-sm flex items-center justify-center gap-2"
              >
                {savingManagerChange ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>جاري التطبيق...</span>
                  </>
                ) : (
                  <span>تأكيد وتطبيق التعديلات</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-zinc-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black text-zinc-900 mb-4">تأكيد حذف الشركة</h3>
            <p className="text-zinc-500 mb-8 font-bold">هل أنت متأكد من حذف هذه الشركة؟ سيتم حذف جميع البيانات المرتبطة بها بما في ذلك جميع المستخدمين. لا يمكن التراجع عن هذا الإجراء.</p>
            
            <div className="flex gap-4">
              <button 
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setCompanyToDelete(null);
                }}
                className="flex-1 py-4 bg-zinc-100 text-zinc-600 rounded-2xl font-bold hover:bg-zinc-200 transition-all"
              >
                إلغاء
              </button>
              <button 
                onClick={confirmDeleteCompany}
                className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/20"
              >
                حذف نهائي
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Role Modal */}
      {showUserRoleModal && editingUser && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-zinc-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center text-white">
                <Shield size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-zinc-900">تعديل دور المستخدم</h3>
                <p className="text-xs text-zinc-500 font-bold">{editingUser.username}</p>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-400 uppercase">الشركة المرتبطة</label>
                <select
                  value={editingUser.company_id || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, company_id: e.target.value })}
                  className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-2xl font-bold text-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="">غير مرتبط بشركة</option>
                  {companies.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-400 uppercase">الدور الوظيفي</label>
                <div className="grid grid-cols-1 gap-3">
                  <button
                    onClick={() => updateUserRole(editingUser.id, 'super_admin', editingUser.company_id)}
                    className={`w-full p-4 rounded-2xl border-2 transition-all text-right flex items-center justify-between ${
                      editingUser.role === 'super_admin' ? 'border-purple-500 bg-purple-50' : 'border-zinc-100 hover:border-zinc-200'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-zinc-900">مدير عام للنظام</p>
                      <p className="text-xs text-zinc-500">كامل الصلاحيات على كل الشركات وإدارة الاشتراكات</p>
                    </div>
                    {editingUser.role === 'super_admin' && <CheckCircle2 className="text-purple-500" />}
                  </button>

                  <button
                    onClick={() => updateUserRole(editingUser.id, 'admin', editingUser.company_id)}
                    className={`w-full p-4 rounded-2xl border-2 transition-all text-right flex items-center justify-between ${
                      editingUser.role === 'admin' ? 'border-emerald-500 bg-emerald-50' : 'border-zinc-100 hover:border-zinc-200'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-zinc-900">مدير</p>
                      <p className="text-xs text-zinc-500">صلاحيات كاملة داخل الشركة</p>
                    </div>
                    {editingUser.role === 'admin' && <CheckCircle2 className="text-emerald-500" />}
                  </button>

                  <button
                    onClick={() => updateUserRole(editingUser.id, 'manager', editingUser.company_id)}
                    className={`w-full p-4 rounded-2xl border-2 transition-all text-right flex items-center justify-between ${
                      editingUser.role === 'manager' ? 'border-emerald-500 bg-emerald-50' : 'border-zinc-100 hover:border-zinc-200'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-zinc-900">مشرف</p>
                      <p className="text-xs text-zinc-500">صلاحيات متوسطة</p>
                    </div>
                    {editingUser.role === 'manager' && <CheckCircle2 className="text-emerald-500" />}
                  </button>

                  <button
                    onClick={() => updateUserRole(editingUser.id, 'user', editingUser.company_id)}
                    className={`w-full p-4 rounded-2xl border-2 transition-all text-right flex items-center justify-between ${
                      editingUser.role === 'user' ? 'border-emerald-500 bg-emerald-50' : 'border-zinc-100 hover:border-zinc-200'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-zinc-900">مستخدم عادي</p>
                      <p className="text-xs text-zinc-500">صلاحيات محدودة حسب التخصيص</p>
                    </div>
                    {editingUser.role === 'user' && <CheckCircle2 className="text-emerald-500" />}
                  </button>
                </div>
              </div>
            </div>

            <button 
              onClick={() => {
                setShowUserRoleModal(false);
                setEditingUser(null);
              }}
              className="w-full py-4 bg-zinc-100 text-zinc-600 rounded-2xl font-bold hover:bg-zinc-200 transition-all"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-stone-200 flex justify-between items-center bg-stone-50">
                <h2 className="text-xl font-bold text-stone-800">
                  {editingCompany ? 'تعديل إعدادات الشركة' : 'إضافة شركة جديدة'}
                </h2>
                <button 
                  onClick={() => setShowModal(false)}
                  className="p-2 text-stone-400 hover:text-stone-600 rounded-lg hover:bg-stone-100 transition-colors"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <Building2 className="w-4 h-4" /> اسم الشركة
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <Hash className="w-4 h-4" /> كود الشركة
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <Mail className="w-4 h-4" /> البريد الإلكتروني للمدير
                    </label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <Phone className="w-4 h-4" /> رقم الهاتف
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                  </div>

                  {/* 1. تاريخ الإنشاء (تلقائي ولا يمكن تغييره) */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-stone-400" /> تاريخ الإنشاء (تلقائي)
                    </label>
                    <input
                      disabled
                      readOnly
                      type="text"
                      value={editingCompany?.created_at ? new Date(editingCompany.created_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }) : 'تلقائي عند الحفظ'}
                      className="w-full px-4 py-2 bg-stone-100 border border-stone-200 rounded-lg text-stone-500 font-bold cursor-not-allowed outline-none"
                    />
                  </div>

                  {/* 2. عدد المستخدمين المسموح به */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <Users className="w-4 h-4 text-blue-600" /> عدد المستخدمين
                    </label>
                    <input
                      required
                      type="number"
                      min="1"
                      value={formData.users_limit || 5}
                      onChange={(e) => setFormData({ ...formData, users_limit: parseInt(e.target.value) || 1 })}
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none font-bold"
                    />
                  </div>

                  {/* 3. تاريخ بداية الاشتراك */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-emerald-600" /> تاريخ بداية الاشتراك
                    </label>
                    <input
                      required
                      type="date"
                      value={formatDateForInput(formData.subscription_start)}
                      onChange={(e) => {
                        const newStart = e.target.value;
                        const days = Number(formData.subscription_days) || 30;
                        const d = new Date(newStart);
                        d.setDate(d.getDate() + days);
                        const newEnd = formatDateForInput(d);
                        setFormData({
                          ...formData,
                          subscription_start: newStart,
                          subscription_end: newEnd,
                          subscription_expiry: newEnd
                        });
                      }}
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none font-bold"
                    />
                  </div>

                  {/* 4. تاريخ انتهاء الاشتراك */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-600" /> تاريخ انتهاء الاشتراك
                    </label>
                    <input
                      required
                      type="date"
                      value={formatDateForInput(formData.subscription_end || formData.subscription_expiry)}
                      onChange={(e) => setFormData({ ...formData, subscription_end: e.target.value, subscription_expiry: e.target.value })}
                      className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none font-bold"
                    />
                  </div>
                </div>

                {!editingCompany && (
                  <div className="space-y-3 p-4 bg-stone-50 rounded-2xl border border-stone-200/80">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                        <Key className="w-4 h-4 text-emerald-600" /> كلمة مرور المدير الافتراضية
                      </label>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, manager_password: generateStrongPassword() } as any)}
                        className="text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1"
                      >
                        <Sparkles size={12} />
                        <span>توليد كلمة سر</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="User@2026 (اتركها فارغة للتوليد التلقائي)"
                      value={(formData as any).manager_password || ''}
                      onChange={(e) => setFormData({ ...formData, manager_password: e.target.value } as any)}
                      className="w-full px-4 py-2 bg-white border border-stone-200 rounded-lg font-mono font-bold text-stone-900 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                    <PasswordRequirementsCard />
                  </div>
                )}

                {!editingCompany && (
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="sendEmail"
                      checked={sendEmailOnCreate}
                      onChange={(e) => setSendEmailOnCreate(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 border-stone-300 rounded focus:ring-emerald-500"
                    />
                    <label htmlFor="sendEmail" className="text-sm text-stone-700">إرسال بيانات الدخول تلقائياً للبريد الإلكتروني</label>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-6 border-t border-stone-200">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-6 py-2 text-stone-600 hover:bg-stone-100 rounded-lg transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
                  >
                    {editingCompany ? 'حفظ التعديلات' : 'إضافة الشركة'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 1. Manager Change Confirmation Modal */}
      <AnimatePresence>
        {showManagerChangeModal && managerChangeState && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-7 space-y-6 border border-stone-200 text-right overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center font-black">
                    <ArrowLeftRight size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-stone-900">تغيير مدير الشركة</h3>
                    <p className="text-xs text-stone-500 font-bold mt-0.5">تحديث بريد المدير وإدارة صلاحيات المدير السابق</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowManagerChangeModal(false)}
                  className="p-2 text-stone-400 hover:text-stone-600 rounded-xl hover:bg-stone-100 transition-colors"
                >
                  <XCircle size={22} />
                </button>
              </div>

              {/* Previous Manager Action */}
              <div className="space-y-3">
                <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200/80">
                  <div className="text-xs font-bold text-stone-500">المدير السابق الحالي:</div>
                  <div className="font-mono text-sm font-black text-stone-800 mt-1 flex items-center gap-2">
                    <Mail size={15} className="text-stone-400" />
                    <span>{managerChangeState.oldEmail}</span>
                  </div>
                </div>

                <label className="block text-xs font-bold text-stone-700">ما الإجراء المطلوب للمدير السابق؟</label>
                <div className="space-y-2">
                  <label className={`flex items-center justify-between p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                    managerChangeState.previousManagerAction === 'deactivate' 
                      ? 'border-amber-500 bg-amber-50/60' 
                      : 'border-stone-200 hover:bg-stone-50'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <UserX size={18} className="text-amber-600 shrink-0" />
                      <div>
                        <div className="text-xs font-black text-stone-900">تعطيل حساب المدير السابق (غير نشط)</div>
                        <div className="text-[11px] text-stone-500">يظل حسابه مسجلاً ولكن يتم تعطيل دخوله لحين الحاجة.</div>
                      </div>
                    </div>
                    <input 
                      type="radio" 
                      name="prevManagerAction" 
                      value="deactivate"
                      checked={managerChangeState.previousManagerAction === 'deactivate'}
                      onChange={() => setManagerChangeState({ ...managerChangeState, previousManagerAction: 'deactivate' })}
                      className="text-amber-600 focus:ring-amber-500"
                    />
                  </label>

                  <label className={`flex items-center justify-between p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                    managerChangeState.previousManagerAction === 'keep' 
                      ? 'border-emerald-500 bg-emerald-50/60' 
                      : 'border-stone-200 hover:bg-stone-50'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <UserCheck size={18} className="text-emerald-600 shrink-0" />
                      <div>
                        <div className="text-xs font-black text-stone-900">إبقاء المدير السابق نشطاً</div>
                        <div className="text-[11px] text-stone-500">يظل حسابه نشطاً ومتاحاً ضمن مستخدمي الشركة.</div>
                      </div>
                    </div>
                    <input 
                      type="radio" 
                      name="prevManagerAction" 
                      value="keep"
                      checked={managerChangeState.previousManagerAction === 'keep'}
                      onChange={() => setManagerChangeState({ ...managerChangeState, previousManagerAction: 'keep' })}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                  </label>

                  <label className={`flex items-center justify-between p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                    managerChangeState.previousManagerAction === 'delete' 
                      ? 'border-red-500 bg-red-50/60' 
                      : 'border-stone-200 hover:bg-stone-50'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <Trash2 size={18} className="text-red-600 shrink-0" />
                      <div>
                        <div className="text-xs font-black text-stone-900">حذف المدير السابق نهائياً من الشركة</div>
                        <div className="text-[11px] text-stone-500">حذف الحساب بشكل دائم من مستخدمي الشركة.</div>
                      </div>
                    </div>
                    <input 
                      type="radio" 
                      name="prevManagerAction" 
                      value="delete"
                      checked={managerChangeState.previousManagerAction === 'delete'}
                      onChange={() => setManagerChangeState({ ...managerChangeState, previousManagerAction: 'delete' })}
                      className="text-red-600 focus:ring-red-500"
                    />
                  </label>
                </div>
              </div>

              {/* New Manager Details */}
              <div className="space-y-3 pt-2 border-t border-stone-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-500">المدير الجديد:</span>
                  <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    {managerChangeState.newEmail}
                  </span>
                </div>

                {managerChangeState.existsInSystem ? (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl space-y-1.5 text-blue-900">
                    <div className="font-bold text-xs flex items-center gap-2 text-blue-800">
                      <CheckCircle2 size={16} className="text-blue-600" />
                      <span>المستخدم مسجل مسبقاً في النظام</span>
                    </div>
                    <p className="text-xs text-blue-700 leading-relaxed font-medium">
                      هذا البريد مسجل بالفعل في النظام. سيتم ربطه بالشركة مباشرة كمدير عام مع الاحتفاظ بكلمة مروره الحالية دون تعديل.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                        <Key size={14} className="text-emerald-600" />
                        <span>تعيين كلمة المرور للمدير الجديد:</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setManagerChangeState({ ...managerChangeState, newPassword: generateStrongPassword() })}
                        className="text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1 hover:underline"
                      >
                        <Sparkles size={12} />
                        <span>توليد تلقائي</span>
                      </button>
                    </div>
                    <div className="relative">
                      <input 
                        type={showNewManagerPassword ? "text" : "password"}
                        value={managerChangeState.newPassword}
                        onChange={(e) => setManagerChangeState({ ...managerChangeState, newPassword: e.target.value })}
                        className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl font-mono font-bold text-stone-800 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none pr-10"
                        placeholder="User@2026"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewManagerPassword(!showNewManagerPassword)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                      >
                        {showNewManagerPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <PasswordRequirementsCard />
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowManagerChangeModal(false)}
                  className="flex-1 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-2xl font-bold transition-all text-sm"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  disabled={savingManagerChange || (!managerChangeState.existsInSystem && (!managerChangeState.newPassword || managerChangeState.newPassword.length < 6))}
                  onClick={confirmManagerChange}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold transition-all shadow-lg shadow-emerald-600/20 text-sm disabled:opacity-50"
                >
                  {savingManagerChange ? 'جاري الحفظ...' : 'تأكيد وتطبيق التغييرات'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Reset Password Modal */}
      <AnimatePresence>
        {showResetPasswordModal && resetPasswordUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-7 space-y-6 border border-stone-200 text-right overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center font-black">
                    <Key size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-stone-900">إعادة تعيين كلمة المرور</h3>
                    <p className="text-xs text-stone-500 font-bold mt-0.5">{resetPasswordUser.email || resetPasswordUser.username}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowResetPasswordModal(false)}
                  className="p-2 text-stone-400 hover:text-stone-600 rounded-xl hover:bg-stone-100 transition-colors"
                >
                  <XCircle size={22} />
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-stone-700">كلمة المرور الجديدة:</label>
                  <button
                    type="button"
                    onClick={() => setResetPasswordValue(generateStrongPassword())}
                    className="text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1 hover:underline"
                  >
                    <Sparkles size={12} />
                    <span>توليد تلقائي</span>
                  </button>
                </div>
                <div className="relative">
                  <input 
                    type={showResetPasswordInput ? "text" : "password"}
                    value={resetPasswordValue}
                    onChange={(e) => setResetPasswordValue(e.target.value)}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl font-mono font-bold text-stone-800 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none pr-10"
                    placeholder="User@2026"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPasswordInput(!showResetPasswordInput)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                  >
                    {showResetPasswordInput ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <PasswordRequirementsCard />
              </div>

              <div className="flex gap-3 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowResetPasswordModal(false)}
                  className="flex-1 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-2xl font-bold transition-all text-sm"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  disabled={savingResetPassword || !resetPasswordValue || resetPasswordValue.length < 6}
                  onClick={confirmResetPassword}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold transition-all shadow-lg shadow-emerald-600/20 text-sm disabled:opacity-50"
                >
                  {savingResetPassword ? 'جاري الحفظ...' : 'حفظ وتعيين كلمة المرور'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Temp Password / Success Modal */}
      <AnimatePresence>
        {showTempPasswordModal && tempPasswordData && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-7 space-y-6 border border-stone-200 text-right overflow-hidden"
            >
              <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center font-black">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-stone-900">{tempPasswordData.title || 'بيانات الحساب الجديد'}</h3>
                  <p className="text-xs text-stone-500 font-bold mt-0.5">يرجى نسخ وحفظ بيانات الدخول أدناه</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-1">
                  <span className="text-xs font-bold text-stone-400">البريد الإلكتروني:</span>
                  <div className="font-mono text-sm font-bold text-stone-800 break-all">{tempPasswordData.email}</div>
                </div>

                <div className="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-800">كلمة المرور المؤقتة:</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(tempPasswordData.password);
                        setCopiedPassword(true);
                        setTimeout(() => setCopiedPassword(false), 2000);
                      }}
                      className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-amber-200 shadow-sm"
                    >
                      {copiedPassword ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                      <span>{copiedPassword ? 'تم النسخ!' : 'نسخ'}</span>
                    </button>
                  </div>
                  <div className="font-mono text-base font-black text-amber-950 tracking-wider break-all bg-white/80 p-2.5 rounded-xl border border-amber-200/60">
                    {tempPasswordData.password}
                  </div>
                </div>

                <div className="text-[11px] text-stone-500 font-medium leading-relaxed bg-stone-50 p-3 rounded-xl border border-stone-200/60">
                  * سيُطلب من المستخدم تغيير كلمة المرور عند أول تسجيل دخول للنظام للحفاظ على أمان الحساب.
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowTempPasswordModal(false);
                  setTempPasswordData(null);
                }}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold transition-all shadow-lg shadow-emerald-600/20 text-sm"
              >
                تم الحفظ / إغلاق
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
